<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";

/** Cancels the order and answers whether that worked. */
let { oncancel }: { oncancel: () => Promise<boolean> } = $props();

let isOpen = $state(false);

async function cancel() {
  if (await oncancel()) isOpen = false;
}
</script>

<div>
<Dialog
	bind:open={isOpen}
	trigger="Cancelar pedido"
	variant="ghost"
	title="¿Cancelar el pedido?"
	description="Las unidades reservadas vuelven al stock. Un pedido cancelado no se puede reabrir."
>
	{#snippet actions()}
		<DialogClose>Volver</DialogClose>
		<Button variant="danger" onclick={cancel}>Cancelar pedido</Button>
	{/snippet}
</Dialog>
</div>

<style>
	/* The quiet button has no edge, so its text lines up with the column. */
	div {
		margin-inline-start: calc(var(--space-3) * -1);
	}
</style>
