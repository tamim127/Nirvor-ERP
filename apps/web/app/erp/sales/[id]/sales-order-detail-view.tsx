'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';

export interface SalesOrderDetailData {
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
  status: 'Completed' | 'In Delivery' | 'Pending';
  items: { name: string; qty: number; unitPrice: number; amount: number }[];
}

function fmtBdt(n: number): string {
  return `BDT ${n.toLocaleString('en-IN')}`;
}

export function SalesOrderDetailView({ order }: { order: SalesOrderDetailData }) {
  const [status, setStatus] = useState(order.status);
  const [toast, setToast] = useState<string | null>(null);

  const subtotal = order.items.reduce((s, item) => s + item.amount, 0);
  const vat = Math.round(subtotal * 0.15);
  const grandTotal = subtotal + vat;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  return (
    <ErpShell searchPlaceholder="Search sales order, customer, invoice...">
      <div className="erp-breadcrumb">
        <Link href="/erp/sales">Sales Management</Link>
        <span>›</span>
        <span>{order.id}</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Sales Order {order.id}</h1>
          <p className="erp-page-sub">
            {order.customer} • {order.branch} • Ordered {order.orderDate}
          </p>
        </div>
        <div className="erp-header-actions">
          <Link href="/erp/sales" className="erp-btn">
            ← Back to Sales Orders
          </Link>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => {
              const next = status === 'Pending' ? 'In Delivery' : 'Completed';
              setStatus(next);
              notify(`Updated ${order.id} to ${next}`);
            }}
          >
            {status === 'Completed' ? 'Order Completed ✓' : 'Advance Status →'}
          </button>
        </div>
      </div>

      <div className="erp-split-grid">
        <section className="erp-card" aria-label="Order line items">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Line Items ({order.items.length})</h2>
            <span
              className={`erp-badge ${status === 'Completed' ? 'erp-badge-success' : status === 'In Delivery' ? 'erp-badge-info' : 'erp-badge-warning'}`}
            >
              {status}
            </span>
          </div>

          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={item.name}>
                    <td>{idx + 1}</td>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.qty}</td>
                    <td>{fmtBdt(item.unitPrice)}</td>
                    <td>
                      <strong>{fmtBdt(item.amount)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            className="erp-kv-list"
            style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #dfe8e5' }}
          >
            <div className="erp-kv-row">
              <span>Subtotal</span>
              <strong>{fmtBdt(subtotal)}</strong>
            </div>
            <div className="erp-kv-row">
              <span>VAT (15%)</span>
              <strong>{fmtBdt(vat)}</strong>
            </div>
            <div className="erp-kv-row">
              <strong style={{ color: '#066d45', fontSize: '15px' }}>
                Grand Total (Incl. VAT)
              </strong>
              <strong style={{ color: '#066d45', fontSize: '17px' }}>{fmtBdt(grandTotal)}</strong>
            </div>
          </div>
        </section>

        <aside className="erp-drawer-panel" aria-label="Customer and timeline">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">{order.customer}</h2>
              <div className="erp-list-sub">{order.customerType}</div>
            </div>
          </div>

          <div className="erp-kv-list" style={{ marginBottom: '14px' }}>
            <div className="erp-kv-row">
              <span>Contact</span>
              <strong>{order.contactName}</strong>
            </div>
            <div className="erp-kv-row">
              <span>Phone</span>
              <strong>{order.phone}</strong>
            </div>
            <div className="erp-kv-row">
              <span>Email</span>
              <strong>{order.email}</strong>
            </div>
            <div className="erp-kv-row">
              <span>Address</span>
              <strong>{order.address}</strong>
            </div>
            <div className="erp-kv-row">
              <span>Salesperson</span>
              <strong>{order.salesperson}</strong>
            </div>
            <div className="erp-kv-row">
              <span>Delivery Date</span>
              <strong>{order.deliveryDate}</strong>
            </div>
            <div className="erp-kv-row">
              <span>Payment Terms</span>
              <strong>{order.paymentTerms}</strong>
            </div>
          </div>

          <div className="erp-list-title" style={{ marginBottom: '8px' }}>
            Status Timeline
          </div>
          <div className="erp-list-stack">
            <div className="erp-list-row">
              <span>Order Created</span>
              <span className="erp-badge erp-badge-success">{order.orderDate}</span>
            </div>
            <div className="erp-list-row">
              <span>Dispatch &amp; Delivery</span>
              <span
                className={`erp-badge ${status === 'Pending' ? 'erp-badge-neutral' : 'erp-badge-info'}`}
              >
                {status === 'Pending' ? 'Scheduled' : 'In Progress'}
              </span>
            </div>
            <div className="erp-list-row">
              <span>Final Settlement</span>
              <span
                className={`erp-badge ${status === 'Completed' ? 'erp-badge-success' : 'erp-badge-neutral'}`}
              >
                {status === 'Completed' ? 'Completed' : 'Awaiting'}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {toast ? (
        <div className="erp-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </ErpShell>
  );
}
