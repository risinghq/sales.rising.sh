<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  from: "customer" | "assistant";
  /** Which moment of a scripted chat it arrives at, one second apart. */
  step?: number;
  children: Snippet;
};

let { from, step = 0, children }: Props = $props();
</script>

<li class={from} style:--step={step}>
	<span class="ui-visually-hidden">{from === "customer" ? "Cliente:" : "Asistente:"}</span>
	{@render children()}
</li>

<style>
	li {
		align-self: flex-start;
		max-width: 86%;
		padding: 0.4375rem 0.625rem;
		border-radius: 0.75rem;
		border-end-start-radius: 0.1875rem;
		background: #fff;
		box-shadow: 0 1px 1px rgb(20 30 25 / 10%);
	}

	/* The phone is the customer's, so their own messages sit at the end. */
	.customer {
		align-self: flex-end;
		border-end-start-radius: 0.75rem;
		border-end-end-radius: 0.1875rem;
		background: #d9fdd3;
	}

	@media (prefers-reduced-motion: no-preference) {
		li {
			animation: arrive 320ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
			animation-delay: calc(var(--step) * 1000ms);
		}
	}

	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(0.5rem);
		}
	}
</style>
