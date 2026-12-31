<script lang="ts">
import type { Snippet } from "svelte";

let { children }: { children: Snippet } = $props();
</script>

<!-- @component A short list of `SettingRow`s, each with its own action. -->
<ul>{@render children()}</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}
</style>
