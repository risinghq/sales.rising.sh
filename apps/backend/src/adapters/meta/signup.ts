/**
 * Meta's Embedded Signup: the dialog a business shares its WhatsApp number in,
 * and the Graph calls that turn what it shared into a working number.
 */

import { env } from "cloudflare:workers";
import { metaAppSecret } from "../../config.ts";
import { graphConfig, graphUrl } from "../../config/graph.ts";
import { TIMEOUTS } from "../../config/timeouts.ts";

export type SignupApp = { id: string; secret: string; configId: string };

/** A number the business shared, and the WhatsApp account it belongs to. */
export type SharedNumber = {
  id: string;
  wabaId: string;
  displayPhoneNumber: string;
  verifiedName: string | null;
};

/** Meta refused a call. `code` is its own error code, when it gave one. */
export class MetaError extends Error {
  constructor(
    message: string,
    readonly code: number | null,
  ) {
    super(message);
    this.name = "MetaError";
  }
}

/** The number is already registered with the Cloud API. */
const ALREADY_REGISTERED = 136024;

/** The number has a two-step PIN that is not the one we sent. */
export const PIN_MISMATCH = 133005;

/** The platform's Meta app, or null when this deployment has none. */
export function signupApp(): SignupApp | null {
  const id = env.META_APP_ID?.trim();
  const configId = env.META_SIGNUP_CONFIG_ID?.trim();
  const secret = metaAppSecret();
  return id && configId && secret ? { id, configId, secret } : null;
}

export function dialogUrl(
  app: SignupApp,
  redirectUri: string,
  state: string,
): string {
  const query = new URLSearchParams({
    client_id: app.id,
    config_id: app.configId,
    redirect_uri: redirectUri,
    response_type: "code",
    override_default_response_type: "true",
    state,
    extras: JSON.stringify({ setup: {}, version: "v5" }),
  });
  return `https://www.facebook.com/${graphConfig().version}/dialog/oauth?${query}`;
}

async function callGraph<T>(
  path: string,
  options: {
    token?: string;
    query?: Record<string, string>;
    body?: Record<string, unknown>;
  },
): Promise<T> {
  const url = new URL(graphUrl(path));
  for (const [name, value] of Object.entries(options.query ?? {})) {
    url.searchParams.set(name, value);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.body ? "POST" : "GET",
      headers: {
        ...(options.token && { Authorization: `Bearer ${options.token}` }),
        ...(options.body && { "Content-Type": "application/json" }),
      },
      ...(options.body && { body: JSON.stringify(options.body) }),
      signal: AbortSignal.timeout(TIMEOUTS.META_SIGNUP),
    });
  } catch {
    // The URL can carry the app secret, so the cause is not passed on.
    throw new MetaError(`Meta did not answer ${path}`, null);
  }

  const answer = (await response.json().catch(() => null)) as
    | (T & { error?: { message?: string; code?: number } })
    | null;
  if (!response.ok || !answer || answer.error) {
    throw new MetaError(
      answer?.error?.message ?? `Meta answered ${response.status} to ${path}`,
      answer?.error?.code ?? null,
    );
  }
  return answer;
}

/** Trades the dialog's code, valid for five minutes, for the business's token. */
export async function exchangeCode(
  app: SignupApp,
  redirectUri: string,
  code: string,
): Promise<string> {
  const { access_token: token } = await callGraph<{ access_token?: string }>(
    "oauth/access_token",
    {
      query: {
        client_id: app.id,
        client_secret: app.secret,
        redirect_uri: redirectUri,
        code,
      },
    },
  );
  if (!token) throw new MetaError("Meta returned no token", null);
  return token;
}

/** The WhatsApp accounts the business shared when it granted this token. */
async function sharedAccounts(
  app: SignupApp,
  token: string,
): Promise<string[]> {
  const { data } = await callGraph<{
    data?: {
      is_valid?: boolean;
      granular_scopes?: { scope: string; target_ids?: string[] }[];
    };
  }>("debug_token", {
    token: `${app.id}|${app.secret}`,
    query: { input_token: token },
  });
  if (!data?.is_valid) throw new MetaError("The token is not valid", null);

  const management = data.granular_scopes?.find(
    ({ scope }) => scope === "whatsapp_business_management",
  );
  return management?.target_ids ?? [];
}

export async function sharedNumbers(
  app: SignupApp,
  token: string,
): Promise<SharedNumber[]> {
  const wabaIds = await sharedAccounts(app, token);

  const perAccount = await Promise.all(
    wabaIds.map(async (wabaId) => {
      const { data = [] } = await callGraph<{
        data?: {
          id: string;
          display_phone_number: string;
          verified_name?: string;
        }[];
      }>(`${encodeURIComponent(wabaId)}/phone_numbers`, {
        token,
        query: { fields: "id,display_phone_number,verified_name" },
      });
      return data.map((number) => ({
        id: number.id,
        wabaId,
        displayPhoneNumber: number.display_phone_number,
        verifiedName: number.verified_name || null,
      }));
    }),
  );
  return perAccount.flat();
}

/**
 * Sends the WhatsApp account's events to `callbackUrl`. Meta calls that URL
 * with `verifyToken` before it answers, so the token has to be stored first.
 */
export async function subscribeAccount(
  token: string,
  wabaId: string,
  callbackUrl: string,
  verifyToken: string,
): Promise<void> {
  await callGraph(`${encodeURIComponent(wabaId)}/subscribed_apps`, {
    token,
    body: { override_callback_uri: callbackUrl, verify_token: verifyToken },
  });
}

/**
 * Registers the number with the Cloud API, unless it already works there. A
 * number that stays in the WhatsApp Business app is registered by the signup.
 */
export async function registerNumber(
  token: string,
  phoneNumberId: string,
  pin: string,
): Promise<void> {
  const path = encodeURIComponent(phoneNumberId);
  const number = await callGraph<{
    is_on_biz_app?: boolean;
    platform_type?: string;
    status?: string;
  }>(path, { token, query: { fields: "is_on_biz_app,platform_type,status" } });

  const isConnected =
    number.platform_type === "CLOUD_API" && number.status === "CONNECTED";
  if (number.is_on_biz_app || isConnected) return;

  try {
    await callGraph(`${path}/register`, {
      token,
      body: { messaging_product: "whatsapp", pin },
    });
  } catch (error) {
    if (error instanceof MetaError && error.code === ALREADY_REGISTERED) return;
    throw error;
  }
}
