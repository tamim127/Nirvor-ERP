'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ApiError, apiCreateEcommerceOrder } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { ErpShell } from '../erp-shell';
import '../erp-stage2-ops.css';

interface OnlineOrder {
  id: string;
  customer: string;
  channel: string;
  payment: string;
  city: string;
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered';
  placedAt: string;
}

interface SyncProduct {
  sku: string;
  name: string;
  onlinePrice: number;
  stock: number;
  lastSynced: string;
  status: 'Synced' | 'Pending Sync';
}

interface Coupon {
  id: string;
  code: string;
  discount: string;
  minOrder: string;
  uses: number;
  expiry: string;
}

const INITIAL_ONLINE_ORDERS: OnlineOrder[] = [
  {
    id: 'WEB-2026-412',
    customer: 'Tahmidul Hasan',
    channel: 'Nirvor Storefront',
    payment: 'bKash',
    city: 'Dhaka',
    total: 19750,
    status: 'Processing',
    placedAt: 'Today, 10:15 AM',
  },
  {
    id: 'WEB-2026-411',
    customer: 'Maliha Chowdhury',
    channel: 'Facebook Shop',
    payment: 'Cash on Delivery',
    city: 'Chattogram',
    total: 4950,
    status: 'Shipped',
    placedAt: 'Today, 09:05 AM',
  },
  {
    id: 'WEB-2026-410',
    customer: 'Imran Mahmud',
    channel: 'Nirvor Storefront',
    payment: 'SSLCommerz Card',
    city: 'Sylhet',
    total: 79500,
    status: 'Delivered',
    placedAt: 'Yesterday',
  },
  {
    id: 'WEB-2026-409',
    customer: 'Zarin Tasnim',
    channel: 'Nirvor Storefront',
    payment: 'Nagad',
    city: 'Dhaka',
    total: 6150,
    status: 'Processing',
    placedAt: 'Yesterday',
  },
];

const INITIAL_SYNC_PRODUCTS: SyncProduct[] = [
  {
    sku: 'LAP-001',
    name: 'Laptop 15.6" (i5, 16GB)',
    onlinePrice: 79500,
    stock: 86,
    lastSynced: '2 mins ago',
    status: 'Synced',
  },
  {
    sku: 'ACC-002',
    name: 'Wireless Mouse',
    onlinePrice: 1250,
    stock: 312,
    lastSynced: '2 mins ago',
    status: 'Synced',
  },
  {
    sku: 'MON-001',
    name: 'Monitor 24" FHD',
    onlinePrice: 18500,
    stock: 9,
    lastSynced: '1 hour ago',
    status: 'Pending Sync',
  },
  {
    sku: 'ACC-010',
    name: 'Headphone (Bluetooth)',
    onlinePrice: 4950,
    stock: 67,
    lastSynced: '5 mins ago',
    status: 'Synced',
  },
];

const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'cp1',
    code: 'VICTORY15',
    discount: '15% Off',
    minOrder: 'BDT 5,000',
    uses: 142,
    expiry: 'Dec 16, 2026',
  },
  {
    id: 'cp2',
    code: 'DHAKAFREE',
    discount: 'Free Delivery',
    minOrder: 'BDT 2,000',
    uses: 89,
    expiry: 'Dec 31, 2026',
  },
  {
    id: 'cp3',
    code: 'CORP500',
    discount: 'BDT 500 Off',
    minOrder: 'BDT 10,000',
    uses: 34,
    expiry: 'Jan 15, 2027',
  },
];

export default function EcommercePage() {
  const [activeTab, setActiveTab] = useState<
    'Online Orders' | 'Product Sync' | 'Promotions & Coupons' | 'Storefront Settings'
  >('Online Orders');
  const [orders, setOrders] = useState<OnlineOrder[]>(INITIAL_ONLINE_ORDERS);
  const [products, setProducts] = useState<SyncProduct[]>(INITIAL_SYNC_PRODUCTS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [selectedOrderId, setSelectedOrderId] = useState(
    INITIAL_ONLINE_ORDERS[0]?.id ?? 'WEB-2026-412',
  );
  const [search, setSearch] = useState('');
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('WINTER10');
  const [couponDiscount, setCouponDiscount] = useState('10% Off');
  const [couponMin, setCouponMin] = useState('BDT 3,000');
  const [storeName, setStoreName] = useState('ABC Trading Online Store');
  const [storeDomain, setStoreDomain] = useState('shop.abctrading.com');
  const [bkashEnabled, setBkashEnabled] = useState(true);
  const [codEnabled, setCodEnabled] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleAdvanceOrder = async (order: OnlineOrder) => {
    if (isSyncing) return;
    const nextStatus: OnlineOrder['status'] =
      order.status === 'Processing' ? 'Shipped' : 'Delivered';
    setOrders((prev) => prev.map((x) => (x.id === order.id ? { ...x, status: nextStatus } : x)));
    setIsSyncing(true);

    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      const response = await apiCreateEcommerceOrder(
        {
          commandId: crypto.randomUUID(),
          orderId: order.id,
          customerName: order.customer,
          channel: order.channel,
          paymentMethod: order.payment,
          city: order.city,
          totalMinor: Math.round(order.total * 100),
          currency: 'BDT',
          status: nextStatus,
        },
        scope,
      );
      const savedId = response.orderId || order.id;
      setSyncStatus({
        mode: 'live',
        message: `Synced with live API — order ${savedId} updated to ${nextStatus}.`,
      });
      notify(`Updated fulfillment for ${savedId}`);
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
        message: `Local preview mode (${reason}) — ${order.id} is updated locally and not persisted to the server.`,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(
      (o) => !q || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q),
    );
  }, [orders, search]);

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) ?? filteredOrders[0] ?? orders[0];

  const handleSyncNow = () => {
    setProducts((prev) => prev.map((p) => ({ ...p, lastSynced: 'Just now', status: 'Synced' })));
    notify(`Synced ${products.length} online SKUs with ERP inventory`);
  };

  const handleCreateCoupon = (event: React.FormEvent) => {
    event.preventDefault();
    const created: Coupon = {
      id: `cp${Date.now()}`,
      code: couponCode.trim().toUpperCase() || 'PROMO',
      discount: couponDiscount.trim() || '10% Off',
      minOrder: couponMin.trim() || 'BDT 1,000',
      uses: 0,
      expiry: 'Jan 31, 2027',
    };
    setCoupons((prev) => [created, ...prev]);
    setCouponOpen(false);
    notify(`Created coupon ${created.code}`);
  };

  return (
    <ErpShell searchPlaceholder="Search online order, SKU, coupon..." onSearchChange={setSearch}>
      <div className="erp-breadcrumb">
        <Link href="/erp">Sales &amp; CRM</Link>
        <span>›</span>
        <span>E-commerce Management</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">E-commerce Management</h1>
          <p className="erp-page-sub">
            Manage online storefront orders, real-time ERP inventory sync, coupons and checkout
            settings.
          </p>
        </div>
        <div className="erp-header-actions">
          <button type="button" className="erp-btn" onClick={handleSyncNow}>
            ↻ Sync Catalog Now
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setCouponOpen(true)}
          >
            + Create Coupon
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

      <section className="erp-kpi-grid-4" aria-label="E-commerce KPIs">
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            🛍
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Online Orders</div>
            <div className="erp-kpi-value">{orders.length * 48}</div>
            <div className="erp-kpi-trend">↑ +16.4%</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ◫
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Synced SKUs</div>
            <div className="erp-kpi-value">
              {products.filter((p) => p.status === 'Synced').length} / {products.length}
            </div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ↗
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Store Conversion</div>
            <div className="erp-kpi-value">3.8%</div>
            <div className="erp-kpi-trend">↑ +0.6%</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ৳
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Online Revenue</div>
            <div className="erp-kpi-value">BDT 6,42,000</div>
            <div className="erp-kpi-trend">↑ +21.0%</div>
          </div>
        </article>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="E-commerce tabs">
        {(
          ['Online Orders', 'Product Sync', 'Promotions & Coupons', 'Storefront Settings'] as const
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

      {activeTab === 'Online Orders' && selectedOrder ? (
        <div className="erp-split-grid erp-animate-in">
          <section className="erp-card" aria-label="Online orders">
            <div className="erp-table-wrap erp-table-desktop">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Payment</th>
                    <th>City</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => (
                    <tr
                      key={o.id}
                      className={o.id === selectedOrder.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedOrderId(o.id)}
                        >
                          {o.id}
                        </button>
                      </td>
                      <td>{o.customer}</td>
                      <td>{o.payment}</td>
                      <td>{o.city}</td>
                      <td>
                        <strong>BDT {o.total.toLocaleString('en-IN')}</strong>
                      </td>
                      <td>
                        <span
                          className={`erp-badge ${o.status === 'Delivered' ? 'erp-badge-success' : o.status === 'Shipped' ? 'erp-badge-info' : 'erp-badge-warning'}`}
                        >
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="erp-mobile-cards">
              {filteredOrders.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`erp-mobile-card-btn ${o.id === selectedOrder.id ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedOrderId(o.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{o.id}</strong>
                    <span className="erp-badge erp-badge-info">{o.status}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>{o.customer}</span>
                    <strong>BDT {o.total.toLocaleString('en-IN')}</strong>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <aside className="erp-drawer-panel" aria-label="Online order details">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">{selectedOrder.id}</h2>
                <div className="erp-list-sub">
                  {selectedOrder.placedAt} • {selectedOrder.channel}
                </div>
              </div>
              <span className="erp-badge erp-badge-info">{selectedOrder.status}</span>
            </div>
            <div className="erp-kv-list" style={{ marginBottom: '12px' }}>
              <div className="erp-kv-row">
                <span>Customer</span>
                <strong>{selectedOrder.customer}</strong>
              </div>
              <div className="erp-kv-row">
                <span>City</span>
                <strong>{selectedOrder.city}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Payment Gateway</span>
                <strong>{selectedOrder.payment}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Total Amount</span>
                <strong>BDT {selectedOrder.total.toLocaleString('en-IN')}</strong>
              </div>
            </div>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-full"
              disabled={isSyncing}
              onClick={() => void handleAdvanceOrder(selectedOrder)}
            >
              {isSyncing
                ? 'Syncing…'
                : selectedOrder.status === 'Processing'
                  ? 'Dispatch Shipment →'
                  : 'Mark Delivered ✓'}
            </button>
          </aside>
        </div>
      ) : null}

      {activeTab === 'Product Sync' ? (
        <section className="erp-card erp-animate-in" aria-label="Online product sync">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Online Product Sync</h2>
            <button
              type="button"
              className="erp-btn erp-btn-sm erp-btn-primary"
              onClick={handleSyncNow}
            >
              Sync Now
            </button>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Online Price</th>
                  <th>ERP Stock</th>
                  <th>Last Synced</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.sku}>
                    <td>
                      <strong>{p.sku}</strong>
                    </td>
                    <td>{p.name}</td>
                    <td>
                      <strong>BDT {p.onlinePrice.toLocaleString('en-IN')}</strong>
                    </td>
                    <td>{p.stock} pcs</td>
                    <td>{p.lastSynced}</td>
                    <td>
                      <span
                        className={`erp-badge ${p.status === 'Synced' ? 'erp-badge-success' : 'erp-badge-warning'}`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Promotions & Coupons' ? (
        <section className="erp-card erp-animate-in" aria-label="Promotions and coupons">
          <div className="erp-coupon-grid">
            {coupons.map((cp) => (
              <article key={cp.id} className="erp-coupon-card">
                <span className="erp-coupon-code">{cp.code}</span>
                <strong style={{ fontSize: '16px' }}>{cp.discount}</strong>
                <div className="erp-list-sub">Min order: {cp.minOrder}</div>
                <div className="erp-list-sub">
                  {cp.uses} redemptions • Expires {cp.expiry}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {activeTab === 'Storefront Settings' ? (
        <section className="erp-card erp-animate-in" aria-label="Storefront settings">
          <div className="erp-form-grid">
            <label className="erp-form-field">
              <span>Storefront Name</span>
              <input
                type="text"
                className="erp-input"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
            </label>
            <label className="erp-form-field">
              <span>Custom Domain</span>
              <input
                type="text"
                className="erp-input"
                value={storeDomain}
                onChange={(e) => setStoreDomain(e.target.value)}
              />
            </label>
            <div className="erp-list-row">
              <div>
                <div className="erp-list-title">bKash &amp; Nagad Checkout</div>
                <div className="erp-list-sub">Accept instant mobile wallet payments</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={bkashEnabled}
                aria-label="Toggle bKash checkout"
                className={`erp-toggle-btn ${bkashEnabled ? 'erp-toggle-btn-on' : ''}`}
                onClick={() => setBkashEnabled((v) => !v)}
              >
                <span className="erp-toggle-knob" />
              </button>
            </div>
            <div className="erp-list-row">
              <div>
                <div className="erp-list-title">Cash on Delivery (COD)</div>
                <div className="erp-list-sub">Nationwide courier collection</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={codEnabled}
                aria-label="Toggle Cash on Delivery"
                className={`erp-toggle-btn ${codEnabled ? 'erp-toggle-btn-on' : ''}`}
                onClick={() => setCodEnabled((v) => !v)}
              >
                <span className="erp-toggle-knob" />
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
            <button
              type="button"
              className="erp-btn erp-btn-primary"
              onClick={() => notify(`Saved settings for ${storeName}`)}
            >
              Save Storefront Settings
            </button>
          </div>
        </section>
      ) : null}

      {couponOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Create coupon">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Create Coupon</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setCouponOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateCoupon} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>Coupon Code</span>
                <input
                  type="text"
                  className="erp-input"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Discount</span>
                <input
                  type="text"
                  className="erp-input"
                  value={couponDiscount}
                  onChange={(e) => setCouponDiscount(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Minimum Order</span>
                <input
                  type="text"
                  className="erp-input"
                  value={couponMin}
                  onChange={(e) => setCouponMin(e.target.value)}
                  required
                />
              </label>
              <div
                className="erp-form-field-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="erp-btn" onClick={() => setCouponOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Create Coupon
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
