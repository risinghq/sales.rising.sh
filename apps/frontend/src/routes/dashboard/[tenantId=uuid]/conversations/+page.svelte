<script lang="ts">
import Inbox from "#lib/components/conversations/inbox.svelte";
import Page from "#lib/components/shared/page.svelte";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();
</script>

<Page title="Conversaciones" width="fill">
	<Inbox conversations={data.conversations}>
		<p>Elige una conversación de la lista.</p>
	</Inbox>
</Page>

<style>
	p {
		margin: auto;
		color: var(--fg-muted);
	}
</style>
