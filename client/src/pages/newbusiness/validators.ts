// src/pages/newbusiness/validators.ts

/**
 * Kenyan phone normalisation — mirrors the backend
 * `normalize_kenyan_phone` in `businesses/serializers.py`.
 *
 * Accepts:
 *   0712345678
 *   0110123456
 *   712345678
 *   110123456
 *   254712345678
 *   +254712345678
 *   +254 712 345 678
 *   0712-345-678
 *   (+254) 712 345 678
 *
 * Returns:
 *   ""              → valid (field is empty / optional)
 *   "+254XXXXXXXXX" → valid, normalised
 *   null            → invalid
 */
export function normalizeKenyanPhone(
  raw: string | null | undefined,
): string | null {
  const value = (raw ?? "").trim();
  if (!value) return "";

  if (value.length > 16) return null;
  if (!/^[0-9 +\-()]+$/.test(value)) return null;

  const digits = value.replace(/\D/g, "");
  let local = digits;

  if (local.startsWith("254") && local.length > 9) {
    local = local.slice(3);
  }
  if (local.startsWith("0")) {
    local = local.slice(1);
  }

  if (local.length !== 9 || !/^[71]/.test(local)) return null;

  return `+254${local}`;
}

/**
 * Basic email shape check. Server does the real validation.
 * Empty string is valid (optional field).
 */
export function isValidEmail(raw: string | null | undefined): boolean {
  const value = (raw ?? "").trim();
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}