import { notFound } from 'next/navigation';
import { type BlogArticleData, BlogDetailView } from './blog-detail-view';

const BLOG_ARTICLES: Record<string, BlogArticleData> = {
  'bangladesh-vat-15-percent-erp-guide': {
    slug: 'bangladesh-vat-15-percent-erp-guide',
    category: 'VAT & Compliance',
    title: 'Bangladesh 15% VAT & Mushak 6.3 ERP Automation Guide',
    author: 'Nusrat Jahan',
    date: 'Nov 28, 2026',
    readTime: '5 min read',
    summary:
      'Learn how multi-branch businesses in Bangladesh automate 15%, 7.5%, and 5% VAT calculations, Mushak 6.3 challans, and monthly NBR return summaries inside Nirvor ERP.',
    sections: [
      {
        heading: '1. Configure Category-Level VAT Rates',
        body: 'Assign standard 15% VAT or reduced statutory rates at the product category level so POS cashiers and sales teams never manually calculate tax lines.',
      },
      {
        heading: '2. Unified Mushak 6.3 & Credit Notes',
        body: 'Every approved Sales Invoice and Credit Note posts immutable ledger entries with sequential Mushak references and branch BIN metadata.',
      },
    ],
    takeaways: [
      'Automatic 15% VAT calculation across POS and B2B Sales Orders',
      'Branch-wise BIN and Mushak 6.3 audit trail',
      'Zero-reconciliation month-end VAT summary export',
    ],
  },
  'multi-branch-inventory-control': {
    slug: 'multi-branch-inventory-control',
    category: 'Inventory',
    title: 'Multi-Branch Inventory Control Across Dhaka & Chattogram',
    author: 'Tanvir Hasan',
    date: 'Nov 22, 2026',
    readTime: '4 min read',
    summary:
      'Eliminate stockouts and dead stock by unifying warehouse bin tracking, automated reorder alerts, and inter-branch stock transfers.',
    sections: [
      {
        heading: '1. Real-Time Branch Visibility',
        body: 'Monitor exact stock quantities across Head Office, Uttara, Mirpur, and Chattogram depots from one screen with instant low-stock alerts.',
      },
      {
        heading: '2. Digital Stock Transfers & Cycle Counts',
        body: 'Dispatch inter-branch transfers with transit tracking and reconcile physical cycle counts without halting daily sales.',
      },
    ],
    takeaways: [
      'Bin-level tracking across all warehouses',
      'Automated reorder thresholds per SKU',
      'FIFO & Weighted Average valuation',
    ],
  },
  'automating-approvals-workflow': {
    slug: 'automating-approvals-workflow',
    category: 'Operations',
    title: 'Automating Purchase, Leave & Expense Approvals in Nirvor ERP',
    author: 'Ahmed Rahman',
    date: 'Nov 16, 2026',
    readTime: '4 min read',
    summary:
      'Replace email and paper sign-offs with role-based approval queues, instant notifications, and complete audit logs.',
    sections: [
      {
        heading: '1. Threshold-Based Routing',
        body: 'Route purchase requests above BDT 1,00,000 to Finance Directors while auto-approving routine branch requisitions.',
      },
      {
        heading: '2. One-Tap Mobile Approvals',
        body: 'Managers can approve or reject pending requests directly from the mobile-first ERP dashboard with full line-item context.',
      },
    ],
    takeaways: [
      'Zero lost paper requisitions',
      'Full approver timestamp and IP audit trail',
      'Instant in-app and email notifications',
    ],
  },
  'payroll-beftn-compliance-bd': {
    slug: 'payroll-beftn-compliance-bd',
    category: 'HR & Payroll',
    title: 'Bangladesh Payroll & BEFTN Bank Disbursement Compliance',
    author: 'Shamima Akter',
    date: 'Nov 10, 2026',
    readTime: '6 min read',
    summary:
      'Run monthly payroll with Basic, House Rent, Medical allowances, attendance deductions, TDS tax slabs, and one-click BEFTN bank sheets.',
    sections: [
      {
        heading: '1. Automated Salary Structure & Attendance Sync',
        body: 'Pull biometric or shift attendance directly into monthly payroll runs with overtime and unpaid leave adjustments.',
      },
      {
        heading: '2. BEFTN & Payslip Distribution',
        body: 'Generate bank-ready BEFTN disbursement files and publish downloadable PDF payslips to every employee self-service portal.',
      },
    ],
    takeaways: [
      'BDT salary breakdown with statutory TDS',
      'BEFTN-ready bank transfer export',
      'Instant employee payslip access',
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(BLOG_ARTICLES).map((slug) => ({ slug }));
}

export default async function BlogSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = BLOG_ARTICLES[slug];
  if (!article) {
    notFound();
  }
  return <BlogDetailView article={article} />;
}
