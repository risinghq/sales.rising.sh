<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { invalidateAll } from "$app/navigation";
import { page } from "$app/state";
import Entrance from "#lib/components/shared/entrance.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";

const isMissing = $derived(page.status === 404);
</script>

<PageTitle title="Pagar pedido" />

{#if isMissing}
	<Entrance title="Este link de pago no existe" lead="Revisa que esté completo o pide uno nuevo a la tienda." />
{:else}
	<Entrance title="No pudimos abrir el pago" lead="El link puede estar bien. Vuelve a intentarlo en un momento.">
		<div class="retry"><Button onclick={() => invalidateAll()}>Reintentar</Button></div>
	</Entrance>
{/if}

<style>
	.retry {
		margin-block-start: var(--space-6);
	}
</style>
