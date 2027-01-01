import { MONTHLY_REPLIES } from "@vendeya/types";
import { PLANS } from "./plans.js";

/** What a shop says of itself. The two shares are out of ten. */
export type ShopNumbers = {
  chatsPerDay: number;
  unansweredOfTen: number;
  buyersOfTen: number;
  ticketSoles: number;
};

const DAYS = 30;
/** Replies a sale takes: greeting, price, address, total and payment. */
export const REPLIES_PER_CHAT = 5;

const PLAN_KEYS = ["emprende", "crece", "escala"] as const;

/** Sales lost a month if the unanswered chats bought like the others do. */
export function missedSales(shop: ShopNumbers) {
  const chats = shop.chatsPerDay * DAYS;
  const orders = Math.round(
    (chats * shop.unansweredOfTen * shop.buyersOfTen) / 100,
  );
  const replies = chats * REPLIES_PER_CHAT;
  const index = PLAN_KEYS.findIndex((key) => MONTHLY_REPLIES[key] >= replies);
  const plan = PLANS.at(index)!;

  return {
    orders,
    soles: orders * shop.ticketSoles,
    plan,
    ordersToPay: Math.ceil(plan.soles / shop.ticketSoles),
  };
}
