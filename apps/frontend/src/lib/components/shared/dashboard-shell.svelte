<script lang="ts">
import type { Snippet } from "svelte";
import {
  AppShell,
  Main,
  SkipLink,
  TabBar,
  TabBarLink,
} from "@risinghq/ui/svelte/shell";
import { Toaster } from "@risinghq/ui/svelte/toast";
import { WordsProvider } from "@risinghq/ui/svelte/words";
import { SPANISH } from "@risinghq/ui/words/es";
import { afterNavigate } from "$app/navigation";
import { page } from "$app/state";
import Icon from "#lib/components/ui/icon.svelte";
import { isCurrent, type NavItem } from "./navigation.js";

let {
  children,
  sidebar,
  tabs,
}: {
  children: Snippet;
  sidebar: Snippet;
  /** The phone's bottom tabs. The sidebar keeps the full list. */
  tabs: NavItem[];
} = $props();

const main = () => document.getElementById("main");

// Main scrolls instead of the window, so SvelteKit's own scroll handling does
// not reach it. A layout exports these two as its snapshot.
export const scroll = {
  capture: () => main()?.scrollTop ?? 0,
  restore: (top: number) => main()?.scrollTo(0, top),
};

afterNavigate(({ from, to, type }) => {
  const samePage = from?.url.pathname === to?.url.pathname;
  if (type !== "popstate" && !samePage) main()?.scrollTo(0, 0);
});
</script>

<WordsProvider words={SPANISH}>
	<SkipLink />
	<AppShell frame="viewport">
		{@render sidebar()}

		<Main>{@render children()}</Main>

		<TabBar>
			{#each tabs as tab (tab.href)}
				<TabBarLink href={tab.href} current={isCurrent(tab, page.url.pathname)} count={tab.count}>
					{#snippet icon()}<Icon name={tab.icon} />{/snippet}
					{tab.label}
				</TabBarLink>
			{/each}
		</TabBar>
	</AppShell>
	<Toaster />
</WordsProvider>
