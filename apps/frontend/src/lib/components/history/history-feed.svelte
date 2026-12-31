<script lang="ts">
import type { HistoryEntry } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { toast } from "@risinghq/ui/svelte/toast";
import { fetchApi } from "#lib/utils/api.js";
import type { HistoryPlace } from "#lib/utils/history.js";
import HistoryList from "./history-list.svelte";

/** The page size the history routes answer by default. */
const PAGE = 50;

type Props = {
  /** The first page, read with the page itself. */
  latest: HistoryEntry[];
  endpoint: string;
  place: HistoryPlace;
};

let { latest, endpoint, place }: Props = $props();

let entries = $derived(latest);
let hasMore = $derived(latest.length === PAGE);

async function showMore() {
  try {
    const older = await fetchApi<{ entries: HistoryEntry[] }>(endpoint, {
      params: { limit: String(PAGE), offset: String(entries.length) },
    });

    // An action recorded meanwhile moves the pages, so one entry comes twice.
    const shown = new Set(entries.map((entry) => entry.id));
    entries = [
      ...entries,
      ...older.entries.filter((entry) => !shown.has(entry.id)),
    ];
    hasMore = older.entries.length === PAGE;
  } catch {
    toast.error("No se pudo cargar el resto. Inténtalo de nuevo.");
  }
}
</script>

{#if entries.length > 0}
	<HistoryList {entries} {place} />
	{#if hasMore}
		<div class="more">
			<Button onclick={showMore}>Ver más</Button>
		</div>
	{/if}
{:else}
	<EmptyState
		title="Todavía no hay historial"
		description="Aquí aparece lo que cambia el equipo, en orden."
	/>
{/if}

<style>
	.more {
		display: flex;
		justify-content: center;
		margin-block-start: var(--space-6);
	}
</style>
