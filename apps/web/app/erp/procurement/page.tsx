'use client';

import Link from 'next/link';
import { type FormEvent, useMemo, useState } from 'react';
import { ApiError, apiCreatePurchaseOrder } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { ErpShell } from '../erp-shell';
import '../erp.css';
import '../erp-modules.css';

type PoStatus =
  | 'Received'
  | 'Partially Received'
  | 'Awaiting Receipt'
  | 'In Progress'
  | 'Cancelled'
  | 'Awaiting Approval';
type ApprovalStatus = 'Approved' | 'Pending' | 'Rejected';

interface PurchaseOrder {
  id: string;
  initials: string;
  supplier: string;
  orderDate: string;
  amount: string;
  approval: ApprovalStatus;
  grnPct: number;
  status: PoStatus;
  warehouse: string;
  itemsSummary: string;
}

const INITIAL_POS: PurchaseOrder[] = [
  {
    id: 'PO-2026-0148',
    initials: 'MB',
    supplier: 'M/S Mammun Enterprises',
    orderDate: 'Nov 30, 2026',
    amount: 'BDT 8,40,000',
    approval: 'Approved',
    grnPct: 100,
    status: 'Received',
    warehouse: 'Dhaka Central Hub',
    itemsSummary: 'Industrial Packaging & Raw Materials (120 units)',
  },
  {
    id: 'PO-2026-0147',
    initials: 'GS',
    supplier: 'Green Supply Co.',
    orderDate: 'Nov 29, 2026',
    amount: 'BDT 5,20,000',
    approval: 'Approved',
    grnPct: 60,
    status: 'Partially Received',
    warehouse: 'Chattogram Depot',
    itemsSummary: 'Office Electronics & Peripherals (45 units)',
  },
  {
    id: 'PO-2026-0146',
    initials: 'DP',
    supplier: 'Delta Distributors',
    orderDate: 'Nov 28, 2026',
    amount: 'BDT 3,75,000',
    approval: 'Pending',
    grnPct: 0,
    status: 'Awaiting Receipt',
    warehouse: 'Dhaka Central Hub',
    itemsSummary: 'Network Switches & Cabling (30 units)',
  },
  {
    id: 'PO-2026-0145',
    initials: 'TE',
    supplier: 'TechZone Bangladesh',
    orderDate: 'Nov 27, 2026',
    amount: 'BDT 6,80,000',
    approval: 'Approved',
    grnPct: 80,
    status: 'In Progress',
    warehouse: 'Head Office Store',
    itemsSummary: 'Workstation Laptops & Monitors (18 units)',
  },
  {
    id: 'PO-2026-0144',
    initials: 'AF',
    supplier: 'Arafat Traders',
    orderDate: 'Nov 26, 2026',
    amount: 'BDT 2,40,000',
    approval: 'Rejected',
    grnPct: 0,
    status: 'Cancelled',
    warehouse: 'Sylhet Branch',
    itemsSummary: 'Spare Parts & Consumables (60 units)',
  },
  {
    id: 'PO-2026-0143',
    initials: 'SR',
    supplier: 'Sunrise Retail Supply',
    orderDate: 'Nov 25, 2026',
    amount: 'BDT 4,95,000',
    approval: 'Approved',
    grnPct: 100,
    status: 'Received',
    warehouse: 'Dhaka Central Hub',
    itemsSummary: 'POS Thermal Printers & Scanners (25 units)',
  },
  {
    id: 'PO-2026-0142',
    initials: 'BI',
    supplier: 'Bismillah Imports',
    orderDate: 'Nov 24, 2026',
    amount: 'BDT 3,60,000',
    approval: 'Approved',
    grnPct: 50,
    status: 'Partially Received',
    warehouse: 'Chattogram Depot',
    itemsSummary: 'Steel Shelving & Pallet Racks (16 units)',
  },
  {
    id: 'PO-2026-0141',
    initials: 'CT',
    supplier: 'Crown Tech Ltd.',
    orderDate: 'Nov 23, 2026',
    amount: 'BDT 7,20,000',
    approval: 'Pending',
    grnPct: 0,
    status: 'Awaiting Approval',
    warehouse: 'Head Office Store',
    itemsSummary: 'Server Rack & UPS Backup Units (4 units)',
  },
];

const TOP_SUPPLIERS = [
  { name: 'M/S Mammun Enterprises', amount: 'BDT 8,40,000', orders: 5 },
  { name: 'TechZone Bangladesh', amount: 'BDT 6,80,000', orders: 4 },
  { name: 'Green Supply Co.', amount: 'BDT 5,20,000', orders: 3 },
  { name: 'Sunrise Retail Supply', amount: 'BDT 4,95,000', orders: 3 },
  { name: 'Bismillah Imports', amount: 'BDT 3,60,000', orders: 2 },
];

const PENDING_TASKS = [
  { label: 'Purchase Requests to Review', count: 4, tone: 'warning' },
  { label: 'Purchase Orders for Approval', count: 6, tone: 'warning' },
  { label: 'Expected Deliveries (This Week)', count: 8, tone: 'success' },
  { label: 'Items Below Reorder Level', count: 12, tone: 'danger' },
];

function statusBadgeClass(status: PoStatus): string {
  if (status === 'Received') return 'erp-badge erp-badge-success';
  if (status === 'Partially Received' || status === 'In Progress')
    return 'erp-badge erp-badge-info';
  if (status === 'Cancelled') return 'erp-badge erp-badge-danger';
  return 'erp-badge erp-badge-warning';
}

function approvalBadgeClass(approval: ApprovalStatus): string {
  if (approval === 'Approved') return 'erp-badge erp-badge-success';
  if (approval === 'Rejected') return 'erp-badge erp-badge-danger';
  return 'erp-badge erp-badge-warning';
}

export default function ProcurementPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>(INITIAL_POS);
  const [activeTab, setActiveTab] = useState<'orders' | 'requests' | 'grn' | 'suppliers'>('orders');
  const [search, setSearch] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedPoId, setSelectedPoId] = useState<string>(INITIAL_POS[0]?.id ?? 'PO-2026-0148');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  const [newSupplier, setNewSupplier] = useState('M/S Mammun Enterprises');
  const [newAmount, setNewAmount] = useState('4,50,000');
  const [newWarehouse, setNewWarehouse] = useState('Dhaka Central Hub');
  const [newItems, setNewItems] = useState('Raw Materials & Packaging');

  const suppliersList = useMemo(() => Array.from(new Set(orders.map((o) => o.supplier))), [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q || o.id.toLowerCase().includes(q) || o.supplier.toLowerCase().includes(q);
      const matchSupplier = supplierFilter === 'all' || o.supplier === supplierFilter;
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      return matchSearch && matchSupplier && matchStatus;
    });
  }, [orders, search, supplierFilter, statusFilter]);

  const selectedPo = orders.find((o) => o.id === selectedPoId) ?? orders[0];

  const handleCreatePo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextNum = 149 + orders.length - INITIAL_POS.length;
    const previewId = `PO-2026-0${nextNum}`;
    const initials = newSupplier
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] ?? 'S')
      .join('')
      .toUpperCase();
    const created: PurchaseOrder = {
      id: previewId,
      initials,
      supplier: newSupplier,
      orderDate: 'Dec 01, 2026',
      amount: `BDT ${newAmount}`,
      approval: 'Pending',
      grnPct: 0,
      status: 'Awaiting Approval',
      warehouse: newWarehouse,
      itemsSummary: newItems,
    };
    setOrders((prev) => [created, ...prev]);
    setSelectedPoId(created.id);
    setShowCreateModal(false);
    setIsSyncing(true);

    const parsedAmount = Number(newAmount.replace(/[^0-9.]/g, '')) || 0;
    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      const response = await apiCreatePurchaseOrder(
        {
          commandId: crypto.randomUUID(),
          supplierName: created.supplier,
          warehouseName: created.warehouse,
          amountMinor: Math.round(parsedAmount * 100),
          currency: 'BDT',
          itemsSummary: created.itemsSummary,
        },
        scope,
      );
      const savedId = response.purchaseOrderId || previewId;
      setOrders((prev) => prev.map((o) => (o.id === previewId ? { ...o, id: savedId } : o)));
      setSelectedPoId(savedId);
      setSyncStatus({
        mode: 'live',
        message: `Synced with live API — purchase order ${savedId} saved for ${created.supplier}.`,
      });
      setToastMsg(`Created ${savedId} for ${created.supplier}`);
    } catch (error) {
      const reason =
        error instanceof ApiError
          ? error.status === 0
            ? 'API offline'
            : error.status === 401 || error.status === 403
              ? 'unauthenticated'
              : error.message
          : 'API unavailable';
      setSyncStatus({
        mode: 'preview',
        message: `Local preview mode (${reason}) — ${previewId} is shown locally and not persisted to the server.`,
      });
      setToastMsg('');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleApprovePo = (id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, approval: 'Approved', status: 'Awaiting Receipt' } : o,
      ),
    );
    setToastMsg(`${id} approved and ready for goods receipt.`);
  };

  const handleReceiveGrn = (id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, approval: 'Approved', grnPct: 100, status: 'Received' } : o,
      ),
    );
    setToastMsg(`Full GRN recorded for ${id}.`);
  };

  return (
    <ErpShell
      searchPlaceholder="Search anything... (e.g., PO, supplier, product, GRN)"
      onSearchChange={setSearch}
    >
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp">Purchase</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Procurement</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Procurement</h1>
          <p className="erp-page-sub">
            Manage purchase requests, supplier orders, approvals and goods receipts.
          </p>
        </div>
        <div className="erp-page-actions">
          <button type="button" className="erp-btn" onClick={() => setActiveTab('requests')}>
            Purchase Request
          </button>
          <button type="button" className="erp-btn" onClick={() => setShowCreateModal(true)}>
            PO from Request
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            + Create Purchase Order
          </button>
        </div>
      </header>

      {syncStatus && (
        <div
          className="erp-toast-banner"
          role="status"
          aria-live="polite"
          style={{
            borderColor: syncStatus.mode === 'live' ? '#86efac' : '#fcd34d',
            background: syncStatus.mode === 'live' ? '#f0fdf4' : '#fffbeb',
            color: syncStatus.mode === 'live' ? '#166534' : '#92400e',
          }}
        >
          <span>{syncStatus.message}</span>
          <button
            type="button"
            className="erp-btn erp-btn-sm"
            onClick={() => setSyncStatus(null)}
            aria-label="Dismiss sync status"
          >
            Dismiss
          </button>
        </div>
      )}

      {toastMsg && !syncStatus && (
        <div className="erp-toast-banner" role="status">
          <span>{toastMsg}</span>
          <button type="button" className="erp-btn erp-btn-sm" onClick={() => setToastMsg('')}>
            Dismiss
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <section className="erp-kpi-grid-4" aria-label="Procurement summary metrics">
        <div className="erp-kpi-card">
          <div className="erp-kpi-icon">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                d="M3 4H5.5L7.8 14.5H18.5L21 7H6.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9.2" cy="18.5" r="1.5" />
              <circle cx="17.5" cy="18.5" r="1.5" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Purchase (This Month)</div>
            <div className="erp-kpi-value">BDT 28,60,000</div>
            <div className="erp-kpi-trend">
              ↑ +14.2% <span>vs. last month</span>
            </div>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-icon">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M8 8H16M8 12H16M8 16H12" strokeLinecap="round" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Purchase Orders</div>
            <div className="erp-kpi-value">{orders.length + 28}</div>
            <div className="erp-kpi-trend">↑ +9.1%</div>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-icon">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="2" y="7" width="13" height="10" rx="1.5" />
              <path d="M15 10H19.5L22 13V17H15V10Z" strokeLinejoin="round" />
              <circle cx="6.5" cy="18.5" r="1.5" />
              <circle cx="18.5" cy="18.5" r="1.5" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Goods Received</div>
            <div className="erp-kpi-value">27</div>
            <div className="erp-kpi-trend">(75%)</div>
          </div>
        </div>

        <div className="erp-kpi-card erp-kpi-card-warn">
          <div className="erp-kpi-icon erp-kpi-icon-amber">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7V12L15 14" strokeLinecap="round" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Pending Approvals</div>
            <div className="erp-kpi-value">
              {orders.filter((o) => o.approval === 'Pending').length + 4}
            </div>
            <div className="erp-kpi-trend">
              <span>Action needed</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sub-tabs */}
      <div className="erp-subtabs" role="tablist" aria-label="Procurement sections">
        {(
          [
            { id: 'orders', label: 'Purchase Orders' },
            { id: 'requests', label: 'Purchase Requests' },
            { id: 'grn', label: 'Goods Receipts (GRN)' },
            { id: 'suppliers', label: 'Suppliers' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`erp-subtab ${activeTab === tab.id ? 'erp-subtab-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content + Right Rail */}
      <div className="erp-mod-grid-main">
        <div className="erp-mod-stack">
          <div className="erp-card">
            <div className="erp-filter-bar">
              <div className="erp-filter-search">
                <input
                  type="search"
                  className="erp-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by PO no., supplier, or product..."
                  aria-label="Search purchase orders"
                />
              </div>

              <select
                className="erp-select"
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                aria-label="Filter by supplier"
              >
                <option value="all">All Suppliers</option>
                {suppliersList.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                className="erp-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value="Received">Received</option>
                <option value="Partially Received">Partially Received</option>
                <option value="Awaiting Receipt">Awaiting Receipt</option>
                <option value="In Progress">In Progress</option>
                <option value="Awaiting Approval">Awaiting Approval</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">PO No.</th>
                    <th scope="col">Supplier</th>
                    <th scope="col">Order Date</th>
                    <th scope="col">Amount (BDT)</th>
                    <th scope="col">Approval</th>
                    <th scope="col">GRN Progress</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((po) => (
                    <tr
                      key={po.id}
                      className={selectedPo?.id === po.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedPoId(po.id)}
                        >
                          {po.id}
                        </button>
                      </td>
                      <td>
                        <div className="erp-entity-cell">
                          <span className="erp-entity-avatar">{po.initials}</span>
                          <div className="erp-entity-meta">
                            <strong>{po.supplier}</strong>
                          </div>
                        </div>
                      </td>
                      <td>{po.orderDate}</td>
                      <td>{po.amount}</td>
                      <td>
                        <span className={approvalBadgeClass(po.approval)}>{po.approval}</span>
                      </td>
                      <td>
                        <div className="erp-progress-cell">
                          <span className="erp-progress-label">{po.grnPct}%</span>
                          <div className="erp-progress-track">
                            <div className="erp-progress-fill" style={{ width: `${po.grnPct}%` }} />
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={statusBadgeClass(po.status)}>{po.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="erp-mobile-cards">
              {filtered.map((po) => (
                <button
                  key={po.id}
                  type="button"
                  className={`erp-mobile-card-btn ${selectedPo?.id === po.id ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedPoId(po.id)}
                >
                  <div className="erp-kv-row">
                    <strong>{po.id}</strong>
                    <span className={statusBadgeClass(po.status)}>{po.status}</span>
                  </div>
                  <div className="erp-kv-row">
                    <span>{po.supplier}</span>
                    <strong>{po.amount}</strong>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Selected PO Detail Panel */}
          {selectedPo && (
            <div className="erp-card">
              <div className="erp-card-head">
                <div>
                  <h2 className="erp-card-title">
                    {selectedPo.id} — {selectedPo.supplier}
                  </h2>
                  <p className="erp-page-sub">
                    {selectedPo.warehouse} • {selectedPo.itemsSummary}
                  </p>
                </div>
                <span className={statusBadgeClass(selectedPo.status)}>{selectedPo.status}</span>
              </div>
              <div className="erp-page-actions">
                {selectedPo.approval === 'Pending' && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-primary erp-btn-sm"
                    onClick={() => handleApprovePo(selectedPo.id)}
                  >
                    Approve Order
                  </button>
                )}
                {selectedPo.grnPct < 100 && selectedPo.status !== 'Cancelled' && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-sm"
                    onClick={() => handleReceiveGrn(selectedPo.id)}
                  >
                    Record Full GRN (100%)
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Rail */}
        <aside className="erp-mod-side-stack">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Pending Purchasing Tasks</h2>
            </div>
            <div className="erp-list-stack">
              {PENDING_TASKS.map((task) => (
                <div key={task.label} className="erp-list-row">
                  <span className="erp-list-title">{task.label}</span>
                  <span className={`erp-badge erp-badge-${task.tone}`}>{task.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Goods Receipt Overview</h2>
            </div>
            <div className="erp-donut-wrap">
              <svg width="104" height="104" viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="16" fill="none" stroke="#e2ede8" strokeWidth="6" />
                <circle
                  cx="22"
                  cy="22"
                  r="16"
                  fill="none"
                  stroke="#0a8f5b"
                  strokeWidth="6"
                  strokeDasharray="75 25"
                  strokeDashoffset="25"
                />
                <text
                  x="22"
                  y="21"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="800"
                  fill="#112420"
                >
                  75%
                </text>
                <text x="22" y="27" textAnchor="middle" fontSize="4.2" fill="#5b706b">
                  Received
                </text>
              </svg>
              <div className="erp-donut-legend">
                <div className="erp-legend-row">
                  <span className="erp-legend-left">
                    <span className="erp-legend-dot" style={{ background: '#0a8f5b' }} />
                    Received
                  </span>
                  <strong>27</strong>
                </div>
                <div className="erp-legend-row">
                  <span className="erp-legend-left">
                    <span className="erp-legend-dot" style={{ background: '#6ee7b7' }} />
                    Partially Received
                  </span>
                  <strong>6</strong>
                </div>
                <div className="erp-legend-row">
                  <span className="erp-legend-left">
                    <span className="erp-legend-dot" style={{ background: '#cbd5e1' }} />
                    Not Received
                  </span>
                  <strong>3</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Top Suppliers (This Month)</h2>
            </div>
            <div className="erp-list-stack">
              {TOP_SUPPLIERS.map((sup) => (
                <div key={sup.name} className="erp-list-row">
                  <div>
                    <div className="erp-list-title">{sup.name}</div>
                    <div className="erp-list-sub">{sup.orders} orders</div>
                  </div>
                  <strong className="erp-tabular">{sup.amount}</strong>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Create Purchase Order Modal */}
      {showCreateModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="po-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowCreateModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreatePo}>
            <div className="erp-modal-head">
              <h2 id="po-modal-title">Create Purchase Order</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowCreateModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Supplier</span>
                <input
                  type="text"
                  required
                  value={newSupplier}
                  onChange={(e) => setNewSupplier(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Amount (BDT)</span>
                <input
                  type="text"
                  required
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Target Warehouse</span>
                <select value={newWarehouse} onChange={(e) => setNewWarehouse(e.target.value)}>
                  <option value="Dhaka Central Hub">Dhaka Central Hub</option>
                  <option value="Chattogram Depot">Chattogram Depot</option>
                  <option value="Head Office Store">Head Office Store</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Items Summary</span>
                <input
                  type="text"
                  required
                  value={newItems}
                  onChange={(e) => setNewItems(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary" disabled={isSyncing}>
                {isSyncing ? 'Saving...' : 'Save Purchase Order'}
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
