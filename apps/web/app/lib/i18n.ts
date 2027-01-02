export type AppLocale = 'en' | 'bn';

export const LOCALE_STORAGE_KEY = 'nirvor.language';

let localeReady = false;
let memoryLocale: AppLocale = 'en';

export function getInitialLocale(): AppLocale {
  return localeReady ? memoryLocale : 'en';
}

export function readStoredLocale(): AppLocale {
  if (typeof window === 'undefined') return 'en';
  try {
    const resolved: AppLocale =
      window.localStorage.getItem(LOCALE_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
    memoryLocale = resolved;
    localeReady = true;
    return resolved;
  } catch {
    localeReady = true;
    return 'en';
  }
}

export function applyLocale(locale: AppLocale): void {
  memoryLocale = locale;
  localeReady = true;
  if (typeof window === 'undefined') return;
  document.documentElement.lang = locale;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* Storage may be unavailable in restricted contexts. */
  }
  window.dispatchEvent(new CustomEvent('nirvor:localechange', { detail: locale }));
}

export const ERP_NAV_BN: Record<string, string> = {
  Dashboard: 'ড্যাশবোর্ড',
  'Dashboard Overview': 'ড্যাশবোর্ড ওভারভিউ',
  'Customize & Widgets': 'কাস্টমাইজ ও উইজেট',
  'Sales & CRM': 'সেলস ও CRM',
  'CRM Dashboard': 'CRM ড্যাশবোর্ড',
  'Leads & Customers': 'লিড ও কাস্টমার',
  'Sales Orders': 'সেলস অর্ডার',
  'Quotations & Invoices': 'কোটেশন ও ইনভয়েস',
  'Fulfillment, Returns & Credits': 'ফুলফিলমেন্ট ও রিটার্ন',
  'Targets & Commissions': 'টার্গেট ও কমিশন',
  'Point of Sale': 'পয়েন্ট অব সেল (POS)',
  'POS Terminal': 'POS টার্মিনাল',
  'Registers & Receipts': 'রেজিস্টার ও রিসিপ্ট',
  'E-commerce': 'ই-কমার্স',
  'Online Store & Orders': 'অনলাইন স্টোর ও অর্ডার',
  'Analytics & Courier': 'অ্যানালিটিক্স ও কুরিয়ার',
  Purchase: 'পারচেজ',
  'Purchase Orders': 'পারচেজ অর্ডার',
  'Suppliers, PR & RFQ': 'সাপ্লায়ার, PR ও RFQ',
  'Contracts, Returns & Reports': 'চুক্তি, রিটার্ন ও রিপোর্ট',
  Inventory: 'ইনভেন্টরি',
  'Products & Stock': 'প্রোডাক্ট ও স্টক',
  'Catalog & Cycle Count': 'ক্যাটালগ ও সাইকেল কাউন্ট',
  'Warehouses & Transfers': 'ওয়্যারহাউস ও ট্রান্সফার',
  'Batch, Serial & Expiry': 'ব্যাচ, সিরিয়াল ও মেয়াদ',
  Accounting: 'অ্যাকাউন্টিং',
  'Finance Overview': 'ফাইন্যান্স ওভারভিউ',
  'Accounts & Statements': 'অ্যাকাউন্ট ও স্টেটমেন্ট',
  'Banking, Assets & Budgets': 'ব্যাংকিং, অ্যাসেট ও বাজেট',
  'Expenses & VAT': 'খরচ ও ভ্যাট',
  'Period Close & Cash Flow': 'পিরিয়ড ক্লোজ ও ক্যাশ ফ্লো',
  'HR & Payroll': 'HR ও পেরোল',
  'HR Directory': 'HR ডিরেক্টরি',
  'Recruitment & Org': 'রিক্রুটমেন্ট ও অর্গানোগ্রাম',
  'Performance & Training': 'পারফরম্যান্স ও প্রশিক্ষণ',
  'Payroll Runs': 'পেরোল রান',
  'Salary Rules & Bank Export': 'বেতন নিয়ম ও ব্যাংক ফাইল',
  'Loans, Approval & History': 'লোন, অনুমোদন ও হিস্ট্রি',
  Projects: 'প্রজেক্ট',
  'Projects & Kanban': 'প্রজেক্ট ও কানবান',
  'Timesheets & Billing': 'টাইমশিট ও বিলিং',
  'Templates, SLAs & Reports': 'টেমপ্লেট, SLA ও রিপোর্ট',
  Manufacturing: 'ম্যানুফ্যাকচারিং',
  'Work Orders': 'ওয়ার্ক অর্ডার',
  'BOM, Quality & Routing': 'BOM, কোয়ালিটি ও রাউটিং',
  'Shop-Floor & Costing': 'শপ-ফ্লোর ও কস্টিং',
  Documents: 'ডকুমেন্টস',
  'Reports & Analytics': 'রিপোর্ট ও অ্যানালিটিক্স',
  'Analytics Overview': 'অ্যানালিটিক্স ওভারভিউ',
  'Custom Report Builder': 'কাস্টম রিপোর্ট বিল্ডার',
  'Industry Templates': 'ইন্ডাস্ট্রি টেমপ্লেট',
  'Notifications & Feed': 'নোটিফিকেশন ও ফিড',
  Organization: 'অর্গানাইজেশন',
  Branches: 'শাখাসমূহ',
  'Branch Governance': 'শাখা গভর্ন্যান্স',
  'Users & Access': 'ইউজার ও অ্যাক্সেস',
  'Permission Sets & Review': 'পারমিশন সেট ও রিভিউ',
  'Security & Audit Logs': 'সিকিউরিটি ও অডিট লগ',
  'Security Policies & Incidents': 'সিকিউরিটি পলিসি ও ইনসিডেন্ট',
  'Workflow Automation': 'ওয়ার্কফ্লো অটোমেশন',
  'Approval Inbox & Retries': 'অ্যাপ্রুভাল ইনবক্স ও রিট্রাই',
  'Integrations & API': 'ইন্টিগ্রেশন ও API',
  'API Keys & Webhook Logs': 'API কী ও ওয়েবহুক লগ',
  'Subscription & Billing': 'সাবস্ক্রিপশন ও বিলিং',
  'Add-ons, Invoices & Retry': 'অ্যাড-অন, ইনভয়েস ও রিট্রাই',
  'Organization Settings': 'অর্গানাইজেশন সেটিংস',
  'Branding, Fields & Backup': 'ব্র্যান্ডিং, ফিল্ড ও ব্যাকআপ',
  'Data Export & Closure': 'ডেটা এক্সপোর্ট ও অ্যাকাউন্ট ক্লোজার',
  'Employee Portal (ESS)': 'এমপ্লয়ি পোর্টাল (ESS)',
  'Support & Help Center': 'সাপোর্ট ও হেল্প সেন্টার',
  'Platform Super Admin': 'প্ল্যাটফর্ম সুপার অ্যাডমিন',
  Sales: 'সেলস',
  CRM: 'CRM',
  POS: 'POS',
};

export const ADMIN_NAV_BN: Record<string, string> = {
  'Platform Overview': 'প্ল্যাটফর্ম ওভারভিউ',
  Tenants: 'টেন্যান্টসমূহ',
  'Tenant Lifecycle & Features': 'টেন্যান্ট লাইফসাইকেল ও ফিচার',
  'Modules & Usage': 'মডিউল ও ইউজেজ',
  'Plans, Billing & Features': 'প্ল্যান, বিলিং ও ফিচার',
  'Users, Roles & Health': 'ইউজার, রোল ও হেলথ',
};

export const ERP_COMMON_BN: Record<string, string> = {
  'System Admin': 'সিস্টেম অ্যাডমিন',
  'Super Admin': 'সুপার অ্যাডমিন',
  Manager: 'ম্যানেজার',
  Admin: 'অ্যাডমিন',
  Staff: 'স্টাফ',
  'Professional Plan': 'প্রফেশনাল প্ল্যান',
  'Starter Plan': 'স্টার্টার প্ল্যান',
  'Enterprise Plan': 'এন্টারপ্রাইজ প্ল্যান',
  'Head Office, Dhaka': 'প্রধান কার্যালয়, ঢাকা',
  'Core ERP': 'কোর ERP',
  'Retail & Billing': 'রিটেইল ও বিলিং',
  HR: 'HR',
  Payroll: 'পেরোল',
  Finance: 'ফাইন্যান্স',
  Workflows: 'ওয়ার্কফ্লো',
  Integrations: 'ইন্টিগ্রেশন',
  Settings: 'সেটিংস',
  Security: 'সিকিউরিটি',
  Auth: 'অথেনটিকেশন',
  Website: 'ওয়েবসাইট',
  More: 'আরও',
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

export function toBnDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export function formatMoneyLocale(value: string, locale: AppLocale): string {
  if (locale !== 'bn') return value;
  return toBnDigits(value.replace(/^BDT\s+/i, '৳ '));
}

export function tNav(label: string, locale: AppLocale, map: Record<string, string>): string {
  if (locale === 'bn') {
    return map[label] ?? label;
  }
  return label;
}
