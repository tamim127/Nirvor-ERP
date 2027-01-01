'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage5-ops.css';

type ExecTab = 'shopfloor' | 'timeline' | 'receipt' | 'costing';

interface ShopFloorStep {
  id: string;
  workOrder: string;
  operation: string;
  workCenter: string;
  operator: string;
  status: 'Queued' | 'Running' | 'Paused' | 'Completed';
}

const INITIAL_STEPS: ShopFloorStep[] = [
  {
    id: 'OP-10',
    workOrder: 'WO-2026-0148',
    operation: 'Frame Cutting & Welding',
    workCenter: 'Line A',
    operator: 'Kamrul Islam',
    status: 'Completed',
  },
  {
    id: 'OP-20',
    workOrder: 'WO-2026-0148',
    operation: 'Cushion & Mesh Assembly',
    workCenter: 'Assembly Bay',
    operator: 'Salma Begum',
    status: 'Running',
  },
  {
    id: 'OP-30',
    workOrder: 'WO-2026-0146',
    operation: 'Powder Coating & Curing',
    workCenter: 'Oven B',
    operator: 'Tariqul Hasan',
    status: 'Queued',
  },
];

export default function ManufacturingExecutionPage() {
  const [activeTab, setActiveTab] = useState<ExecTab>('shopfloor');
  const [steps, setSteps] = useState<ShopFloorStep[]>(INITIAL_STEPS);
  const [receivedQty, setReceivedQty] = useState('80');
  const [receiptWarehouse, setReceiptWarehouse] = useState('Dhaka Central Hub');
  const [receiptNotice, setReceiptNotice] = useState('');

  function handleStepAction(id: string, nextStatus: ShopFloorStep['status']) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s)));
  }

  function handleReceiveGoods() {
    setReceiptNotice(
      `Posted Finished Goods Receipt: ${receivedQty} units of Office Chair to ${receiptWarehouse}.`,
    );
  }

  return (
    <ErpShell searchPlaceholder="Search shop-floor steps, finished goods, costing...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp/manufacturing">Manufacturing</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Production Execution</span>
            </nav>
            <h1 className="adv-title">Shop-Floor Execution &amp; Costing</h1>
            <p className="adv-subtitle">
              Control live production steps, receive finished goods to warehouses, and track cost
              variance.
            </p>
          </div>
        </div>

        <div className="adv-tabs-row" role="tablist" aria-label="Execution views">
          {(
            [
              ['shopfloor', 'Shop-Floor Execution'],
              ['timeline', 'Work Order Timeline'],
              ['receipt', 'Finished Goods Receipt'],
              ['costing', 'Production Costing Variance'],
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

        {activeTab === 'shopfloor' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Live Shop-Floor Operations
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Step</th>
                    <th>Work Order</th>
                    <th>Operation</th>
                    <th>Operator</th>
                    <th>Status</th>
                    <th>Controls</th>
                  </tr>
                </thead>
                <tbody>
                  {steps.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.id}</strong>
                      </td>
                      <td>{s.workOrder}</td>
                      <td>
                        {s.operation}
                        <div style={{ fontSize: 11.5, color: 'var(--erp-muted)' }}>
                          {s.workCenter}
                        </div>
                      </td>
                      <td>{s.operator}</td>
                      <td>
                        <span
                          className={`adv-pill ${
                            s.status === 'Completed'
                              ? 'adv-pill-green'
                              : s.status === 'Running'
                                ? 'adv-pill-blue'
                                : s.status === 'Paused'
                                  ? 'adv-pill-amber'
                                  : 'adv-pill-neutral'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="adv-task-move-btn"
                            onClick={() => handleStepAction(s.id, 'Running')}
                          >
                            Start
                          </button>
                          <button
                            type="button"
                            className="adv-task-move-btn"
                            onClick={() => handleStepAction(s.id, 'Paused')}
                          >
                            Pause
                          </button>
                          <button
                            type="button"
                            className="adv-task-move-btn"
                            onClick={() => handleStepAction(s.id, 'Completed')}
                          >
                            Complete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'timeline' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Work Order Execution Timeline
            </h2>
            <div className="adv-stage-track">
              {['WO Released', 'Material Issued', 'Assembly', 'QC Passed', 'Warehouse Receipt'].map(
                (stage, idx) => (
                  <div key={stage} className={`adv-stage-node ${idx <= 3 ? 'is-done' : ''}`}>
                    <span className="adv-stage-dot">{idx <= 3 ? '✓' : idx + 1}</span>
                    <span>{stage}</span>
                  </div>
                ),
              )}
            </div>
          </section>
        ) : null}

        {activeTab === 'receipt' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Finished Goods Receipt to Warehouse
            </h2>
            {receiptNotice ? (
              <div
                className="adv-card"
                role="status"
                style={{ background: '#eef9f4', borderColor: '#bfe3d2', marginBottom: 12 }}
              >
                <strong>{receiptNotice}</strong>
              </div>
            ) : null}
            <div style={{ display: 'grid', gap: 12, maxWidth: 460 }}>
              <div className="adv-form-field">
                <label className="adv-form-label" htmlFor="fg-qty">
                  Completed Quantity (WO-2026-0148)
                </label>
                <input
                  id="fg-qty"
                  type="number"
                  min={1}
                  className="adv-form-input"
                  value={receivedQty}
                  onChange={(e) => setReceivedQty(e.target.value)}
                />
              </div>
              <div className="adv-form-field">
                <label className="adv-form-label" htmlFor="fg-wh">
                  Destination Warehouse
                </label>
                <select
                  id="fg-wh"
                  className="adv-form-input"
                  value={receiptWarehouse}
                  onChange={(e) => setReceiptWarehouse(e.target.value)}
                >
                  <option value="Dhaka Central Hub">Dhaka Central Hub</option>
                  <option value="Chattogram Branch">Chattogram Branch</option>
                </select>
              </div>
              <button
                type="button"
                className="adv-btn-primary"
                style={{ width: 'fit-content' }}
                onClick={handleReceiveGoods}
              >
                Post Finished Goods Receipt
              </button>
            </div>
          </section>
        ) : null}

        {activeTab === 'costing' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Production Costing Variance (WO-2026-0148)
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Cost Component</th>
                    <th>Standard (BDT)</th>
                    <th>Actual (BDT)</th>
                    <th>Variance</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Direct Raw Materials</td>
                    <td>BDT 5,16,000</td>
                    <td>BDT 5,22,400</td>
                    <td>
                      <span className="adv-pill adv-pill-amber">+BDT 6,400</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Direct Labor &amp; Shift</td>
                    <td>BDT 84,000</td>
                    <td>BDT 81,500</td>
                    <td>
                      <span className="adv-pill adv-pill-green">-BDT 2,500</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Factory Overhead</td>
                    <td>BDT 45,000</td>
                    <td>BDT 45,000</td>
                    <td>
                      <span className="adv-pill adv-pill-neutral">BDT 0</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>
    </ErpShell>
  );
}
