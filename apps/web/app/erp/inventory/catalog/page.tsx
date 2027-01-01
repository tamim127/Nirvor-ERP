'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-stage3-admin.css';

interface CategoryItem {
  id: string;
  name: string;
  brandCount: number;
  skuCount: number;
  vatRate: string;
}

interface VariantItem {
  sku: string;
  product: string;
  unit: string;
  variant: string;
  costBdt: number;
  stock: number;
}

interface CycleCountRow {
  id: string;
  warehouse: string;
  product: string;
  systemQty: number;
  countedQty: number;
  status: 'Matched' | 'Variance' | 'Verified';
}

const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: 'cat1', name: 'Electronics & Computing', brandCount: 8, skuCount: 412, vatRate: '15% VAT' },
  {
    id: 'cat2',
    name: 'Accessories & Peripherals',
    brandCount: 12,
    skuCount: 368,
    vatRate: '15% VAT',
  },
  { id: 'cat3', name: 'Office Equipment', brandCount: 5, skuCount: 194, vatRate: '15% VAT' },
  { id: 'cat4', name: 'Office Supplies', brandCount: 6, skuCount: 274, vatRate: '7.5% VAT' },
];

const VARIANTS: VariantItem[] = [
  {
    sku: 'LAP-001-16',
    product: 'Laptop 15.6" (i5)',
    unit: 'pcs',
    variant: '16GB RAM / 512GB SSD',
    costBdt: 68000,
    stock: 86,
  },
  {
    sku: 'LAP-001-32',
    product: 'Laptop 15.6" (i5)',
    unit: 'pcs',
    variant: '32GB RAM / 1TB SSD',
    costBdt: 82000,
    stock: 18,
  },
  {
    sku: 'OFF-001-500',
    product: 'A4 Copy Paper',
    unit: 'ream',
    variant: '80 GSM / 500 Sheets',
    costBdt: 380,
    stock: 145,
  },
  {
    sku: 'ACC-005-BR',
    product: 'Keyboard (Mechanical)',
    unit: 'pcs',
    variant: 'Brown Switch / RGB',
    costBdt: 2400,
    stock: 0,
  },
];

const INITIAL_COUNTS: CycleCountRow[] = [
  {
    id: 'CC-2026-14',
    warehouse: 'Head Office (Dhaka)',
    product: 'Laptop 15.6" (i5)',
    systemQty: 86,
    countedQty: 86,
    status: 'Matched',
  },
  {
    id: 'CC-2026-13',
    warehouse: 'Chattogram Depot',
    product: 'Monitor 24" FHD',
    systemQty: 11,
    countedQty: 9,
    status: 'Variance',
  },
  {
    id: 'CC-2026-12',
    warehouse: 'Uttara Hub',
    product: 'A4 Copy Paper',
    systemQty: 40,
    countedQty: 40,
    status: 'Matched',
  },
];

export default function InventoryCatalogPage() {
  const [activeTab, setActiveTab] = useState<
    'Categories & Brands' | 'Units & Variants' | 'Reorder & Valuation' | 'Cycle Count'
  >('Categories & Brands');
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [counts, setCounts] = useState<CycleCountRow[]>(INITIAL_COUNTS);
  const [catOpen, setCatOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('Networking & Routers');
  const [newCatVat, setNewCatVat] = useState('15% VAT');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleCreateCategory = (event: React.FormEvent) => {
    event.preventDefault();
    const created: CategoryItem = {
      id: `cat${Date.now()}`,
      name: newCatName.trim() || 'New Category',
      brandCount: 1,
      skuCount: 0,
      vatRate: newCatVat,
    };
    setCategories((prev) => [...prev, created]);
    setCatOpen(false);
    notify(`Created category ${created.name}`);
  };

  return (
    <ErpShell searchPlaceholder="Search categories, variants, valuation, cycle counts...">
      <div className="erp-breadcrumb">
        <Link href="/erp/inventory">Inventory</Link>
        <span>›</span>
        <span>Catalog, Variants &amp; Valuation</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Inventory Catalog, Variants &amp; Valuation</h1>
          <p className="erp-page-sub">
            Configure product categories, UoM variants, automated reorder thresholds, and stock
            cycle counts.
          </p>
        </div>
        <div className="erp-header-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setCatOpen(true)}
          >
            + Create Category
          </button>
        </div>
      </div>

      <div className="erp-subtabs" role="tablist" aria-label="Catalog sections">
        {(
          ['Categories & Brands', 'Units & Variants', 'Reorder & Valuation', 'Cycle Count'] as const
        ).map((tab) => (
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

      {activeTab === 'Categories & Brands' ? (
        <section className="erp-stage3-grid" aria-label="Categories and brands">
          {categories.map((cat) => (
            <article key={cat.id} className="erp-cat-card">
              <div className="erp-card-head" style={{ marginBottom: 0 }}>
                <h2 className="erp-card-title">{cat.name}</h2>
                <span className="erp-badge erp-badge-success">{cat.vatRate}</span>
              </div>
              <div className="erp-list-sub">
                {cat.brandCount} brands • {cat.skuCount} active SKUs
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {activeTab === 'Units & Variants' ? (
        <section className="erp-card" aria-label="Product units and variants">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Variant SKU</th>
                  <th>Product</th>
                  <th>Variant Spec</th>
                  <th>Unit</th>
                  <th>Unit Cost</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {VARIANTS.map((v) => (
                  <tr key={v.sku}>
                    <td>
                      <strong>{v.sku}</strong>
                    </td>
                    <td>{v.product}</td>
                    <td>{v.variant}</td>
                    <td>{v.unit}</td>
                    <td>
                      <strong>BDT {v.costBdt.toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span
                        className={`erp-badge ${v.stock > 20 ? 'erp-badge-success' : v.stock > 0 ? 'erp-badge-warning' : 'erp-badge-danger'}`}
                      >
                        {v.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Reorder & Valuation' ? (
        <section className="erp-kpi-grid-4" aria-label="Inventory valuation and reorder summary">
          <article className="erp-kpi-card">
            <div className="erp-kpi-icon" aria-hidden="true">
              ৳
            </div>
            <div className="erp-kpi-body">
              <div className="erp-kpi-label">FIFO Inventory Valuation</div>
              <div className="erp-kpi-value">BDT 24,75,000</div>
            </div>
          </article>
          <article className="erp-kpi-card">
            <div className="erp-kpi-icon" aria-hidden="true">
              ⚖
            </div>
            <div className="erp-kpi-body">
              <div className="erp-kpi-label">Weighted Avg Method</div>
              <div className="erp-kpi-value">Active</div>
            </div>
          </article>
          <article className="erp-kpi-card erp-kpi-card-warn">
            <div className="erp-kpi-icon erp-kpi-icon-amber" aria-hidden="true">
              ▲
            </div>
            <div className="erp-kpi-body">
              <div className="erp-kpi-label">Below Reorder Point</div>
              <div className="erp-kpi-value">28 SKUs</div>
            </div>
          </article>
          <article className="erp-kpi-card">
            <div className="erp-kpi-icon" aria-hidden="true">
              ↻
            </div>
            <div className="erp-kpi-body">
              <div className="erp-kpi-label">Auto-PO Lead Time</div>
              <div className="erp-kpi-value">4 Days</div>
            </div>
          </article>
        </section>
      ) : null}

      {activeTab === 'Cycle Count' ? (
        <section className="erp-card" aria-label="Cycle count verification">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Count ID</th>
                  <th>Warehouse</th>
                  <th>Product</th>
                  <th>System Qty</th>
                  <th>Counted Qty</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {counts.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.id}</strong>
                    </td>
                    <td>{c.warehouse}</td>
                    <td>{c.product}</td>
                    <td>{c.systemQty}</td>
                    <td>
                      <strong>{c.countedQty}</strong>
                    </td>
                    <td>
                      <span
                        className={`erp-badge ${c.status === 'Variance' ? 'erp-badge-warning' : 'erp-badge-success'}`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td>
                      {c.status === 'Variance' ? (
                        <button
                          type="button"
                          className="erp-btn erp-btn-sm erp-btn-primary"
                          onClick={() => {
                            setCounts((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, status: 'Verified' } : x)),
                            );
                            notify(`Reconciled variance on ${c.id}`);
                          }}
                        >
                          Reconcile
                        </button>
                      ) : (
                        <span className="erp-list-sub">Verified</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {catOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Create category">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Create Category</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setCatOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>Category Name</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Default VAT Rate</span>
                <select
                  className="erp-select"
                  value={newCatVat}
                  onChange={(e) => setNewCatVat(e.target.value)}
                >
                  <option>15% VAT</option>
                  <option>7.5% VAT</option>
                  <option>5% VAT</option>
                  <option>0% Exempt</option>
                </select>
              </label>
              <div
                className="erp-form-field-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="erp-btn" onClick={() => setCatOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Save Category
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
