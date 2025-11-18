workspace "BCCX Portable" "لوحات قيادة محمولة ومحايدة" {
  model {
    user_marketer = person "Marketing User" "يدير السمات، المحتوى، الحملات"
    user_ops = person "Ops Manager" "يدير التشغيل اليومي"
    user_fin = person "Finance Officer" "تسويات ومدفوعات"
    user_support = person "Support Agent" "تذاكر ودعم"
    user_dev = person "Developer/QA" "جودة وواجهات"

    system bccx "Command Center (Portable)" "لوحات محمولة محايدة"

    user_marketer -> bccx "استخدام"
    user_ops -> bccx "استخدام"
    user_fin -> bccx "استخدام"
    user_support -> bccx "استخدام"
    user_dev -> bccx "استخدام"

    container ui "Admin UI" "Web" "لوحة الويب" 
    container api "Admin API" "HTTP+JSON" "واجهات إدارية محايدة"
    container auth "Auth Server" "OIDC" "هوية ومصادقة"
    container rbac "RBAC/ABAC Service" "Policy Engine" "سماحيات وسياقات"
    container param "ParamSpec Service" "Config as Data" "تعريف معاملات وأيقونات"
    container vars "Runtime Variables" "Key/Value Store" "VAR_*"
    container audit "Audit Service" "Append-only" "أثر تدقيقي"
    container events "Event Bus" "Pub/Sub" "حوادث وتغييرات"
    container obs "Observability" "Metrics/Logs/Traces" "قياس ومراقبة"
    container adapters "Integration Adapters" "Ports & Adapters" "دفع/خرائط/قنوات/مزودات"
    container store "Operational Store" "DB" "بيانات تشغيلية للّوحات"
    container astore "Audit Store" "WORM DB" "سجل تدقيقي"
    container cstore "Config Store" "KV/Doc" "ParamSpec/VAR/Flags"

    bccx -> ui "واجهة"
    ui -> api "REST/WebSocket"
    api -> auth "تحقق" 
    api -> rbac "تفويض"
    api -> param "CRUD ParamSpec"
    api -> vars "قراءة/كتابة"
    api -> audit "تسجيل"
    api -> events "نشر أحداث"
    api -> adapters "استدعاء موصلات"
    api -> store "قراءة/كتابة"
    audit -> astore "تخزين"
    param -> cstore "تخزين"
    vars -> cstore "تخزين"
    obs <- api "قياس"
    obs <- adapters "قياس"
    obs <- ui "مقاييس UX"

    container ui_omni "Omni-Inspector" "Module" "بطاقة موحّدة للكيانات"
    container ui_mkt "Marketing OS UI" "Module" "Theme/Content/Campaigns"
    container ui_fin "Finance OS UI" "Module" "Ledger/Payouts"
    container ui_ops "Ops Center UI" "Module" "Queues/Map/Incidents"
    container ui_crm "CRM OS UI" "Module" "Tickets/Conversations"

    ui -> ui_omni "تضمين"
    ui -> ui_mkt "تضمين"
    ui -> ui_fin "تضمين"
    ui -> ui_ops "تضمين"
    ui -> ui_crm "تضمين"
  }

  views {
    systemContext bccx "context" {
      include *
      autoLayout lr
    }
    container bccx "containers" {
      include *
      autoLayout lr
    }
    styles {
      element "Person" { background #084 }
      element "Container" { background #036 }
      element "Software System" { background #048 }
    }
  }
}
