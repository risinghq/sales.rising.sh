<script lang="ts">
import type { OrderQueue } from "@vendeya/types";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import { businessPath } from "#lib/state/business.svelte.js";

type Props = {
  current: OrderQueue | null;
  /** How many orders wait in each queue, or null when that did not load. */
  counts: Record<OrderQueue, number> | null;
};

let { current, counts }: Props = $props();

const queues: { queue: OrderQueue; label: string }[] = [
  { queue: "confirm", label: "Por confirmar" },
  { queue: "dispatch", label: "Por despachar" },
  { queue: "collect", label: "Por cobrar" },
];

const tabs = $derived([
  {
    label: "Todos",
    href: businessPath("/orders"),
    isCurrent: current === null,
  },
  ...queues.map(({ queue, label }) => ({
    label,
    href: businessPath(`/orders?queue=${queue}`),
    isCurrent: queue === current,
    count: counts?.[queue],
  })),
]);
</script>

<QueueTabs label="Pedidos por hacer" {tabs} />
