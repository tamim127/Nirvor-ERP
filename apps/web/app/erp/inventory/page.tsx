'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ApiError, apiAdjustInventory } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { ErpShell } from '../erp-shell';

type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

interface WarehouseStock {
  warehouse: string;
  qty: number;
}

interface InventoryProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  brand: string;
  unit: string;
  costPrice: string;
  salesPrice: string;
  tax: string;
  warehouse: string;
  stock: number;
  reorderLevel: number;
  status: StockStatus;
  warehouseBreakdown: WarehouseStock[];
}

const INVENTORY_PRODUCTS: InventoryProduct[] = [
  {
    id: 'inv1',
    name: 'Laptop 15.6" (i5, 16GB, 512GB)',
    sku: 'LAP-001',
    category: 'Electronics',
    brand: 'Dell',
    unit: 'pcs',
    costPrice: 'BDT 68,000',
    salesPrice: 'BDT 79,500',
    tax: 'VAT (15%)',
    warehouse: 'Head Office',
    stock: 86,
    reorderLevel: 20,
    status: 'In Stock',
    warehouseBreakdown: [
      { warehouse: 'Head Office (Dhaka)', qty: 86 },
      { warehouse: 'Uttara Branch', qty: 24 },
      { warehouse: 'Chattogram Branch', qty: 16 },
      { warehouse: 'Mirpur Branch', qty: 0 },
    ],
  },
  {
    id: 'inv2',
    name: 'Wireless Mouse',
    sku: 'ACC-002',
    category: 'Accessories',
    brand: 'Logitech',
    unit: 'pcs',
    costPrice: 'BDT 850',
    salesPrice: 'BDT 1,250',
    tax: 'VAT (15%)',
    warehouse: 'Dhaka Branch',
    stock: 312,
    reorderLevel: 50,
    status: 'In Stock',
    warehouseBreakdown: [
      { warehouse: 'Head Office (Dhaka)', qty: 140 },
      { warehouse: 'Uttara Branch', qty: 92 },
      { warehouse: 'Chattogram Branch', qty: 50 },
      { warehouse: 'Mirpur Branch', qty: 30 },
    ],
  },
  {
    id: 'inv3',
    name: 'Laptop Bag (Premium)',
    sku: 'ACC-003',
    category: 'Accessories',
    brand: 'Targus',
    unit: 'pcs',
    costPrice: 'BDT 2,100',
    salesPrice: 'BDT 2,950',
    tax: 'VAT (15%)',
    warehouse: 'Uttara Branch',
    stock: 47,
    reorderLevel: 30,
    status: 'In Stock',
    warehouseBreakdown: [
      { warehouse: 'Head Office (Dhaka)', qty: 22 },
      { warehouse: 'Uttara Branch', qty: 15 },
      { warehouse: 'Chattogram Branch', qty: 10 },
      { warehouse: 'Mirpur Branch', qty: 0 },
    ],
  },
  {
    id: 'inv4',
    name: 'USB-C Hub (7 in 1)',
    sku: 'ACC-004',
    category: 'Accessories',
    brand: 'Anker',
    unit: 'pcs',
    costPrice: 'BDT 1,750',
    salesPrice: 'BDT 2,450',
    tax: 'VAT (15%)',
    warehouse: 'Head Office',
    stock: 18,
    reorderLevel: 25,
    status: 'Low Stock',
    warehouseBreakdown: [
      { warehouse: 'Head Office (Dhaka)', qty: 12 },
      { warehouse: 'Uttara Branch', qty: 6 },
      { warehouse: 'Chattogram Branch', qty: 0 },
      { warehouse: 'Mirpur Branch', qty: 0 },
    ],
  },
  {
    id: 'inv5',
    name: 'Monitor 24" FHD',
    sku: 'MON-001',
    category: 'Electronics',
    brand: 'HP',
    unit: 'pcs',
    costPrice: 'BDT 14,800',
    salesPrice: 'BDT 18,500',
    tax: 'VAT (15%)',
    warehouse: 'Chattogram',
    stock: 9,
    reorderLevel: 15,
    status: 'Low Stock',
    warehouseBreakdown: [
      { warehouse: 'Head Office (Dhaka)', qty: 4 },
      { warehouse: 'Uttara Branch', qty: 2 },
      { warehouse: 'Chattogram Branch', qty: 3 },
      { warehouse: 'Mirpur Branch', qty: 0 },
    ],
  },
  {
    id: 'inv6',
    name: 'Keyboard (Mechanical)',
    sku: 'ACC-005',
    category: 'Accessories',
    brand: 'Keychron',
    unit: 'pcs',
    costPrice: 'BDT 2,400',
    salesPrice: 'BDT 3,200',
    tax: 'VAT (15%)',
    warehouse: 'Dhaka Branch',
    stock: 0,
    reorderLevel: 10,
    status: 'Out of Stock',
    warehouseBreakdown: [
      { warehouse: 'Head Office (Dhaka)', qty: 0 },
      { warehouse: 'Uttara Branch', qty: 0 },
      { warehouse: 'Chattogram Branch', qty: 0 },
      { warehouse: 'Mirpur Branch', qty: 0 },
    ],
  },
  {
    id: 'inv7',
    name: 'Printer (All-in-One)',
    sku: 'PRN-001',
    category: 'Office Equipment',
    brand: 'Epson',
    unit: 'pcs',
    costPrice: 'BDT 10,200',
    salesPrice: 'BDT 12,900',
    tax: 'VAT (15%)',
    warehouse: 'Head Office',
    stock: 12,
    reorderLevel: 10,
    status: 'In Stock',
    warehouseBreakdown: [
      { warehouse: 'Head Office (Dhaka)', qty: 8 },
      { warehouse: 'Uttara Branch', qty: 2 },
      { warehouse: 'Chattogram Branch', qty: 2 },
      { warehouse: 'Mirpur Branch', qty: 0 },
    ],
  },
  {
    id: 'inv8',
    name: 'A4 Copy Paper (500 Sheet)',
    sku: 'OFF-001',
    category: 'Office Supplies',
    brand: 'Bashundhara',
    unit: 'ream',
    costPrice: 'BDT 380',
    salesPrice: 'BDT 480',
    tax: 'VAT (15%)',
    warehouse: 'Uttara Branch',
    stock: 145,
    reorderLevel: 100,
    status: 'In Stock',
    warehouseBreakdown: [
      { warehouse: 'Head Office (Dhaka)', qty: 65 },
      { warehouse: 'Uttara Branch', qty: 40 },
      { warehouse: 'Chattogram Branch', qty: 25 },
      { warehouse: 'Mirpur Branch', qty: 15 },
    ],
  },
];

function stockBadgeClass(status: StockStatus): string {
  switch (status) {
    case 'In Stock':
      return 'erp-badge erp-badge-success';
    case 'Low Stock':
      return 'erp-badge erp-badge-warning';
    case 'Out of Stock':
      return 'erp-badge erp-badge-danger';
  }
}

export default function InventoryPage() {
  const [products, setProducts] = useState<InventoryProduct[]>(INVENTORY_PRODUCTS);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(INVENTORY_PRODUCTS[0]?.id ?? 'inv1');
  const [drawerTab, setDrawerTab] = useState<'Overview' | 'Stock' | 'Movement' | 'History'>(
    'Overview',
  );
  const [subTab, setSubTab] = useState<
    'Products' | 'Stock Overview' | 'Stock Movements' | 'Reorder Alerts' | 'Warehouses'
  >('Products');
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustDelta, setAdjustDelta] = useState(10);
  const [adjustMode, setAdjustMode] = useState<'add' | 'remove'>('add');
  const [toast, setToast] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchesQuery && matchesCat && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const selectedProduct = products.find((p) => p.id === selectedId) ?? filtered[0] ?? products[0];
  if (!selectedProduct) {
    return null;
  }

  const handleAdjustStock = async (event: React.FormEvent) => {
    event.preventDefault();
    const delta = Math.max(1, adjustDelta) * (adjustMode === 'add' ? 1 : -1);
    const targetProduct = selectedProduct;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== targetProduct.id) return p;
        const nextStock = Math.max(0, p.stock + delta);
        const nextStatus: StockStatus =
          nextStock === 0 ? 'Out of Stock' : nextStock <= p.reorderLevel ? 'Low Stock' : 'In Stock';
        const nextBreakdown = p.warehouseBreakdown.map((wh, idx) =>
          idx === 0 ? { ...wh, qty: Math.max(0, wh.qty + delta) } : wh,
        );
        return {
          ...p,
          stock: nextStock,
          status: nextStatus,
          warehouseBreakdown: nextBreakdown,
        };
      }),
    );
    setAdjustOpen(false);
    setIsSyncing(true);

    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };
    const deltaLabel = delta > 0 ? `+${delta}` : String(delta);

    try {
      const response = await apiAdjustInventory(
        {
          commandId: crypto.randomUUID(),
          productId: targetProduct.id,
          warehouseId: targetProduct.warehouse,
          deltaQuantity: delta,
          reasonCode: delta > 0 ? 'MANUAL_ADD' : 'MANUAL_REMOVE',
        },
        scope,
      );
      setSyncStatus({
        mode: 'live',
        message: `Synced with live API — adjusted ${targetProduct.sku} (${deltaLabel}, entry ${response.ledgerEntryId}).`,
      });
      setToast(`Synced ${targetProduct.sku} (${deltaLabel})`);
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
        message: `Local preview mode (${reason}) — ${targetProduct.sku} (${deltaLabel}) is updated locally only and not persisted to the server.`,
      });
      setToast(`Preview only: ${targetProduct.sku} (${deltaLabel})`);
    } finally {
      setIsSyncing(false);
      setTimeout(() => setToast(null), 2400);
    }
  };

  return (
    <ErpShell
      searchPlaceholder="Search by name, SKU, category, stock..."
      onSearchChange={setSearch}
    >
      <div className="erp-breadcrumb">
        <Link href="/erp">Inventory</Link>
        <span>›</span>
        <span>Products</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Inventory Management</h1>
          <p className="erp-page-sub">
            Manage products, stock levels, warehouses and reorder alerts in one place.
          </p>
        </div>

        <div className="erp-header-actions">
          <button type="button" className="erp-btn">
            Import
          </button>
          <button type="button" className="erp-btn">
            Export
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => {
              setToast('New product modal ready');
              setTimeout(() => setToast(null), 2200);
            }}
          >
            + Add Product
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
            aria-label="Dismiss sync status"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* 4 Inventory KPI Cards */}
      <section className="erp-kpi-grid-4" aria-label="Inventory KPIs">
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ◫
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Products</div>
            <div className="erp-kpi-value">1,248</div>
            <div className="erp-kpi-trend">↑ +8.4%</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ▤
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Stock (Units)</div>
            <div className="erp-kpi-value">52,680</div>
            <div className="erp-kpi-trend">↑ +6.2%</div>
          </div>
        </article>
        <article className="erp-kpi-card erp-kpi-card-warn">
          <div className="erp-kpi-icon erp-kpi-icon-amber" aria-hidden="true">
            ▲
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Reorder Alerts</div>
            <div className="erp-kpi-value">28</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ⌂
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Warehouses</div>
            <div className="erp-kpi-value">4</div>
          </div>
        </article>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="Inventory sections">
        {(
          ['Products', 'Stock Overview', 'Stock Movements', 'Reorder Alerts', 'Warehouses'] as const
        ).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={subTab === tab}
            className={`erp-subtab ${subTab === tab ? 'erp-subtab-active' : ''}`}
            onClick={() => setSubTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="erp-split-grid">
        <section className="erp-card" aria-label="Inventory product table">
          <div className="erp-filter-bar">
            <div className="erp-filter-search">
              <span className="erp-search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                className="erp-input"
                placeholder="Search by name, SKU or barcode..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Filter inventory products"
              />
            </div>

            <select
              className="erp-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Accessories">Accessories</option>
              <option value="Office Equipment">Office Equipment</option>
              <option value="Office Supplies">Office Supplies</option>
            </select>

            <select
              className="erp-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by stock status"
            >
              <option value="All">Stock Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div className="erp-table-wrap erp-table-desktop">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Warehouse</th>
                  <th>Stock</th>
                  <th>Reorder</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const selected = item.id === selectedProduct.id;
                  return (
                    <tr key={item.id} className={selected ? 'erp-table-row-selected' : ''}>
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedId(item.id)}
                        >
                          {item.name}
                        </button>
                      </td>
                      <td>{item.sku}</td>
                      <td>
                        <span className="erp-badge erp-badge-neutral">{item.category}</span>
                      </td>
                      <td>{item.warehouse}</td>
                      <td>
                        <strong>{item.stock}</strong>
                      </td>
                      <td>{item.reorderLevel}</td>
                      <td>
                        <span className={stockBadgeClass(item.status)}>{item.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="erp-mobile-cards">
            {filtered.map((item) => {
              const selected = item.id === selectedProduct.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`erp-mobile-card-btn ${selected ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{item.name}</strong>
                    <span className={stockBadgeClass(item.status)}>{item.status}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span className="erp-list-sub">
                      {item.sku} • {item.warehouse}
                    </span>
                    <strong>
                      {item.stock} {item.unit}
                    </strong>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Product Detail & Warehouse Stock Drawer */}
        <aside className="erp-drawer-panel" aria-label="Product detail and warehouse stock">
          <div className="erp-card-head" style={{ marginBottom: '4px' }}>
            <div>
              <h2 className="erp-card-title">{selectedProduct.name}</h2>
              <div className="erp-list-sub">SKU: {selectedProduct.sku}</div>
            </div>
            <span className={stockBadgeClass(selectedProduct.status)}>
              {selectedProduct.status}
            </span>
          </div>

          <div className="erp-drawer-tabs" role="tablist" aria-label="Product detail tabs">
            {(['Overview', 'Stock', 'Movement', 'History'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={drawerTab === tab}
                className={`erp-drawer-tab ${drawerTab === tab ? 'erp-drawer-tab-active' : ''}`}
                onClick={() => setDrawerTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="erp-list-stack">
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Category</span>
                <strong>{selectedProduct.category}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Brand</span>
                <strong>{selectedProduct.brand}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Unit</span>
                <strong>{selectedProduct.unit}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Cost Price</span>
                <strong>{selectedProduct.costPrice}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Sales Price</span>
                <strong>{selectedProduct.salesPrice}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Tax</span>
                <strong>{selectedProduct.tax}</strong>
              </div>
            </div>

            <div>
              <div className="erp-list-title" style={{ marginBottom: '6px' }}>
                Stock by Warehouse
              </div>
              <div className="erp-list-stack">
                {selectedProduct.warehouseBreakdown.map((wh) => (
                  <div key={wh.warehouse} className="erp-list-row">
                    <span>{wh.warehouse}</span>
                    <span
                      className={`erp-badge ${wh.qty > 0 ? 'erp-badge-success' : 'erp-badge-danger'}`}
                    >
                      {wh.qty} {selectedProduct.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '4px',
                }}
              >
                <span className="erp-list-title">Stock Trend (Last 30 Days)</span>
                <span className="erp-badge erp-badge-success">↑ +12.6%</span>
              </div>
              <svg
                viewBox="0 0 300 95"
                className="erp-chart-svg"
                role="img"
                aria-label="30 day stock trend"
              >
                <defs>
                  <linearGradient id="erpStockGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea469" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#0ea469" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path
                  d="M 16 74 L 68 64 L 122 44 L 176 52 L 230 30 L 284 22 L 284 82 L 16 82 Z"
                  fill="url(#erpStockGrad)"
                />
                <path
                  d="M 16 74 L 68 64 L 122 44 L 176 52 L 230 30 L 284 22"
                  fill="none"
                  stroke="#0a8f5b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="284" cy="22" r="4" fill="#0a8f5b" />
              </svg>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setAdjustOpen(true)}
              >
                Adjust Stock
              </button>
              <button
                type="button"
                className="erp-btn erp-btn-sm erp-btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  setToast(`Purchase Order drafted for ${selectedProduct.sku}`);
                  setTimeout(() => setToast(null), 2200);
                }}
              >
                Create Purchase Order
              </button>
            </div>
          </div>
        </aside>
      </div>

      {adjustOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Adjust product stock">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="erp-card-title">Adjust Stock</h2>
                <div className="erp-list-sub">
                  {selectedProduct.name} ({selectedProduct.sku})
                </div>
              </div>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setAdjustOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleAdjustStock} className="erp-form-grid">
              <label className="erp-form-field">
                <span>Action</span>
                <select
                  className="erp-select"
                  value={adjustMode}
                  onChange={(e) => setAdjustMode(e.target.value === 'remove' ? 'remove' : 'add')}
                >
                  <option value="add">Add Stock (+)</option>
                  <option value="remove">Remove Stock (-)</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Quantity ({selectedProduct.unit})</span>
                <input
                  type="number"
                  min={1}
                  className="erp-input"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(Number(e.target.value) || 1)}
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
                <button type="button" className="erp-btn" onClick={() => setAdjustOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary" disabled={isSyncing}>
                  {isSyncing ? 'Applying...' : 'Apply Adjustment'}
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
