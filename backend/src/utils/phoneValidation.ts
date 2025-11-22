// Phone validation utilities

export function validatePhoneNumber(phone: string): boolean {
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phone);
}

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (!cleaned.startsWith('+')) {
    return '+' + cleaned;
  }
  return cleaned;
}

export function maskPhoneNumber(phone: string): string {
  if (phone.length < 8) return phone;
  const start = phone.slice(0, 3);
  const end = phone.slice(-4);
  const masked = '*'.repeat(phone.length - 7);
  return `${start}${masked}${end}`;
}

