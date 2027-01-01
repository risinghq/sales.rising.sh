<script lang="ts">
import PlanUsage from "#lib/components/assistant/plan-usage.svelte";
import { USAGE } from "#lib/help/sample-records.js";
import SceneSheet from "../scene-sheet.svelte";
</script>

<SceneSheet title="Plan" section="Administración" icon="card">
	<PlanUsage usage={USAGE} />
</SceneSheet>
