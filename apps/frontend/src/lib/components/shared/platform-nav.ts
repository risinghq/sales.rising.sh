import type { NavItem } from "./navigation.js";

/** The pages of VendeYa's own staff, in the sidebar and the phone's tabs. */
export const PLATFORM_NAV: NavItem[] = [
  { href: "/dashboard/negocios", label: "Negocios", icon: "building" },
  { href: "/dashboard/reports", label: "Reportes", icon: "chart" },
  { href: "/dashboard/historial", label: "Historial", icon: "activity" },
  { href: "/dashboard/providers", label: "Crédito", icon: "card" },
  { href: "/dashboard/ajustes", label: "Ajustes", icon: "sliders" },
];
