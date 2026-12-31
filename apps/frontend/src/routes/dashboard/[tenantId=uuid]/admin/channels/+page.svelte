<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";
import { EmptyState, Note } from "@risinghq/ui/svelte/elements";
import { page } from "$app/state";
import AddChannel from "#lib/components/admin/add-channel.svelte";
import AdminTabs from "#lib/components/admin/admin-tabs.svelte";
import ChannelAccount from "#lib/components/admin/channel-account.svelte";
import InstagramCommentReplies from "#lib/components/admin/instagram-comment-replies.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { signupProblem } from "#lib/utils/signup-problems.js";
import type { PageData } from "./$types";

/** Where Meta asks for the card that pays for messages. */
const META_PAYMENTS = "https://business.facebook.com/wa/manage/home/";

let { data }: { data: PageData } = $props();

// Meta's dialog returns here with what it did.
const connected = $derived(Number(page.url.searchParams.get("conectados")));
const problem = $derived(signupProblem(page.url.searchParams.get("problema")));
const isAnyConnected = $derived(
  data.accounts.some(({ has_access_token }) => has_access_token),
);
</script>

<Page icon="sliders" title="Administración" width="narrow" actions={data.accounts.length > 0 || auth.isPlatformOperator ? add : undefined}>
	<AdminTabs />

	{#if problem}
		<div class="news" role="alert">
			<Note tone="warning" title={problem.title}>{problem.text}</Note>
		</div>
	{:else if connected > 1}
		<div class="news" role="status">
			<Note title="Meta compartió {connected} números">
				Activa solo los que quieres que atienda el asistente.
			</Note>
		</div>
	{:else if connected === 1}
		<div class="news" role="status">
			<Note tone="success" title="Tu WhatsApp está conectado">
				Escríbele desde otro celular y mira la respuesta en
				<a href={businessPath("/conversations")}>Conversaciones</a>. Si aún no lo hiciste,
				<a href={META_PAYMENTS} target="_blank" rel="noopener">agrega una tarjeta en Meta</a>:
				sin ella, Meta deja de entregar mensajes al pasar los 1,000 gratis del mes.
			</Note>
		</div>
	{/if}

	{#if data.accounts.length === 0}
		<EmptyState
			title="Aún no hay números conectados"
			description="Conecta el WhatsApp de tu negocio y el asistente empieza a responder. Lo haces tú, desde aquí."
			actions={start}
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
	{#if auth.isPlatformOperator}<AddChannel />{/if}
	{#if data.accounts.length > 0}
		<LinkButton href={businessPath("/admin/channels/conectar")}>
			{isAnyConnected ? "Conectar otro WhatsApp" : "Conectar WhatsApp"}
		</LinkButton>
	{/if}
{/snippet}

{#snippet start()}
	<LinkButton href={businessPath("/admin/channels/conectar")} variant="primary">
		Conectar WhatsApp
	</LinkButton>
	<LinkButton href={businessPath("/asistente/probar")}>Probar el asistente</LinkButton>
{/snippet}

<style>
	.news {
		margin-block-end: var(--space-8);

		& a {
			color: inherit;
			text-decoration: underline;
		}
	}

	.parts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-12);
	}
</style>
