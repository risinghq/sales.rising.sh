<script lang="ts">
import type { Snippet } from "svelte";
import { LinkButton } from "@risinghq/ui/svelte/button";
import {
  FooterSection,
  Site,
  SiteFooter,
  SiteHeader,
  SkipLink,
} from "@risinghq/ui/svelte/shell";
import { WordsProvider } from "@risinghq/ui/svelte/words";
import { SPANISH } from "@risinghq/ui/words/es";
import "#lib/styles/sign.css";
import Awning from "#lib/components/marketing/awning.svelte";
import Brand from "#lib/components/shared/brand.svelte";
import { SHOP_TYPES, shopLabel, shopPath } from "#lib/marketing/shop-types.js";
import { SUPPORT } from "#lib/utils/support.js";

let { user, children }: { user?: App.Locals["user"]; children: Snippet } =
  $props();
</script>

{#snippet logo()}<Brand href="/" />{/snippet}

{#snippet links()}
	<li><a href="/precios">Precios</a></li>
	<li><a href="/ayuda">Ayuda</a></li>
	{#if !user}<li><a href="/login">Entrar</a></li>{/if}
{/snippet}

{#snippet actions()}
	{#if user}
		<LinkButton href="/dashboard" variant="primary">Ir al panel</LinkButton>
	{:else}
		<LinkButton href="/registro" variant="primary">Crear cuenta</LinkButton>
	{/if}
{/snippet}

{#snippet brand()}
	<Brand href="/" />
	<p>Un asistente que vende por tu WhatsApp.</p>
{/snippet}

<!-- The frame of the public pages, from `/` to the guides in `/ayuda`. -->
<WordsProvider words={SPANISH}>
	<div data-context="site">
		<SkipLink />
		<Site>
			<SiteHeader {logo} {links} {actions} align="end" />
			<Awning />
			<main id="main">{@render children()}</main>
			<SiteFooter {brand}>
				<FooterSection title="VendeYa">
					<li><a href="/precios">Precios</a></li>
					<li><a href="/registro">Crear cuenta gratis</a></li>
					<li><a href="/login">Entrar</a></li>
				</FooterSection>
				<FooterSection title="Para tu tienda">
					{#each SHOP_TYPES as shop (shop.slug)}
						<li><a href={shopPath(shop)}>{shopLabel(shop)}</a></li>
					{/each}
				</FooterSection>
				<FooterSection title="Ayuda">
					<li><a href="/ayuda">Guías</a></li>
					<li><a href="/privacidad">Privacidad</a></li>
					<li>
						<a href={SUPPORT.whatsappUrl} target="_blank" rel="noopener noreferrer"
							>WhatsApp {SUPPORT.phoneDisplay}</a
						>
					</li>
					<li><a href="mailto:{SUPPORT.email}">{SUPPORT.email}</a></li>
				</FooterSection>
			</SiteFooter>
		</Site>
	</div>
</WordsProvider>

<style>
	/* The sign lettering closes up at the size of a small title. */
	div :global(:is(h3, h4, footer h2, [data-slot="plan"] h2)) {
		font-family: var(--font-sans);
		font-weight: 600;
		letter-spacing: 0;
	}
</style>
