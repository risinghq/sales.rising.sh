<script lang="ts">
import { invalidateAll } from "$app/navigation";
import { page } from "$app/state";
import Page from "#lib/components/shared/page.svelte";
import Button from "#lib/components/ui/button.svelte";
import EmptyState from "#lib/components/ui/empty-state.svelte";
import { businessPath } from "#lib/state/business.svelte.js";

const missing = $derived(page.status === 404);
</script>

<Page title={missing ? "No encontrado" : "Algo falló"}>
	{#if missing}
		<EmptyState
			title="No encontramos lo que buscas"
			description="Puede que ya no exista o que el enlace esté mal escrito."
		>
			{#snippet action()}
				<Button variant="secondary" href={businessPath()}>Ir al inicio</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<EmptyState
			title="No pudimos cargar esta página"
			description="Revisa tu conexión y vuelve a intentarlo."
		>
			{#snippet action()}
				<Button variant="secondary" onclick={() => invalidateAll()}>Reintentar</Button>
			{/snippet}
		</EmptyState>
	{/if}
</Page>
