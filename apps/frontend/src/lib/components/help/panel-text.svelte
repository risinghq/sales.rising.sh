<script lang="ts">
let { text }: { text: string } = $props();

// Text between two pairs of asterisks falls in the odd places.
const pieces = $derived(text.split("**"));
</script>

{#each pieces as piece, i (i)}{#if i % 2 === 1}<strong>{piece}</strong>{:else}{piece}{/if}{/each}

<style>
	strong {
		color: var(--fg);
		font-weight: 600;
	}
</style>
