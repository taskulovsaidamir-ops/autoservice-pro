/**
 * Formats an integer price in Uzbek soums (UZS) with space grouping.
 */
export function formatUzs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${new Intl.NumberFormat("ru-RU").format(safe)} сум`;
}

/**
 * Formats user input into standard Uzbekistan phone mask: +998 (XX) XXX-XX-XX.
 */
export function formatUzPhone(input: string): string {
  const digitsOnly = input.replace(/\D/g, "");
  if (!digitsOnly) {
    return "+998 ";
  }

  let local = digitsOnly;
  if (local.startsWith("998")) {
    local = local.slice(3);
  } else if (local.startsWith("8") && local.length > 9) {
    local = local.slice(1);
  }
  local = local.slice(0, 9);

  const p1 = local.slice(0, 2);
  const p2 = local.slice(2, 5);
  const p3 = local.slice(5, 7);
  const p4 = local.slice(7, 9);

  let result = "+998";
  if (p1.length > 0) {
    result += ` (${p1}`;
    if (p1.length === 2) {
      result += ")";
    }
  }
  if (p2.length > 0) {
    result += ` ${p2}`;
  }
  if (p3.length > 0) {
    result += `-${p3}`;
  }
  if (p4.length > 0) {
    result += `-${p4}`;
  }
  return result;
}

/**
 * Validates that a phone string contains full Uzbekistan number (+998 + 9 digits).
 */
export function isValidUzPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return /^998\d{9}$/.test(digits);
}
