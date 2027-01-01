<script lang="ts">
import type { UserRole } from "@vendeya/types";
import InviteFields from "#lib/components/admin/invite-fields.svelte";
import SceneWindow from "../scene-window.svelte";

let email = $state("lucia@tiendaaurora.pe");
let role = $state<UserRole>("sales_agent");
</script>

<SceneWindow
	title="Invitar al equipo"
	description="Te damos un enlace para que se lo envíes a la persona."
	confirm="Crear enlace"
>
	<InviteFields bind:email bind:role />
</SceneWindow>
