<script lang="ts">
import AssistantTabs from "#lib/components/assistant/assistant-tabs.svelte";
import SettingsForm from "#lib/components/assistant/settings-form.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();
</script>

<Page title="Asistente">
	<AssistantTabs />
	<SettingsForm settings={data.settings} locations={data.locations} canEdit={auth.canEditCatalog} />
</Page>
