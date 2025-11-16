# Security Headers Templates

## Purpose

This folder is reserved for **HTTP security headers templates**, for example:
- Content-Security-Policy (CSP).
- Strict-Transport-Security (HSTS).
- X-Frame-Options, X-Content-Type-Options, Referrer-Policy.

## Relationship to Code

- Runtime configuration and environment variables live in 
untime/.
- Security headers templates here should be referenced by:
  - Web server configs (NGINX/Ingress).
  - docs/ security guidelines.

## Next Steps

- Add concrete templates per surface/host:
  - WEB-APP_csp.template for app.bthwani.com.
  - WEB-SITE_csp.template for thwani.com.
- Link from web/README.md and governance docs.
