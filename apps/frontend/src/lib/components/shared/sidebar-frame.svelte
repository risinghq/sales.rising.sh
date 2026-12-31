<script lang="ts">
import type { Snippet } from "svelte";
import {
  Sidebar,
  SidebarLink,
  SidebarSection,
} from "@risinghq/ui/svelte/shell";
import { Avatar } from "@risinghq/ui/svelte/avatar";
import { page } from "$app/state";
import Icon from "#lib/components/ui/icon.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { roleLabel } from "#lib/utils/roles.js";
import { SUPPORT } from "#lib/utils/support.js";
import Brand from "./brand.svelte";
import NavIcon from "./nav-icon.svelte";
import { isCurrent, type NavSection } from "./navigation.js";

let {
  home,
  sections,
  account,
  scope,
}: {
  home: string;
  sections: NavSection[];
  /** The account page, when the area has one. */
  account?: string;
  /** What the sidebar acts on: the business switcher or the area's name. */
  scope: Snippet;
} = $props();

const visible = $derived(sections.filter((s) => s.items.length > 0));
const personName = $derived(auth.user?.name || auth.user?.email || "");
const role = $derived(
  auth.isPlatformOperator
    ? "Operador de plataforma"
    : roleLabel(auth.user?.role),
);
</script>

{#snippet person()}
	<span class="face" aria-hidden="true"><Avatar name={personName} size="sm" /></span>
	<span class="name">{personName}</span>
	<span class="role">{role}</span>
{/snippet}

<Sidebar>
	<header>
		<Brand href={home} />
	</header>

	<div class="scope">{@render scope()}</div>

	{#each visible as section (section.title)}
		<SidebarSection title={section.title ?? undefined}>
			{#each section.items as item (item.href)}
				<SidebarLink href={item.href} current={isCurrent(item, page.url.pathname)} count={item.count}>
					{#snippet icon()}<NavIcon name={item.icon} />{/snippet}
					{item.label}
				</SidebarLink>
			{/each}
		</SidebarSection>
	{/each}

	<footer>
		{#if auth.isSalesAgent}
			<button
				type="button"
				role="switch"
				aria-checked={auth.isAvailable}
				class="row"
				onclick={() => auth.toggleAvailability()}
			>
				<span class="dot"></span>
				{auth.isAvailable ? "Disponible" : "No disponible"}
			</button>
		{/if}
		<a
			href={SUPPORT.whatsappUrl}
			target="_blank"
			rel="noopener noreferrer"
			title="WhatsApp {SUPPORT.phoneDisplay} · {SUPPORT.email}"
		>
			<Icon name="help" />
			Ayuda
		</a>

		<div class="account">
			{#if account}
				<a class="person" href={account} title="Mi cuenta">{@render person()}</a>
			{:else}
				<div class="person">{@render person()}</div>
			{/if}
			<button type="button" class="leave" aria-label="Salir" title="Salir" onclick={() => auth.logout()}>
				<Icon name="logout" />
			</button>
		</div>
	</footer>
</Sidebar>

<style>
	.scope {
		margin-block-end: var(--space-4);

		& > :global(p) {
			overflow: hidden;
			padding-inline: var(--space-2);
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.row,
	.leave {
		display: flex;
		align-items: center;
		border-radius: var(--radius-sm);
		color: var(--fg-muted);
		touch-action: manipulation;

		&:hover {
			background: var(--surface-hover);
			color: var(--fg);
		}

		&:focus-visible {
			outline: 2px solid var(--focus);
			outline-offset: -2px;
		}
	}

	.row {
		gap: var(--space-2);
		width: 100%;
		min-height: var(--control-sm);
		padding: var(--space-1) var(--space-2);
		font-size: var(--text-sm);
	}

	.dot {
		width: 0.5rem;
		height: 0.5rem;
		margin-inline: 0.25rem;
		border-radius: var(--radius-full);
		background: var(--fg-subtle);

		[aria-checked="true"] > & {
			background: var(--success);
		}
	}

	.account {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		margin-block-start: var(--space-2);
		padding-block-start: var(--space-2);
		border-block-start: 1px solid var(--border);
	}

	.account .person {
		display: grid;
		flex: 1;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		column-gap: var(--space-2);
		min-width: 0;
		padding: var(--space-1) var(--space-2);
		line-height: 1.35;
	}

	.face {
		grid-row: span 2;
	}

	.name,
	.role {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.name {
		color: var(--fg);
		font-size: var(--text-sm);
	}

	.role {
		color: var(--fg-muted);
		font-size: var(--text-xs);
	}

	.leave {
		flex: none;
		justify-content: center;
		width: var(--control);
		height: var(--control);
	}
</style>
