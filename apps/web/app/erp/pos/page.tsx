'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ApiError, apiCreatePosSale } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { ErpShell } from '../erp-shell';

interface PosProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
}

interface CartItem {
  product: PosProduct;
  qty: number;
}

const CATEGORIES = [
  { name: 'All Products', count: 248 },
  { name: 'Electronics', count: 42 },
  { name: 'Accessories', count: 36 },
  { name: 'Office Supplies', count: 28 },
  { name: 'Home & Living', count: 24 },
  { name: 'Computers', count: 18 },
  { name: 'Mobiles & Tablets', count: 26 },
  { name: 'Others', count: 74 },
];

const POS_PRODUCTS: PosProduct[] = [
  {
    id: 'p1',
    name: 'Laptop 15.6" (i5, 16GB)',
    sku: 'LAP-001',
    category: 'Computers',
    price: 79500,
    stock: 86,
  },
  {
    id: 'p2',
    name: 'Wireless Mouse',
    sku: 'ACC-002',
    category: 'Accessories',
    price: 1250,
    stock: 312,
  },
  {
    id: 'p3',
    name: 'Keyboard (Mechanical)',
    sku: 'ACC-005',
    category: 'Accessories',
    price: 3200,
    stock: 148,
  },
  {
    id: 'p4',
    name: 'Monitor 24" FHD',
    sku: 'MON-001',
    category: 'Electronics',
    price: 18500,
    stock: 24,
  },
  {
    id: 'p5',
    name: 'Headphone (Bluetooth)',
    sku: 'ACC-010',
    category: 'Electronics',
    price: 4950,
    stock: 67,
  },
  {
    id: 'p6',
    name: 'Printer (All-in-One)',
    sku: 'PRN-001',
    category: 'Office Supplies',
    price: 12900,
    stock: 12,
  },
  {
    id: 'p7',
    name: 'USB-C Hub (7 in 1)',
    sku: 'ACC-004',
    category: 'Accessories',
    price: 2450,
    stock: 18,
  },
  {
    id: 'p8',
    name: 'Laptop Bag (Premium)',
    sku: 'ACC-003',
    category: 'Accessories',
    price: 2950,
    stock: 47,
  },
];

function formatBdt(value: number): string {
  return `BDT ${Math.round(value).toLocaleString('en-IN')}`;
}

export default function PosPage() {
  const [selectedCategory, setSelectedCategory] = useState('All Products');
  const [search, setSearch] = useState('');
  const [outlet, setOutlet] = useState('Dhaka Outlet');
  const [customer, setCustomer] = useState('Rifat Karim');
  const [discountPct, setDiscountPct] = useState(10);
  const [note, setNote] = useState('Walk-in customer');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    invoiceNo: string;
    customer: string;
    itemsCount: number;
    subtotal: number;
    discount: number;
    vat: number;
    total: number;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() =>
    POS_PRODUCTS.slice(0, 3).map((product, idx) => ({
      product,
      qty: idx === 1 ? 2 : 1,
    })),
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return POS_PRODUCTS.filter((p) => {
      const matchesCat = selectedCategory === 'All Products' || p.category === selectedCategory;
      const matchesQuery =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, search]);

  const addToCart = (product: PosProduct) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) => (c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { product, qty: 1 }];
    });
    setRecentlyAddedId(product.id);
    setTimeout(() => setRecentlyAddedId((cur) => (cur === product.id ? null : cur)), 700);
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.product.id === productId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0),
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const clampedDiscount = Math.max(0, Math.min(100, discountPct));
  const discountAmount = Math.round((subtotal * clampedDiscount) / 100);
  const taxable = subtotal - discountAmount;
  const vatAmount = Math.round(taxable * 0.15);
  const totalPayable = taxable + vatAmount;

  const handleReceivePayment = async () => {
    if (cart.length === 0 || isSyncing) return;
    const previewInvoiceNo = `INV-2026-${String(Math.floor(1000 + Math.random() * 8999))}`;
    const snapshot = {
      customer,
      itemsCount: totalItems,
      subtotal,
      discount: discountAmount,
      vat: vatAmount,
      total: totalPayable,
      lines: cart.map((item) => ({
        productId: item.product.id,
        sku: item.product.sku,
        quantity: item.qty,
        unitPriceMinor: Math.round(item.product.price * 100),
      })),
    };
    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    setIsSyncing(true);
    let finalInvoiceNo = previewInvoiceNo;

    try {
      const response = await apiCreatePosSale(
        {
          commandId: crypto.randomUUID(),
          outletName: outlet,
          customerName: snapshot.customer,
          discountPercent: clampedDiscount,
          subtotalMinor: Math.round(snapshot.subtotal * 100),
          discountMinor: Math.round(snapshot.discount * 100),
          vatMinor: Math.round(snapshot.vat * 100),
          totalMinor: Math.round(snapshot.total * 100),
          currency: 'BDT',
          ...(note.trim() ? { note: note.trim() } : {}),
          lines: snapshot.lines,
        },
        scope,
      );
      finalInvoiceNo = response.invoiceNo || previewInvoiceNo;
      setSyncStatus({
        mode: 'live',
        message: `Synced with live API — POS sale ${finalInvoiceNo} recorded for ${snapshot.customer}.`,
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
        message: `Local preview mode (${reason}) — ${previewInvoiceNo} is shown locally and not persisted to the server.`,
      });
    } finally {
      setIsSyncing(false);
    }

    setReceipt({
      invoiceNo: finalInvoiceNo,
      customer: snapshot.customer,
      itemsCount: snapshot.itemsCount,
      subtotal: snapshot.subtotal,
      discount: snapshot.discount,
      vat: snapshot.vat,
      total: snapshot.total,
    });
    setToast(`Payment received: ${formatBdt(snapshot.total)} (${finalInvoiceNo})`);
    setCart([]);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <ErpShell
      searchPlaceholder="Search product, SKU, customer, invoice..."
      onSearchChange={setSearch}
    >
      <div className="erp-breadcrumb">
        <Link href="/erp/sales">Sales &amp; CRM</Link>
        <span>›</span>
        <span>Point of Sale</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Point of Sale (POS)</h1>
          <p className="erp-page-sub">Quick and easy sales, payments and invoice generation.</p>
        </div>

        <div className="erp-header-actions">
          <select
            className="erp-select"
            value={outlet}
            onChange={(e) => setOutlet(e.target.value)}
            aria-label="POS Outlet"
          >
            <option>Dhaka Outlet</option>
            <option>Uttara Outlet</option>
            <option>Chattogram Outlet</option>
          </select>
          <span className="erp-badge erp-badge-success">● Online</span>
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

      <div className="erp-pos-grid">
        {/* Categories */}
        <aside className="erp-card erp-pos-cats-card" aria-label="Product categories">
          <h2 className="erp-card-title" style={{ marginBottom: '10px' }}>
            Categories
          </h2>
          <div className="erp-cat-list">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  className={`erp-cat-btn ${active ? 'erp-cat-btn-active' : ''}`}
                  onClick={() => setSelectedCategory(cat.name)}
                >
                  <span>{cat.name}</span>
                  <span style={{ opacity: 0.8, fontSize: '12px' }}>({cat.count})</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Product Grid */}
        <section className="erp-card" aria-label="POS product catalog">
          <div className="erp-filter-bar">
            <div className="erp-filter-search">
              <span className="erp-search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                className="erp-input"
                placeholder="Search products by name, SKU or barcode..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search POS products"
              />
            </div>
          </div>

          <div className="erp-pos-products">
            {filteredProducts.map((product) => {
              const justAdded = recentlyAddedId === product.id;
              return (
                <article key={product.id} className="erp-pos-card">
                  <div className="erp-pos-thumb">
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <rect x="3" y="4" width="18" height="14" rx="2" />
                      <path d="M8 20h8" />
                    </svg>
                  </div>
                  <div className="erp-list-title">{product.name}</div>
                  <div className="erp-list-sub">SKU: {product.sku}</div>
                  <strong style={{ fontSize: '15px' }}>{formatBdt(product.price)}</strong>
                  <div className="erp-badge erp-badge-success" style={{ alignSelf: 'flex-start' }}>
                    ● In Stock ({product.stock})
                  </div>
                  <button
                    type="button"
                    className="erp-btn erp-btn-sm erp-btn-primary erp-btn-full"
                    onClick={() => addToCart(product)}
                  >
                    {justAdded ? '✓ Added' : '+ Add'}
                  </button>
                </article>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
              marginTop: '14px',
              paddingTop: '12px',
              borderTop: '1px solid #ebf2ef',
            }}
          >
            <button type="button" className="erp-btn erp-btn-sm">
              ★ Favorites
            </button>
            <button type="button" className="erp-btn erp-btn-sm">
              ⊞ Scan Barcode
            </button>
            <button type="button" className="erp-btn erp-btn-sm">
              ⇄ Return / Exchange
            </button>
            <Link href="/erp/sales" className="erp-btn erp-btn-sm">
              ◷ Sales History
            </Link>
          </div>
        </section>

        {/* Live Cart */}
        <aside className="erp-drawer-panel" aria-label="Current Sale Cart">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Current Sale ({totalItems} Items)</h2>
            <button
              type="button"
              className="erp-btn erp-btn-sm"
              onClick={() => setCart([])}
              disabled={cart.length === 0}
            >
              Clear
            </button>
          </div>

          <div className="erp-list-stack">
            {cart.length === 0 ? (
              <div className="erp-list-row">
                <span className="erp-list-sub">
                  Cart is empty. Tap &ldquo;+ Add&rdquo; on any product.
                </span>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="erp-list-row">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="erp-list-title">{item.product.name}</div>
                    <div className="erp-list-sub">{formatBdt(item.product.price)}</div>
                  </div>
                  <div className="erp-qty-stepper">
                    <button
                      type="button"
                      className="erp-qty-btn"
                      aria-label={`Decrease quantity of ${item.product.name}`}
                      onClick={() => updateQty(item.product.id, -1)}
                    >
                      −
                    </button>
                    <span className="erp-qty-val">{item.qty}</span>
                    <button
                      type="button"
                      className="erp-qty-btn"
                      aria-label={`Increase quantity of ${item.product.name}`}
                      onClick={() => updateQty(item.product.id, 1)}
                    >
                      +
                    </button>
                  </div>
                  <strong style={{ minWidth: '80px', textAlign: 'right', fontSize: '12.5px' }}>
                    {formatBdt(item.product.price * item.qty)}
                  </strong>
                </div>
              ))
            )}

            <div className="erp-kv-row" style={{ alignItems: 'center', marginTop: '4px' }}>
              <label htmlFor="pos-customer" style={{ fontSize: '12.5px', color: '#5b706b' }}>
                Customer
              </label>
              <select
                id="pos-customer"
                className="erp-select"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
              >
                <option>Rifat Karim</option>
                <option>Walk-in Customer</option>
                <option>Rupayan Group</option>
              </select>
            </div>

            <div className="erp-kv-row" style={{ alignItems: 'center' }}>
              <label htmlFor="pos-discount" style={{ fontSize: '12.5px', color: '#5b706b' }}>
                Discount (%)
              </label>
              <input
                id="pos-discount"
                type="number"
                min={0}
                max={100}
                className="erp-input"
                style={{ width: '90px', textAlign: 'right' }}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value) || 0)}
              />
            </div>

            <div className="erp-kv-row" style={{ alignItems: 'center' }}>
              <label htmlFor="pos-note" style={{ fontSize: '12.5px', color: '#5b706b' }}>
                Note
              </label>
              <input
                id="pos-note"
                type="text"
                className="erp-input"
                style={{ width: '190px' }}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div
              className="erp-kv-list"
              style={{ borderTop: '1px solid #dfe8e5', paddingTop: '10px' }}
            >
              <div className="erp-kv-row">
                <span>Subtotal</span>
                <strong>{formatBdt(subtotal)}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Discount ({clampedDiscount}%)</span>
                <strong style={{ color: '#0a8f5b' }}>- {formatBdt(discountAmount)}</strong>
              </div>
              <div className="erp-kv-row">
                <span>VAT (15%)</span>
                <strong>{formatBdt(vatAmount)}</strong>
              </div>
            </div>

            <div className="erp-list-row" style={{ background: '#e6f6ef', borderColor: '#bfe6d4' }}>
              <strong style={{ color: '#066d45' }}>Total Payable</strong>
              <strong style={{ fontSize: '18px', color: '#066d45' }}>
                {formatBdt(totalPayable)}
              </strong>
            </div>

            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-full"
              onClick={handleReceivePayment}
              disabled={cart.length === 0 || isSyncing}
            >
              {isSyncing ? 'Syncing…' : 'Receive Payment'}
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
              <button type="button" className="erp-btn erp-btn-sm">
                Hold Sale
              </button>
              <button type="button" className="erp-btn erp-btn-sm">
                Draft
              </button>
              <button type="button" className="erp-btn erp-btn-sm">
                Print
              </button>
            </div>
          </div>
        </aside>
      </div>

      {receipt ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Payment receipt">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="erp-card-title">Payment Received</h2>
                <div className="erp-list-sub">
                  {receipt.invoiceNo} • {outlet}
                </div>
              </div>
              <span className="erp-badge erp-badge-success">Paid</span>
            </div>
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Customer</span>
                <strong>{receipt.customer}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Items Sold</span>
                <strong>{receipt.itemsCount}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Subtotal</span>
                <strong>{formatBdt(receipt.subtotal)}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Discount</span>
                <strong>- {formatBdt(receipt.discount)}</strong>
              </div>
              <div className="erp-kv-row">
                <span>VAT (15%)</span>
                <strong>{formatBdt(receipt.vat)}</strong>
              </div>
            </div>
            <div className="erp-list-row" style={{ background: '#e6f6ef', borderColor: '#bfe6d4' }}>
              <strong style={{ color: '#066d45' }}>Total Paid</strong>
              <strong className="erp-tabular" style={{ fontSize: '18px', color: '#066d45' }}>
                {formatBdt(receipt.total)}
              </strong>
            </div>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-full"
              onClick={() => setReceipt(null)}
            >
              Done &amp; Start Next Sale
            </button>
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
