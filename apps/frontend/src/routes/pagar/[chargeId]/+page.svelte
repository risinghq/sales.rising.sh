<script lang="ts">
import { onDestroy, onMount, untrack } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { Note, Spinner } from "@risinghq/ui/svelte/elements";
import Entrance from "#lib/components/shared/entrance.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";
import { fetchApi } from "#lib/utils/api.js";
import { formatClock } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import { type PayPage, payStep } from "#lib/utils/pay-page.js";
import { loadTaypi } from "#lib/utils/taypi-checkout.js";
import type { PageProps } from "./$types";

/** Checks after a payment until the webhook or TAYPI's list confirms it. */
const CHECK_EVERY_MS = 4000;
const CHECKS_AFTER_PAYMENT = 15;

const closedTitles: Partial<Record<PayPage["status"], string>> = {
  expired: "Este link venció",
  failed: "El pago no se completó",
  pending: "Este link ya no está disponible",
};

let { data, params }: PageProps = $props();

const api = $derived(`/api/pay/${encodeURIComponent(params.chargeId)}`);
/** Survives a reload, so a payer who reloads is not asked to pay again. */
const paidKey = $derived(`paid:${params.chargeId}`);

let pay = $state(untrack(() => data.pay));
let payment = $state({ wasMade: false, isChecking: false });
let isOpening = $state(false);
let didFailToOpen = $state(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const step = $derived(payStep(pay, payment));

async function check(left: number) {
  payment.isChecking = true;
  try {
    pay = await fetchApi<PayPage>(`${api}/check`, { method: "POST" });
  } catch {
    // A failed check is retried below; the webhook may still settle it.
  }

  const isSettled = pay.status === "completed" || pay.status === "failed";
  if (isSettled || left === 0) payment.isChecking = false;
  else timer = setTimeout(() => check(left - 1), CHECK_EVERY_MS);
}

function confirmPayment() {
  payment.wasMade = true;
  sessionStorage.setItem(paidKey, "1");
  void check(CHECKS_AFTER_PAYMENT);
}

async function openCheckout() {
  const { checkout } = pay;
  if (!checkout || isOpening) return;

  isOpening = true;
  didFailToOpen = false;
  try {
    const taypi = await loadTaypi(checkout.script);
    taypi.publicKey = checkout.public_key;
    taypi.open({
      sessionToken: checkout.token,
      onSuccess: confirmPayment,
      onExpired: async () => {
        pay = await fetchApi<PayPage>(api).catch(() => pay);
      },
      onError: () => {
        didFailToOpen = true;
      },
    });
  } catch {
    didFailToOpen = true;
  } finally {
    isOpening = false;
  }
}

onMount(() => {
  if (sessionStorage.getItem(paidKey) && pay.status !== "completed")
    confirmPayment();
});
onDestroy(() => clearTimeout(timer));
</script>

<PageTitle title="Pagar pedido" />

<Entrance title="Pedido #{pay.order_number} de {pay.business_name}">
	<p class="amount">S/ {formatCents(pay.amount_cents)}</p>

	<div class="step" aria-live="polite">
		{#if step === "paid"}
			<Note tone="success" title="Pago recibido">La tienda ya lo ve en tu pedido.</Note>
		{:else if step === "confirming"}
			<p class="waiting"><Spinner /> Confirmando tu pago con tu banco…</p>
		{:else if step === "unconfirmed"}
			<Note tone="warning" title="Tu banco aún no confirma el pago">
				No vuelvas a pagar. Puede tardar unos minutos y la tienda lo verá apenas llegue.
			</Note>
			<Button onclick={() => check(0)}>Revisar de nuevo</Button>
		{:else if step === "closed"}
			<Note title={closedTitles[pay.status]}>
				Escríbele a la tienda para que te envíe un link nuevo.
			</Note>
		{:else}
			<p>Paga con Yape, Plin o la app de tu banco. Tienes hasta las {formatClock(pay.expires_at)}</p>
			<Button variant="primary" size="lg" pending={isOpening} onclick={openCheckout}>Pagar con QR</Button>
			{#if didFailToOpen}
				<Note tone="danger">No se pudo abrir el pago. Inténtalo otra vez en un momento.</Note>
			{/if}
		{/if}
	</div>

	{#snippet footer()}<p>Pago seguro con TAYPI.</p>{/snippet}
</Entrance>

<style>
	.amount {
		margin-block-start: var(--space-1);
		font-size: var(--text-4xl);
		font-variant-numeric: tabular-nums;
		font-weight: var(--weight-strong);
		line-height: 1.2;
	}

	.step {
		display: grid;
		gap: var(--space-4);
		margin-block-start: var(--space-6);
		color: var(--fg-muted);
	}

	.waiting {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}
</style>
