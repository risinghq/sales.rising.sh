import type { MemberRefusal } from "@vendeya/types";
import { ApiError } from "#lib/utils/api.js";

const REFUSALS: Record<MemberRefusal, string> = {
  own_access: "Tu propio acceso lo cambia otro administrador",
  other_businesses:
    "Esta cuenta también trabaja en otro negocio, así que solo su dueño puede cambiarla",
  platform_operator: "Esta cuenta es del equipo de VendeYa",
};

/** Why the API refused a change to a member, or `otherwise` when it failed. */
export function memberProblem(error: unknown, otherwise: string): string {
  const code = error instanceof ApiError ? error.code : undefined;
  return REFUSALS[code as MemberRefusal] ?? otherwise;
}
