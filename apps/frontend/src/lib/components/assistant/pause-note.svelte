<script lang="ts">
import type { AssistantPause } from "@vendeya/types";
import { Note } from "@risinghq/ui/svelte/elements";
import { formatDay } from "#lib/utils/formatters.js";
import { SUPPORT } from "#lib/utils/support.js";

type Props = {
  pause: AssistantPause;
  /** The day the month's replies start again, YYYY-MM-DD. */
  renewsOn: string;
};

let { pause, renewsOn }: Props = $props();
</script>

{#if pause === "ai_replies_used_up"}
	<Note tone="warning" title="Se acabaron las respuestas de este mes">
		El asistente vuelve a contestar el {formatDay(renewsOn)}. Mientras tanto, cada chat pasa a tu equipo.
		Para seguir hoy, escríbenos al {SUPPORT.phoneDisplay} y cambiamos tu plan.
	</Note>
{:else}
	<Note tone="warning" title="El asistente está en pausa hasta mañana">
		Se alcanzó el límite de uso del día. Mientras tanto, cada chat pasa a tu equipo.
	</Note>
{/if}
