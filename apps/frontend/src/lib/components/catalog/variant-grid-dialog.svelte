<script lang="ts">
import type { ProductVariant } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import {
  type BusinessKindProfile,
  splitValues,
  variantNames,
} from "#lib/catalog/business-kinds.js";
import { priceBody, priceProblems } from "#lib/catalog/variant-form.js";
import { fetchApi } from "#lib/utils/api.js";
import { pluralize } from "#lib/utils/formatters.js";

type Props = {
  open: boolean;
  productId: string;
  /** The variants there are, which are not created again. */
  variants: ProductVariant[];
  /** Names the options this kind of business usually offers. */
  kind: BusinessKindProfile;
};

let { open = $bindable(), productId, variants, kind }: Props = $props();

/** The most variants one go creates, so a typo cannot flood the catalog. */
const LIMIT = 50;

const formId = $props.id();

let axes = $state<{ name: string; text: string }[]>([]);
let prices = $state({ price: "", cost: "" });
let problems = $state<{ values?: string; price?: string; cost?: string }>({});
let created = $state<number | null>(null);

const taken = $derived(
  new Set(variants.map(({ name }) => (name ?? "").trim().toLowerCase())),
);
const names = $derived(
  variantNames(
    axes.map(({ name, text }) => ({ name, values: splitValues(text) })),
  ),
);
const fresh = $derived(names.filter((name) => !taken.has(name.toLowerCase())));
const repeated = $derived(names.length - fresh.length);

$effect.pre(() => {
  if (!open) return;

  untrack(() => {
    axes = usualAxes();
    prices = { price: "", cost: "" };
    problems = {};
  });
});

function usualAxes() {
  const usual = kind.axes.map(({ name, values }) => ({
    name,
    text: values.join(", "),
  }));

  // A second option is always offered: a size often comes in colours too.
  return usual.length < 2 ? [...usual, { name: "", text: "" }] : usual;
}

function valuesProblem() {
  if (fresh.length === 0) return "Escribe al menos una opción nueva";
  if (fresh.length > LIMIT)
    return `Son ${fresh.length} variantes. El máximo es ${LIMIT} a la vez.`;
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (created !== null) return;

  const values = valuesProblem();
  problems = { ...priceProblems(prices), ...(values && { values }) };
  if (Object.keys(problems).length > 0) return;

  // The list of new names shrinks as they are saved, so it is read once.
  const wanted = [...fresh];
  created = 0;
  try {
    // One at a time, so a failure leaves a clear count of what was made.
    for (const name of wanted) {
      await fetchApi(`/api/catalog/products/${productId}/variants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, ...priceBody(prices) }),
      });
      created += 1;
    }
    toast.success(
      `${created} ${pluralize(created, "variante agregada", "variantes agregadas")}`,
    );
    open = false;
  } catch {
    toast.error(
      `Se agregaron ${created} de ${wanted.length} variantes. Vuelve a intentarlo con las que faltan.`,
    );
  } finally {
    await invalidateAll();
    created = null;
  }
}
</script>

<Dialog
	bind:open
	title="Agregar varias variantes"
	description="Separa las opciones con comas. Se crea una variante por combinación, todas con el mismo precio."
	closeOnOutsidePress={false}
>
	<form id={formId} onsubmit={save} novalidate>
		{#each axes as axis, index (index)}
			<div class="axis">
				<TextField label="Opción {index + 1}" bind:value={axis.name} placeholder={index === 0 ? "Talla" : "Color"} autocomplete="off" />
				<TextField
					label="Valores"
					bind:value={axis.text}
					error={index === 0 ? problems.values : undefined}
					placeholder={index === 0 ? "S, M, L" : "Rojo, Negro"}
					autocomplete="off"
				/>
			</div>
		{/each}
		<div class="pair">
			<TextField label="Precio (S/)" bind:value={prices.price} error={problems.price} inputmode="decimal" placeholder="49.90" autocomplete="off" />
			<TextField label="Costo (opcional)" bind:value={prices.cost} error={problems.cost} inputmode="decimal" placeholder="21.00" autocomplete="off" />
		</div>

		{#if names.length > 0}
			<p>
				<span class="fresh">{fresh.join(", ") || "Todas ya existen"}</span>
				{#if repeated > 0 && fresh.length > 0}
					({repeated} {pluralize(repeated, "ya existe", "ya existen")})
				{/if}
			</p>
		{/if}
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={created !== null} pendingLabel="Creando {created ?? 0} de {fresh.length}">
			{fresh.length > 0 ? `Crear ${fresh.length} ${pluralize(fresh.length, "variante", "variantes")}` : "Crear variantes"}
		</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}

	.axis {
		display: grid;
		grid-template-columns: 1fr 2fr;
		gap: var(--space-4);
	}

	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-4);
	}

	p {
		max-height: 6rem;
		overflow-y: auto;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.fresh {
		color: var(--fg);
	}
</style>
