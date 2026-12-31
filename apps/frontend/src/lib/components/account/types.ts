/** The signed-in person, as `/api/auth/me` answers it. */
export type Profile = {
  email: string;
  name: string;
  phoneNumber: string | null;
};

/** A token the person created. Its secret is only in the answer that made it. */
export type ApiToken = {
  id: string;
  name: string;
  created_at: number;
  last_used_at: number | null;
  expires_at: number;
};
