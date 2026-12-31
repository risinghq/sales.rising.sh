<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import AddChannel from "#lib/components/admin/add-channel.svelte";
import AdminTabs from "#lib/components/admin/admin-tabs.svelte";
import ChannelAccount from "#lib/components/admin/channel-account.svelte";
import InstagramCommentReplies from "#lib/components/admin/instagram-comment-replies.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { SUPPORT } from "#lib/utils/support.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();
</script>

<Page icon="sliders" title="Administración" width="narrow" actions={auth.isPlatformOperator ? add : undefined}>
	<AdminTabs />

	{#if data.accounts.length === 0}
		<EmptyState
			title="Aún no hay números conectados"
			description={auth.isPlatformOperator
				? "Agrega el WhatsApp Business o el Instagram del negocio con los datos de su app de Meta."
				: "Nuestro equipo conecta el WhatsApp Business o el Instagram de tu negocio. Escríbenos y lo vemos contigo."}
			actions={auth.isPlatformOperator ? undefined : contact}
		/>
	{:else}
		<div class="parts">
			{#each data.accounts as account (account.id)}
				<ChannelAccount {account} />
			{/each}
			{#if data.comments}
				<InstagramCommentReplies settings={data.comments} />
			{/if}
		</div>
	{/if}
</Page>

{#snippet add()}
	<AddChannel />
{/snippet}

{#snippet contact()}
	<LinkButton href={SUPPORT.whatsappUrl} variant="primary" target="_blank" rel="noopener">
		Escribir por WhatsApp
	</LinkButton>
	<LinkButton href={businessPath("/asistente/probar")}>Probar el asistente</LinkButton>
{/snippet}

<style>
	.parts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-12);
	}
</style>
