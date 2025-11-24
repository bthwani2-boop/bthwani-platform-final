import { Migration } from '@mikro-orm/migrations';

export class Migration20250120000004_CreateCoaSystem extends Migration {
  async up(): Promise<void> {
    // First, ensure the fin schema exists
    this.addSql(`CREATE SCHEMA IF NOT EXISTS fin;`);

    // Insert Chart of Accounts hierarchy
    // Assets (1xxx)
    this.addSql(`
      INSERT INTO fin.ledger_accounts (code, name_ar, name_en, type, parent_id, is_postable, description) VALUES
      ('1000', 'الأصول', 'Assets', 'asset', NULL, false, 'Main Assets Category'),
      ('1100', 'الأصول المتداولة', 'Current Assets', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1000'), false, 'Current Assets'),
      ('1110', 'النقد وما يعادله', 'Cash and Cash Equivalents', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1100'), false, 'Cash and equivalents'),
      ('1111', 'الصندوق النقدي', 'Cash on Hand', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1110'), true, 'Physical cash'),
      ('1112', 'الحساب البنكي الرئيسي', 'Main Bank Account', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1110'), true, 'Primary bank account'),
      ('1113', 'حسابات بنكية إضافية', 'Additional Bank Accounts', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1110'), true, 'Secondary bank accounts'),

      ('1120', 'الحسابات المدينة', 'Accounts Receivable', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1100'), false, 'Amounts owed by customers'),
      ('1121', 'ذمم مدينة للعملاء', 'Customer Receivables', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1120'), true, 'Outstanding customer payments'),
      ('1122', 'سلف الموظفين', 'Employee Advances', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1120'), true, 'Advances to employees'),

      ('1130', 'المخزون', 'Inventory', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1100'), false, 'Inventory assets'),
      ('1131', 'مخزون البضائع', 'Goods Inventory', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1130'), true, 'Physical goods inventory'),

      ('1200', 'الأصول الثابتة', 'Fixed Assets', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1000'), false, 'Fixed Assets'),
      ('1210', 'الأصول الملموسة', 'Tangible Assets', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1200'), false, 'Tangible fixed assets'),
      ('1211', 'المركبات', 'Vehicles', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1210'), true, 'Company vehicles'),
      ('1212', 'المعدات', 'Equipment', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1210'), true, 'Office and operational equipment'),
      ('1213', 'المباني', 'Buildings', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1210'), true, 'Company buildings'),

      ('1220', 'الأصول غير الملموسة', 'Intangible Assets', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1200'), false, 'Intangible assets'),
      ('1221', 'البرمجيات', 'Software', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1220'), true, 'Software licenses and development'),
      ('1222', 'براءات الاختراع', 'Patents', 'asset', (SELECT id FROM fin.ledger_accounts WHERE code = '1220'), true, 'Patents and intellectual property')
      ON CONFLICT (code) DO NOTHING;
    `);

    // Liabilities (2xxx)
    this.addSql(`
      INSERT INTO fin.ledger_accounts (code, name_ar, name_en, type, parent_id, is_postable, description) VALUES
      ('2000', 'الخصوم', 'Liabilities', 'liability', NULL, false, 'Main Liabilities Category'),
      ('2100', 'الخصوم المتداولة', 'Current Liabilities', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2000'), false, 'Current Liabilities'),
      ('2110', 'الحسابات الدائنة', 'Accounts Payable', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2100'), false, 'Amounts owed to vendors'),
      ('2111', 'ذمم دائنة للموردين', 'Vendor Payables', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2110'), true, 'Outstanding vendor payments'),
      ('2112', 'ضرائب مستحقة الدفع', 'Taxes Payable', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2110'), true, 'Unpaid taxes'),

      ('2120', 'محافظ العملاء', 'Customer Wallets', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2100'), false, 'Customer wallet balances'),
      ('2121', 'رصيد محفظة العميل', 'Customer Wallet Balance', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2120'), true, 'Customer wallet liability'),

      ('2130', 'التزامات أخرى', 'Other Liabilities', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2100'), false, 'Other current liabilities'),
      ('2131', 'سلف مستلمة', 'Received Advances', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2130'), true, 'Advances received'),

      ('2200', 'الخصوم طويلة الأمد', 'Long-term Liabilities', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2000'), false, 'Long-term Liabilities'),
      ('2210', 'قروض بنكية', 'Bank Loans', 'liability', (SELECT id FROM fin.ledger_accounts WHERE code = '2200'), true, 'Long-term bank loans')
      ON CONFLICT (code) DO NOTHING;
    `);

    // Equity (3xxx)
    this.addSql(`
      INSERT INTO fin.ledger_accounts (code, name_ar, name_en, type, parent_id, is_postable, description) VALUES
      ('3000', 'حقوق الملكية', 'Equity', 'equity', NULL, false, 'Main Equity Category'),
      ('3100', 'رأس المال', 'Capital', 'equity', (SELECT id FROM fin.ledger_accounts WHERE code = '3000'), false, 'Owner''s capital'),
      ('3110', 'رأس المال المساهم', 'Share Capital', 'equity', (SELECT id FROM fin.ledger_accounts WHERE code = '3100'), true, 'Shareholder capital'),
      ('3120', 'الاحتياطيات', 'Reserves', 'equity', (SELECT id FROM fin.ledger_accounts WHERE code = '3100'), false, 'Retained reserves'),
      ('3121', 'احتياطي قانوني', 'Legal Reserve', 'equity', (SELECT id FROM fin.ledger_accounts WHERE code = '3120'), true, 'Legal reserve requirement'),

      ('3200', 'الأرباح المحتجزة', 'Retained Earnings', 'equity', (SELECT id FROM fin.ledger_accounts WHERE code = '3000'), false, 'Accumulated profits'),
      ('3210', 'ربح السنة الحالية', 'Current Year Profit', 'equity', (SELECT id FROM fin.ledger_accounts WHERE code = '3200'), true, 'Current year profits'),
      ('3220', 'خسائر متراكمة', 'Accumulated Losses', 'equity', (SELECT id FROM fin.ledger_accounts WHERE code = '3200'), true, 'Accumulated losses')
      ON CONFLICT (code) DO NOTHING;
    `);

    // Revenue (4xxx)
    this.addSql(`
      INSERT INTO fin.ledger_accounts (code, name_ar, name_en, type, parent_id, is_postable, description) VALUES
      ('4000', 'الإيرادات', 'Revenue', 'revenue', NULL, false, 'Main Revenue Category'),
      ('4100', 'إيرادات الخدمات', 'Service Revenue', 'revenue', (SELECT id FROM fin.ledger_accounts WHERE code = '4000'), false, 'Service revenues'),
      ('4110', 'إيرادات التوصيل', 'Delivery Revenue', 'revenue', (SELECT id FROM fin.ledger_accounts WHERE code = '4100'), true, 'Delivery service fees'),
      ('4120', 'إيرادات الأمان', 'Security Revenue', 'revenue', (SELECT id FROM fin.ledger_accounts WHERE code = '4100'), true, 'Security service fees'),
      ('4130', 'إيرادات السوق', 'Marketplace Revenue', 'revenue', (SELECT id FROM fin.ledger_accounts WHERE code = '4100'), true, 'Marketplace commissions'),

      ('4200', 'إيرادات أخرى', 'Other Revenue', 'revenue', (SELECT id FROM fin.ledger_accounts WHERE code = '4000'), false, 'Other revenues'),
      ('4210', 'عوائد استثمارية', 'Investment Income', 'revenue', (SELECT id FROM fin.ledger_accounts WHERE code = '4200'), true, 'Interest and investment income'),
      ('4220', 'إيرادات متنوعة', 'Miscellaneous Revenue', 'revenue', (SELECT id FROM fin.ledger_accounts WHERE code = '4200'), true, 'Other miscellaneous revenues')
      ON CONFLICT (code) DO NOTHING;
    `);

    // Cost of Goods Sold (5xxx)
    this.addSql(`
      INSERT INTO fin.ledger_accounts (code, name_ar, name_en, type, parent_id, is_postable, description) VALUES
      ('5000', 'تكلفة المبيعات', 'Cost of Goods Sold', 'expense', NULL, false, 'Main COGS Category'),
      ('5100', 'تكاليف التوصيل', 'Delivery Costs', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '5000'), false, 'Delivery-related costs'),
      ('5110', 'مرتبات الكباتن', 'Captain Salaries', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '5100'), true, 'Captain compensation'),
      ('5120', 'تكاليف الوقود', 'Fuel Costs', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '5100'), true, 'Vehicle fuel expenses'),

      ('5200', 'تكاليف التشغيل', 'Operating Costs', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '5000'), false, 'General operating costs'),
      ('5210', 'تكاليف الصيانة', 'Maintenance Costs', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '5200'), true, 'Equipment maintenance')
      ON CONFLICT (code) DO NOTHING;
    `);

    // Operating Expenses (6xxx)
    this.addSql(`
      INSERT INTO fin.ledger_accounts (code, name_ar, name_en, type, parent_id, is_postable, description) VALUES
      ('6000', 'المصروفات التشغيلية', 'Operating Expenses', 'expense', NULL, false, 'Main Operating Expenses Category'),
      ('6100', 'المرتبات والأجور', 'Salaries and Wages', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6000'), false, 'Employee compensation'),
      ('6110', 'مرتبات الموظفين', 'Employee Salaries', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6100'), true, 'Regular employee salaries'),
      ('6120', 'حوافز ومكافآت', 'Incentives and Bonuses', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6100'), true, 'Employee incentives and bonuses'),

      ('6200', 'مصروفات إدارية', 'Administrative Expenses', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6000'), false, 'Administrative costs'),
      ('6210', 'إيجارات المكاتب', 'Office Rent', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6200'), true, 'Office rental expenses'),
      ('6220', 'مصروفات المرافق', 'Utilities', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6200'), true, 'Electricity, water, internet'),

      ('6300', 'مصروفات التسويق', 'Marketing Expenses', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6000'), false, 'Marketing and advertising'),
      ('6310', 'إعلانات وترويج', 'Advertising and Promotion', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6300'), true, 'Advertising campaigns'),

      ('6400', 'مصروفات تكنولوجيا المعلومات', 'IT Expenses', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6000'), false, 'Information technology costs'),
      ('6410', 'خوادم واستضافة', 'Servers and Hosting', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6400'), true, 'Server and cloud hosting costs'),
      ('6420', 'برمجيات وتراخيص', 'Software and Licenses', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '6400'), true, 'Software licenses and subscriptions')
      ON CONFLICT (code) DO NOTHING;
    `);

    // Taxes (7xxx) - For future use
    this.addSql(`
      INSERT INTO fin.ledger_accounts (code, name_ar, name_en, type, parent_id, is_postable, description) VALUES
      ('7000', 'الضرائب', 'Taxes', 'expense', NULL, false, 'Main Taxes Category'),
      ('7100', 'ضرائب مباشرة', 'Direct Taxes', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '7000'), false, 'Direct tax expenses'),
      ('7110', 'ضريبة الدخل', 'Income Tax', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '7100'), true, 'Corporate income tax'),

      ('7200', 'ضرائب غير مباشرة', 'Indirect Taxes', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '7000'), false, 'Indirect tax expenses'),
      ('7210', 'ضريبة القيمة المضافة', 'Value Added Tax', 'expense', (SELECT id FROM fin.ledger_accounts WHERE code = '7200'), true, 'VAT expenses')
      ON CONFLICT (code) DO NOTHING;
    `);
  }

  async down(): Promise<void> {
    // Remove COA entries - be careful with this in production
    this.addSql(`
      -- Note: In production, consider archiving instead of deleting
      DELETE FROM fin.ledger_accounts WHERE code LIKE '1%' OR code LIKE '2%' OR code LIKE '3%' OR code LIKE '4%' OR code LIKE '5%' OR code LIKE '6%' OR code LIKE '7%';
    `);
  }
}
