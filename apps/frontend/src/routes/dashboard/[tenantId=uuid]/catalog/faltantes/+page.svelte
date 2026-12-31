<script lang="ts">
import { EmptyState } from "@risinghq/ui/svelte/elements";
import MissingProducts from "#lib/components/catalog/missing-products.svelte";
import Page from "#lib/components/shared/page.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<Page title="Te lo piden y no lo tienes" back={{ href: businessPath("/catalog"), label: "Catálogo" }} width="narrow">
	{#if data.requests.length > 0}
		<MissingProducts requests={data.requests} />
	{:else}
		<EmptyState
			title="Nadie se ha quedado sin comprar"
			description="Cuando un cliente pida algo que no vendes o que está agotado, el asistente lo anotará aquí con su chat, para que le escribas cuando lo tengas."
		/>
	{/if}
</Page>
