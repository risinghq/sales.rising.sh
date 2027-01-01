import { error } from "@sveltejs/kit";
import { GUIDES } from "#lib/help/guides.js";
import { loadScenes } from "#lib/help/scenes.js";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ params }) => {
  const place = GUIDES.findIndex(({ slug }) => slug === params.guia);
  const guide = GUIDES[place];
  if (!guide) error(404, "No tenemos esa guía");

  const pictures = guide.steps.flatMap(({ picture }) => picture ?? []);
  const scenes = await loadScenes(pictures.map(({ name }) => name));

  return {
    guide,
    scenes,
    previous: GUIDES[place - 1],
    next: GUIDES[place + 1],
  };
};
