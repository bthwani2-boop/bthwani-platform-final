# C4 — مستوى الحاويات
```mermaid
graph LR
  UI[Admin UI]
  API[Admin API]
  AUTH[Auth Server]
  RBAC[RBAC/ABAC Service]
  PARAM[ParamSpec Service]
  VARS[Runtime Variables]
  AUDIT[Audit Service]
  EVENTS[Event Bus]
  OBS[Observability]
  ADPT[Integration Adapters]
  STORE[(Operational Store)]
  ASTORE[(Audit Store)]
  CSTORE[(Config Store)]

  UI-->API
  API-->AUTH
  API-->RBAC
  API-->PARAM
  API-->VARS
  API-->AUDIT
  API-->EVENTS
  API-->ADPT
  API-->STORE
  AUDIT-->ASTORE
  PARAM-->CSTORE
  VARS-->CSTORE
  UI-->OBS
  API-->OBS
  ADPT-->OBS
```
