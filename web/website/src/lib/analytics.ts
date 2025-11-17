/**
 * Analytics utilities for Website
 * Using Plausible (privacy-focused, GDPR compliant)
 */

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, unknown> }) => void;
  }
}

/**
 * Track custom event
 */
export function trackEvent(eventName: string, props?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.plausible) {
    window.plausible(eventName, { props });
  }
}

/**
 * Track service click (conversion tracking)
 */
export function trackServiceClick(service: string) {
  trackEvent('site.service_click', { service, source: 'website' });
}

/**
 * Track CTA click
 */
export function trackCTAClick(cta: string, location: string) {
  trackEvent('cta_click', { cta, location });
}

