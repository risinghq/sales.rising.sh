/** The Registro names each model call's customer the way the business knows them. */

import { describe, it, expect } from "vitest";

import { createTenantFixture } from "./helpers/tenancy.ts";
import { run } from "./helpers/db.ts";
import { ChannelAccountService } from "../src/domains/channels/accounts.ts";
import { listLLMCalls } from "../src/intelligence/tracker.ts";

async function seedCall(
  tenant: { tenantId: string; channelAccountId: string },
  phone: string,
): Promise<void> {
  await run(
    `INSERT INTO llm_calls
       (id, tenant_id, channel_account_id, phone_number, operation, model,
        prompt, user_message, status, latency_ms)
     VALUES (?, ?, ?, ?, 'reply', 'test-model', 'p', 'm', 'success', 5)`,
    [crypto.randomUUID(), tenant.tenantId, tenant.channelAccountId, phone],
  );
}

describe("the assistant's calls", () => {
  it("carry the business's own name for the customer, or none", async () => {
    const tenant = await createTenantFixture("Calls");
    const other = await createTenantFixture("Other");
    await run(
      "INSERT INTO customers (id, tenant_id, name, phone) VALUES (?, ?, 'Rosa', '51900111222')",
      [crypto.randomUUID(), tenant.tenantId],
    );
    await run(
      "INSERT INTO customers (id, tenant_id, name, phone) VALUES (?, ?, 'Ajena', '51900333444')",
      [crypto.randomUUID(), other.tenantId],
    );
    await seedCall(tenant, "51900111222");
    await seedCall(tenant, "51900333444");

    const { calls } = await listLLMCalls(tenant.tenantId, {
      limit: 50,
      offset: 0,
    });
    const names = Object.fromEntries(
      calls.map((c) => [c.phone_number, c.customer_name]),
    );

    expect(names).toEqual({ "51900111222": "Rosa", "51900333444": null });
  });

  it("say which were asked from the simulator", async () => {
    const tenant = await createTenantFixture("Calls");
    const simulator = await ChannelAccountService.simulatorFor(tenant.tenantId);
    await seedCall(tenant, "51900111222");
    await seedCall(
      { ...tenant, channelAccountId: simulator.id },
      "51900000001",
    );

    const { calls } = await listLLMCalls(tenant.tenantId, {
      limit: 50,
      offset: 0,
    });
    const simulated = Object.fromEntries(
      calls.map((c) => [c.phone_number, c.is_simulation]),
    );

    expect(simulated).toEqual({ "51900111222": 0, "51900000001": 1 });
  });
});
