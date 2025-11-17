/**
 * Analytics utilities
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
 * Track page view
 */
export function trackPageView(path: string) {
  if (typeof window !== 'undefined' && window.plausible) {
    window.plausible('pageview', { props: { path } });
  }
}

/**
 * Track service click
 */
export function trackServiceClick(service: string, source: string = 'webapp') {
  trackEvent('service_click', { service, source });
}

/**
 * Track order creation
 */
export function trackOrderCreated(orderId: string, service: string, total: number) {
  trackEvent('order_created', { orderId, service, total });
}

