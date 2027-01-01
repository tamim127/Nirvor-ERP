'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage3-ops.css';

type BomTab = 'bom' | 'routing' | 'schedule' | 'quality' | 'maintenance';

interface BomRecord {
  id: string;
  product: string;
  sku: string;
  version: string;
  components: number;
  unitCostBdt: number;
  status: 'Active' | 'Draft';
  items: { name: string; sku: string; qty: number; costBdt: number }[];
}

interface QualityLog {
  id: string;
  workOrder: string;
  product: string;
  checked: number;
  passed: number;
  rework: number;
  scrap: number;
  outcome: 'Passed' | 'Rework Required';
}

interface MaintenanceTicket {
  id: string;
  machine: string;
  workCenter: string;
  issue: string;
  priority: 'High' | 'Medium';
  status: 'Scheduled' | 'In Progress' | 'Resolved';
}

const INITIAL_BOMS: BomRecord[] = [
  {
    id: 'BOM-101',
    product: 'Office Chair (Ergonomic)',
    sku: 'CH-1001',
    version: 'v1.2',
    components: 4,
    unitCostBdt: 6450,
    status: 'Active',
    items: [
      { name: 'Chair Frame (Aluminum)', sku: 'FR-001', qty: 1, costBdt: 2800 },
      { name: 'Memory Foam Seat Cushion', sku: 'SC-002', qty: 1, costBdt: 1650 },
      { name: 'Breathable Mesh Backrest', sku: 'BR-003', qty: 1, costBdt: 1500 },
      { name: 'Hydraulic & Screw Set', sku: 'HW-004', qty: 1, costBdt: 500 },
    ],
  },
  {
    id: 'BOM-102',
    product: 'Executive Oak Desk',
    sku: 'DK-2001',
    version: 'v2.0',
    components: 3,
    unitCostBdt: 14200,
    status: 'Active',
    items: [
      { name: 'Oak Laminated Top', sku: 'DT-201', qty: 1, costBdt: 8200 },
      { name: 'Powder-Coated Steel Legs', sku: 'SL-202', qty: 2, costBdt: 4800 },
      { name: 'Cable Management Tray', sku: 'CT-203', qty: 1, costBdt: 1200 },
    ],
  },
];

const INITIAL_QUALITY: QualityLog[] = [
  {
    id: 'QC-881',
    workOrder: 'WO-2026-0148',
    product: 'Office Chair',
    checked: 80,
    passed: 77,
    rework: 2,
    scrap: 1,
    outcome: 'Passed',
  },
  {
    id: 'QC-880',
    workOrder: 'WO-2026-0146',
    product: 'Storage Cabinet',
    checked: 18,
    passed: 15,
    rework: 3,
    scrap: 0,
    outcome: 'Rework Required',
  },
];

const MAINTENANCE_TICKETS: MaintenanceTicket[] = [
  {
    id: 'MNT-304',
    machine: 'CNC Router #2',
    workCenter: 'Woodworking Bay',
    issue: 'Spindle bearing vibration check',
    priority: 'High',
    status: 'In Progress',
  },
  {
    id: 'MNT-305',
    machine: 'Powder Coat Oven A',
    workCenter: 'Finishing Line',
    issue: 'Quarterly thermal calibration',
    priority: 'Medium',
    status: 'Scheduled',
  },
];

export default function ManufacturingBomPage() {
  const [activeTab, setActiveTab] = useState<BomTab>('bom');
  const [boms, setBoms] = useState<BomRecord[]>(INITIAL_BOMS);
  const [selectedBomId, setSelectedBomId] = useState<string>(INITIAL_BOMS[0]?.id ?? '');
  const [qualityLogs, setQualityLogs] = useState<QualityLog[]>(INITIAL_QUALITY);
  const [createOpen, setCreateOpen] = useState(false);
  const [qualityModalOpen, setQualityModalOpen] = useState(false);

  // Create BOM state
  const [newProduct, setNewProduct] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newCost, setNewCost] = useState('4500');

  // Rework/Scrap state
  const [qcWo, setQcWo] = useState('WO-2026-0145');
  const [qcRework, setQcRework] = useState('2');
  const [qcScrap, setQcScrap] = useState('0');

  const selectedBom = boms.find((b) => b.id === selectedBomId) ?? boms[0];

  function handleCreateBom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newProduct.trim()) return;
    const created: BomRecord = {
      id: `BOM-${103 + boms.length}`,
      product: newProduct.trim(),
      sku: newSku.trim() || `SKU-${200 + boms.length}`,
      version: 'v1.0',
      components: 2,
      unitCostBdt: Math.max(100, Number.parseInt(newCost, 10) || 4500),
      status: 'Active',
      items: [
        { name: `${newProduct.trim()} Core Frame`, sku: 'RM-901', qty: 1, costBdt: 3000 },
        { name: 'Fasteners & Packaging', sku: 'HW-902', qty: 1, costBdt: 1500 },
      ],
    };
    setBoms((prev) => [created, ...prev]);
    setSelectedBomId(created.id);
    setNewProduct('');
    setNewSku('');
    setCreateOpen(false);
  }

  function handleLogQuality(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rework = Math.max(0, Number.parseInt(qcRework, 10) || 0);
    const scrap = Math.max(0, Number.parseInt(qcScrap, 10) || 0);
    setQualityLogs((prev) => [
      {
        id: `QC-${882 + prev.length}`,
        workOrder: qcWo,
        product: 'Metal Shelf',
        checked: 20,
        passed: Math.max(0, 20 - rework - scrap),
        rework,
        scrap,
        outcome: rework + scrap > 2 ? 'Rework Required' : 'Passed',
      },
      ...prev,
    ]);
    setQualityModalOpen(false);
  }

  return (
    <ErpShell searchPlaceholder="Search BOM, routing, work center, QC...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp/manufacturing">Manufacturing</Link>
              <span aria-hidden="true">&gt;</span>
              <span>BOM, Routing &amp; Quality</span>
            </nav>
            <h1 className="adv-title">BOM, Routing &amp; Quality Operations</h1>
            <p className="adv-subtitle">
              Manage Bills of Materials, work center routing, quality rework/scrap, and maintenance.
            </p>
          </div>

          <div className="adv-head-actions">
            <button type="button" className="adv-btn-primary" onClick={() => setCreateOpen(true)}>
              + Create BOM
            </button>
          </div>
        </div>

        <div className="adv-tabs-row" role="tablist" aria-label="Manufacturing engineering views">
          {(
            [
              ['bom', 'BOM Directory'],
              ['routing', 'Work Centers & Routing'],
              ['schedule', 'Production Schedule'],
              ['quality', 'Quality Inspection'],
              ['maintenance', 'Maintenance Requests'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`adv-tab-btn ${activeTab === id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'bom' ? (
          <div className="adv-main-split">
            <section className="adv-card">
              <div className="adv-card-head">
                <h2 className="adv-card-title">BOM Directory ({boms.length})</h2>
              </div>
              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>BOM ID</th>
                      <th>Product</th>
                      <th>Version</th>
                      <th>Components</th>
                      <th>Unit Cost</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boms.map((bom) => (
                      <tr key={bom.id}>
                        <td>
                          <button
                            type="button"
                            className="adv-row-btn"
                            onClick={() => setSelectedBomId(bom.id)}
                          >
                            {bom.id}
                          </button>
                        </td>
                        <td>
                          <strong>{bom.product}</strong>
                          <div style={{ fontSize: 11.5, color: 'var(--erp-muted)' }}>{bom.sku}</div>
                        </td>
                        <td>{bom.version}</td>
                        <td>{bom.components}</td>
                        <td>BDT {bom.unitCostBdt.toLocaleString('en-US')}</td>
                        <td>
                          <span className="adv-pill adv-pill-green">{bom.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {selectedBom ? (
              <aside className="adv-card" aria-label="BOM Details">
                <div className="adv-card-head">
                  <div>
                    <h2 className="adv-card-title">{selectedBom.product}</h2>
                    <p className="adv-card-sub">
                      {selectedBom.id} &middot; {selectedBom.version}
                    </p>
                  </div>
                  <span className="adv-pill adv-pill-green">
                    BDT {selectedBom.unitCostBdt.toLocaleString('en-US')}
                  </span>
                </div>

                <div className="adv-table-wrap">
                  <table className="adv-table">
                    <thead>
                      <tr>
                        <th>Component</th>
                        <th>SKU</th>
                        <th>Qty</th>
                        <th>Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedBom.items.map((item) => (
                        <tr key={item.sku}>
                          <td>{item.name}</td>
                          <td>{item.sku}</td>
                          <td>{item.qty}</td>
                          <td>BDT {item.costBdt.toLocaleString('en-US')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </aside>
            ) : null}
          </div>
        ) : null}

        {activeTab === 'routing' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Work Centers &amp; Routing Steps</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Step</th>
                    <th>Work Center</th>
                    <th>Operation</th>
                    <th>Cycle Time</th>
                    <th>Capacity</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>10</td>
                    <td>Sheet Metal &amp; Cutting</td>
                    <td>Frame Cutting &amp; Bending</td>
                    <td>14 mins/unit</td>
                    <td>92% Utilized</td>
                  </tr>
                  <tr>
                    <td>20</td>
                    <td>Powder Coating Bay</td>
                    <td>Surface Finish &amp; Curing</td>
                    <td>22 mins/unit</td>
                    <td>84% Utilized</td>
                  </tr>
                  <tr>
                    <td>30</td>
                    <td>Assembly Line A</td>
                    <td>Final Assembly &amp; Packaging</td>
                    <td>18 mins/unit</td>
                    <td>78% Utilized</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'schedule' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Production Schedule &amp; Material Issue</h2>
            </div>
            <div className="s3-gantt-list">
              <div className="s3-gantt-row">
                <div>
                  <strong>WO-2026-0148 (Office Chair)</strong>
                  <div style={{ fontSize: 12, color: 'var(--erp-muted)' }}>
                    Line A &middot; 80% Issued
                  </div>
                </div>
                <div className="s3-gantt-track">
                  <div className="s3-gantt-bar" style={{ left: '5%', width: '75%' }}>
                    Nov 24 – Nov 30
                  </div>
                </div>
              </div>
              <div className="s3-gantt-row">
                <div>
                  <strong>WO-2026-0146 (Cabinet)</strong>
                  <div style={{ fontSize: 12, color: 'var(--erp-muted)' }}>
                    Line C &middot; 60% Issued
                  </div>
                </div>
                <div className="s3-gantt-track">
                  <div className="s3-gantt-bar" style={{ left: '15%', width: '65%' }}>
                    Nov 23 – Dec 02
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {activeTab === 'quality' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Quality Inspection &amp; Rework/Scrap Log</h2>
              <button
                type="button"
                className="adv-btn-primary"
                onClick={() => setQualityModalOpen(true)}
              >
                + Log Rework / Scrap
              </button>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>QC ID</th>
                    <th>Work Order</th>
                    <th>Checked</th>
                    <th>Passed</th>
                    <th>Rework</th>
                    <th>Scrap</th>
                    <th>Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {qualityLogs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <strong>{log.id}</strong>
                      </td>
                      <td>{log.workOrder}</td>
                      <td>{log.checked}</td>
                      <td>{log.passed}</td>
                      <td>{log.rework}</td>
                      <td>{log.scrap}</td>
                      <td>
                        <span
                          className={`adv-pill ${
                            log.outcome === 'Passed' ? 'adv-pill-green' : 'adv-pill-amber'
                          }`}
                        >
                          {log.outcome}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'maintenance' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Equipment Maintenance Requests</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Machine</th>
                    <th>Work Center</th>
                    <th>Issue</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {MAINTENANCE_TICKETS.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.id}</strong>
                      </td>
                      <td>{m.machine}</td>
                      <td>{m.workCenter}</td>
                      <td>{m.issue}</td>
                      <td>
                        <span className="adv-pill adv-pill-red">{m.priority}</span>
                      </td>
                      <td>
                        <span className="adv-pill adv-pill-blue">{m.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>

      {createOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bom-create-title"
        >
          <form className="adv-modal-card" onSubmit={handleCreateBom}>
            <h2 id="bom-create-title" className="adv-card-title">
              Create Bill of Materials
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="bom-prod">
                Finished Product Name
              </label>
              <input
                id="bom-prod"
                type="text"
                className="adv-form-input"
                placeholder="Conference Chair"
                value={newProduct}
                onChange={(e) => setNewProduct(e.target.value)}
                required
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="bom-sku">
                SKU
              </label>
              <input
                id="bom-sku"
                type="text"
                className="adv-form-input"
                placeholder="CC-401"
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="bom-cost">
                Estimated Unit Cost (BDT)
              </label>
              <input
                id="bom-cost"
                type="number"
                min={1}
                className="adv-form-input"
                value={newCost}
                onChange={(e) => setNewCost(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Save BOM
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {qualityModalOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qc-log-title"
        >
          <form className="adv-modal-card" onSubmit={handleLogQuality}>
            <h2 id="qc-log-title" className="adv-card-title">
              Log Quality Inspection
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="qc-wo">
                Work Order
              </label>
              <input
                id="qc-wo"
                type="text"
                className="adv-form-input"
                value={qcWo}
                onChange={(e) => setQcWo(e.target.value)}
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="qc-rework">
                Rework Qty
              </label>
              <input
                id="qc-rework"
                type="number"
                min={0}
                className="adv-form-input"
                value={qcRework}
                onChange={(e) => setQcRework(e.target.value)}
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="qc-scrap">
                Scrap Qty
              </label>
              <input
                id="qc-scrap"
                type="number"
                min={0}
                className="adv-form-input"
                value={qcScrap}
                onChange={(e) => setQcScrap(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setQualityModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Save Log
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
