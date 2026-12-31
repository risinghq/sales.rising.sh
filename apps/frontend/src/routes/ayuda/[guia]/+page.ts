import { error } from "@sveltejs/kit";
import { GUIDES } from "#lib/help/guides.js";
import type { PageLoad } from "./$types";

export const load: PageLoad = ({ params }) => {
  const place = GUIDES.findIndex(({ slug }) => slug === params.guia);
  const guide = GUIDES[place];
  if (!guide) error(404, "No tenemos esa guía");

  return { guide, previous: GUIDES[place - 1], next: GUIDES[place + 1] };
};
