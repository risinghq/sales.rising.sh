<script lang="ts">
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";

/** Cancels the order and answers whether that worked. */
let { oncancel }: { oncancel: () => Promise<boolean> } = $props();
</script>

<div>
	<ConfirmDialog
		action="Cancelar pedido"
		title="¿Cancelar el pedido?"
		description="Las unidades reservadas vuelven al stock. Un pedido cancelado no se puede reabrir."
		onconfirm={oncancel}
	/>
</div>

<style>
	/* The quiet button has no edge, so its text lines up with the column. */
	div {
		margin-inline-start: calc(var(--space-3) * -1);
	}
</style>
