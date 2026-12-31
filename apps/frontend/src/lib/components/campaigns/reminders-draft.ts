import type { ReminderSettings } from "@vendeya/types";

export type RemindersDraft = {
  cart: { enabled: boolean; hours: number | null; templateId: string | null };
  inactive: {
    enabled: boolean;
    days: number | null;
    templateId: string | null;
  };
  minDays: number | null;
};

export type RemindersProblems = {
  cartHours?: string;
  cartTemplate?: string;
  inactiveDays?: string;
  inactiveTemplate?: string;
  minDays?: string;
};

export const LIMITS = { hours: 720, days: 3650, minDays: 90 };

export const draftOf = (settings: ReminderSettings): RemindersDraft => ({
  cart: {
    enabled: settings.abandoned_cart.enabled,
    hours: settings.abandoned_cart.hours,
    templateId: settings.abandoned_cart.template_id,
  },
  inactive: {
    enabled: settings.inactive.enabled,
    days: settings.inactive.days,
    templateId: settings.inactive.template_id,
  },
  minDays: settings.marketing_min_interval_days,
});

const isWithin = (value: number | null, limit: number) =>
  value !== null && value >= 1 && value <= limit;

/** The numbers are saved even while a reminder is off, so they always count. */
export function remindersProblems({
  cart,
  inactive,
  minDays,
}: RemindersDraft): RemindersProblems {
  const problems: RemindersProblems = {};

  if (!isWithin(cart.hours, LIMITS.hours))
    problems.cartHours = `Escribe entre 1 y ${LIMITS.hours} horas`;
  if (cart.enabled && !cart.templateId)
    problems.cartTemplate = "Elige una plantilla";
  if (!isWithin(inactive.days, LIMITS.days))
    problems.inactiveDays = `Escribe entre 1 y ${LIMITS.days} días`;
  if (inactive.enabled && !inactive.templateId)
    problems.inactiveTemplate = "Elige una plantilla";
  if (!isWithin(minDays, LIMITS.minDays))
    problems.minDays = `Escribe entre 1 y ${LIMITS.minDays} días`;

  return problems;
}

export const remindersBody = ({ cart, inactive, minDays }: RemindersDraft) => ({
  abandoned_cart: {
    enabled: cart.enabled,
    hours: cart.hours,
    template_id: cart.templateId,
  },
  inactive: {
    enabled: inactive.enabled,
    days: inactive.days,
    template_id: inactive.templateId,
  },
  marketing_min_interval_days: minDays,
});
