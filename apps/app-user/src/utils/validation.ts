import { colors } from '../../../lib/tokens';

/**
 * Validation Utilities
 */

export const validatePhoneNumber = (phone: string): boolean => {
  // Yemen phone number format: +967XXXXXXXXX or 0XXXXXXXXX
  const phoneRegex = /^(\+967|0)?[7][0-9]{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const validateVerificationCode = (code: string): boolean => {
  return /^\d{6}$/.test(code);
};

export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');

  // Format as +967XXXXXXXXX
  if (digits.startsWith('967')) {
    return `+${digits}`;
  }

  if (digits.startsWith('0')) {
    return `+967${digits.substring(1)}`;
  }

  if (digits.length === 9) {
    return `+967${digits}`;
  }

  return phone;
};
