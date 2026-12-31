<script lang="ts">
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { invalidateAll } from "$app/navigation";
import { page } from "$app/state";
import Page from "#lib/components/shared/page.svelte";
import { businessPath } from "#lib/state/business.svelte.js";

const isMissing = $derived(page.status === 404);
</script>

<Page title={isMissing ? "No encontrado" : "Algo falló"}>
	{#if isMissing}
		<EmptyState
			title="No encontramos lo que buscas"
			description="Puede que ya no exista o que el enlace esté mal escrito."
		>
			{#snippet actions()}<LinkButton href={businessPath()}>Ir a Inicio</LinkButton>{/snippet}
		</EmptyState>
	{:else}
		<EmptyState title="No pudimos cargar esta página" description="Revisa tu conexión y vuelve a intentarlo.">
			{#snippet actions()}<Button onclick={() => invalidateAll()}>Reintentar</Button>{/snippet}
		</EmptyState>
	{/if}
</Page>
