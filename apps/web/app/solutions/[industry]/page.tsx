import { notFound } from 'next/navigation';
import { type SolutionData, SolutionDetailView } from './solution-detail-view';

const SOLUTIONS: Record<string, SolutionData> = {
  manufacturing: {
    slug: 'manufacturing',
    name: 'Manufacturing',
    headline: 'Control Production, BOM, Raw Materials & Factory Costing',
    summary:
      'Built for Bangladesh factories and light manufacturing plants needing multi-stage BOMs, batch tracking, and real-time WIP valuation.',
    kpis: [
      { value: '22%', label: 'Lower Raw Material Waste' },
      { value: '99.2%', label: 'On-Time Batch Fulfillment' },
      { value: '15% VAT', label: 'Automated Mushak Compliance' },
    ],
    modules: [
      'Bill of Materials & Work Orders',
      'Multi-Warehouse Raw & Finished Stock',
      'Procurement & Supplier Ledgers',
      'Factory Payroll & Shift Attendance',
    ],
    workflow: [
      {
        step: 'Raw Material Requisition',
        detail: 'Reserve yarn, packaging, or components against production orders.',
      },
      {
        step: 'Production Run & QC',
        detail: 'Track work-in-progress and finished goods yield per shift.',
      },
      { step: 'Warehouse Putaway', detail: 'Auto-update finished goods stock with batch numbers.' },
      {
        step: 'B2B Dispatch & Invoicing',
        detail: 'Generate delivery challans and VAT-compliant BDT invoices.',
      },
    ],
  },
  retail: {
    slug: 'retail',
    name: 'Retail & POS',
    headline: 'Fast Multi-Outlet POS, Barcode Billing & E-commerce Sync',
    summary:
      'Unify physical retail counters across Dhaka and Chattogram with your online storefront, bKash/Nagad payments, and central inventory.',
    kpis: [
      { value: '< 15s', label: 'Average POS Checkout' },
      { value: '100%', label: 'Real-Time Outlet Stock Sync' },
      { value: 'bKash + Card', label: 'Integrated Payment Methods' },
    ],
    modules: [
      'Point of Sale (POS) Terminal',
      'E-commerce Storefront & Coupons',
      'Multi-Outlet Stock Replenishment',
      'Customer Loyalty & Receipts',
    ],
    workflow: [
      {
        step: 'Barcode Scan & Cart',
        detail: 'Instant SKU lookup with automatic 15% VAT and discount calculation.',
      },
      {
        step: 'Payment Collection',
        detail: 'Accept Cash, Card, bKash, or Nagad with split-tender receipts.',
      },
      {
        step: 'Central Stock Sync',
        detail: 'Automatically deduct outlet stock and trigger replenishment.',
      },
      {
        step: 'Daily Shift Closing',
        detail: 'Reconcile cash drawer and branch revenue in seconds.',
      },
    ],
  },
  trading: {
    slug: 'trading',
    name: 'Trading & Distribution',
    headline: 'Scale Wholesale Orders, Credit Limits & Multi-Depot Logistics',
    summary:
      'Designed for importers, distributors, and trading houses managing dealer pricing, credit limits, and regional depots.',
    kpis: [
      { value: '3.4×', label: 'Faster Order-to-Cash' },
      { value: 'Zero', label: 'Unapproved Credit Overruns' },
      { value: '4+ Depots', label: 'Centralized Stock Control' },
    ],
    modules: [
      'Quotations & Sales Orders',
      'Dealer Credit Limits & Aging',
      'Inter-Branch Stock Transfers',
      'Purchase Orders & LC Costing',
    ],
    workflow: [
      {
        step: 'Quotation & Approval',
        detail: 'Issue BDT quotes with customer-specific pricing tiers.',
      },
      {
        step: 'Credit & Stock Check',
        detail: 'Verify dealer credit limit before order confirmation.',
      },
      {
        step: 'Depot Dispatch',
        detail: 'Pick, pack, and ship from Dhaka, Uttara, or Chattogram depots.',
      },
      {
        step: 'Collection Tracking',
        detail: 'Track Net-15 / Net-30 receivables and overdue reminders.',
      },
    ],
  },
  service: {
    slug: 'service',
    name: 'Service & Agencies',
    headline: 'Track Client Projects, Retainers, Timesheets & Profitability',
    summary:
      'Connect CRM deals directly to project milestones, recurring client retainers, expense claims, and BDT invoicing.',
    kpis: [
      { value: '+18%', label: 'Project Margin Visibility' },
      { value: '100%', label: 'On-Time Retainer Billing' },
      { value: '1-Click', label: 'Quote to Project Handoff' },
    ],
    modules: [
      'CRM Opportunity Pipeline',
      'Project Milestones & Tasks',
      'Recurring Invoices & Retainers',
      'HR & Expense Claims',
    ],
    workflow: [
      {
        step: 'Lead to Proposal',
        detail: 'Track deals across New Lead, Qualified, Proposal, and Won.',
      },
      { step: 'Project Kickoff', detail: 'Auto-create project boards and assign team capacity.' },
      { step: 'Milestone Billing', detail: 'Convert completed deliverables into client invoices.' },
      {
        step: 'Profitability Review',
        detail: 'Compare billed revenue against labor and expense costs.',
      },
    ],
  },
  education: {
    slug: 'education',
    name: 'Education & Institutes',
    headline: 'Unified Fee Collection, Payroll, Procurement & Campus Inventory',
    summary:
      'Simplify tuition billing, staff payroll, campus store inventory, and multi-campus financial reporting.',
    kpis: [
      { value: '98.5%', label: 'Fee Collection Accuracy' },
      { value: '10x', label: 'Faster Audit Reporting' },
      { value: 'All-in-One', label: 'Accounts + HR + Assets' },
    ],
    modules: [
      'Fee Invoicing & Receipts',
      'Faculty & Staff Payroll',
      'Campus Asset & Book Inventory',
      'Multi-Branch Accounting',
    ],
    workflow: [
      { step: 'Term Fee Generation', detail: 'Generate monthly or semester fee invoices in BDT.' },
      {
        step: 'Digital Payment Receipt',
        detail: 'Accept bank, card, or bKash payments with instant receipts.',
      },
      { step: 'Faculty Payroll', detail: 'Process monthly salaries and BEFTN bank transfers.' },
      { step: 'Trustee Reporting', detail: 'Review campus-wise income, expenses, and budgets.' },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(SOLUTIONS).map((industry) => ({ industry }));
}

export default async function SolutionIndustryPage({
  params,
}: {
  params: Promise<{ industry: string }>;
}) {
  const { industry } = await params;
  const solution = SOLUTIONS[industry];
  if (!solution) {
    notFound();
  }
  return <SolutionDetailView solution={solution} />;
}
