# External Integration TRACE Entries - Approved Exceptions

This document lists TRACE entries for external system integrations.

**Total External Exceptions:** 67

## Justification

These TRACE entries monitor integrations with external systems and services:

- Third-party API calls
- Webhook communications
- External service integrations
- Cross-system data flows

These are valid monitoring points but may not have corresponding internal OAS operations.

## Review Status

These entries should be reviewed with integration teams to confirm:
1. External system is still active
2. Integration is properly documented
3. Monitoring is still valuable

## Exception List

| OperationId | Surface | SourceType | Integration Type |
|-------------|---------|------------|------------------|
| ops_dls_inbound_messages_webhook |  | CSV | Webhook |
| dls_inbound_messages_webhook |  | CSV | Webhook |
| dls_partner_inbound_status_webhook |  | CSV | Webhook |
| gov_security_integrations_get |  | CSV | Integration |
| gov_security_integration_detail_get |  | CSV | Integration |
| gov_security_integration_update |  | CSV | Integration |
| gov_security_webhooks_get |  | CSV | Webhook |
| gov_security_integrations_update |  | CSV | Integration |
| gov_security_integrations_detail_get |  | CSV | Integration |
| mktInboundSmsWebhook |  | CSV | Webhook |
| mktInboundWaWebhook |  | CSV | Webhook |
| mktFacebookIntegrationManage |  | CSV | Integration |
| ops_dls_inbound_messages_webhook |  | CSV | Webhook |
| portalIntegrationsApi |  | CSV | Integration |
| portalIntegrationsWebhooks |  | CSV | Webhook |
| portalIntegrationsThirdParty |  | CSV | Integration |
| websiteIntegrationsManagement |  | CSV | Integration |
| mktInboundSmsWebhook |  | CSV | Webhook |
| mktInboundWaWebhook |  | CSV | Webhook |
| ops_dls_inbound_messages_webhook |  | CSV | Webhook |
| hr_payroll_status_webhook |  | CSV | Webhook |
| services_wlt_webhooks_get |  | CSV | Webhook |
| services_wlt_webhooks_patch |  | CSV | Webhook |
| crm_support_inbound_webhook |  | CSV | Webhook |
| services_wlt_webhooks_get |  | CSV | Webhook |
| services_wlt_webhooks_patch |  | CSV | Webhook |
| crm_support_inbound_webhook |  | CSV | Webhook |
| hr_payroll_status_webhook | DASH-HR | CSV | Webhook |
| gov_security_integrations_get | DASH-GOV-PLATFORM | CSV | Integration |
| gov_security_integration_detail_get | DASH-GOV-PLATFORM | CSV | Integration |
| gov_security_integration_update | DASH-GOV-PLATFORM | CSV | Integration |
| gov_security_webhooks_get | DASH-GOV-PLATFORM | CSV | Webhook |
| gov_security_integrations_update | DASH-GOV-PLATFORM | CSV | Integration |
| gov_security_integrations_detail_get | DASH-GOV-PLATFORM | CSV | Integration |
| mktInboundSmsWebhook | DASH-MKT | CSV | Webhook |
| mktInboundWaWebhook | DASH-MKT | CSV | Webhook |
| mktFacebookIntegrationManage | DASH-MKT | CSV | Integration |
| ops_dls_inbound_messages_webhook | DASH-OPS | CSV | Webhook |
| portalIntegrationsApi | portal-partner | CSV | Integration |
| portalIntegrationsWebhooks | portal-partner | CSV | Webhook |
| portalIntegrationsThirdParty | portal-partner | CSV | Integration |
| websiteIntegrationsManagement | website | CSV | Integration |
| services_wlt_webhooks_get |  | CSV | Webhook |
| services_wlt_webhooks_patch |  | CSV | Webhook |
| crm_support_inbound_webhook |  | CSV | Webhook |
| hr_payroll_status_webhook | DASH-HR | CSV | Webhook |
| gov_security_integrations_get | DASH-GOV-PLATFORM | CSV | Integration |
| gov_security_integration_detail_get | DASH-GOV-PLATFORM | CSV | Integration |
| gov_security_integration_update | DASH-GOV-PLATFORM | CSV | Integration |
| gov_security_webhooks_get | DASH-GOV-PLATFORM | CSV | Webhook |
| gov_security_integrations_update | DASH-GOV-PLATFORM | CSV | Integration |
| gov_security_integrations_detail_get | DASH-GOV-PLATFORM | CSV | Integration |
| mktInboundSmsWebhook | DASH-MKT | CSV | Webhook |
| mktInboundWaWebhook | DASH-MKT | CSV | Webhook |
| mktFacebookIntegrationManage | DASH-MKT | CSV | Integration |
| ops_dls_inbound_messages_webhook | DASH-OPS | CSV | Webhook |
| portalIntegrationsApi | portal-partner | CSV | Integration |
| portalIntegrationsWebhooks | portal-partner | CSV | Webhook |
| portalIntegrationsThirdParty | portal-partner | CSV | Integration |
| websiteIntegrationsManagement | website | CSV | Integration |
| crm_inbound_webhook | system:api | REPORT_MAPPING | Webhook |
| fleet_inbound_location_webhook | system:api | REPORT_MAPPING | Webhook |
| partner_inbound_messages_webhook | app-partner:dashboard | REPORT_MAPPING | Webhook |
| ssot_inbound_webhook | system:api | REPORT_MAPPING | Webhook |
| qa_ci_webhook_receive | system:api | REPORT_MAPPING | Webhook |
| wlt_providers_webhook | app-user:wlt/wallet | REPORT_MAPPING | Webhook |
| TODO_OP_FOR_DASH_HR_PAYROLL_WEBHOOK | dash-hr:employees/list | SYNCHRONIZATION | Webhook |
