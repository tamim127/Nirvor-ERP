'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearAuthSession,
  getAuthSession,
  getCachedAuthSession,
  isSessionClientReady,
  markSessionClientReady,
  type NirvorUserSession,
} from '../lib/auth-session';
import {
  type AppLocale,
  applyLocale,
  ERP_COMMON_BN,
  ERP_NAV_BN,
  getInitialLocale,
  readStoredLocale,
  tNav,
} from '../lib/i18n';
import './erp.css';

const persistedExpandedGroups: Record<string, boolean> = {};

interface ErpShellProps {
  children: ReactNode;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
}

interface NavItem {
  label: string;
  href: string;
  icon:
    | 'dashboard'
    | 'sales'
    | 'pos'
    | 'ecommerce'
    | 'inventory'
    | 'purchase'
    | 'accounting'
    | 'hr'
    | 'projects'
    | 'manufacturing'
    | 'documents'
    | 'reports'
    | 'templates'
    | 'notifications'
    | 'settings'
    | 'support'
    | 'admin';
  matchPaths?: string[];
  children?: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/erp',
    icon: 'dashboard',
    matchPaths: ['/erp', '/erp/dashboard/customize'],
    children: [
      { label: 'Dashboard Overview', href: '/erp' },
      { label: 'Customize & Widgets', href: '/erp/dashboard/customize' },
    ],
  },
  {
    label: 'Sales & CRM',
    href: '/erp/sales',
    icon: 'sales',
    matchPaths: [
      '/erp/sales',
      '/erp/crm',
      '/erp/sales/quotations',
      '/erp/crm/customers',
      '/erp/sales/targets',
      '/erp/sales/returns',
    ],
    children: [
      { label: 'CRM Dashboard', href: '/erp/crm' },
      { label: 'Leads & Customers', href: '/erp/crm/customers' },
      { label: 'Sales Orders', href: '/erp/sales' },
      { label: 'Quotations & Invoices', href: '/erp/sales/quotations' },
      { label: 'Fulfillment, Returns & Credits', href: '/erp/sales/returns' },
      { label: 'Targets & Commissions', href: '/erp/sales/targets' },
    ],
  },
  {
    label: 'Point of Sale',
    href: '/erp/pos',
    icon: 'pos',
    matchPaths: ['/erp/pos', '/erp/pos/registers'],
    children: [
      { label: 'POS Terminal', href: '/erp/pos' },
      { label: 'Registers & Receipts', href: '/erp/pos/registers' },
    ],
  },
  {
    label: 'E-commerce',
    href: '/erp/ecommerce',
    icon: 'ecommerce',
    matchPaths: ['/erp/ecommerce', '/erp/ecommerce/analytics'],
    children: [
      { label: 'Online Store & Orders', href: '/erp/ecommerce' },
      { label: 'Analytics & Courier', href: '/erp/ecommerce/analytics' },
    ],
  },
  {
    label: 'Purchase',
    href: '/erp/procurement',
    icon: 'purchase',
    matchPaths: ['/erp/procurement', '/erp/procurement/suppliers', '/erp/procurement/contracts'],
    children: [
      { label: 'Purchase Orders', href: '/erp/procurement' },
      { label: 'Suppliers, PR & RFQ', href: '/erp/procurement/suppliers' },
      { label: 'Contracts, Returns & Reports', href: '/erp/procurement/contracts' },
    ],
  },
  {
    label: 'Inventory',
    href: '/erp/inventory',
    icon: 'inventory',
    matchPaths: [
      '/erp/inventory',
      '/erp/inventory/warehouses',
      '/erp/inventory/catalog',
      '/erp/inventory/tracking',
    ],
    children: [
      { label: 'Products & Stock', href: '/erp/inventory' },
      { label: 'Catalog & Cycle Count', href: '/erp/inventory/catalog' },
      { label: 'Warehouses & Transfers', href: '/erp/inventory/warehouses' },
      { label: 'Batch, Serial & Expiry', href: '/erp/inventory/tracking' },
    ],
  },
  {
    label: 'Accounting',
    href: '/erp/finance',
    icon: 'accounting',
    matchPaths: [
      '/erp/finance',
      '/erp/finance/accounts',
      '/erp/finance/expenses',
      '/erp/finance/banking',
      '/erp/finance/close',
    ],
    children: [
      { label: 'Finance Overview', href: '/erp/finance' },
      { label: 'Accounts & Statements', href: '/erp/finance/accounts' },
      { label: 'Banking, Assets & Budgets', href: '/erp/finance/banking' },
      { label: 'Expenses & VAT', href: '/erp/finance/expenses' },
      { label: 'Period Close & Cash Flow', href: '/erp/finance/close' },
    ],
  },
  {
    label: 'HR & Payroll',
    href: '/erp/hr',
    icon: 'hr',
    matchPaths: [
      '/erp/hr',
      '/erp/hr/recruitment',
      '/erp/hr/performance',
      '/erp/payroll',
      '/erp/payroll/rules',
      '/erp/payroll/loans',
    ],
    children: [
      { label: 'HR Directory', href: '/erp/hr' },
      { label: 'Recruitment & Org', href: '/erp/hr/recruitment' },
      { label: 'Performance & Training', href: '/erp/hr/performance' },
      { label: 'Payroll Runs', href: '/erp/payroll' },
      { label: 'Salary Rules & Bank Export', href: '/erp/payroll/rules' },
      { label: 'Loans, Approval & History', href: '/erp/payroll/loans' },
    ],
  },
  {
    label: 'Projects',
    href: '/erp/projects',
    icon: 'projects',
    matchPaths: ['/erp/projects', '/erp/projects/timesheets', '/erp/projects/templates'],
    children: [
      { label: 'Projects & Kanban', href: '/erp/projects' },
      { label: 'Timesheets & Billing', href: '/erp/projects/timesheets' },
      { label: 'Templates, SLAs & Reports', href: '/erp/projects/templates' },
    ],
  },
  {
    label: 'Manufacturing',
    href: '/erp/manufacturing',
    icon: 'manufacturing',
    matchPaths: ['/erp/manufacturing', '/erp/manufacturing/bom', '/erp/manufacturing/execution'],
    children: [
      { label: 'Work Orders', href: '/erp/manufacturing' },
      { label: 'BOM, Quality & Routing', href: '/erp/manufacturing/bom' },
      { label: 'Shop-Floor & Costing', href: '/erp/manufacturing/execution' },
    ],
  },
  {
    label: 'Documents',
    href: '/erp/documents',
    icon: 'documents',
    matchPaths: ['/erp/documents'],
  },
  {
    label: 'Reports & Analytics',
    href: '/erp/analytics',
    icon: 'reports',
    matchPaths: ['/erp/analytics', '/erp/analytics/builder'],
    children: [
      { label: 'Analytics Overview', href: '/erp/analytics' },
      { label: 'Custom Report Builder', href: '/erp/analytics/builder' },
    ],
  },
  {
    label: 'Industry Templates',
    href: '/erp/templates',
    icon: 'templates',
    matchPaths: ['/erp/templates'],
  },
  {
    label: 'Notifications & Feed',
    href: '/erp/notifications',
    icon: 'notifications',
    matchPaths: ['/erp/notifications'],
  },
  {
    label: 'Organization',
    href: '/erp/organization/settings',
    icon: 'settings',
    matchPaths: [
      '/erp/organization/settings',
      '/erp/organization/branches',
      '/erp/organization/governance',
      '/erp/organization/users',
      '/erp/organization/access',
      '/erp/organization/subscription',
      '/erp/organization/billing',
      '/erp/workflows',
      '/erp/workflows/inbox',
      '/erp/integrations',
      '/erp/integrations/logs',
      '/erp/security',
      '/erp/security/policies',
      '/erp/settings/advanced',
    ],
    children: [
      { label: 'Branches', href: '/erp/organization/branches' },
      { label: 'Branch Governance', href: '/erp/organization/governance' },
      { label: 'Users & Access', href: '/erp/organization/users' },
      { label: 'Permission Sets & Review', href: '/erp/organization/access' },
      { label: 'Security & Audit Logs', href: '/erp/security' },
      { label: 'Security Policies & Incidents', href: '/erp/security/policies' },
      { label: 'Workflow Automation', href: '/erp/workflows' },
      { label: 'Approval Inbox & Retries', href: '/erp/workflows/inbox' },
      { label: 'Integrations & API', href: '/erp/integrations' },
      { label: 'API Keys & Webhook Logs', href: '/erp/integrations/logs' },
      { label: 'Subscription & Billing', href: '/erp/organization/subscription' },
      { label: 'Add-ons, Invoices & Retry', href: '/erp/organization/billing' },
      { label: 'Organization Settings', href: '/erp/organization/settings' },
      { label: 'Branding, Fields & Backup', href: '/erp/settings/advanced' },
      { label: 'Data Export & Closure', href: '/erp/organization/closure' },
    ],
  },
  { label: 'Employee Portal (ESS)', href: '/ess', icon: 'hr', matchPaths: ['/ess'] },
  { label: 'Support & Help Center', href: '/support', icon: 'support', matchPaths: ['/support'] },
  { label: 'Platform Super Admin', href: '/admin', icon: 'admin', matchPaths: ['/admin'] },
];

const QUICK_JUMPS = [
  { label: 'Dashboard Overview', module: 'Core ERP', href: '/erp' },
  {
    label: 'Dashboard Customization & Widgets',
    module: 'Core ERP',
    href: '/erp/dashboard/customize',
  },
  {
    label: 'Sales Fulfillment, Returns & Credits',
    module: 'Sales & CRM',
    href: '/erp/sales/returns',
  },
  {
    label: 'E-commerce Analytics & BD Couriers',
    module: 'E-commerce',
    href: '/erp/ecommerce/analytics',
  },
  {
    label: 'Procurement Contracts & Amendments',
    module: 'Purchase',
    href: '/erp/procurement/contracts',
  },
  { label: 'Period Close, Cash Flow & Receipts', module: 'Finance', href: '/erp/finance/close' },
  { label: 'Employee Loans, Approval & History', module: 'Payroll', href: '/erp/payroll/loans' },
  {
    label: 'Production Execution & Costing',
    module: 'Manufacturing',
    href: '/erp/manufacturing/execution',
  },
  {
    label: 'Project Templates, SLAs & Reports',
    module: 'Projects',
    href: '/erp/projects/templates',
  },
  {
    label: 'Billing Add-ons, Invoices & Retry',
    module: 'Organization',
    href: '/erp/organization/billing',
  },
  { label: 'Admin Tenant Lifecycle & Features', module: 'Super Admin', href: '/admin/lifecycle' },
  { label: 'Public Integrations Directory', module: 'Website', href: '/integrations' },
  { label: 'Public System Status & Uptime', module: 'Website', href: '/status' },
  { label: 'Sales Management & Orders', module: 'Sales & CRM', href: '/erp/sales' },
  {
    label: 'Sales Targets, Pricing & Commissions',
    module: 'Sales & CRM',
    href: '/erp/sales/targets',
  },
  {
    label: 'Inventory Batch, Serial & Expiry',
    module: 'Inventory',
    href: '/erp/inventory/tracking',
  },
  { label: 'HR Performance, Training & Contracts', module: 'HR', href: '/erp/hr/performance' },
  { label: 'Payroll Rules, Overtime & BEFTN', module: 'Payroll', href: '/erp/payroll/rules' },
  {
    label: 'Branch Governance & Numbering',
    module: 'Organization',
    href: '/erp/organization/governance',
  },
  {
    label: 'Permission Sets & Access Review',
    module: 'Organization',
    href: '/erp/organization/access',
  },
  { label: 'Approval Inbox & Retry Queue', module: 'Workflows', href: '/erp/workflows/inbox' },
  {
    label: 'API Keys, Webhook Logs & Docs',
    module: 'Integrations',
    href: '/erp/integrations/logs',
  },
  { label: 'Branding, Custom Fields & Backup', module: 'Settings', href: '/erp/settings/advanced' },
  { label: 'Security Policies & Incidents', module: 'Security', href: '/erp/security/policies' },
  { label: '2FA, Org Switcher & Trusted Devices', module: 'Auth', href: '/security/2fa' },
  { label: 'Super Admin Modules & Metering', module: 'Super Admin', href: '/admin/modules' },
  {
    label: 'Quotations, Invoices & Customers',
    module: 'Sales & CRM',
    href: '/erp/sales/quotations',
  },
  { label: 'CRM Opportunity Pipeline', module: 'Sales & CRM', href: '/erp/crm' },
  { label: 'CRM Leads, Scoring & Customers', module: 'Sales & CRM', href: '/erp/crm/customers' },
  { label: 'Point of Sale (POS)', module: 'Retail & Billing', href: '/erp/pos' },
  {
    label: 'POS Registers, Shifts & Receipts',
    module: 'Retail & Billing',
    href: '/erp/pos/registers',
  },
  { label: 'E-commerce Store & Orders', module: 'E-commerce', href: '/erp/ecommerce' },
  { label: 'Procurement & Purchase Orders', module: 'Purchase', href: '/erp/procurement' },
  {
    label: 'Suppliers, PR & RFQ Comparison',
    module: 'Purchase',
    href: '/erp/procurement/suppliers',
  },
  { label: 'Inventory & Products', module: 'Inventory', href: '/erp/inventory' },
  { label: 'Inventory Catalog & Cycle Count', module: 'Inventory', href: '/erp/inventory/catalog' },
  { label: 'Warehouses & Stock Transfers', module: 'Inventory', href: '/erp/inventory/warehouses' },
  { label: 'Accounting & Finance Overview', module: 'Finance', href: '/erp/finance' },
  { label: 'Chart of Accounts & Statements', module: 'Finance', href: '/erp/finance/accounts' },
  {
    label: 'Bank Reconciliation, Assets & Budgets',
    module: 'Finance',
    href: '/erp/finance/banking',
  },
  { label: 'Expenses, AR/AP & VAT Center', module: 'Finance', href: '/erp/finance/expenses' },
  { label: 'HR & Employee Directory', module: 'HR', href: '/erp/hr' },
  { label: 'Recruitment & Org Chart', module: 'HR', href: '/erp/hr/recruitment' },
  { label: 'Payroll Management & Payslips', module: 'Payroll', href: '/erp/payroll' },
  { label: 'Manufacturing Operations', module: 'Manufacturing', href: '/erp/manufacturing' },
  { label: 'BOM, Work Centers & Quality', module: 'Manufacturing', href: '/erp/manufacturing/bom' },
  { label: 'Projects & Tasks Kanban', module: 'Projects', href: '/erp/projects' },
  { label: 'Timesheets, Gantt & Billing', module: 'Projects', href: '/erp/projects/timesheets' },
  { label: 'Document Management Center', module: 'Documents', href: '/erp/documents' },
  { label: 'Reports & Analytics', module: 'Analytics', href: '/erp/analytics' },
  { label: 'Custom Report Builder & Exports', module: 'Analytics', href: '/erp/analytics/builder' },
  { label: 'Industry Templates Marketplace', module: 'Templates', href: '/erp/templates' },
  { label: 'Notification Center & Feed', module: 'Notifications', href: '/erp/notifications' },
  { label: 'Security & Audit Logs', module: 'Security', href: '/erp/security' },
  { label: 'Workflow Automation', module: 'Organization', href: '/erp/workflows' },
  { label: 'Integrations & API', module: 'Organization', href: '/erp/integrations' },
  { label: 'Branches & Hierarchy', module: 'Organization', href: '/erp/organization/branches' },
  { label: 'Users, Roles & Permissions', module: 'Organization', href: '/erp/organization/users' },
  {
    label: 'Subscription & Billing',
    module: 'Organization',
    href: '/erp/organization/subscription',
  },
  { label: 'Organization Settings', module: 'Organization', href: '/erp/organization/settings' },
  { label: 'Employee Self-Service Portal', module: 'ESS', href: '/ess' },
  { label: 'Support & Help Center', module: 'Support', href: '/support' },
  { label: 'SaaS Platform Admin', module: 'Super Admin', href: '/admin' },
  { label: 'Tenant Administration', module: 'Super Admin', href: '/admin/tenants' },
];

const BOTTOM_TABS: { label: string; href: string; icon: NavItem['icon'] }[] = [
  { label: 'Dashboard', href: '/erp', icon: 'dashboard' },
  { label: 'Sales', href: '/erp/sales', icon: 'sales' },
  { label: 'CRM', href: '/erp/crm', icon: 'hr' },
  { label: 'POS', href: '/erp/pos', icon: 'pos' },
  { label: 'Inventory', href: '/erp/inventory', icon: 'inventory' },
];

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'New sales order SO-2026-0148',
    time: '10:24 AM • Rupayan Group (BDT 9,00,000)',
  },
  {
    id: 'n2',
    title: 'Low stock alert: Monitor 24" FHD',
    time: '09:40 AM • Chattogram Branch (9 pcs left)',
  },
  { id: 'n3', title: 'Approval pending: PR-2026-1184', time: 'Yesterday • BDT 3,50,000' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'AR';
  if (parts.length === 1) return (parts[0]?.slice(0, 2) ?? 'AR').toUpperCase();
  return `${parts[0]?.[0] ?? 'A'}${parts[parts.length - 1]?.[0] ?? 'R'}`.toUpperCase();
}

function NavIcon({ name }: { name: NavItem['icon'] }) {
  switch (name) {
    case 'dashboard':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'sales':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'pos':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="14" rx="2" />
          <path d="M6 20h12" />
          <path d="M8 10h8" />
        </svg>
      );
    case 'inventory':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <path d="M3.27 6.96 12 12.01l8.73-5.05" />
          <path d="M12 22.08V12" />
        </svg>
      );
    case 'purchase':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      );
    case 'accounting':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
        </svg>
      );
    case 'hr':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        </svg>
      );
    case 'ecommerce':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case 'projects':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="6" height="14" rx="1.5" />
          <rect x="15" y="3" width="6" height="10" rx="1.5" />
          <rect x="9" y="3" width="6" height="18" rx="1.5" />
        </svg>
      );
    case 'manufacturing':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M2 20h20" />
          <path d="M4 20V8l6 4V8l6 4V4h4v16" />
        </svg>
      );
    case 'documents':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8" />
          <path d="M8 17h5" />
        </svg>
      );
    case 'templates':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case 'notifications':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
    case 'support':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <circle cx="12" cy="17" r="0.6" fill="currentColor" />
        </svg>
      );
    case 'admin':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M12 2 4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'reports':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M3 3v18h18" />
          <path d="M18 17V9" />
          <path d="M13 17V5" />
          <path d="M8 17v-3" />
        </svg>
      );
    case 'settings':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.72 0-1.25.4-1.51 1z" />
        </svg>
      );
  }
}

export function ErpShell({
  children,
  searchPlaceholder = 'Search anything... (e.g., invoice, product, employee)',
  onSearchChange,
}: ErpShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [hydrated, setHydrated] = useState<boolean>(() => isSessionClientReady());
  const [session, setSession] = useState<NirvorUserSession | null>(() => getCachedAuthSession());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => ({
    ...persistedExpandedGroups,
  }));
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    markSessionClientReady();
    setSession(getAuthSession());
    setLocale(readStoredLocale());
    setHydrated(true);
    const onLocale = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === 'en' || next === 'bn') setLocale(next);
    };
    window.addEventListener('nirvor:localechange', onLocale);
    return () => window.removeEventListener('nirvor:localechange', onLocale);
  }, []);

  useEffect(() => {
    const activeGroup = NAV_ITEMS.find((item) => item.matchPaths?.includes(pathname));
    if (activeGroup?.children) {
      persistedExpandedGroups[activeGroup.label] = true;
      setExpandedGroups((prev) => ({ ...prev, [activeGroup.label]: true }));
    }
  }, [pathname]);

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => {
      const nextVal = !prev[label];
      persistedExpandedGroups[label] = nextVal;
      return { ...prev, [label]: nextVal };
    });
  };

  const toggleLocale = () => {
    const next: AppLocale = locale === 'en' ? 'bn' : 'en';
    setLocale(next);
    applyLocale(next);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const quickJumpResults = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return QUICK_JUMPS;
    return QUICK_JUMPS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q),
    );
  }, [searchValue]);

  const handleSearch = (val: string) => {
    setSearchValue(val);
    setSearchOpen(true);
    onSearchChange?.(val);
  };

  const handleSignOut = () => {
    clearAuthSession();
    setSession(null);
    router.push('/sign-in');
  };

  const isBn = locale === 'bn';

  if (!hydrated) {
    return (
      <div className="erp-root">
        <div className="erp-auth-gate">
          <div className="erp-auth-card">
            <div className="erp-auth-logo">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                aria-hidden="true"
              >
                <path d="M4 18V6l8 6 8-6v12" />
              </svg>
            </div>
            <h1 className="erp-auth-title">
              {isBn ? 'নির্ভর ERP লোড হচ্ছে…' : 'Loading Nirvor ERP…'}
            </h1>
            <p className="erp-auth-sub">
              {isBn ? 'ওয়ার্কস্পেস সেশন যাচাই করা হচ্ছে।' : 'Verifying workspace session.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="erp-root">
        <div className="erp-auth-gate">
          <section className="erp-auth-card" aria-label="Sign in required">
            <div className="erp-auth-logo">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                aria-hidden="true"
              >
                <path d="M4 18V6l8 6 8-6v12" />
              </svg>
            </div>
            <h1 className="erp-auth-title">{isBn ? 'সাইন-ইন প্রয়োজন' : 'Sign In Required'}</h1>
            <p className="erp-auth-sub">
              {isBn
                ? 'আপনার নির্ভর ERP ওয়ার্কস্পেস সুরক্ষিত। এগিয়ে যেতে আপনার অনুমোদিত অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।'
                : 'Your Nirvor ERP workspace is protected. Sign in with your authorized company account to continue.'}
            </p>
            <div className="erp-auth-actions">
              <Link href="/sign-in" className="erp-btn erp-btn-primary erp-btn-full">
                {isBn ? 'ওয়ার্কস্পেসে সাইন-ইন করুন' : 'Sign In to Workspace'}
              </Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="erp-root">
      <div className="erp-layout">
        {drawerOpen ? (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="erp-sidebar-backdrop-open"
            onClick={() => setDrawerOpen(false)}
          />
        ) : null}

        <aside
          className={`erp-sidebar ${drawerOpen ? 'erp-sidebar-open' : ''}`}
          aria-label="ERP Navigation"
        >
          <div className="erp-brand-row">
            <Link href="/erp" className="erp-brand-link" onClick={() => setDrawerOpen(false)}>
              <img
                src="/brand/logo-white.svg"
                alt="Nirvor ERP"
                width={148}
                height={31}
                style={{ height: '30px', width: 'auto', display: 'block' }}
              />
            </Link>
            <button
              type="button"
              className="erp-mobile-close"
              aria-label="Close sidebar"
              onClick={() => setDrawerOpen(false)}
            >
              ✕
            </button>
          </div>

          <button type="button" className="erp-org-card" aria-label="Switch organization branch">
            <span className="erp-org-badge">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M3 21h18" />
                <path d="M5 21V7l8-4v18" />
                <path d="M19 21V11l-6-4" />
              </svg>
            </span>
            <span className="erp-org-meta">
              <span className="erp-org-name">{session.organizationName}</span>
              <span className="erp-org-sub">{tNav(session.branchName, locale, ERP_COMMON_BN)}</span>
            </span>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <nav className="erp-nav">
            {NAV_ITEMS.map((item) => {
              const isActive = item.matchPaths?.includes(pathname) ?? false;
              const isExpanded = expandedGroups[item.label] ?? isActive;
              if (item.children) {
                return (
                  <div key={item.label} className="erp-nav-group">
                    <button
                      type="button"
                      className={`erp-nav-link erp-nav-toggle ${isActive ? 'erp-nav-link-active' : ''}`}
                      aria-expanded={isExpanded}
                      onClick={() => toggleGroup(item.label)}
                    >
                      <NavIcon name={item.icon} />
                      <span className="erp-nav-label">{tNav(item.label, locale, ERP_NAV_BN)}</span>
                      <span
                        className={`erp-nav-chevron ${isExpanded ? 'erp-nav-chevron-open' : ''}`}
                        aria-hidden="true"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          aria-hidden="true"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </span>
                    </button>
                    {isExpanded ? (
                      <div className="erp-nav-sublist">
                        {item.children.map((sub) => {
                          const subActive = pathname === sub.href;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              className={`erp-nav-sublink ${subActive ? 'erp-nav-sublink-active' : ''}`}
                              onClick={() => setDrawerOpen(false)}
                            >
                              <span>{tNav(sub.label, locale, ERP_NAV_BN)}</span>
                            </Link>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`erp-nav-link ${isActive ? 'erp-nav-link-active' : ''}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <NavIcon name={item.icon} />
                  <span className="erp-nav-label">{tNav(item.label, locale, ERP_NAV_BN)}</span>
                </Link>
              );
            })}
          </nav>

          <div className="erp-plan-card">
            <div className="erp-plan-head">
              <span className="erp-plan-crown">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M5 16 3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5zm0 2h14v2H5v-2z" />
                </svg>
              </span>
              <span>{tNav(session.planName, locale, ERP_COMMON_BN)}</span>
            </div>
            <div className="erp-plan-usage">
              {locale === 'bn' ? '৫০ জন ইউজারের মধ্যে ১২ জন ব্যবহৃত' : '12 of 50 users used'}
            </div>
            <div className="erp-plan-bar" aria-hidden="true">
              <div className="erp-plan-fill" />
            </div>
            <Link href="/erp/organization/subscription" className="erp-plan-btn">
              {locale === 'bn' ? 'প্ল্যান ম্যানেজ করুন →' : 'Manage Plan →'}
            </Link>
          </div>
        </aside>

        <div className="erp-main-wrap">
          <header className="erp-topbar">
            <div className="erp-topbar-left">
              <button
                type="button"
                className="erp-menu-trigger"
                aria-label="Open navigation menu"
                onClick={() => setDrawerOpen((prev) => !prev)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <div className="erp-search-box">
                <span className="erp-search-icon">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </span>
                <input
                  ref={searchInputRef}
                  type="search"
                  className="erp-search-input"
                  value={searchValue}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder={
                    locale === 'bn'
                      ? 'যেকোনো কিছু খুঁজুন... (ইনভয়েস, প্রোডাক্ট, এমপ্লয়ি)'
                      : searchPlaceholder
                  }
                  aria-label="Global ERP search"
                />
                <span className="erp-kbd">Ctrl K</span>

                {searchOpen ? (
                  <section className="erp-search-dropdown" aria-label="Quick jump search results">
                    <div
                      className="erp-notif-title"
                      style={{ marginBottom: '2px', padding: '0 4px' }}
                    >
                      <span>{isBn ? 'কুইক জাম্প' : 'Quick Jump'}</span>
                      <button
                        type="button"
                        className="erp-row-trigger"
                        onClick={() => setSearchOpen(false)}
                      >
                        {isBn ? 'বন্ধ' : 'Esc'}
                      </button>
                    </div>
                    {quickJumpResults.length === 0 ? (
                      <div className="erp-list-sub" style={{ padding: '6px 10px' }}>
                        {isBn ? 'কোনো মিল পাওয়া যায়নি।' : 'No matching modules.'}
                      </div>
                    ) : (
                      quickJumpResults.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="erp-search-result"
                          onClick={() => setSearchOpen(false)}
                        >
                          <span>{tNav(item.label, locale, ERP_NAV_BN)}</span>
                          <span className="erp-badge erp-badge-neutral">
                            {tNav(item.module, locale, ERP_COMMON_BN)}
                          </span>
                        </Link>
                      ))
                    )}
                  </section>
                ) : null}
              </div>
            </div>

            <div className="erp-topbar-right">
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={toggleLocale}
                aria-label={
                  locale === 'en' ? 'Switch language to Bangla' : 'Switch language to English'
                }
              >
                {locale === 'en' ? 'বাংলা' : 'EN'}
              </button>

              <button
                type="button"
                className="erp-icon-btn"
                aria-label={locale === 'bn' ? 'নোটিফিকেশন' : 'Notifications'}
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span className="erp-notif-dot" aria-hidden="true" />
              </button>

              <Link
                href="/support"
                className="erp-icon-btn erp-help-btn"
                aria-label={locale === 'bn' ? 'সাপোর্ট ও সহায়তা' : 'Help and documentation'}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <path d="M12 17h.01" />
                </svg>
              </Link>

              <button
                type="button"
                className="erp-profile-chip"
                aria-label={`User profile ${session.fullName}`}
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
              >
                <span className="erp-avatar">{getInitials(session.fullName)}</span>
                <span className="erp-profile-text">
                  <span className="erp-profile-name">{session.fullName}</span>
                  <span className="erp-profile-role">
                    {tNav(session.role, locale, ERP_COMMON_BN)}
                  </span>
                </span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {notifOpen ? (
                <section className="erp-notif-popover" aria-label="Recent notifications">
                  <div className="erp-notif-title">
                    <span>{isBn ? 'নোটিফিকেশন (৩)' : 'Notifications (3)'}</span>
                    <button
                      type="button"
                      className="erp-row-trigger"
                      onClick={() => setNotifOpen(false)}
                    >
                      {isBn ? 'বন্ধ' : 'Close'}
                    </button>
                  </div>
                  {NOTIFICATIONS.map((item) => (
                    <div key={item.id} className="erp-notif-item">
                      <strong>{item.title}</strong>
                      <span>{item.time}</span>
                    </div>
                  ))}
                </section>
              ) : null}

              {profileOpen ? (
                <section className="erp-notif-popover" aria-label="Account menu">
                  <div className="erp-notif-title">
                    <span>{session.fullName}</span>
                    <button
                      type="button"
                      className="erp-row-trigger"
                      onClick={() => setProfileOpen(false)}
                    >
                      {isBn ? 'বন্ধ' : 'Close'}
                    </button>
                  </div>
                  <div className="erp-list-sub" style={{ marginBottom: '10px' }}>
                    {session.email} • {session.organizationName}
                  </div>
                  <button
                    type="button"
                    className="erp-btn erp-btn-sm erp-btn-danger erp-btn-full"
                    onClick={handleSignOut}
                  >
                    {isBn ? 'সাইন আউট' : 'Sign Out'}
                  </button>
                </section>
              ) : null}
            </div>
          </header>

          <main className="erp-content">{children}</main>
        </div>
      </div>

      <nav className="erp-bottom-nav" aria-label="Mobile quick navigation">
        {BOTTOM_TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`erp-bottom-link ${active ? 'erp-bottom-link-active' : ''}`}
            >
              <NavIcon name={tab.icon} />
              <span>{tNav(tab.label, locale, { ...ERP_NAV_BN, ...ERP_COMMON_BN })}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
