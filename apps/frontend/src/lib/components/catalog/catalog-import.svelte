<script lang="ts">
import type { StockLocation } from "@vendeya/types";
import { Button, TextButton } from "@risinghq/ui/svelte/button";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { Badge, Note } from "@risinghq/ui/svelte/elements";
import { FileDrop } from "@risinghq/ui/svelte/file-drop";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import { businessKindProfile } from "#lib/catalog/business-kinds.js";
import { importTemplate } from "#lib/catalog/import-template.js";
import { auth } from "#lib/state/auth.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { pluralize } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";

type Summary = {
  new_products: number;
  new_variants: number;
  updated_variants: number;
  units: number;
};

type PreviewRow = {
  row: number;
  product: string;
  variant: string | null;
  sku: string | null;
  price_cents: number;
  stock: number;
  action: "create" | "update";
};

type Preview = {
  summary: Summary;
  errors: { row: number; message: string }[];
  ignored_columns: string[];
  rows: PreviewRow[];
  locations: StockLocation[];
};

type Props = { open: boolean };

let { open = $bindable(false) }: Props = $props();

let files = $state.raw<File[]>([]);
let preview = $state.raw<Preview | null>(null);
let refusal = $state<string | undefined>();
let locationId = $state<string | null>(null);
let locationProblem = $state<string | undefined>();
let isChecking = $state(false);
let isImporting = $state(false);

const needsLocation = $derived(
  preview !== null && preview.locations.length > 0 && locationId === null,
);
const canImport = $derived(
  preview !== null && preview.errors.length === 0 && preview.rows.length > 0,
);

const columns: Column<PreviewRow>[] = [
  { key: "product", header: "Producto", line: 1, cell: productCell },
  { key: "sku", header: "SKU", line: 2, cell: skuCell },
  {
    key: "price_cents",
    header: "Precio",
    line: 1,
    align: "end",
    cell: priceCell,
  },
  { key: "stock", header: "Stock", align: "end", cell: stockCell },
  { key: "action", header: "Cambio", line: 2, align: "end", cell: actionCell },
];

$effect.pre(() => {
  if (!open) return;

  untrack(() => {
    files = [];
    clearPreview();
  });
});

function clearPreview() {
  preview = null;
  refusal = undefined;
  locationId = null;
  locationProblem = undefined;
}

function downloadTemplate() {
  const profile = businessKindProfile(auth.openTenant?.business_kind);
  const template = new Blob([importTemplate(profile)], {
    type: "text/csv;charset=utf-8",
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(template);
  link.download = "plantilla-productos.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

function upload<T>(path: string, file: File): Promise<T> {
  const form = new FormData();
  form.set("file", file);
  if (locationId) form.set("location_id", locationId);

  return fetchApi<T>(`/api/catalog/import${path}`, {
    method: "POST",
    body: form,
  });
}

function refusalOf(error: unknown, otherwise: string) {
  return error instanceof ApiError && error.status < 500
    ? error.message
    : otherwise;
}

async function check(chosen: File[]) {
  files = chosen;
  clearPreview();

  const file = chosen[0];
  if (!file) return;

  // A second file can be chosen while the first is read: only the latest
  // file's answer counts.
  const isLatest = () => files === chosen;
  isChecking = true;
  try {
    const answer = await upload<Preview>("/preview", file);
    if (isLatest()) preview = answer;
  } catch (error) {
    if (isLatest()) refusal = refusalOf(error, "No se pudo leer el archivo");
  } finally {
    if (isLatest()) isChecking = false;
  }
}

async function confirmImport() {
  const file = files[0];
  if (!file || !canImport) return;

  locationProblem = needsLocation ? "Elige un almacén" : undefined;
  if (locationProblem) return;

  isImporting = true;
  try {
    const done = await upload<Summary>("", file);
    await invalidateAll();
    toast.success(
      `${countOf(done.new_variants, "variante nueva", "variantes nuevas")} y ${countOf(done.updated_variants, "actualizada", "actualizadas")}`,
    );
    open = false;
  } catch (error) {
    toast.error(refusalOf(error, "No se pudo importar"));
  } finally {
    isImporting = false;
  }
}

function countOf(count: number, one: string, many: string) {
  return `${count} ${pluralize(count, one, many)}`;
}

/** What the file does to the catalog, as "2 productos nuevos, 30 unidades". */
function outcomeOf(summary: Summary) {
  const { new_products, new_variants, updated_variants, units } = summary;

  return [
    new_products > 0 &&
      countOf(new_products, "producto nuevo", "productos nuevos"),
    new_variants > 0 &&
      countOf(new_variants, "variante nueva", "variantes nuevas"),
    updated_variants > 0 &&
      countOf(updated_variants, "precio actualizado", "precios actualizados"),
    units > 0 && `${countOf(units, "unidad", "unidades")} al stock`,
  ]
    .filter(Boolean)
    .join(", ");
}
</script>

<Dialog
	bind:open
	title="Importar productos"
	description="Una fila por variante. La primera fila nombra las columnas: al menos Producto y Precio."
	closeOnOutsidePress={false}
	style="width: min(44rem, calc(100% - 2 * var(--page-margin)))"
>
	<div class="steps">
		<p class="template">
			¿Es tu primera vez? <TextButton onclick={downloadTemplate}>Descargar plantilla</TextButton>
		</p>

		<FileDrop
			label="Archivo"
			value={files}
			onValueChange={check}
			accept={[".xlsx", ".xls", ".csv"]}
			hint="Excel (.xlsx, .xls) o CSV"
			error={refusal}
		/>

		{#if isChecking}<p role="status">Revisando el archivo…</p>{/if}

		{#if preview}{@render result(preview)}{/if}
	</div>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		{#if canImport}
			<Button variant="primary" pending={isImporting} onclick={confirmImport}>Importar</Button>
		{/if}
	{/snippet}
</Dialog>

{#snippet result({ summary, errors, rows, locations, ignored_columns }: Preview)}
	{#if errors.length > 0}
		<div class="errors" role="alert">
			<strong>Corrige estas filas y vuelve a subir el archivo</strong>
			<ul>
				{#each errors as { row, message } (`${row} ${message}`)}
					<li>Fila {row}: {message}</li>
				{/each}
			</ul>
		</div>
	{:else if rows.length === 0}
		<Note tone="warning">El archivo no tiene filas con productos.</Note>
	{:else}
		<Note tone="success" title="Listo para importar">{outcomeOf(summary)}.</Note>
	{/if}

	{#if ignored_columns.length > 0}
		<p>Columnas que no se usan: {ignored_columns.join(", ")}.</p>
	{/if}

	{#if rows.length > 0}
		{#if errors.length === 0 && locations.length > 0}
			<Select
				label="Almacén que recibe el stock"
				options={locations.map(({ id, name }) => ({ value: id, label: name }))}
				bind:value={locationId}
				placeholder="Elige un almacén"
				error={locationProblem}
			/>
		{/if}

		<DataTable label="Filas del archivo" {rows} {columns} rowKey={({ row }) => String(row)} pageSize={10} stack />

		{#if summary.updated_variants > 0}
			<p>El stock de una variante que ya existe no cambia: muévelo en Inventario.</p>
		{/if}
	{/if}
{/snippet}

{#snippet productCell({ product, variant }: PreviewRow)}{[product, variant].filter(Boolean).join(" · ")}{/snippet}

{#snippet skuCell({ sku, action }: PreviewRow)}{sku ?? (action === "create" ? "Automático" : "–")}{/snippet}

{#snippet priceCell({ price_cents }: PreviewRow)}S/ {formatCents(price_cents)}{/snippet}

{#snippet stockCell({ action, stock }: PreviewRow)}{action === "create" ? stock : "–"}{/snippet}

{#snippet actionCell({ action }: PreviewRow)}
	{#if action === "create"}
		<Badge tone="success">Nueva</Badge>
	{:else}
		<Badge tone="info">Cambia el precio</Badge>
	{/if}
{/snippet}

<style>
	.steps {
		display: grid;
		gap: var(--space-4);
		min-width: 0;
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.errors {
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius-md);
		background: var(--danger-soft);
		color: var(--danger);
		font-size: var(--text-sm);
	}

	ul {
		max-height: 12rem;
		margin-block-start: var(--space-2);
		padding-inline-start: var(--space-4);
		overflow-y: auto;
		list-style: disc;
	}
</style>
