// Email validation utilities

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
}

export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export function maskEmail(email: string): string {
  const [localPart, domain] = email.split('@');
  if (!domain) return email;
  
  const maskedLocal = localPart.length > 1 
    ? `${localPart[0]}***` 
    : '***';
  
  return `${maskedLocal}@${domain}`;
}

