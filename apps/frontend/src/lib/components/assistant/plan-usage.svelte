<script lang="ts">
import {
  type AssistantUsage,
  isPlan,
  MONTHLY_REPLIES,
  PLAN_NAMES,
  PLANS,
  REPLIES_WARNING_SHARE,
} from "@vendeya/types";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { fetchApi } from "#lib/utils/api.js";
import { formatDay } from "#lib/utils/formatters.js";
import { SUPPORT } from "#lib/utils/support.js";
import PauseNote from "./pause-note.svelte";

let { usage }: { usage: AssistantUsage } = $props();

const whole = new Intl.NumberFormat("es-PE", { useGrouping: "always" });
const plans = PLANS.map((plan) => ({
  value: plan,
  label: `${PLAN_NAMES[plan]}: ${whole.format(MONTHLY_REPLIES[plan])} respuestas`,
}));

const replies = $derived(usage.replies);
const share = $derived(Math.min(replies.used / replies.limit, 1));
const left = $derived(Math.max(replies.limit - replies.used, 0));

async function changePlan(plan: string | null) {
  if (!isPlan(plan) || plan === usage.plan) return;

  try {
    await fetchApi(`/api/tenants/${auth.openTenant?.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    toast.success(`El negocio pasó a ${PLAN_NAMES[plan]}`);
  } catch {
    toast.error("No se pudo cambiar el plan. Intenta de nuevo.");
  }
  await invalidateAll();
}
</script>

<RecordSection title="Plan {PLAN_NAMES[usage.plan]}" summary="Se renueva el {formatDay(usage.renews_on)}">
	{#if usage.pause}<PauseNote pause={usage.pause} renewsOn={usage.renews_on} />{/if}

	<p class="count">
		<strong>{whole.format(replies.used)}</strong> de {whole.format(replies.limit)} respuestas del asistente
	</p>
	<div
		class={["meter", { low: share >= REPLIES_WARNING_SHARE }]}
		role="meter"
		aria-label="Respuestas usadas este mes"
		aria-valuemin={0}
		aria-valuemax={replies.limit}
		aria-valuenow={Math.min(replies.used, replies.limit)}
	>
		<span style:width="{share * 100}%"></span>
	</div>
	<p class="rest">
		{left === 1 ? "Queda 1" : `Quedan ${whole.format(left)}`} este mes. Cada mensaje que el
		asistente contesta cuenta como una. La IA está incluida en tu plan.
	</p>

	{#if auth.isPlatformOperator}
		<div class="plan">
			<Select label="Plan del negocio" options={plans} bind:value={() => usage.plan, changePlan} />
		</div>
	{:else}
		<p class="rest">¿Necesitas más? Escríbenos al {SUPPORT.phoneDisplay} y cambiamos tu plan.</p>
	{/if}
</RecordSection>

<style>
	.count {
		margin-block: var(--space-3) var(--space-2);
		font-variant-numeric: tabular-nums;

		& strong {
			font-size: var(--text-xl);
			font-weight: var(--weight-medium);
		}
	}

	.meter {
		overflow: hidden;
		height: 0.5rem;
		border-radius: var(--radius-full);
		background: var(--surface-active);

		& span {
			display: block;
			height: 100%;
			border-radius: inherit;
			background: var(--accent);
		}
	}

	.low span {
		background: var(--warning);
	}

	.rest {
		max-width: 34rem;
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.plan {
		max-width: 28rem;
		margin-block-start: var(--space-4);
	}
</style>
