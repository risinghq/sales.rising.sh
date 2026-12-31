<script lang="ts">
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge, EmptyState } from "@risinghq/ui/svelte/elements";
import AdminTabs from "#lib/components/admin/admin-tabs.svelte";
import InviteMember from "#lib/components/admin/invite-member.svelte";
import PendingInvitations from "#lib/components/admin/pending-invitations.svelte";
import type { Member } from "#lib/components/admin/types.js";
import Page from "#lib/components/shared/page.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatDate } from "#lib/utils/formatters.js";
import { roleLabel } from "#lib/utils/roles.js";
import { searchable } from "#lib/utils/search-text.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const columns: Column<Member>[] = [
  {
    key: "name",
    header: "Nombre",
    line: 1,
    cell: nameCell,
    sort: (a, b) => a.name.localeCompare(b.name, "es"),
  },
  { key: "email", header: "Correo", line: 2 },
  { key: "role", header: "Rol", line: 1, align: "end", cell: roleCell },
  {
    key: "created_at",
    header: "Desde",
    align: "end",
    cell: sinceCell,
    sort: true,
  },
];

const matches = ({ name, email }: Member, query: string) =>
  searchable(`${name} ${email}`).includes(searchable(query.trim()));
</script>

{#snippet actions()}<InviteMember />{/snippet}

<Page icon="sliders" title="Administración" {actions}>
	<AdminTabs />

	<div class="parts">
		<DataTable
			label="Equipo"
			rows={data.members}
			{columns}
			rowKey={(member) => member.id}
			rowHref={(member) => businessPath(`/admin/users/${member.id}`)}
			search={matches}
			searchPlaceholder="Buscar por nombre o correo"
			pageSize={25}
			stack
			{empty}
		/>

		{#if data.invitations.length > 0}
			<PendingInvitations invitations={data.invitations} />
		{/if}
	</div>
</Page>

{#snippet nameCell({ id, name, is_active }: Member)}
	{name}
	{#if id === data.user.id}<span class="self">(tú)</span>{/if}
	{#if !is_active}<Badge>Sin acceso</Badge>{/if}
{/snippet}

{#snippet roleCell({ role }: Member)}{roleLabel(role)}{/snippet}

{#snippet sinceCell({ created_at }: Member)}{formatDate(created_at)}{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Nadie coincide con “{query}”" description="Prueba con otra parte del nombre o del correo." />
	{:else}
		<EmptyState title="Todavía no hay nadie en el equipo" description="Invita a quien vaya a atender a tus clientes." />
	{/if}
{/snippet}

<style>
	.parts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-12);
	}

	.self {
		color: var(--fg-subtle);
	}
</style>
