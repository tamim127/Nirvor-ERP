'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../erp-shell';
import '../erp-advanced.css';

interface WorkflowNode {
  id: string;
  kind: 'Trigger' | 'Condition' | 'Approval' | 'Action' | 'End';
  title: string;
  subtitle: string;
  ruleType: string;
  threshold: string;
}

interface ExecutionRun {
  id: string;
  triggeredAt: string;
  reference: string;
  initiatedBy: string;
  status: 'Completed' | 'In Progress' | 'Rejected';
  duration: string;
}

const INITIAL_NODES: WorkflowNode[] = [
  {
    id: 'trig_001',
    kind: 'Trigger',
    title: 'On Purchase Order Created',
    subtitle: 'Fires when any new PO is submitted',
    ruleType: 'Document Event',
    threshold: 'Purchase Order',
  },
  {
    id: 'cond_002',
    kind: 'Condition',
    title: 'PO Amount Check',
    subtitle: 'PO Amount >= BDT 50,000',
    ruleType: 'Numeric Condition',
    threshold: '50,000',
  },
  {
    id: 'appr_yes',
    kind: 'Approval',
    title: 'Approve by Finance Manager',
    subtitle: 'Yes branch — High-value PO review',
    ruleType: 'Role Approval',
    threshold: 'Finance Manager',
  },
  {
    id: 'appr_no',
    kind: 'Approval',
    title: 'Approve by Department Head',
    subtitle: 'No branch — Standard PO review',
    ruleType: 'Role Approval',
    threshold: 'Department Head',
  },
  {
    id: 'act_yes',
    kind: 'Action',
    title: 'Create Purchase Order & Notify Supplier',
    subtitle: 'Email + SMS dispatch',
    ruleType: 'Automated Dispatch',
    threshold: 'Supplier Portal',
  },
  {
    id: 'act_no',
    kind: 'Action',
    title: 'Send Approval Notification',
    subtitle: 'PO Approved alert',
    ruleType: 'Notification',
    threshold: 'In-App & Email',
  },
  {
    id: 'end_001',
    kind: 'End',
    title: 'Workflow Completed',
    subtitle: 'Audit log recorded',
    ruleType: 'Terminal State',
    threshold: 'Completed',
  },
];

const INITIAL_RUNS: ExecutionRun[] = [
  {
    id: 'WF-10458',
    triggeredAt: 'Nov 30, 2026, 10:24 AM',
    reference: 'PO-2026-0178',
    initiatedBy: 'Rifat Karim',
    status: 'Completed',
    duration: '2m 14s',
  },
  {
    id: 'WF-10457',
    triggeredAt: 'Nov 29, 2026, 04:12 PM',
    reference: 'PO-2026-0177',
    initiatedBy: 'Nusrat Jahan',
    status: 'Completed',
    duration: '1m 56s',
  },
  {
    id: 'WF-10456',
    triggeredAt: 'Nov 29, 2026, 11:08 AM',
    reference: 'PO-2026-0176',
    initiatedBy: 'Tanvir Hasan',
    status: 'In Progress',
    duration: '—',
  },
  {
    id: 'WF-10455',
    triggeredAt: 'Nov 28, 2026, 05:37 PM',
    reference: 'PO-2026-0175',
    initiatedBy: 'Sharmin Akter',
    status: 'Rejected',
    duration: '3m 02s',
  },
];

export default function WorkflowsPage() {
  const [nodes, setNodes] = useState<WorkflowNode[]>(INITIAL_NODES);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('cond_002');
  const [runs, setRuns] = useState<ExecutionRun[]>(INITIAL_RUNS);
  const [workflowName, setWorkflowName] = useState('Purchase Order Approval');
  const [statusMessage, setStatusMessage] = useState('');
  const [publishedVersion, setPublishedVersion] = useState('v1.2 (Published)');

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[1];

  function handleUpdateNode(field: 'title' | 'ruleType' | 'threshold', value: string) {
    if (!selectedNode) return;
    setNodes((prev) =>
      prev.map((node) => (node.id === selectedNode.id ? { ...node, [field]: value } : node)),
    );
  }

  function handleTestRun() {
    const nextNum = 10459 + runs.length - INITIAL_RUNS.length;
    const newRun: ExecutionRun = {
      id: `WF-${nextNum}`,
      triggeredAt: 'Just now',
      reference: `PO-2026-0${179 + runs.length - INITIAL_RUNS.length}`,
      initiatedBy: 'Ahmed Rahman',
      status: 'Completed',
      duration: '1m 42s',
    };
    setRuns((prev) => [newRun, ...prev]);
    setStatusMessage(`Test run ${newRun.id} completed across ${nodes.length} nodes.`);
  }

  function handlePublish() {
    setPublishedVersion('v1.3 (Published)');
    setStatusMessage(`Workflow "${workflowName}" published successfully as v1.3.`);
  }

  const trigNode = nodes.find((n) => n.id === 'trig_001');
  const condNode = nodes.find((n) => n.id === 'cond_002');
  const apprYes = nodes.find((n) => n.id === 'appr_yes');
  const apprNo = nodes.find((n) => n.id === 'appr_no');
  const actYes = nodes.find((n) => n.id === 'act_yes');
  const actNo = nodes.find((n) => n.id === 'act_no');
  const endNode = nodes.find((n) => n.id === 'end_001');

  return (
    <ErpShell searchPlaceholder="Search workflow, approval, automation...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Organization</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Workflow Automation</span>
            </nav>
            <h1 className="adv-title">Workflow Automation</h1>
            <p className="adv-subtitle">
              Design and automate business processes with flexible, no-code workflows.
            </p>
          </div>

          <div className="adv-head-actions">
            <select
              aria-label="Select workflow template"
              className="adv-select-pill"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
            >
              <option value="Purchase Order Approval">Purchase Order Approval</option>
              <option value="Leave Request Approval">Leave Request Approval</option>
              <option value="Invoice Payment Reminder">Invoice Payment Reminder</option>
            </select>
            <span className="adv-pill adv-pill-green">{publishedVersion}</span>
            <button type="button" className="adv-btn-secondary" onClick={handleTestRun}>
              Test Run
            </button>
            <button type="button" className="adv-btn-primary" onClick={handlePublish}>
              Publish
            </button>
          </div>
        </div>

        {statusMessage ? (
          <div
            className="adv-card"
            role="status"
            style={{ background: '#eef9f4', borderColor: '#bfe3d2', padding: '10px 14px' }}
          >
            <strong>{statusMessage}</strong>
          </div>
        ) : null}

        <div className="adv-main-split">
          {/* Left: Visual Workflow Canvas + Execution History */}
          <div className="adv-left-col">
            <section className="adv-card" aria-label="Visual workflow builder">
              <div className="adv-card-head">
                <h2 className="adv-card-title">{workflowName} Canvas</h2>
                <span className="adv-card-sub">Click any node to configure its rules</span>
              </div>

              <div className="adv-wf-canvas">
                {trigNode ? (
                  <button
                    type="button"
                    className={`adv-wf-node-btn ${selectedNodeId === trigNode.id ? 'is-selected' : ''}`}
                    onClick={() => setSelectedNodeId(trigNode.id)}
                  >
                    <span className="adv-wf-node-kind">{trigNode.kind}</span>
                    <span className="adv-wf-node-label">{trigNode.title}</span>
                  </button>
                ) : null}

                <div className="adv-wf-connector" aria-hidden="true" />

                {condNode ? (
                  <button
                    type="button"
                    className={`adv-wf-node-btn ${selectedNodeId === condNode.id ? 'is-selected' : ''}`}
                    onClick={() => setSelectedNodeId(condNode.id)}
                  >
                    <span className="adv-wf-node-kind">{condNode.kind}</span>
                    <span className="adv-wf-node-label">
                      {condNode.title} (&ge; BDT {condNode.threshold})
                    </span>
                  </button>
                ) : null}

                <div className="adv-wf-branch-row">
                  <div className="adv-wf-branch-col">
                    <span className="adv-pill adv-pill-green">Yes</span>
                    {apprYes ? (
                      <button
                        type="button"
                        className={`adv-wf-node-btn ${selectedNodeId === apprYes.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedNodeId(apprYes.id)}
                      >
                        <span className="adv-wf-node-kind">{apprYes.kind}</span>
                        <span className="adv-wf-node-label">{apprYes.title}</span>
                      </button>
                    ) : null}
                    <div className="adv-wf-connector" aria-hidden="true" />
                    {actYes ? (
                      <button
                        type="button"
                        className={`adv-wf-node-btn ${selectedNodeId === actYes.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedNodeId(actYes.id)}
                      >
                        <span className="adv-wf-node-kind">{actYes.kind}</span>
                        <span className="adv-wf-node-label">{actYes.title}</span>
                      </button>
                    ) : null}
                  </div>

                  <div className="adv-wf-branch-col">
                    <span className="adv-pill adv-pill-red">No</span>
                    {apprNo ? (
                      <button
                        type="button"
                        className={`adv-wf-node-btn ${selectedNodeId === apprNo.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedNodeId(apprNo.id)}
                      >
                        <span className="adv-wf-node-kind">{apprNo.kind}</span>
                        <span className="adv-wf-node-label">{apprNo.title}</span>
                      </button>
                    ) : null}
                    <div className="adv-wf-connector" aria-hidden="true" />
                    {actNo ? (
                      <button
                        type="button"
                        className={`adv-wf-node-btn ${selectedNodeId === actNo.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedNodeId(actNo.id)}
                      >
                        <span className="adv-wf-node-kind">{actNo.kind}</span>
                        <span className="adv-wf-node-label">{actNo.title}</span>
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="adv-wf-connector" aria-hidden="true" />

                {endNode ? (
                  <button
                    type="button"
                    className={`adv-wf-node-btn ${selectedNodeId === endNode.id ? 'is-selected' : ''}`}
                    onClick={() => setSelectedNodeId(endNode.id)}
                  >
                    <span className="adv-wf-node-kind">{endNode.kind}</span>
                    <span className="adv-wf-node-label">{endNode.title}</span>
                  </button>
                ) : null}
              </div>
            </section>

            {/* Execution History */}
            <section className="adv-card" aria-label="Workflow execution history">
              <div className="adv-card-head">
                <h2 className="adv-card-title">Execution History (Last 30 Days)</h2>
                <span className="adv-pill adv-pill-neutral">{runs.length} Runs</span>
              </div>
              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>Run ID</th>
                      <th>Triggered At</th>
                      <th>Reference</th>
                      <th>Initiated By</th>
                      <th>Status</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {runs.map((run) => (
                      <tr key={run.id}>
                        <td>
                          <strong>{run.id}</strong>
                        </td>
                        <td>{run.triggeredAt}</td>
                        <td>{run.reference}</td>
                        <td>{run.initiatedBy}</td>
                        <td>
                          <span
                            className={`adv-pill ${
                              run.status === 'Completed'
                                ? 'adv-pill-green'
                                : run.status === 'In Progress'
                                  ? 'adv-pill-amber'
                                  : 'adv-pill-red'
                            }`}
                          >
                            {run.status}
                          </span>
                        </td>
                        <td>{run.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right: Node Configuration + Workflow Summary */}
          <aside className="adv-right-col" aria-label="Node configuration">
            {selectedNode ? (
              <section className="adv-card">
                <div className="adv-card-head">
                  <h2 className="adv-card-title">Node Configuration</h2>
                  <span className="adv-pill adv-pill-blue">{selectedNode.kind}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="adv-form-field">
                    <label className="adv-form-label" htmlFor="wf-node-name">
                      Node Name
                    </label>
                    <input
                      id="wf-node-name"
                      type="text"
                      className="adv-form-input"
                      value={selectedNode.title}
                      onChange={(e) => handleUpdateNode('title', e.target.value)}
                    />
                  </div>

                  <div className="adv-form-field">
                    <label className="adv-form-label" htmlFor="wf-node-type">
                      Rule / Condition Type
                    </label>
                    <input
                      id="wf-node-type"
                      type="text"
                      className="adv-form-input"
                      value={selectedNode.ruleType}
                      onChange={(e) => handleUpdateNode('ruleType', e.target.value)}
                    />
                  </div>

                  <div className="adv-form-field">
                    <label className="adv-form-label" htmlFor="wf-node-threshold">
                      Target / Threshold Value
                    </label>
                    <input
                      id="wf-node-threshold"
                      type="text"
                      className="adv-form-input"
                      value={selectedNode.threshold}
                      onChange={(e) => handleUpdateNode('threshold', e.target.value)}
                    />
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--erp-muted)' }}>
                    Node ID: <code>{selectedNode.id}</code>
                  </div>
                </div>
              </section>
            ) : null}

            <section className="adv-card">
              <div className="adv-card-head">
                <h2 className="adv-card-title">Workflow Summary</h2>
              </div>
              <div className="adv-meta-grid">
                <div>
                  <span className="adv-meta-label">Total Executions</span>
                  <span className="adv-meta-val">{182 + runs.length}</span>
                </div>
                <div>
                  <span className="adv-meta-label">Completed</span>
                  <span className="adv-meta-val">
                    {160 + runs.filter((r) => r.status === 'Completed').length}
                  </span>
                </div>
                <div>
                  <span className="adv-meta-label">In Progress</span>
                  <span className="adv-meta-val">12</span>
                </div>
                <div>
                  <span className="adv-meta-label">Avg. Completion Time</span>
                  <span className="adv-meta-val">2m 18s</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </ErpShell>
  );
}
