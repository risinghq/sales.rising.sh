import type { UserRole } from "@vendeya/types";

export type Member = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  is_active: 0 | 1;
  is_platform_operator: 0 | 1;
  created_at: number;
};

export type Invitation = {
  id: string;
  email: string;
  role: UserRole;
  expires_at: number;
};

/** A WhatsApp number or an Instagram account customers write to. */
export type ChannelAccount = {
  id: string;
  channel_type: "whatsapp" | "instagram" | "simulator";
  phone_number_id: string;
  display_phone_number: string | null;
  label: string | null;
  status: "active" | "pending" | "disabled";
  has_access_token: boolean;
  has_app_secret: boolean;
  /** `signup` when the business connected it in Meta's dialog. */
  connection: "manual" | "signup";
  verify_token: string | null;
  webhook_url: string;
};

/** What `GET /api/admin/settings` answers: every value is text. */
export type BusinessSettings = Record<string, string | undefined>;
