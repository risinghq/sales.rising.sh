<script lang="ts">
import { onMount } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { toast } from "@risinghq/ui/svelte/toast";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { fetchApi } from "#lib/utils/api.js";

type PushState =
  | "loading"
  | "unsupported"
  | "denied"
  | "subscribed"
  | "unsubscribed";

let pushState: PushState = $state("loading");

const descriptions: Record<PushState, string> = {
  loading: "Comprobando este navegador…",
  unsupported:
    "Este navegador no puede mostrar avisos. En iPhone, instala VendeYa desde Compartir → Añadir a pantalla de inicio.",
  denied:
    "Bloqueaste las notificaciones de este sitio. Permítelas en los ajustes del navegador y recarga la página.",
  subscribed: "Este dispositivo recibe los avisos de este negocio.",
  unsubscribed:
    "Te avisamos cuando un cliente necesita atención o llega un pedido nuevo.",
};

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

onMount(async () => {
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    pushState = "unsupported";
    return;
  }
  if (Notification.permission === "denied") {
    pushState = "denied";
    return;
  }
  const registration = await navigator.serviceWorker.ready;
  pushState = (await registration.pushManager.getSubscription())
    ? "subscribed"
    : "unsubscribed";
});

async function enable() {
  try {
    const { publicKey } = await fetchApi<{ publicKey: string | null }>(
      "/api/push/vapid-public-key",
    );
    if (!publicKey) {
      toast.error("Los avisos aún no están disponibles.");
      return;
    }
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(
        publicKey,
      ) as unknown as BufferSource,
    });
    await fetchApi("/api/push/subscription", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(subscription.toJSON()),
    });
    pushState = "subscribed";
    toast.success("Avisos activados en este dispositivo");
  } catch {
    if (Notification.permission === "denied") {
      pushState = "denied";
    } else {
      toast.error("No se pudieron activar los avisos");
    }
  }
}

async function disable() {
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) {
      await fetchApi("/api/push/subscription", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: subscription.endpoint }),
      });
      await subscription.unsubscribe();
    }
    pushState = "unsubscribed";
    toast.success("Avisos desactivados");
  } catch {
    toast.error("No se pudieron desactivar los avisos");
  }
}
</script>

<RecordSection title="Avisos en este dispositivo">
	<p>{descriptions[pushState]}</p>
	{#if pushState === "subscribed"}
		<Button onclick={disable}>Desactivar</Button>
	{:else if pushState === "unsubscribed"}
		<Button onclick={enable}>Activar</Button>
	{/if}
</RecordSection>

<style>
	p {
		max-width: 28rem;
		margin-block-end: var(--space-3);
		color: var(--fg-muted);
	}
</style>
