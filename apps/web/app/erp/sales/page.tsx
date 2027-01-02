'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ApiError, apiCreateSalesOrder } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import {
  type AppLocale,
  formatMoneyLocale,
  getInitialLocale,
  readStoredLocale,
  toBnDigits,
} from '../../lib/i18n';
import { ErpShell } from '../erp-shell';

type OrderStatus = 'Completed' | 'In Delivery' | 'Pending' | 'Cancelled';

interface OrderItem {
  name: string;
  qty: number;
  unitPrice: string;
  amount: string;
}

interface SalesOrder {
  id: string;
  customer: string;
  customerType: string;
  branch: string;
  orderDate: string;
  deliveryDate: string;
  paymentTerms: string;
  salesperson: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  amount: string;
  status: OrderStatus;
  items: OrderItem[];
}

const SALES_ORDERS: SalesOrder[] = [
  {
    id: 'SO-2026-0148',
    customer: 'Rupayan Group',
    customerType: 'Corporate Customer',
    branch: 'Head Office (Dhaka)',
    orderDate: 'Nov 30, 2026',
    deliveryDate: 'Dec 03, 2026',
    paymentTerms: 'Net 15 Days',
    salesperson: 'Tanvir Hasan',
    contactName: 'Md. Faisal Karim',
    phone: '+880 1712 345 678',
    email: 'faisal@rupayangroup.com',
    address: '123 Gulshan Ave, Dhaka-1212',
    amount: 'BDT 9,00,000',
    status: 'Completed',
    items: [
      {
        name: 'Laptop (i5, 16GB, 512GB)',
        qty: 10,
        unitPrice: 'BDT 75,000',
        amount: 'BDT 7,50,000',
      },
      { name: 'Wireless Mouse', qty: 10, unitPrice: 'BDT 1,200', amount: 'BDT 12,000' },
      { name: 'Laptop Bag (Premium)', qty: 10, unitPrice: 'BDT 3,800', amount: 'BDT 38,000' },
    ],
  },
  {
    id: 'SO-2026-0147',
    customer: 'Green Agro Ltd.',
    customerType: 'Dhaka Branch',
    branch: 'Dhaka Branch',
    orderDate: 'Nov 29, 2026',
    deliveryDate: 'Dec 02, 2026',
    paymentTerms: 'Cash on Delivery',
    salesperson: 'Nusrat Jahan',
    contactName: 'Tariq Mahmud',
    phone: '+880 1811 224 890',
    email: 'tariq@greenagro.bd',
    address: '44 Motijheel C/A, Dhaka-1000',
    amount: 'BDT 5,40,000',
    status: 'In Delivery',
    items: [
      { name: 'Monitor 24" FHD', qty: 20, unitPrice: 'BDT 18,500', amount: 'BDT 3,70,000' },
      { name: 'Printer (All-in-One)', qty: 10, unitPrice: 'BDT 17,000', amount: 'BDT 1,70,000' },
    ],
  },
  {
    id: 'SO-2026-0146',
    customer: 'Metro Food & Beverage',
    customerType: 'Chattogram Branch',
    branch: 'Chattogram Branch',
    orderDate: 'Nov 28, 2026',
    deliveryDate: 'Dec 04, 2026',
    paymentTerms: 'Net 30 Days',
    salesperson: 'Shamima Akter',
    contactName: 'Kamrul Islam',
    phone: '+880 1914 552 310',
    email: 'kamrul@metrofood.bd',
    address: '78 Agrabad C/A, Chattogram',
    amount: 'BDT 3,20,000',
    status: 'Pending',
    items: [
      { name: 'Keyboard (Mechanical)', qty: 50, unitPrice: 'BDT 3,200', amount: 'BDT 1,60,000' },
      { name: 'USB-C Hub (7 in 1)', qty: 50, unitPrice: 'BDT 3,200', amount: 'BDT 1,60,000' },
    ],
  },
  {
    id: 'SO-2026-0145',
    customer: 'Delta Pharma',
    customerType: 'Dhaka Branch',
    branch: 'Dhaka Branch',
    orderDate: 'Nov 27, 2026',
    deliveryDate: 'Nov 29, 2026',
    paymentTerms: 'Net 15 Days',
    salesperson: 'Tanvir Hasan',
    contactName: 'Dr. Ashfaq Ahmed',
    phone: '+880 1715 908 112',
    email: 'ashfaq@deltapharma.com',
    address: '21 Tejgaon I/A, Dhaka-1208',
    amount: 'BDT 7,20,000',
    status: 'Completed',
    items: [
      { name: 'Laptop (i5, 16GB, 512GB)', qty: 9, unitPrice: 'BDT 80,000', amount: 'BDT 7,20,000' },
    ],
  },
  {
    id: 'SO-2026-0144',
    customer: 'Nova Garments Ltd.',
    customerType: 'Uttara Branch',
    branch: 'Uttara Branch',
    orderDate: 'Nov 26, 2026',
    deliveryDate: 'Dec 01, 2026',
    paymentTerms: 'Net 15 Days',
    salesperson: 'Rafiqul Islam',
    contactName: 'Sadia Afrin',
    phone: '+880 1612 773 440',
    email: 'sadia@novagarments.com',
    address: 'Sector 7, Uttara, Dhaka-1230',
    amount: 'BDT 4,80,000',
    status: 'In Delivery',
    items: [
      { name: 'Printer (All-in-One)', qty: 30, unitPrice: 'BDT 16,000', amount: 'BDT 4,80,000' },
    ],
  },
  {
    id: 'SO-2026-0143',
    customer: 'Bright Electronics',
    customerType: 'Head Office',
    branch: 'Head Office (Dhaka)',
    orderDate: 'Nov 25, 2026',
    deliveryDate: 'Nov 27, 2026',
    paymentTerms: 'Paid in Full',
    salesperson: 'Nusrat Jahan',
    contactName: 'Imran Hossain',
    phone: '+880 1733 654 210',
    email: 'imran@brightbd.com',
    address: 'Elephant Road, Dhaka-1205',
    amount: 'BDT 6,70,000',
    status: 'Completed',
    items: [{ name: 'Monitor 24" FHD', qty: 36, unitPrice: 'BDT 18,611', amount: 'BDT 6,70,000' }],
  },
  {
    id: 'SO-2026-0142',
    customer: 'City Super Store',
    customerType: 'Mirpur Branch',
    branch: 'Mirpur Branch',
    orderDate: 'Nov 24, 2026',
    deliveryDate: 'Nov 26, 2026',
    paymentTerms: 'Net 7 Days',
    salesperson: 'Shamima Akter',
    contactName: 'Zahid Hasan',
    phone: '+880 1790 112 233',
    email: 'zahid@citysuper.bd',
    address: 'Mirpur 10, Dhaka-1216',
    amount: 'BDT 5,00,000',
    status: 'Cancelled',
    items: [
      { name: 'POS Thermal Printer', qty: 25, unitPrice: 'BDT 20,000', amount: 'BDT 5,00,000' },
    ],
  },
  {
    id: 'SO-2026-0141',
    customer: 'Akij Logistics',
    customerType: 'Corporate Customer',
    branch: 'Head Office (Dhaka)',
    orderDate: 'Nov 23, 2026',
    deliveryDate: 'Nov 25, 2026',
    paymentTerms: 'Net 30 Days',
    salesperson: 'Tanvir Hasan',
    contactName: 'Mahmudul Hasan',
    phone: '+880 1711 404 505',
    email: 'mahmud@akijlogistics.com',
    address: 'Bir Uttam Mir Shawkat Sarak, Dhaka',
    amount: 'BDT 8,40,000',
    status: 'Completed',
    items: [
      {
        name: 'Laptop (i5, 16GB, 512GB)',
        qty: 11,
        unitPrice: 'BDT 76,363',
        amount: 'BDT 8,40,000',
      },
    ],
  },
];

function statusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'Completed':
      return 'erp-badge erp-badge-success';
    case 'In Delivery':
      return 'erp-badge erp-badge-info';
    case 'Pending':
      return 'erp-badge erp-badge-warning';
    case 'Cancelled':
      return 'erp-badge erp-badge-danger';
  }
}

const ORDER_STATUS_BN: Record<OrderStatus, string> = {
  Completed: 'সম্পন্ন',
  'In Delivery': 'ডেলিভারিতে আছে',
  Pending: 'অপেক্ষমাণ',
  Cancelled: 'বাতিল',
};

const BRANCH_BN: Record<string, string> = {
  All: 'সকল শাখা',
  'Head Office (Dhaka)': 'প্রধান কার্যালয় (ঢাকা)',
  'Dhaka Branch': 'ঢাকা শাখা',
  'Chattogram Branch': 'চট্টগ্রাম শাখা',
  'Uttara Branch': 'উত্তরা শাখা',
  'Mirpur Branch': 'মিরপুর শাখা',
};

const SUBTAB_BN: Record<string, string> = {
  'Sales Orders': 'সেলস অর্ডার',
  Invoices: 'ইনভয়েস',
  Customers: 'কাস্টমার',
  Products: 'প্রোডাক্ট',
  Reports: 'রিপোর্ট',
};

const DRAWER_TAB_BN: Record<string, string> = {
  Overview: 'ওভারভিউ',
  Invoice: 'ইনভয়েস',
  Activity: 'কার্যক্রম',
  Notes: 'নোট',
};

export default function SalesManagementPage() {
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const [orders, setOrders] = useState<SalesOrder[]>(SALES_ORDERS);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    SALES_ORDERS[0]?.id ?? 'SO-2026-0148',
  );
  const [drawerTab, setDrawerTab] = useState<'Overview' | 'Invoice' | 'Activity' | 'Notes'>(
    'Overview',
  );
  const [subTab, setSubTab] = useState<
    'Sales Orders' | 'Invoices' | 'Customers' | 'Products' | 'Reports'
  >('Sales Orders');
  const [createOpen, setCreateOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState('Bengal Traders Ltd.');
  const [newBranch, setNewBranch] = useState('Head Office (Dhaka)');
  const [newProduct, setNewProduct] = useState('Laptop (i5, 16GB, 512GB)');
  const [newQty, setNewQty] = useState(5);
  const [newPrice, setNewPrice] = useState(75000);
  const [toast, setToast] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  useEffect(() => {
    setLocale(readStoredLocale());
    const onLocale = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === 'en' || next === 'bn') setLocale(next);
    };
    window.addEventListener('nirvor:localechange', onLocale);
    return () => window.removeEventListener('nirvor:localechange', onLocale);
  }, []);

  const isBn = locale === 'bn';
  const fmtMoney = (v: string) => formatMoneyLocale(v, locale);
  const fmtNum = (v: string | number) => (isBn ? toBnDigits(v) : String(v));
  const tStatus = (s: OrderStatus) => (isBn ? ORDER_STATUS_BN[s] : s);
  const tBranch = (b: string) => (isBn ? (BRANCH_BN[b] ?? b) : b);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.salesperson.toLowerCase().includes(q);
      const matchesBranch = branchFilter === 'All' || o.branch === branchFilter;
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      return matchesQuery && matchesBranch && matchesStatus;
    });
  }, [orders, search, branchFilter, statusFilter]);

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) ?? filteredOrders[0] ?? orders[0];
  if (!selectedOrder) {
    return null;
  }

  const handleCreateOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    const qty = Math.max(1, newQty);
    const price = Math.max(1, newPrice);
    const total = qty * price;
    const customerName = newCustomer.trim() || 'New Customer';
    const nextNum = 149 + (orders.length - SALES_ORDERS.length);
    const previewId = `SO-2026-0${nextNum}`;
    const created: SalesOrder = {
      id: previewId,
      customer: customerName,
      customerType: 'Corporate Customer',
      branch: newBranch,
      orderDate: 'Nov 30, 2026',
      deliveryDate: 'Dec 05, 2026',
      paymentTerms: 'Net 15 Days',
      salesperson: 'Tanvir Hasan',
      contactName: 'Operations Desk',
      phone: '+880 1711 000 111',
      email: 'orders@client.com.bd',
      address: 'Dhaka, Bangladesh',
      amount: `BDT ${total.toLocaleString('en-IN')}`,
      status: 'Pending',
      items: [
        {
          name: newProduct,
          qty,
          unitPrice: `BDT ${price.toLocaleString('en-IN')}`,
          amount: `BDT ${total.toLocaleString('en-IN')}`,
        },
      ],
    };
    setOrders((prev) => [created, ...prev]);
    setSelectedOrderId(previewId);
    setCreateOpen(false);
    setIsSyncing(true);

    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      const response = await apiCreateSalesOrder(
        {
          commandId: crypto.randomUUID(),
          customerId: customerName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          currency: 'BDT',
          lines: [
            {
              productId: newProduct.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              quantity: qty,
              unitPriceMinor: Math.round(price * 100),
            },
          ],
        },
        scope,
      );
      const savedId = response.orderId || previewId;
      setOrders((prev) => prev.map((o) => (o.id === previewId ? { ...o, id: savedId } : o)));
      setSelectedOrderId(savedId);
      setSyncStatus({
        mode: 'live',
        message: isBn
          ? `লাইভ API-এর সাথে সিঙ্ক হয়েছে — অর্ডার ${savedId} সংরক্ষিত হয়েছে (${fmtMoney(created.amount)})।`
          : `Synced with live API — order ${savedId} saved (${created.amount}).`,
      });
      setToast(isBn ? `ব্যাকএন্ডে সিঙ্ক হয়েছে: ${savedId}` : `Synced ${savedId} to backend`);
    } catch (error) {
      const reason =
        error instanceof ApiError
          ? error.status === 0
            ? isBn
              ? 'API অফলাইন'
              : 'API offline'
            : error.status === 401 || error.status === 403
              ? isBn
                ? 'লগইন করা নেই'
                : 'unauthenticated'
              : error.message
          : isBn
            ? 'API অনুপলব্ধ'
            : 'API unavailable';
      setSyncStatus({
        mode: 'preview',
        message: isBn
          ? `লোকাল প্রিভিউ মোড (${reason}) — ${previewId} শুধুমাত্র লোকালি দেখানো হচ্ছে, সার্ভারে সংরক্ষিত হয়নি।`
          : `Local preview mode (${reason}) — ${previewId} is shown locally and not persisted to the server.`,
      });
      setToast(isBn ? `শুধুমাত্র প্রিভিউ: ${previewId}` : `Preview only: ${previewId}`);
    } finally {
      setIsSyncing(false);
      setTimeout(() => setToast(null), 2600);
    }
  };

  return (
    <ErpShell
      searchPlaceholder={
        isBn
          ? 'অর্ডার, কাস্টমার, প্রোডাক্ট, ইনভয়েস খুঁজুন...'
          : 'Search order, customer, product, invoice...'
      }
      onSearchChange={setSearch}
    >
      <div className="erp-breadcrumb">
        <Link href="/erp">{isBn ? 'সেলস ও CRM' : 'Sales & CRM'}</Link>
        <span>›</span>
        <span>{isBn ? 'সেলস ম্যানেজমেন্ট' : 'Sales Management'}</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">{isBn ? 'সেলস ম্যানেজমেন্ট' : 'Sales Management'}</h1>
          <p className="erp-page-sub">
            {isBn
              ? 'সেলস অর্ডার, ইনভয়েস এবং কাস্টমার লেনদেন তৈরি, ট্র্যাক ও পরিচালনা করুন।'
              : 'Create, track and manage sales orders, invoices and customer transactions.'}
          </p>
        </div>

        <div className="erp-header-actions">
          <button type="button" className="erp-btn">
            {isBn ? 'অর্ডার ইম্পোর্ট' : 'Import Orders'}
          </button>
          <button type="button" className="erp-btn">
            {isBn ? 'এক্সপোর্ট' : 'Export'}
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setCreateOpen(true)}
          >
            {isBn ? '+ সেলস অর্ডার তৈরি করুন' : '+ Create Sales Order'}
          </button>
        </div>
      </div>

      {syncStatus ? (
        <div
          role="status"
          aria-live="polite"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '10px 14px',
            marginBottom: '12px',
            borderRadius: '10px',
            fontSize: '13px',
            border: syncStatus.mode === 'live' ? '1px solid #bfe6d4' : '1px solid #f2d59b',
            background: syncStatus.mode === 'live' ? '#e6f6ef' : '#fff8eb',
            color: syncStatus.mode === 'live' ? '#066d45' : '#8a5200',
          }}
        >
          <span>{syncStatus.message}</span>
          <button
            type="button"
            className="erp-btn erp-btn-sm"
            onClick={() => setSyncStatus(null)}
            aria-label={isBn ? 'সিঙ্ক স্ট্যাটাস বন্ধ করুন' : 'Dismiss sync status'}
          >
            {isBn ? 'বন্ধ করুন' : 'Dismiss'}
          </button>
        </div>
      ) : null}

      {/* 5 Sales KPI Cards */}
      <section className="erp-kpi-grid-5" aria-label={isBn ? 'সেলস KPI সমূহ' : 'Sales KPIs'}>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ৳
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">
              {isBn ? 'মোট বিক্রয় (চলতি মাস)' : 'Total Sales (This Month)'}
            </div>
            <div className="erp-kpi-value">{fmtMoney('BDT 24,80,000')}</div>
            <div className="erp-kpi-trend">
              {isBn ? '↑ +১৮.২%' : '↑ +18.2%'}{' '}
              <span>{isBn ? 'গত মাসের তুলনায়' : 'vs. last month'}</span>
            </div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            #
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'অর্ডার' : 'Orders'}</div>
            <div className="erp-kpi-value">{fmtNum(142)}</div>
            <div className="erp-kpi-trend">{isBn ? '↑ +১২.৭%' : '↑ +12.7%'}</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ✓
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'সম্পন্ন' : 'Completed'}</div>
            <div className="erp-kpi-value">{fmtNum(118)}</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon erp-kpi-icon-amber" aria-hidden="true">
            ◷
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'অপেক্ষমাণ' : 'Pending'}</div>
            <div className="erp-kpi-value">{fmtNum(16)}</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon erp-kpi-icon-red" aria-hidden="true">
            ✕
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'বাতিল' : 'Cancelled'}</div>
            <div className="erp-kpi-value">{fmtNum(8)}</div>
          </div>
        </article>
      </section>

      {/* Sub-tabs */}
      <div
        className="erp-subtabs"
        role="tablist"
        aria-label={isBn ? 'সেলস বিভাগসমূহ' : 'Sales sections'}
      >
        {(['Sales Orders', 'Invoices', 'Customers', 'Products', 'Reports'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={subTab === tab}
            className={`erp-subtab ${subTab === tab ? 'erp-subtab-active' : ''}`}
            onClick={() => setSubTab(tab)}
          >
            {isBn ? (SUBTAB_BN[tab] ?? tab) : tab}
          </button>
        ))}
      </div>

      {/* Main Split: Orders Table + Order Detail Drawer */}
      <div className="erp-split-grid">
        <section className="erp-card" aria-label={isBn ? 'সেলস অর্ডার তালিকা' : 'Sales orders list'}>
          <div className="erp-filter-bar">
            <div className="erp-filter-search">
              <span className="erp-search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                className="erp-input"
                placeholder={
                  isBn
                    ? 'অর্ডার নং, কাস্টমার বা প্রোডাক্ট খুঁজুন...'
                    : 'Search order no., customer, or product...'
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={isBn ? 'সেলস অর্ডার ফিল্টার করুন' : 'Filter sales orders'}
              />
            </div>

            <select
              className="erp-select"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              aria-label={isBn ? 'শাখা অনুযায়ী ফিল্টার' : 'Filter by branch'}
            >
              <option value="All">{isBn ? 'সকল শাখা' : 'All Branches'}</option>
              <option value="Head Office (Dhaka)">
                {isBn ? 'প্রধান কার্যালয় (ঢাকা)' : 'Head Office (Dhaka)'}
              </option>
              <option value="Dhaka Branch">{isBn ? 'ঢাকা শাখা' : 'Dhaka Branch'}</option>
              <option value="Chattogram Branch">
                {isBn ? 'চট্টগ্রাম শাখা' : 'Chattogram Branch'}
              </option>
              <option value="Uttara Branch">{isBn ? 'উত্তরা শাখা' : 'Uttara Branch'}</option>
              <option value="Mirpur Branch">{isBn ? 'মিরপুর শাখা' : 'Mirpur Branch'}</option>
            </select>

            <select
              className="erp-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label={isBn ? 'স্ট্যাটাস অনুযায়ী ফিল্টার' : 'Filter by status'}
            >
              <option value="All">{isBn ? 'সকল স্ট্যাটাস' : 'All Status'}</option>
              <option value="Completed">{isBn ? 'সম্পন্ন' : 'Completed'}</option>
              <option value="In Delivery">{isBn ? 'ডেলিভারিতে আছে' : 'In Delivery'}</option>
              <option value="Pending">{isBn ? 'অপেক্ষমাণ' : 'Pending'}</option>
              <option value="Cancelled">{isBn ? 'বাতিল' : 'Cancelled'}</option>
            </select>
          </div>

          <div className="erp-table-wrap erp-table-desktop">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{isBn ? 'অর্ডার নং' : 'Order No.'}</th>
                  <th>{isBn ? 'কাস্টমার' : 'Customer'}</th>
                  <th>{isBn ? 'অর্ডারের তারিখ' : 'Order Date'}</th>
                  <th>{isBn ? 'পরিমাণ' : 'Amount'}</th>
                  <th>{isBn ? 'স্ট্যাটাস' : 'Status'}</th>
                  <th>{isBn ? 'অ্যাকশন' : 'Action'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const selected = order.id === selectedOrder.id;
                  return (
                    <tr key={order.id} className={selected ? 'erp-table-row-selected' : ''}>
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedOrderId(order.id)}
                        >
                          {order.id}
                        </button>
                      </td>
                      <td>
                        <div className="erp-list-title">{order.customer}</div>
                        <div className="erp-list-sub">{order.customerType}</div>
                      </td>
                      <td>{order.orderDate}</td>
                      <td>
                        <strong>{fmtMoney(order.amount)}</strong>
                      </td>
                      <td>
                        <span className={statusBadgeClass(order.status)}>
                          {tStatus(order.status)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="erp-btn erp-btn-sm"
                          onClick={() => setSelectedOrderId(order.id)}
                        >
                          {isBn ? 'বিস্তারিত' : 'Details'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '24px' }}>
                      {isBn
                        ? 'আপনার সার্চ বা ফিল্টারের সাথে মিলছে এমন কোনো সেলস অর্ডার পাওয়া যায়নি।'
                        : 'No sales orders match your search or filter.'}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="erp-mobile-cards">
            {filteredOrders.map((order) => {
              const selected = order.id === selectedOrder.id;
              return (
                <button
                  key={order.id}
                  type="button"
                  className={`erp-mobile-card-btn ${selected ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedOrderId(order.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{order.id}</strong>
                    <span className={statusBadgeClass(order.status)}>{tStatus(order.status)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>{order.customer}</span>
                    <strong>{fmtMoney(order.amount)}</strong>
                  </div>
                  <div className="erp-list-sub">
                    {order.orderDate} • {tBranch(order.branch)}
                  </div>
                </button>
              );
            })}
            {filteredOrders.length === 0 ? (
              <div className="erp-list-sub" style={{ textAlign: 'center', padding: '16px' }}>
                {isBn
                  ? 'আপনার সার্চ বা ফিল্টারের সাথে মিলছে এমন কোনো সেলস অর্ডার পাওয়া যায়নি।'
                  : 'No sales orders match your search or filter.'}
              </div>
            ) : null}
          </div>
        </section>

        {/* Right Order Detail Drawer */}
        <aside
          className="erp-drawer-panel"
          aria-label={isBn ? 'সেলস অর্ডার বিস্তারিত' : 'Sales order details'}
        >
          <div className="erp-card-head" style={{ marginBottom: '4px' }}>
            <div>
              <h2 className="erp-card-title">
                {isBn ? `সেলস অর্ডার: ${selectedOrder.id}` : `Sales Order: ${selectedOrder.id}`}
              </h2>
              <div className="erp-list-sub">
                {isBn
                  ? `তৈরির তারিখ: ${selectedOrder.orderDate}`
                  : `Created on ${selectedOrder.orderDate}`}
              </div>
            </div>
            <span className={statusBadgeClass(selectedOrder.status)}>
              {tStatus(selectedOrder.status)}
            </span>
          </div>

          <div
            className="erp-drawer-tabs"
            role="tablist"
            aria-label={isBn ? 'অর্ডার বিস্তারিত ট্যাব' : 'Order detail tabs'}
          >
            {(['Overview', 'Invoice', 'Activity', 'Notes'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={drawerTab === tab}
                className={`erp-drawer-tab ${drawerTab === tab ? 'erp-drawer-tab-active' : ''}`}
                onClick={() => setDrawerTab(tab)}
              >
                {isBn ? (DRAWER_TAB_BN[tab] ?? tab) : tab}
              </button>
            ))}
          </div>

          <div className="erp-list-stack">
            <div
              className="erp-list-row"
              style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}
            >
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div>
                  <div className="erp-list-title">{selectedOrder.customer}</div>
                  <div className="erp-list-sub">{selectedOrder.customerType}</div>
                </div>
                <span className="erp-badge erp-badge-neutral">{selectedOrder.contactName}</span>
              </div>
              <div className="erp-list-sub">
                {selectedOrder.phone} • {selectedOrder.email}
              </div>
              <div className="erp-list-sub">{selectedOrder.address}</div>
            </div>

            <div>
              <div className="erp-list-title" style={{ marginBottom: '6px' }}>
                {isBn ? 'অর্ডারের সারসংক্ষেপ' : 'Order Summary'}
              </div>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>{isBn ? 'শাখা' : 'Branch'}</span>
                  <strong>{tBranch(selectedOrder.branch)}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>{isBn ? 'সেলসপারসন' : 'Salesperson'}</span>
                  <strong>{selectedOrder.salesperson}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>{isBn ? 'অর্ডারের তারিখ' : 'Order Date'}</span>
                  <strong>{selectedOrder.orderDate}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>{isBn ? 'ডেলিভারির তারিখ' : 'Delivery Date'}</span>
                  <strong>{selectedOrder.deliveryDate}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>{isBn ? 'পেমেন্ট শর্তাবলি' : 'Payment Terms'}</span>
                  <strong>{selectedOrder.paymentTerms}</strong>
                </div>
              </div>
            </div>

            <div>
              <div className="erp-list-title" style={{ marginBottom: '6px' }}>
                {isBn
                  ? `আইটেমসমূহ (${fmtNum(selectedOrder.items.length)})`
                  : `Items (${selectedOrder.items.length})`}
              </div>
              <div className="erp-list-stack">
                {selectedOrder.items.map((item) => (
                  <div key={item.name} className="erp-list-row">
                    <div>
                      <div className="erp-list-title">{item.name}</div>
                      <div className="erp-list-sub">
                        {fmtNum(item.qty)} × {fmtMoney(item.unitPrice)}
                      </div>
                    </div>
                    <strong>{fmtMoney(item.amount)}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="erp-list-row" style={{ background: '#e6f6ef', borderColor: '#bfe6d4' }}>
              <strong style={{ color: '#066d45' }}>{isBn ? 'মোট পরিমাণ' : 'Total Amount'}</strong>
              <strong style={{ fontSize: '16px', color: '#066d45' }}>
                {fmtMoney(selectedOrder.amount)}
              </strong>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="erp-btn erp-btn-sm" style={{ flex: 1 }}>
                {isBn ? 'ইনভয়েস ডাউনলোড' : 'Download Invoice'}
              </button>
              <button type="button" className="erp-btn erp-btn-sm">
                {isBn ? 'প্রিন্ট' : 'Print'}
              </button>
              <Link href="/erp/pos" className="erp-btn erp-btn-sm erp-btn-primary erp-btn-full">
                {isBn ? 'সম্পূর্ণ ইনভয়েস দেখুন →' : 'View Full Invoice →'}
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {createOpen ? (
        <div className="erp-modal-backdrop">
          <section
            className="erp-modal"
            aria-label={isBn ? 'সেলস অর্ডার তৈরি করুন' : 'Create Sales Order'}
          >
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">
                {isBn ? 'সেলস অর্ডার তৈরি করুন' : 'Create Sales Order'}
              </h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setCreateOpen(false)}
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>{isBn ? 'কাস্টমারের নাম' : 'Customer Name'}</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newCustomer}
                  onChange={(e) => setNewCustomer(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'শাখা' : 'Branch'}</span>
                <select
                  className="erp-select"
                  value={newBranch}
                  onChange={(e) => setNewBranch(e.target.value)}
                >
                  <option value="Head Office (Dhaka)">
                    {isBn ? 'প্রধান কার্যালয় (ঢাকা)' : 'Head Office (Dhaka)'}
                  </option>
                  <option value="Dhaka Branch">{isBn ? 'ঢাকা শাখা' : 'Dhaka Branch'}</option>
                  <option value="Uttara Branch">{isBn ? 'উত্তরা শাখা' : 'Uttara Branch'}</option>
                  <option value="Chattogram Branch">
                    {isBn ? 'চট্টগ্রাম শাখা' : 'Chattogram Branch'}
                  </option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'প্রোডাক্ট' : 'Product'}</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newProduct}
                  onChange={(e) => setNewProduct(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'পরিমাণ' : 'Quantity'}</span>
                <input
                  type="number"
                  min={1}
                  className="erp-input"
                  value={newQty}
                  onChange={(e) => setNewQty(Number(e.target.value) || 1)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'একক মূল্য (৳)' : 'Unit Price (BDT)'}</span>
                <input
                  type="number"
                  min={1}
                  className="erp-input"
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value) || 1)}
                  required
                />
              </label>
              <div
                className="erp-form-field-full"
                style={{
                  display: 'flex',
                  gap: '8px',
                  justifyContent: 'flex-end',
                  marginTop: '6px',
                }}
              >
                <button type="button" className="erp-btn" onClick={() => setCreateOpen(false)}>
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button type="submit" className="erp-btn erp-btn-primary" disabled={isSyncing}>
                  {isSyncing
                    ? isBn
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Saving...'
                    : isBn
                      ? 'সেলস অর্ডার সংরক্ষণ করুন'
                      : 'Save Sales Order'}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {toast ? (
        <div className="erp-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </ErpShell>
  );
}
