export const ADMIN_EMAIL = "afoluxhomes@gmail.com";

export function isAdminEmail(email?: string | null) {
  return typeof email === "string" && email.trim().toLowerCase() === ADMIN_EMAIL;
}
