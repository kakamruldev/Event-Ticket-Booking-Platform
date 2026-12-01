export type Role = "admin" | "agent" | "user";
export const USER_ROLE = {
  admin: "admin",
  user: "user",
  agent: "agent",
} as const;