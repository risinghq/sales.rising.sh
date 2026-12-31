<script lang="ts">
import AddBusiness from "#lib/components/platform/add-business.svelte";
import BusinessList from "#lib/components/platform/business-list.svelte";
import Page from "#lib/components/shared/page.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<Page title="Negocios">
	{#snippet actions()}<AddBusiness />{/snippet}

	<BusinessList businesses={data.tenants} />
</Page>
