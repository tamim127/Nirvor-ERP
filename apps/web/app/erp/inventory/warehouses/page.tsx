'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-stage2-ops.css';

interface Warehouse {
  id: string;
  code: string;
  name: string;
  city: string;
  manager: string;
  skus: number;
  capacityPct: number;
  bins: { bin: string; item: string; qty: number }[];
}

interface StockTransfer {
  id: string;
  from: string;
  to: string;
  product: string;
  qty: number;
  date: string;
  status: 'In Transit' | 'Completed' | 'Pending';
}

interface LedgerEntry {
  id: string;
  date: string;
  product: string;
  batch: string;
  expiry: string;
  warehouse: string;
  delta: string;
  balance: number;
}

const INITIAL_WAREHOUSES: Warehouse[] = [
  {
    id: 'w1',
    code: 'WH-DHK-01',
    name: 'Dhaka Head Office',
    city: 'Mirpur, Dhaka',
    manager: 'Tanvir Hasan',
    skus: 842,
    capacityPct: 78,
    bins: [
      { bin: 'A-01-01', item: 'Laptop 15.6" i5', qty: 86 },
      { bin: 'A-02-04', item: 'Wireless Mouse', qty: 140 },
      { bin: 'B-01-02', item: 'Printer All-in-One', qty: 8 },
      { bin: 'B-03-01', item: 'USB-C Hub 7-in-1', qty: 12 },
    ],
  },
  {
    id: 'w2',
    code: 'WH-CTG-02',
    name: 'Chattogram Depot',
    city: 'Agrabad, Chattogram',
    manager: 'Shamima Akter',
    skus: 512,
    capacityPct: 64,
    bins: [
      { bin: 'C-01-01', item: 'Monitor 24" FHD', qty: 3 },
      { bin: 'C-02-03', item: 'Laptop Bag', qty: 10 },
    ],
  },
  {
    id: 'w3',
    code: 'WH-UTT-03',
    name: 'Uttara Hub',
    city: 'Sector 7, Uttara',
    manager: 'Rafiq Khan',
    skus: 390,
    capacityPct: 52,
    bins: [
      { bin: 'U-01-02', item: 'A4 Copy Paper', qty: 40 },
      { bin: 'U-02-01', item: 'Laptop 15.6" i5', qty: 24 },
    ],
  },
  {
    id: 'w4',
    code: 'WH-MIR-04',
    name: 'Mirpur Outlet',
    city: 'Mirpur 10, Dhaka',
    manager: 'Nusrat Islam',
    skus: 215,
    capacityPct: 41,
    bins: [
      { bin: 'M-01-01', item: 'Wireless Mouse', qty: 30 },
      { bin: 'M-01-05', item: 'A4 Copy Paper', qty: 15 },
    ],
  },
];

const INITIAL_TRANSFERS: StockTransfer[] = [
  {
    id: 'TR-2026-091',
    from: 'Dhaka Head Office',
    to: 'Chattogram Depot',
    product: 'Monitor 24" FHD',
    qty: 15,
    date: 'Nov 30, 2026',
    status: 'In Transit',
  },
  {
    id: 'TR-2026-090',
    from: 'Dhaka Head Office',
    to: 'Uttara Hub',
    product: 'Laptop 15.6" (i5)',
    qty: 10,
    date: 'Nov 29, 2026',
    status: 'Completed',
  },
  {
    id: 'TR-2026-089',
    from: 'Uttara Hub',
    to: 'Mirpur Outlet',
    product: 'Wireless Mouse',
    qty: 25,
    date: 'Nov 28, 2026',
    status: 'Pending',
  },
];

const LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: 'l1',
    date: 'Nov 30, 10:15 AM',
    product: 'Laptop 15.6" (i5)',
    batch: 'BAT-2611-A',
    expiry: 'N/A',
    warehouse: 'Dhaka Head Office',
    delta: '+10',
    balance: 86,
  },
  {
    id: 'l2',
    date: 'Nov 30, 09:30 AM',
    product: 'Monitor 24" FHD',
    batch: 'BAT-2610-M',
    expiry: 'N/A',
    warehouse: 'Chattogram Depot',
    delta: '-5',
    balance: 3,
  },
  {
    id: 'l3',
    date: 'Nov 29, 04:20 PM',
    product: 'A4 Copy Paper (500 Sheet)',
    batch: 'BAT-2609-P',
    expiry: 'Dec 2027',
    warehouse: 'Uttara Hub',
    delta: '+50',
    balance: 40,
  },
  {
    id: 'l4',
    date: 'Nov 28, 02:10 PM',
    product: 'Toner Cartridge (Black)',
    batch: 'BAT-2604-T',
    expiry: 'Dec 2026',
    warehouse: 'Dhaka Head Office',
    delta: '-4',
    balance: 12,
  },
];

export default function WarehousesPage() {
  const [activeTab, setActiveTab] = useState<
    'Warehouses' | 'Stock Transfers' | 'Stock Ledger & Batches'
  >('Warehouses');
  const [warehouses, setWarehouses] = useState<Warehouse[]>(INITIAL_WAREHOUSES);
  const [transfers, setTransfers] = useState<StockTransfer[]>(INITIAL_TRANSFERS);
  const [search, setSearch] = useState('');
  const [selectedWhId, setSelectedWhId] = useState(INITIAL_WAREHOUSES[0]?.id ?? 'w1');
  const [createWhOpen, setCreateWhOpen] = useState(false);
  const [createTrOpen, setCreateTrOpen] = useState(false);
  const [whName, setWhName] = useState('Sylhet Regional Warehouse');
  const [whCity, setWhCity] = useState('Sylhet');
  const [whManager, setWhManager] = useState('Kamrul Hasan');
  const [trFrom, setTrFrom] = useState('Dhaka Head Office');
  const [trTo, setTrTo] = useState('Mirpur Outlet');
  const [trProduct, setTrProduct] = useState('Wireless Mouse');
  const [trQty, setTrQty] = useState(20);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const filteredWh = useMemo(() => {
    const q = search.trim().toLowerCase();
    return warehouses.filter(
      (w) => !q || w.name.toLowerCase().includes(q) || w.city.toLowerCase().includes(q),
    );
  }, [warehouses, search]);

  const selectedWh =
    warehouses.find((w) => w.id === selectedWhId) ?? filteredWh[0] ?? warehouses[0];

  const handleCreateWarehouse = (event: React.FormEvent) => {
    event.preventDefault();
    const id = `w${Date.now()}`;
    const created: Warehouse = {
      id,
      code: `WH-00${warehouses.length + 1}`,
      name: whName.trim() || 'New Warehouse',
      city: whCity.trim() || 'Dhaka',
      manager: whManager.trim() || 'Manager',
      skus: 0,
      capacityPct: 12,
      bins: [{ bin: 'A-01-01', item: 'Staging Bin', qty: 0 }],
    };
    setWarehouses((prev) => [...prev, created]);
    setSelectedWhId(id);
    setCreateWhOpen(false);
    notify(`Created warehouse ${created.name}`);
  };

  const handleCreateTransfer = (event: React.FormEvent) => {
    event.preventDefault();
    const id = `TR-2026-0${92 + (transfers.length - INITIAL_TRANSFERS.length)}`;
    const created: StockTransfer = {
      id,
      from: trFrom,
      to: trTo,
      product: trProduct.trim() || 'Product',
      qty: Math.max(1, trQty),
      date: 'Nov 30, 2026',
      status: 'In Transit',
    };
    setTransfers((prev) => [created, ...prev]);
    setCreateTrOpen(false);
    setActiveTab('Stock Transfers');
    notify(`Created stock transfer ${id}`);
  };

  return (
    <ErpShell
      searchPlaceholder="Search warehouse, bin, transfer, batch..."
      onSearchChange={setSearch}
    >
      <div className="erp-breadcrumb">
        <Link href="/erp/inventory">Inventory</Link>
        <span>›</span>
        <span>Warehouses &amp; Transfers</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Warehouses, Stock Transfers &amp; Ledger</h1>
          <p className="erp-page-sub">
            Track storage bins, inter-branch stock transfers, and batch/expiry movements.
          </p>
        </div>
        <div className="erp-header-actions">
          <button type="button" className="erp-btn" onClick={() => setCreateTrOpen(true)}>
            ⇄ Create Transfer
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setCreateWhOpen(true)}
          >
            + Create Warehouse
          </button>
        </div>
      </div>

      <section className="erp-kpi-grid-4" aria-label="Warehouse KPIs">
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ⌂
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Warehouses</div>
            <div className="erp-kpi-value">{warehouses.length}</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ▤
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Avg Capacity Used</div>
            <div className="erp-kpi-value">59%</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ⇄
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Active Transfers</div>
            <div className="erp-kpi-value">
              {transfers.filter((t) => t.status !== 'Completed').length}
            </div>
          </div>
        </article>
        <article className="erp-kpi-card erp-kpi-card-warn">
          <div className="erp-kpi-icon erp-kpi-icon-amber" aria-hidden="true">
            ⏱
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Expiring Batches (30d)</div>
            <div className="erp-kpi-value">2</div>
          </div>
        </article>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="Warehouse sections">
        {(['Warehouses', 'Stock Transfers', 'Stock Ledger & Batches'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`erp-subtab ${activeTab === tab ? 'erp-subtab-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Warehouses' && selectedWh ? (
        <div className="erp-split-grid erp-animate-in">
          <section className="erp-card" aria-label="Warehouse directory">
            <div className="erp-table-wrap erp-table-desktop">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Warehouse</th>
                    <th>City</th>
                    <th>Manager</th>
                    <th>SKUs</th>
                    <th>Capacity</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWh.map((wh) => (
                    <tr
                      key={wh.id}
                      className={wh.id === selectedWh.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedWhId(wh.id)}
                        >
                          {wh.name}
                        </button>
                        <div className="erp-list-sub">{wh.code}</div>
                      </td>
                      <td>{wh.city}</td>
                      <td>{wh.manager}</td>
                      <td>
                        <strong>{wh.skus}</strong>
                      </td>
                      <td>
                        <span className="erp-badge erp-badge-success">{wh.capacityPct}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="erp-mobile-cards">
              {filteredWh.map((wh) => (
                <button
                  key={wh.id}
                  type="button"
                  className={`erp-mobile-card-btn ${wh.id === selectedWh.id ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedWhId(wh.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{wh.name}</strong>
                    <span className="erp-badge erp-badge-success">{wh.capacityPct}%</span>
                  </div>
                  <div className="erp-list-sub">
                    {wh.city} • Manager: {wh.manager}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <aside className="erp-drawer-panel" aria-label="Warehouse bins and details">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">{selectedWh.name}</h2>
                <div className="erp-list-sub">
                  {selectedWh.code} • {selectedWh.city}
                </div>
              </div>
              <span className="erp-badge erp-badge-success">{selectedWh.capacityPct}% Used</span>
            </div>
            <div className="erp-kv-list" style={{ marginBottom: '12px' }}>
              <div className="erp-kv-row">
                <span>Manager</span>
                <strong>{selectedWh.manager}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Tracked SKUs</span>
                <strong>{selectedWh.skus}</strong>
              </div>
            </div>
            <div className="erp-list-title" style={{ marginBottom: '8px' }}>
              Storage Bins ({selectedWh.bins.length})
            </div>
            <div className="erp-bin-grid">
              {selectedWh.bins.map((b) => (
                <div key={b.bin} className="erp-bin-card">
                  <strong style={{ fontSize: '12.5px' }}>{b.bin}</strong>
                  <span className="erp-list-sub">{b.item}</span>
                  <span className="erp-badge erp-badge-neutral" style={{ alignSelf: 'flex-start' }}>
                    {b.qty} pcs
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      ) : null}

      {activeTab === 'Stock Transfers' ? (
        <section className="erp-card erp-animate-in" aria-label="Stock transfers">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Transfer ID</th>
                  <th>From → To</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {transfers.map((tr) => (
                  <tr key={tr.id}>
                    <td>
                      <strong>{tr.id}</strong>
                    </td>
                    <td>
                      {tr.from} → {tr.to}
                    </td>
                    <td>{tr.product}</td>
                    <td>
                      <strong>{tr.qty}</strong>
                    </td>
                    <td>{tr.date}</td>
                    <td>
                      <span
                        className={`erp-badge ${tr.status === 'Completed' ? 'erp-badge-success' : tr.status === 'In Transit' ? 'erp-badge-info' : 'erp-badge-warning'}`}
                      >
                        {tr.status}
                      </span>
                    </td>
                    <td>
                      {tr.status !== 'Completed' ? (
                        <button
                          type="button"
                          className="erp-btn erp-btn-sm erp-btn-primary"
                          onClick={() => {
                            setTransfers((prev) =>
                              prev.map((x) => (x.id === tr.id ? { ...x, status: 'Completed' } : x)),
                            );
                            notify(`Received transfer ${tr.id}`);
                          }}
                        >
                          Mark Received
                        </button>
                      ) : (
                        <span className="erp-list-sub">Done</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Stock Ledger & Batches' ? (
        <section className="erp-card erp-animate-in" aria-label="Stock ledger and batches">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Product</th>
                  <th>Batch No.</th>
                  <th>Expiry</th>
                  <th>Warehouse</th>
                  <th>Movement</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {LEDGER_ENTRIES.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.date}</td>
                    <td>
                      <strong>{entry.product}</strong>
                    </td>
                    <td>
                      <span className="erp-badge erp-badge-neutral">{entry.batch}</span>
                    </td>
                    <td>{entry.expiry}</td>
                    <td>{entry.warehouse}</td>
                    <td>
                      <span
                        className={`erp-badge ${entry.delta.startsWith('+') ? 'erp-badge-success' : 'erp-badge-warning'}`}
                      >
                        {entry.delta}
                      </span>
                    </td>
                    <td>
                      <strong>{entry.balance}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {createWhOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Create warehouse">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Create Warehouse</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setCreateWhOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateWarehouse} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>Warehouse Name</span>
                <input
                  type="text"
                  className="erp-input"
                  value={whName}
                  onChange={(e) => setWhName(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>City</span>
                <input
                  type="text"
                  className="erp-input"
                  value={whCity}
                  onChange={(e) => setWhCity(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Manager</span>
                <input
                  type="text"
                  className="erp-input"
                  value={whManager}
                  onChange={(e) => setWhManager(e.target.value)}
                  required
                />
              </label>
              <div
                className="erp-form-field-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="erp-btn" onClick={() => setCreateWhOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Create Warehouse
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {createTrOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Create stock transfer">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Create Stock Transfer</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setCreateTrOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateTransfer} className="erp-form-grid">
              <label className="erp-form-field">
                <span>From Warehouse</span>
                <select
                  className="erp-select"
                  value={trFrom}
                  onChange={(e) => setTrFrom(e.target.value)}
                >
                  {warehouses.map((w) => (
                    <option key={w.id}>{w.name}</option>
                  ))}
                </select>
              </label>
              <label className="erp-form-field">
                <span>To Warehouse</span>
                <select
                  className="erp-select"
                  value={trTo}
                  onChange={(e) => setTrTo(e.target.value)}
                >
                  {warehouses.map((w) => (
                    <option key={w.id}>{w.name}</option>
                  ))}
                </select>
              </label>
              <label className="erp-form-field">
                <span>Product</span>
                <input
                  type="text"
                  className="erp-input"
                  value={trProduct}
                  onChange={(e) => setTrProduct(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Quantity</span>
                <input
                  type="number"
                  min={1}
                  className="erp-input"
                  value={trQty}
                  onChange={(e) => setTrQty(Number(e.target.value) || 1)}
                  required
                />
              </label>
              <div
                className="erp-form-field-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="erp-btn" onClick={() => setCreateTrOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Dispatch Transfer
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
