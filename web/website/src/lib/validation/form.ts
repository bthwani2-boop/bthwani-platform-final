/**
 * Form Validation Guards
 * Guards for form validation in join pages
 */

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

/**
 * Email validation guard
 */
export function validateEmail(email: string): boolean {
  if (!email || email.trim() === '') {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Phone validation guard (Yemen format)
 */
export function validatePhone(phone: string): boolean {
  if (!phone || phone.trim() === '') {
    return false;
  }
  // Yemen phone format: +967XXXXXXXXX or 0XXXXXXXXX
  const phoneRegex = /^(\+967|0)[0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Name validation guard
 */
export function validateName(name: string): boolean {
  if (!name || name.trim() === '') {
    return false;
  }
  // At least 2 characters, allow Arabic and English letters
  return name.trim().length >= 2;
}

/**
 * Message validation guard (optional field)
 */
export function validateMessage(message: string | undefined): boolean {
  if (!message) {
    return true; // Optional field
  }
  // Max 1000 characters
  return message.trim().length <= 1000;
}

/**
 * File validation guard (for CV uploads)
 */
export function validateFile(file: File | null | undefined): { isValid: boolean; error?: string } {
  if (!file) {
    return { isValid: false, error: 'File is required' };
  }

  // Check file type (PDF only)
  if (file.type !== 'application/pdf') {
    return { isValid: false, error: 'Only PDF files are allowed' };
  }

  // Check file size (max 5MB)
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return { isValid: false, error: 'File size must be less than 5MB' };
  }

  return { isValid: true };
}

/**
 * Complete form validation guard
 */
export function validateJoinForm(data: {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  file?: File | null;
}): ValidationResult {
  const errors: ValidationError[] = [];

  // Name validation
  if (!validateName(data.name || '')) {
    errors.push({
      field: 'name',
      message: 'Name is required and must be at least 2 characters',
    });
  }

  // Email validation
  if (!validateEmail(data.email || '')) {
    errors.push({
      field: 'email',
      message: 'Valid email is required',
    });
  }

  // Phone validation
  if (!validatePhone(data.phone || '')) {
    errors.push({
      field: 'phone',
      message: 'Valid phone number is required (Yemen format)',
    });
  }

  // Message validation (optional)
  if (!validateMessage(data.message)) {
    errors.push({
      field: 'message',
      message: 'Message must be less than 1000 characters',
    });
  }

  // File validation (if provided)
  if (data.file) {
    const fileValidation = validateFile(data.file);
    if (!fileValidation.isValid) {
      errors.push({
        field: 'file',
        message: fileValidation.error || 'Invalid file',
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
