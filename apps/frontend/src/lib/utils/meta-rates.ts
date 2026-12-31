/** Meta's rate card in soles for customers in Peru, effective 2026-10-01. */
export const META_RATES_URL =
  "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing";

/** A reply inside the 24 hours after the customer's last message. */
export const REPLY_RATE = 0.0998;

/** A campaign message, which Meta calls marketing. */
export const PROMOTION_RATE = 0.2339;

/** Replies Meta gives each number every month. */
export const FREE_REPLIES = 1000;

export function replyCost(replies: number) {
  return Math.max(0, replies - FREE_REPLIES) * REPLY_RATE;
}
