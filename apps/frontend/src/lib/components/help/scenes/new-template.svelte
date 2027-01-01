<script lang="ts">
import { emptyTemplate } from "#lib/components/campaigns/template-draft.js";
import TemplateFields from "#lib/components/campaigns/template-fields.svelte";
import SceneWindow from "../scene-window.svelte";

let draft = $state({
  ...emptyTemplate(),
  name: "Llegó la casaca denim",
  body: "Hola {{1}}, ya llegó la casaca denim en todas las tallas. Responde este mensaje y te separamos la tuya.",
});
</script>

<SceneWindow
	title="Nueva plantilla"
	description="Meta revisa el mensaje antes de que puedas enviarlo."
	confirm="Enviar a revisión"
	width="36rem"
>
	<TemplateFields bind:draft />
</SceneWindow>
