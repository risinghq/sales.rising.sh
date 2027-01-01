<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";
import { Copy, Heading, Lead, Section } from "@risinghq/ui/svelte/section";
import { SUPPORT } from "#lib/utils/support.js";
import StartSteps from "./start-steps.svelte";

const message = encodeURIComponent(
  "Hola, quiero ayuda para empezar con VendeYa.",
);
</script>

<!-- The three steps, and a person for whoever does not want to do them alone. -->
<Section>
	<Copy style="margin-block-end: var(--space-10)">
		<Heading level={2}>Empieza hoy, con o sin ayuda</Heading>
		<Lead>
			Puedes hacerlo solo desde el panel. Si prefieres, mándanos tu lista de productos y
			lo dejamos listo contigo.
		</Lead>
	</Copy>
	<StartSteps />
	<p>
		<LinkButton href="{SUPPORT.whatsappUrl}?text={message}" target="_blank" rel="noopener noreferrer">
			Pedir ayuda por WhatsApp
		</LinkButton>
		<span>Te responde una persona del equipo. La ayuda está incluida.</span>
	</p>
</Section>

<style>
	p {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3) var(--space-5);
		margin-block-start: var(--space-10);
	}

	span {
		color: var(--fg-muted);
	}
</style>
