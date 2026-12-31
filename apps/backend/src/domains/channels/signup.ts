/**
 * A business connects its own WhatsApp number: it shares the number in Meta's
 * dialog, and the code Meta sends back becomes a channel account here.
 */

import type { ChannelAccount } from "@vendeya/types";
import {
  dialogUrl,
  exchangeCode,
  MetaError,
  PIN_MISMATCH,
  registerNumber,
  type SharedNumber,
  sharedNumbers,
  type SignupApp,
  subscribeAccount,
} from "../../adapters/meta/signup.ts";
import { publicOrigin } from "../../config.ts";
import { createLogger } from "../../lib/logger.ts";
import { derivePin } from "../../platform/crypto/secrets.ts";
import { ChannelAccountService } from "./accounts.ts";

const logger = createLogger("whatsapp-signup");

/** Where Meta sends the person back. The Meta app lists this exact address. */
const redirectUri = () => `${publicOrigin()}/conectar/whatsapp`;

/** Why the signup did not finish. The dashboard has a sentence for each. */
export type SignupProblem =
  "expired" | "nothing_shared" | "taken" | "pin_needed" | "meta_failed";

export type SignupResult = {
  /** The numbers the business holds now, active or waiting to be activated. */
  accounts: ChannelAccount[];
  problem: SignupProblem | null;
};

export function startSignup(app: SignupApp): { url: string; state: string } {
  const state = crypto.randomUUID();
  return { url: dialogUrl(app, redirectUri(), state), state };
}

/** Stores a shared number, or null when another business holds it. */
async function keepNumber(
  tenantId: string,
  number: SharedNumber,
  accessToken: string,
): Promise<ChannelAccount | null> {
  const held = await ChannelAccountService.getByPhoneNumberId(number.id);
  if (held && held.tenant_id !== tenantId) return null;

  if (!held) {
    return ChannelAccountService.create({
      tenantId,
      phoneNumberId: number.id,
      wabaId: number.wabaId,
      displayPhoneNumber: number.displayPhoneNumber,
      label: number.verifiedName,
      accessToken,
      status: "pending",
      connection: "signup",
    });
  }

  await ChannelAccountService.update(held, {
    accessToken,
    wabaId: number.wabaId,
    status: held.status,
    connection: "signup",
  });
  return ChannelAccountService.getById(held.id);
}

/**
 * Connects what the business shared. One number starts working at once. With
 * several, the person picks: each stays pending until it is activated, so the
 * assistant never answers on a number nobody meant to give it.
 */
export async function finishSignup(
  app: SignupApp,
  tenantId: string,
  code: string,
): Promise<SignupResult> {
  let token: string;
  try {
    token = await exchangeCode(app, redirectUri(), code);
  } catch (error) {
    logger.warn({ error, tenantId }, "Meta refused the signup code");
    return { accounts: [], problem: "expired" };
  }

  let numbers: SharedNumber[];
  try {
    numbers = await sharedNumbers(app, token);
  } catch (error) {
    logger.error({ error, tenantId }, "The shared numbers could not be read");
    return { accounts: [], problem: "meta_failed" };
  }
  if (numbers.length === 0) return { accounts: [], problem: "nothing_shared" };

  const accounts: ChannelAccount[] = [];
  for (const number of numbers) {
    const account = await keepNumber(tenantId, number, token);
    if (account) accounts.push(account);
  }
  if (accounts.length === 0) return { accounts, problem: "taken" };

  let problem: SignupProblem | null = null;
  for (const account of accounts) {
    if (accounts.length > 1 && account.status !== "active") continue;
    problem = (await activateSignup(account)) ?? problem;
  }

  const current = await Promise.all(
    accounts.map(({ id }) => ChannelAccountService.getById(id)),
  );
  return { accounts: current.filter((account) => account !== null), problem };
}

/**
 * Points Meta at this deployment for the number and lets it send. The account
 * turns active only after Meta accepts both, so an active number always works.
 */
export async function activateSignup(
  account: ChannelAccount,
): Promise<SignupProblem | null> {
  const [token, verifyToken] = await Promise.all([
    ChannelAccountService.getAccessToken(account),
    ChannelAccountService.getVerifyToken(account),
  ]);
  if (!token || !verifyToken || !account.waba_id) return "meta_failed";

  try {
    await subscribeAccount(
      token,
      account.waba_id,
      `${publicOrigin()}/api/webhook`,
      verifyToken,
    );
    await registerNumber(
      token,
      account.phone_number_id,
      await derivePin(account.phone_number_id),
    );
  } catch (error) {
    logger.error(
      { error, tenantId: account.tenant_id, channelAccountId: account.id },
      "Meta refused to activate a number",
    );
    return error instanceof MetaError && error.code === PIN_MISMATCH
      ? "pin_needed"
      : "meta_failed";
  }

  await ChannelAccountService.update(account, { status: "active" });
  return null;
}
