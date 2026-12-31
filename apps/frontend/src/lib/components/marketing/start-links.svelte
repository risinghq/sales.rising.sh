<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";

/** The prices page leaves out the link to itself. */
let { prices = true }: { prices?: boolean } = $props();
</script>

<!-- The two next steps of a visitor, the main one first. -->
<LinkButton href="/registro" variant="primary" size="lg">Crear cuenta gratis</LinkButton>
{#if prices}<LinkButton href="/precios" size="lg">Ver precios</LinkButton>{/if}
