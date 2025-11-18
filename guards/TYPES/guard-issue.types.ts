/**
 * GuardIssue Contract
 * 
 * هذا العقد يحدد بنية كل نتيجة من الحُرّاس
 * يجب أن تلتزم جميع الحراس بهذا العقد
 */

export type GuardSeverity = 
  | 'error_auto_fixable'  // خطأ يمكن للوكيل إصلاحه مباشرة
  | 'error_manual_dec'    // خطأ يحتاج قرار SSoT أو مراجعة بشرية
  | 'warning';            // تحذير لا يمنع الدمج، لكن يُعرض بوضوح

export interface FixRecipe {
  type: 
    | 'replace_in_file' 
    | 'insert_in_file' 
    | 'create_file_from_template' 
    | 'append_csv_row'
    | 'delete_file'
    | 'rename_file';
  
  // تفاصيل الوصفة حسب النوع
  file?: string;
  line?: number;
  column?: number;
  old_string?: string;
  new_string?: string;
  template?: string;
  template_vars?: Record<string, string>;
  csv_file?: string;
  csv_row?: Record<string, string>;
}

export interface GuardIssue {
  // المعرف
  guard_id: string;  // مثال: "G-UI-TOKENS", "G-IDEMPOTENCY"
  
  // الشدة
  severity: GuardSeverity;
  
  // السياق
  service_code?: string;      // DSH, KNZ, AMN, KWD, ...
  surface_type?: string;      // APP-USER, APP-PARTNER, DASH-OPS, WEB-SITE, ...
  screen_id?: string;
  endpoint_id?: string;
  
  // موقع المشكلة
  file: string;
  line?: number;
  column?: number;
  
  // الوصف
  problem: string;            // وصف مختصر (غالبًا إنجليزي)
  explanation_ar: string;     // شرح بالعربية للمشكلة والأثر
  fix_hint_ar: string;       // تلميح إصلاح (ماذا نفعل؟ ولماذا؟)
  
  // الوصفة
  fix_recipe?: FixRecipe;
  
  // الربط
  decision_ref?: string;      // مرجع قرار (DEC-*) إذا كان مرتبطًا بحوكمة
  
  // معلومات إضافية
  metadata?: {
    timestamp?: string;
    agent_id?: string;
    run_id?: string;
  };
}

export interface GuardResult {
  guard_id: string;
  guard_name: string;
  issues: GuardIssue[];
  summary: {
    total: number;
    errors: number;
    warnings: number;
    auto_fixable: number;
    manual_dec: number;
  };
  execution_time_ms: number;
}

export interface AllGuardsResult {
  timestamp: string;
  total_guards: number;
  total_issues: number;
  results: GuardResult[];
  summary: {
    total_issues: number;
    total_errors: number;
    total_warnings: number;
    total_auto_fixable: number;
    total_manual_dec: number;
  };
}

