import type { IconName } from "#lib/components/ui/icon.svelte";

export type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** The path prefix the item stays current under, when not `href`. */
  match?: string;
  /** Current only on `href` itself, not on the pages below it. */
  exact?: boolean;
  /** How much waits for a person behind the item. Nothing shows at zero. */
  count?: number;
};

export type NavSection = { title: string | null; items: NavItem[] };

export function isCurrent(item: NavItem, path: string): boolean {
  if (item.exact) return path === item.href;

  const base = item.match ?? item.href;
  return path === base || path.startsWith(`${base}/`);
}
