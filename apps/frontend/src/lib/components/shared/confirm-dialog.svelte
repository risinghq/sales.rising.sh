<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";

type Props = {
  /** The quiet button that asks, and the red one that does it. */
  action: string;
  title: string;
  /** What is lost, and what is kept. */
  description: string;
  /** Does it and answers whether that worked. The dialog stays open if not. */
  onconfirm: () => Promise<boolean>;
};

let { action, title, description, onconfirm }: Props = $props();

let isOpen = $state(false);

async function confirm() {
  if (await onconfirm()) isOpen = false;
}
</script>

<Dialog bind:open={isOpen} trigger={action} variant="ghost" {title} {description}>
	{#snippet actions()}
		<DialogClose>Volver</DialogClose>
		<Button variant="danger" onclick={confirm}>{action}</Button>
	{/snippet}
</Dialog>
