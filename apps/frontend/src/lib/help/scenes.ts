import type { Component } from "svelte";

/** The live parts of the panel a guide can show. Each loads with its guide. */
const SCENES = {
  "connect-whatsapp": () =>
    import("#lib/components/help/scenes/connect-whatsapp.svelte"),
  "import-products": () =>
    import("#lib/components/help/scenes/import-products.svelte"),
  "new-product": () => import("#lib/components/help/scenes/new-product.svelte"),
  catalog: () => import("#lib/components/help/scenes/catalog.svelte"),
  assistant: () => import("#lib/components/help/scenes/assistant.svelte"),
  "chat-waiting": () =>
    import("#lib/components/help/scenes/chat-waiting.svelte"),
  "chat-assistant": () =>
    import("#lib/components/help/scenes/chat-assistant.svelte"),
  orders: () => import("#lib/components/help/scenes/orders.svelte"),
  order: () => import("#lib/components/help/scenes/order.svelte"),
  "payment-methods": () =>
    import("#lib/components/help/scenes/payment-methods.svelte"),
  payment: () => import("#lib/components/help/scenes/payment.svelte"),
  movement: () => import("#lib/components/help/scenes/movement.svelte"),
  "new-promotion": () =>
    import("#lib/components/help/scenes/new-promotion.svelte"),
  promotions: () => import("#lib/components/help/scenes/promotions.svelte"),
  "new-template": () =>
    import("#lib/components/help/scenes/new-template.svelte"),
  invite: () => import("#lib/components/help/scenes/invite.svelte"),
  plan: () => import("#lib/components/help/scenes/plan.svelte"),
} satisfies Record<string, () => Promise<{ default: Component }>>;

export type SceneName = keyof typeof SCENES;

export type LoadedScenes = Partial<Record<SceneName, Component>>;

export async function loadScenes(names: SceneName[]): Promise<LoadedScenes> {
  const loaded = await Promise.all(
    names.map(async (name) => [name, (await SCENES[name]()).default]),
  );

  return Object.fromEntries(loaded);
}
