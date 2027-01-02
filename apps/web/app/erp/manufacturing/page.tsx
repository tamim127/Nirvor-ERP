'use client';

import Link from 'next/link';
import { type FormEvent, useMemo, useState } from 'react';
import { ApiError, apiCreateWorkOrder } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { ErpShell } from '../erp-shell';
import '../erp-advanced.css';

type WorkOrderStatus = 'In Production' | 'Completed' | 'Planned' | 'Delayed';

interface BomItem {
  component: string;
  sku: string;
  required: number;
  issued: number;
}

interface QualityCheckpoint {
  id: string;
  label: string;
  passed: boolean;
}

interface WorkOrder {
  id: string;
  product: string;
  sku: string;
  qtyPlan: number;
  qtyDone: number;
  status: WorkOrderStatus;
  dueDate: string;
  startDate: string;
  line: string;
  assignedTo: string;
  workCenter: string;
  priority: 'High' | 'Medium' | 'Low';
  bom: BomItem[];
  checkpoints: QualityCheckpoint[];
}

const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    id: 'WO-2026-0148',
    product: 'Office Chair',
    sku: 'CH-1001',
    qtyPlan: 100,
    qtyDone: 80,
    status: 'In Production',
    dueDate: 'Nov 30, 2026',
    startDate: 'Nov 24, 2026',
    line: 'Line A',
    assignedTo: 'Production Team A',
    workCenter: 'Assembly',
    priority: 'High',
    bom: [
      { component: 'Chair Frame', sku: 'FR-001', required: 100, issued: 100 },
      { component: 'Seat Cushion', sku: 'SC-002', required: 100, issued: 80 },
      { component: 'Backrest', sku: 'BR-003', required: 100, issued: 80 },
      { component: 'Screw Set', sku: 'HW-004', required: 400, issued: 320 },
    ],
    checkpoints: [
      { id: 'q1', label: 'Incoming Material Inspection', passed: true },
      { id: 'q2', label: 'In-Process Quality Check', passed: true },
      { id: 'q3', label: 'Final Quality Inspection', passed: false },
    ],
  },
  {
    id: 'WO-2026-0147',
    product: 'Office Desk',
    sku: 'DK-2001',
    qtyPlan: 50,
    qtyDone: 50,
    status: 'Completed',
    dueDate: 'Nov 28, 2026',
    startDate: 'Nov 18, 2026',
    line: 'Line B',
    assignedTo: 'Production Team B',
    workCenter: 'Woodworking',
    priority: 'Medium',
    bom: [
      { component: 'Desk Top (Oak)', sku: 'DT-201', required: 50, issued: 50 },
      { component: 'Steel Legs Pair', sku: 'SL-202', required: 50, issued: 50 },
      { component: 'Cable Tray', sku: 'CT-203', required: 50, issued: 50 },
    ],
    checkpoints: [
      { id: 'q1', label: 'Incoming Material Inspection', passed: true },
      { id: 'q2', label: 'In-Process Quality Check', passed: true },
      { id: 'q3', label: 'Final Quality Inspection', passed: true },
    ],
  },
  {
    id: 'WO-2026-0146',
    product: 'Storage Cabinet',
    sku: 'CB-3001',
    qtyPlan: 30,
    qtyDone: 18,
    status: 'In Production',
    dueDate: 'Dec 02, 2026',
    startDate: 'Nov 23, 2026',
    line: 'Line C',
    assignedTo: 'Metal Fabrication',
    workCenter: 'Sheet Metal',
    priority: 'Medium',
    bom: [
      { component: 'Steel Sheet 18G', sku: 'SS-301', required: 90, issued: 60 },
      { component: 'Lock Mechanism', sku: 'LK-302', required: 30, issued: 18 },
    ],
    checkpoints: [
      { id: 'q1', label: 'Incoming Material Inspection', passed: true },
      { id: 'q2', label: 'In-Process Quality Check', passed: false },
      { id: 'q3', label: 'Final Quality Inspection', passed: false },
    ],
  },
  {
    id: 'WO-2026-0145',
    product: 'Metal Shelf',
    sku: 'SH-4001',
    qtyPlan: 80,
    qtyDone: 64,
    status: 'In Production',
    dueDate: 'Dec 03, 2026',
    startDate: 'Nov 22, 2026',
    line: 'Line A',
    assignedTo: 'Production Team A',
    workCenter: 'Powder Coating',
    priority: 'High',
    bom: [
      { component: 'Slotted Angle Bar', sku: 'SA-401', required: 320, issued: 280 },
      { component: 'Shelf Deck', sku: 'SD-402', required: 400, issued: 320 },
    ],
    checkpoints: [
      { id: 'q1', label: 'Incoming Material Inspection', passed: true },
      { id: 'q2', label: 'In-Process Quality Check', passed: true },
      { id: 'q3', label: 'Final Quality Inspection', passed: false },
    ],
  },
  {
    id: 'WO-2026-0144',
    product: 'Visitor Chair',
    sku: 'VC-1001',
    qtyPlan: 120,
    qtyDone: 0,
    status: 'Planned',
    dueDate: 'Dec 05, 2026',
    startDate: 'Nov 29, 2026',
    line: 'Line B',
    assignedTo: 'Production Team C',
    workCenter: 'Assembly',
    priority: 'Low',
    bom: [
      { component: 'Chrome Frame', sku: 'CF-101', required: 120, issued: 0 },
      { component: 'Mesh Back', sku: 'MB-102', required: 120, issued: 0 },
    ],
    checkpoints: [
      { id: 'q1', label: 'Incoming Material Inspection', passed: false },
      { id: 'q2', label: 'In-Process Quality Check', passed: false },
      { id: 'q3', label: 'Final Quality Inspection', passed: false },
    ],
  },
  {
    id: 'WO-2026-0143',
    product: 'Meeting Table',
    sku: 'MT-5001',
    qtyPlan: 20,
    qtyDone: 4,
    status: 'Delayed',
    dueDate: 'Dec 06, 2026',
    startDate: 'Nov 20, 2026',
    line: 'Line C',
    assignedTo: 'Woodworking Team',
    workCenter: 'Finishing',
    priority: 'High',
    bom: [
      { component: 'Conference Top', sku: 'CT-501', required: 20, issued: 8 },
      { component: 'Center Pedestal', sku: 'CP-502', required: 40, issued: 12 },
    ],
    checkpoints: [
      { id: 'q1', label: 'Incoming Material Inspection', passed: true },
      { id: 'q2', label: 'In-Process Quality Check', passed: false },
      { id: 'q3', label: 'Final Quality Inspection', passed: false },
    ],
  },
];

function getStatusPillClass(status: WorkOrderStatus): string {
  switch (status) {
    case 'Completed':
      return 'adv-pill adv-pill-green';
    case 'In Production':
      return 'adv-pill adv-pill-blue';
    case 'Delayed':
      return 'adv-pill adv-pill-red';
    default:
      return 'adv-pill adv-pill-amber';
  }
}

export default function ManufacturingPage() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(INITIAL_WORK_ORDERS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_WORK_ORDERS[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | WorkOrderStatus>('All');
  const [activeTab, setActiveTab] = useState('Work Orders');
  const [factory, setFactory] = useState('Main Factory (Gazipur)');
  const [modalOpen, setModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  // New Work Order form state
  const [newProduct, setNewProduct] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newQty, setNewQty] = useState('40');
  const [newDueDate, setNewDueDate] = useState('Dec 12, 2026');

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workOrders.filter((wo) => {
      const matchesStatus = statusFilter === 'All' || wo.status === statusFilter;
      const matchesQuery =
        !q ||
        wo.id.toLowerCase().includes(q) ||
        wo.product.toLowerCase().includes(q) ||
        wo.sku.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [workOrders, searchQuery, statusFilter]);

  const selectedOrder =
    workOrders.find((wo) => wo.id === selectedId) ?? filteredOrders[0] ?? workOrders[0];

  const inProdCount = workOrders.filter((w) => w.status === 'In Production').length;
  const completedCount = workOrders.filter((w) => w.status === 'Completed').length;
  const delayedCount = workOrders.filter((w) => w.status === 'Delayed').length;
  const totalProduced = workOrders.reduce((acc, w) => acc + w.qtyDone, 0);

  function handleToggleCheckpoint(checkpointId: string) {
    if (!selectedOrder) return;
    setWorkOrders((prev) =>
      prev.map((wo) => {
        if (wo.id !== selectedOrder.id) return wo;
        return {
          ...wo,
          checkpoints: wo.checkpoints.map((cp) =>
            cp.id === checkpointId ? { ...cp, passed: !cp.passed } : cp,
          ),
        };
      }),
    );
  }

  async function handleCreateWorkOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newProduct.trim() || isSyncing) return;
    const qtyNum = Math.max(1, Number.parseInt(newQty, 10) || 25);
    const idNum = 149 + workOrders.length;
    const previewId = `WO-2026-0${idNum}`;
    const created: WorkOrder = {
      id: previewId,
      product: newProduct.trim(),
      sku: newSku.trim() || `PRD-${idNum}`,
      qtyPlan: qtyNum,
      qtyDone: 0,
      status: 'Planned',
      dueDate: newDueDate.trim() || 'Dec 15, 2026',
      startDate: 'Nov 30, 2026',
      line: 'Line A',
      assignedTo: 'Production Team A',
      workCenter: 'Assembly',
      priority: 'Medium',
      bom: [
        {
          component: `${newProduct.trim()} Frame`,
          sku: `RM-${idNum}A`,
          required: qtyNum,
          issued: 0,
        },
        { component: 'Hardware Pack', sku: `HW-${idNum}B`, required: qtyNum * 2, issued: 0 },
      ],
      checkpoints: [
        { id: 'q1', label: 'Incoming Material Inspection', passed: false },
        { id: 'q2', label: 'In-Process Quality Check', passed: false },
        { id: 'q3', label: 'Final Quality Inspection', passed: false },
      ],
    };
    setWorkOrders((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setNewProduct('');
    setNewSku('');
    setModalOpen(false);
    setIsSyncing(true);

    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      const response = await apiCreateWorkOrder(
        {
          commandId: crypto.randomUUID(),
          product: created.product,
          sku: created.sku,
          plannedQuantity: created.qtyPlan,
          dueDate: created.dueDate,
          factory,
        },
        scope,
      );
      const savedId = response.workOrderId || previewId;
      setWorkOrders((prev) =>
        prev.map((wo) => (wo.id === previewId ? { ...wo, id: savedId } : wo)),
      );
      setSelectedId(savedId);
      setSyncStatus({
        mode: 'live',
        message: `Synced with live API — work order ${savedId} created for ${created.product}.`,
      });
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
    } finally {
      setIsSyncing(false);
    }
  }

  const passedCheckpoints = selectedOrder?.checkpoints.filter((cp) => cp.passed).length ?? 0;

  return (
    <ErpShell
      searchPlaceholder="Search work order, product, BOM, machine..."
      onSearchChange={setSearchQuery}
    >
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Manufacturing</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Production</span>
            </nav>
            <h1 className="adv-title">Manufacturing Operations</h1>
            <p className="adv-subtitle">
              Plan, execute and monitor production from work order to finished goods.
            </p>
          </div>

          <div className="adv-head-actions">
            <select
              aria-label="Select factory"
              className="adv-select-pill"
              value={factory}
              onChange={(e) => setFactory(e.target.value)}
            >
              <option value="Main Factory (Gazipur)">Main Factory (Gazipur)</option>
              <option value="Chattogram Assembly Unit">Chattogram Assembly Unit</option>
            </select>
            <button type="button" className="adv-btn-primary" onClick={() => setModalOpen(true)}>
              <span>+ New Work Order</span>
            </button>
          </div>
        </div>

        {syncStatus ? (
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
        ) : null}

        {/* KPI Cards */}
        <section className="adv-kpi-grid" aria-label="Manufacturing KPIs">
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Total Work Orders</div>
            <div className="adv-kpi-value">{workOrders.length}</div>
            <div className="adv-kpi-delta">+14.3% vs last month</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">In Production</div>
            <div className="adv-kpi-value">{inProdCount}</div>
            <div className="adv-kpi-delta">Active lines</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Completed</div>
            <div className="adv-kpi-value">{completedCount}</div>
            <div className="adv-kpi-delta">On schedule</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Delayed</div>
            <div className="adv-kpi-value">{delayedCount}</div>
            <div className="adv-kpi-delta tone-amber">Needs attention</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Production Output</div>
            <div className="adv-kpi-value">{totalProduced.toLocaleString('en-US')} Units</div>
            <div className="adv-kpi-delta">96.4% Plan vs Actual</div>
          </div>
        </section>

        {/* Sub-Navigation Tabs */}
        <div className="adv-tabs-row" role="tablist" aria-label="Manufacturing views">
          {['Work Orders', 'Production Plan', 'BOM', 'Material Requirement', 'Quality Control'].map(
            (tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                className={`adv-tab-btn ${activeTab === tab ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ),
          )}
        </div>

        <div className="adv-main-split">
          {/* Left Column: Work Orders Table */}
          <div className="adv-left-col">
            <section className="adv-card" aria-label="Work orders list">
              <div className="adv-filter-bar">
                <input
                  type="search"
                  aria-label="Search work orders"
                  className="adv-search-input"
                  placeholder="Search work order (WO no., product, SKU)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  aria-label="Filter by work order status"
                  className="adv-select-pill"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | WorkOrderStatus)}
                >
                  <option value="All">All Status</option>
                  <option value="In Production">In Production</option>
                  <option value="Completed">Completed</option>
                  <option value="Planned">Planned</option>
                  <option value="Delayed">Delayed</option>
                </select>
              </div>

              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>Work Order</th>
                      <th>Product</th>
                      <th>Qty (Plan)</th>
                      <th>Qty (Done)</th>
                      <th>Progress</th>
                      <th>Status</th>
                      <th>Due Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((wo) => {
                      const pct = Math.round((wo.qtyDone / wo.qtyPlan) * 100);
                      return (
                        <tr key={wo.id}>
                          <td>
                            <button
                              type="button"
                              className="adv-row-btn"
                              onClick={() => setSelectedId(wo.id)}
                            >
                              {wo.id}
                            </button>
                          </td>
                          <td>
                            <strong>{wo.product}</strong>
                            <div style={{ fontSize: 11.5, color: 'var(--erp-muted)' }}>
                              SKU: {wo.sku}
                            </div>
                          </td>
                          <td>{wo.qtyPlan}</td>
                          <td>{wo.qtyDone}</td>
                          <td>
                            <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                              {pct}%
                            </div>
                            <div className="adv-progress-track">
                              <div className="adv-progress-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </td>
                          <td>
                            <span className={getStatusPillClass(wo.status)}>{wo.status}</span>
                          </td>
                          <td>{wo.dueDate}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right Column: Work Order Details, BOM, Material Availability, Quality Checkpoints */}
          {selectedOrder ? (
            <aside className="adv-right-col" aria-label="Work order details">
              <section className="adv-card">
                <div className="adv-card-head">
                  <div>
                    <h2 className="adv-card-title">Work Order Details</h2>
                    <p className="adv-card-sub">
                      {selectedOrder.product} (SKU: {selectedOrder.sku})
                    </p>
                  </div>
                  <span className="adv-pill adv-pill-green">{selectedOrder.id}</span>
                </div>

                <div className="adv-stage-track">
                  {['Planned', 'Material', 'Production', 'Quality', 'Complete'].map(
                    (stage, idx) => {
                      const isDone =
                        selectedOrder.status === 'Completed' ||
                        (selectedOrder.status === 'In Production' && idx <= 2) ||
                        (selectedOrder.status === 'Planned' && idx === 0) ||
                        (selectedOrder.status === 'Delayed' && idx <= 1);
                      return (
                        <div key={stage} className={`adv-stage-node ${isDone ? 'is-done' : ''}`}>
                          <span className="adv-stage-dot">{isDone ? '✓' : idx + 1}</span>
                          <span>{stage}</span>
                        </div>
                      );
                    },
                  )}
                </div>

                <div className="adv-meta-grid">
                  <div>
                    <span className="adv-meta-label">Start Date</span>
                    <span className="adv-meta-val">{selectedOrder.startDate}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Due Date</span>
                    <span className="adv-meta-val">{selectedOrder.dueDate}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Production Line</span>
                    <span className="adv-meta-val">{selectedOrder.line}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Work Center</span>
                    <span className="adv-meta-val">{selectedOrder.workCenter}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Assigned To</span>
                    <span className="adv-meta-val">{selectedOrder.assignedTo}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Priority</span>
                    <span className="adv-pill adv-pill-red">{selectedOrder.priority}</span>
                  </div>
                </div>
              </section>

              <section className="adv-card">
                <div className="adv-card-head">
                  <h2 className="adv-card-title">BOM (Bill of Materials)</h2>
                  <span className="adv-pill adv-pill-neutral">Version: v1.2</span>
                </div>
                <div className="adv-table-wrap">
                  <table className="adv-table">
                    <thead>
                      <tr>
                        <th>Component</th>
                        <th>SKU</th>
                        <th>Req</th>
                        <th>Issued</th>
                        <th>Bal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.bom.map((item) => {
                        const balance = Math.max(0, item.required - item.issued);
                        return (
                          <tr key={item.sku}>
                            <td>{item.component}</td>
                            <td>{item.sku}</td>
                            <td>{item.required}</td>
                            <td>{item.issued}</td>
                            <td>
                              <span
                                className={`adv-pill ${balance === 0 ? 'adv-pill-green' : 'adv-pill-amber'}`}
                              >
                                {balance}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="adv-card">
                <div className="adv-card-head">
                  <h2 className="adv-card-title">Material Availability</h2>
                  <span className="adv-pill adv-pill-green">78% Available</span>
                </div>
                <div className="adv-donut-row">
                  <svg viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
                    <circle cx="40" cy="40" r="30" fill="none" stroke="#e5efeb" strokeWidth="10" />
                    <circle
                      cx="40"
                      cy="40"
                      r="30"
                      fill="none"
                      stroke="#0a8f5b"
                      strokeWidth="10"
                      strokeDasharray="147 189"
                      transform="rotate(-90 40 40)"
                    />
                    <text
                      x="40"
                      y="44"
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="800"
                      fill="#112420"
                    >
                      78%
                    </text>
                  </svg>
                  <ul className="adv-legend-list">
                    <li className="adv-legend-item">
                      <span className="adv-legend-label">
                        <span className="adv-dot" style={{ background: '#0a8f5b' }} /> Available
                      </span>
                      <strong>28</strong>
                    </li>
                    <li className="adv-legend-item">
                      <span className="adv-legend-label">
                        <span className="adv-dot" style={{ background: '#f59e0b' }} /> Low Stock
                      </span>
                      <strong>4</strong>
                    </li>
                    <li className="adv-legend-item">
                      <span className="adv-legend-label">
                        <span className="adv-dot" style={{ background: '#dc2626' }} /> Out of Stock
                      </span>
                      <strong>1</strong>
                    </li>
                  </ul>
                </div>
              </section>

              <section className="adv-card">
                <div className="adv-card-head">
                  <h2 className="adv-card-title">Quality Checkpoints</h2>
                  <span className="adv-pill adv-pill-green">
                    Overall: {passedCheckpoints}/{selectedOrder.checkpoints.length} Passed
                  </span>
                </div>
                <ul className="adv-check-list">
                  {selectedOrder.checkpoints.map((cp) => (
                    <li key={cp.id}>
                      <button
                        type="button"
                        className="adv-check-btn"
                        onClick={() => handleToggleCheckpoint(cp.id)}
                      >
                        <span>{cp.label}</span>
                        <span
                          className={`adv-pill ${cp.passed ? 'adv-pill-green' : 'adv-pill-amber'}`}
                        >
                          {cp.passed ? 'Passed' : 'Pending'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          ) : null}
        </div>
      </div>

      {modalOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-wo-title"
        >
          <form className="adv-modal-card" onSubmit={handleCreateWorkOrder}>
            <h2 id="new-wo-title" className="adv-card-title">
              Create New Work Order
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="wo-product">
                Product Name
              </label>
              <input
                id="wo-product"
                type="text"
                className="adv-form-input"
                placeholder="Executive Desk"
                value={newProduct}
                onChange={(e) => setNewProduct(e.target.value)}
                required
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="wo-sku">
                Product SKU
              </label>
              <input
                id="wo-sku"
                type="text"
                className="adv-form-input"
                placeholder="ED-7001"
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="wo-qty">
                Planned Quantity
              </label>
              <input
                id="wo-qty"
                type="number"
                min={1}
                className="adv-form-input"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="wo-due">
                Due Date
              </label>
              <input
                id="wo-due"
                type="text"
                className="adv-form-input"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary" disabled={isSyncing}>
                {isSyncing ? 'Syncing…' : 'Create Work Order'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
