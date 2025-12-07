# MRF Endpoints Inventory
## جرد كامل لجميع Endpoints في خدمة MRF

**التاريخ:** 2025-12-07  
**المصدر:** `services/srv-mrf/src/interfaces/controllers/`

---

## 📋 User Endpoints (`MrfUserController`)

### Base Path: `/api/mrf`

| Method | Path | Operation | DTOs | Guards | Description |
|--------|------|-----------|------|--------|-------------|
| POST | `/api/mrf/reports` | `createReport` | `CreateReportDto` | JwtAuthGuard, IdempotencyGuard, RateLimitGuard | Create lost/found report |
| GET | `/api/mrf/reports/:id` | `getReport` | `IdParamDto` | JwtAuthGuard | Get report by ID |
| GET | `/api/mrf/reports` | `listReports` | `ListReportsDto` | JwtAuthGuard | List user's reports |
| GET | `/api/mrf/reports/:id/matches` | `getMatches` | `IdParamDto` | JwtAuthGuard | Get matches for report |
| POST | `/api/mrf/matches/:id/respond` | `respondToMatch` | `IdParamDto`, `RespondMatchDto` | JwtAuthGuard, IdempotencyGuard | Respond to match |
| POST | `/api/mrf/matches/:id/claims` | `createClaim` | `IdParamDto`, `CreateClaimDto` | JwtAuthGuard, IdempotencyGuard | Create claim for match |
| POST | `/api/mrf/matches/:id/messages` | `sendMessage` | `IdParamDto`, `CreateMessageDto` | JwtAuthGuard, IdempotencyGuard, RateLimitGuard | Send chat message |
| GET | `/api/mrf/matches/:id/messages` | `listMessages` | `IdParamDto`, `ListMessagesDto` | JwtAuthGuard | List chat messages |

**Total:** 8 endpoints

---

## 📋 Admin Endpoints (`MrfAdminController`)

### Base Path: `/api/mrf/admin`

| Method | Path | Operation | DTOs | Guards | Description |
|--------|------|-----------|------|--------|-------------|
| GET | `/api/mrf/admin/reports` | `listAllReports` | `ListReportsDto` | JwtAuthGuard, RolesGuard (admin) | List all reports (admin) |
| GET | `/api/mrf/admin/reports/:id` | `getReportDetails` | `IdParamDto` | JwtAuthGuard, RolesGuard (admin) | Get report details (admin) |
| POST | `/api/mrf/admin/reports/:id/status` | `updateReportStatus` | `IdParamDto`, `UpdateReportStatusDto` | JwtAuthGuard, RolesGuard, IdempotencyGuard, StepUpGuard | Update report status |
| GET | `/api/mrf/admin/claims` | `listAllClaims` | Query: `status?` | JwtAuthGuard, RolesGuard (admin) | List all claims (admin) |
| GET | `/api/mrf/admin/claims/:id` | `getClaimDetails` | `IdParamDto` | JwtAuthGuard, RolesGuard (admin) | Get claim details (admin) |
| POST | `/api/mrf/admin/claims/:id/approve` | `approveClaim` | `IdParamDto` | JwtAuthGuard, RolesGuard, IdempotencyGuard, StepUpGuard | Approve claim |
| POST | `/api/mrf/admin/claims/:id/reject` | `rejectClaim` | `IdParamDto`, `RejectClaimDto` | JwtAuthGuard, RolesGuard, IdempotencyGuard, StepUpGuard | Reject claim |

**Total:** 7 endpoints

---

## 📋 Support Endpoints (`MrfSupportController`)

### Base Path: `/api/mrf/support`

| Method | Path | Operation | DTOs | Guards | Description |
|--------|------|-----------|------|--------|-------------|
| GET | `/api/mrf/support/reports` | `listReports` | `ListReportsDto` | JwtAuthGuard, RolesGuard (support) | List all reports (support) |
| GET | `/api/mrf/support/reports/:id` | `getReport` | `IdParamDto` | JwtAuthGuard, RolesGuard (support) | Get report (support) |
| GET | `/api/mrf/support/matches/:id` | `getMatch` | `IdParamDto` | JwtAuthGuard, RolesGuard (support) | Get match (support) |
| GET | `/api/mrf/support/claims/:id` | `getClaim` | `IdParamDto` | JwtAuthGuard, RolesGuard (support) | Get claim (support) |

**Total:** 4 endpoints

---

## 📋 Health Endpoints (`MrfHealthController`)

### Base Path: `/api/mrf`

| Method | Path | Operation | Description |
|--------|------|-----------|-------------|
| GET | `/api/mrf/health` | `health` | Service health probe |

**Total:** 1 endpoint

---

## 📊 الإجمالي

- **User Endpoints:** 8
- **Admin Endpoints:** 7
- **Support Endpoints:** 4
- **Health Endpoints:** 1
- **Total:** 20 endpoints

---

## 🔍 DTOs المستخدمة

### Reports
- `CreateReportDto`
- `ListReportsDto`
- `UpdateReportStatusDto`
- `IdParamDto`

### Matches
- `RespondMatchDto`
- `CreateMatchDto` (implied)

### Claims
- `CreateClaimDto`
- `RejectClaimDto`

### Chat
- `CreateMessageDto`
- `ListMessagesDto`

### Common
- `IdParamDto`
- `PaginationDto` (implied)

---

## 🛡️ Guards المستخدمة

- `JwtAuthGuard` - Authentication
- `IdempotencyGuard` - Idempotency
- `RateLimitGuard` - Rate limiting
- `RolesGuard` - Role-based access
- `StepUpGuard` - Step-up authentication
- `PiiMaskInterceptor` - PII masking (global on UserController)

---

**آخر تحديث:** 2025-12-07
