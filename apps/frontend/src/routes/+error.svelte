<script lang="ts">
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import { invalidateAll } from "$app/navigation";
import { page } from "$app/state";
import Entrance from "#lib/components/shared/entrance.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";
import { auth } from "#lib/state/auth.svelte.js";

const isMissing = $derived(page.status === 404);
const home = $derived(auth.user ? "/dashboard" : "/");
</script>

<PageTitle title={isMissing ? "Página no encontrada" : "Algo falló"} />

<Entrance
	title={isMissing ? "Esta página no existe" : "No pudimos cargar esta página"}
	lead={isMissing
		? "Puede que el enlace esté mal escrito o que la página se haya movido."
		: "Revisa tu conexión y vuelve a intentarlo."}
>
	<div class="actions">
		{#if !isMissing}<Button onclick={() => invalidateAll()}>Reintentar</Button>{/if}
		<LinkButton href={home} variant={isMissing ? "secondary" : "ghost"}>Ir al inicio</LinkButton>
	</div>
</Entrance>

<style>
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-start: var(--space-6);
	}
</style>
