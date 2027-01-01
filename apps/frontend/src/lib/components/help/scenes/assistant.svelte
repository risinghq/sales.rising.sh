<script lang="ts">
import SettingsForm from "#lib/components/assistant/settings-form.svelte";
import { ASSISTANT, LOCATIONS } from "#lib/help/sample-records.js";
import SceneSheet from "../scene-sheet.svelte";
</script>

<SceneSheet title="Asistente" icon="bot" isFlush>
	<SettingsForm versions={ASSISTANT} locations={LOCATIONS} canEdit />
</SceneSheet>
