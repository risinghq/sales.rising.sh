<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";
import MemberAccess from "#lib/components/admin/member-access.svelte";
import MemberRole from "#lib/components/admin/member-role.svelte";
import RoleRights from "#lib/components/admin/role-rights.svelte";
import Facts from "#lib/components/shared/facts.svelte";
import Page from "#lib/components/shared/page.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatDate } from "#lib/utils/formatters.js";
import { roleLabel } from "#lib/utils/roles.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const member = $derived(data.member);
const isSelf = $derived(member.id === data.user.id);
const isLocked = $derived(
  member.is_platform_operator === 1 && !auth.isPlatformOperator,
);
const facts = $derived([
  { label: "Correo", value: member.email },
  { label: "En VendeYa desde", value: formatDate(member.created_at) },
]);
</script>

<Page title={member.name} back={{ href: businessPath("/admin/users"), label: "Equipo" }} width="narrow">
	<div class="parts">
		<Facts {facts} />

		{#if isSelf}
			<RecordSection title="Rol" summary={roleLabel(member.role)}>
				<p>Es tu cuenta. Tu rol y tu acceso los cambia otro administrador; tu contraseña, en tu cuenta.</p>
				<RoleRights role={member.role} />
			</RecordSection>
			<div><LinkButton href={businessPath("/cuenta")}>Ir a mi cuenta</LinkButton></div>
		{:else}
			<MemberRole {member} />
			<MemberAccess {member} {isLocked} />
		{/if}
	</div>
</Page>

<style>
	.parts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-12);
	}

	p {
		margin-block-end: var(--space-4);
		color: var(--fg-muted);
	}
</style>
