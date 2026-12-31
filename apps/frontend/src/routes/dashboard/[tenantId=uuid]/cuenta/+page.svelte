<script lang="ts">
import AccessTokens from "#lib/components/account/access-tokens.svelte";
import PasswordForm from "#lib/components/account/password-form.svelte";
import ProfileForm from "#lib/components/account/profile-form.svelte";
import PushAlerts from "#lib/components/account/push-alerts.svelte";
import Page from "#lib/components/shared/page.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<Page width="narrow" title="Mi cuenta" note={data.profile.email}>
	<div class="sections">
		<ProfileForm profile={data.profile} />
		<PushAlerts />
		<PasswordForm email={data.profile.email} />
		<AccessTokens tokens={data.tokens} />
	</div>
</Page>

<style>
	.sections {
		display: grid;
		gap: var(--space-12);
	}
</style>
