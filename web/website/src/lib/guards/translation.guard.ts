/**
 * Translation Guards
 * Guards for translation keys validation
 */

/**
 * Guard to check if translation key exists
 */
export function isValidTranslationKey(
  key: string,
  messages: Record<string, unknown> | null | undefined,
): boolean {
  if (!messages || !key) {
    return false;
  }

  const keys = key.split('.');
  let current: unknown = messages;

  for (const k of keys) {
    if (current && typeof current === 'object' && k in current) {
      current = (current as Record<string, unknown>)[k];
    } else {
      return false;
    }
  }

  return typeof current === 'string' || typeof current === 'number';
}

/**
 * Guard to safely get translation value
 */
export function safeGetTranslation(
  key: string,
  messages: Record<string, unknown> | null | undefined,
  fallback: string = '',
): string {
  if (!isValidTranslationKey(key, messages)) {
    console.warn(`Translation key not found: ${key}`);
    return fallback || key;
  }

  const keys = key.split('.');
  let current: unknown = messages;

  for (const k of keys) {
    if (current && typeof current === 'object') {
      current = (current as Record<string, unknown>)[k];
    } else {
      return fallback || key;
    }
  }

  return String(current || fallback || key);
}
