'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage3-ops.css';

type TimesheetTab = 'timesheets' | 'gantt' | 'allocation' | 'services' | 'billing';

interface TimesheetEntry {
  id: string;
  member: string;
  project: string;
  task: string;
  hours: number;
  billable: boolean;
  date: string;
}

const INITIAL_TIMESHEETS: TimesheetEntry[] = [
  {
    id: 'TS-401',
    member: 'Tanvir Hasan',
    project: 'Website Redesign',
    task: 'Dashboard UI & Accessibility',
    hours: 7.5,
    billable: true,
    date: 'Nov 30, 2026',
  },
  {
    id: 'TS-402',
    member: 'Nusrat Jahan',
    project: 'Nirvor ERP Integration',
    task: 'Webhook Sync & Testing',
    hours: 6.0,
    billable: true,
    date: 'Nov 30, 2026',
  },
  {
    id: 'TS-403',
    member: 'Rifat Karim',
    project: 'e-Commerce Module',
    task: 'bKash Checkout Reconciliation',
    hours: 8.0,
    billable: true,
    date: 'Nov 29, 2026',
  },
];

export default function ProjectTimesheetsPage() {
  const [activeTab, setActiveTab] = useState<TimesheetTab>('timesheets');
  const [entries, setEntries] = useState<TimesheetEntry[]>(INITIAL_TIMESHEETS);
  const [logModalOpen, setLogModalOpen] = useState(false);

  const [newMember, setNewMember] = useState('Ahmed Rahman');
  const [newProject, setNewProject] = useState('Website Redesign');
  const [newTask, setNewTask] = useState('');
  const [newHours, setNewHours] = useState('4');

  const totalHours = entries.reduce((acc, e) => acc + e.hours, 0);

  function handleLogTime(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTask.trim()) return;
    setEntries((prev) => [
      {
        id: `TS-${404 + prev.length}`,
        member: newMember,
        project: newProject,
        task: newTask.trim(),
        hours: Math.max(0.5, Number.parseFloat(newHours) || 2),
        billable: true,
        date: 'Today',
      },
      ...prev,
    ]);
    setNewTask('');
    setLogModalOpen(false);
  }

  return (
    <ErpShell searchPlaceholder="Search timesheets, Gantt, resources, billing...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp/projects">Projects</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Timesheets &amp; Billing</span>
            </nav>
            <h1 className="adv-title">Timesheets, Timeline &amp; Project Billing</h1>
            <p className="adv-subtitle">
              Track weekly hours, Gantt milestones, team utilization, service retainers, and
              invoices.
            </p>
          </div>

          <div className="adv-head-actions">
            <button type="button" className="adv-btn-primary" onClick={() => setLogModalOpen(true)}>
              + Log Time
            </button>
          </div>
        </div>

        <section className="adv-kpi-grid" aria-label="Timesheet KPIs">
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Logged This Week</div>
            <div className="adv-kpi-value">{totalHours.toFixed(1)} hrs</div>
            <div className="adv-kpi-delta">100% billable</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Team Utilization</div>
            <div className="adv-kpi-value">86.4%</div>
            <div className="adv-kpi-delta">Optimal capacity</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Active Retainers</div>
            <div className="adv-kpi-value">5</div>
            <div className="adv-kpi-delta">SLA 99.4% met</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Unbilled Amount</div>
            <div className="adv-kpi-value">BDT 1,85,000</div>
            <div className="adv-kpi-delta tone-amber">Ready to invoice</div>
          </div>
        </section>

        <div className="adv-tabs-row" role="tablist" aria-label="Timesheet views">
          {(
            [
              ['timesheets', 'Weekly Timesheets'],
              ['gantt', 'Project Timeline / Gantt'],
              ['allocation', 'Team Allocation'],
              ['services', 'Service Requests & Contracts'],
              ['billing', 'Project Billing'],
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

        {activeTab === 'timesheets' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Weekly Timesheet Entries</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Member</th>
                    <th>Project</th>
                    <th>Task</th>
                    <th>Hours</th>
                    <th>Date</th>
                    <th>Billing</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.id}</strong>
                      </td>
                      <td>{row.member}</td>
                      <td>{row.project}</td>
                      <td>{row.task}</td>
                      <td>{row.hours.toFixed(1)}h</td>
                      <td>{row.date}</td>
                      <td>
                        <span className="adv-pill adv-pill-green">
                          {row.billable ? 'Billable' : 'Internal'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'gantt' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Project Timeline / Gantt Schedule</h2>
            </div>
            <div className="s3-gantt-list">
              <div className="s3-gantt-row">
                <div>
                  <strong>Website Redesign</strong>
                  <div style={{ fontSize: 12, color: 'var(--erp-muted)' }}>ABC Trading Ltd.</div>
                </div>
                <div className="s3-gantt-track">
                  <div className="s3-gantt-bar" style={{ left: '5%', width: '78%' }}>
                    78% &middot; Due Dec 15
                  </div>
                </div>
              </div>
              <div className="s3-gantt-row">
                <div>
                  <strong>Nirvor ERP Integration</strong>
                  <div style={{ fontSize: 12, color: 'var(--erp-muted)' }}>Bengal Textiles</div>
                </div>
                <div className="s3-gantt-track">
                  <div className="s3-gantt-bar" style={{ left: '12%', width: '64%' }}>
                    64% &middot; Due Dec 20
                  </div>
                </div>
              </div>
              <div className="s3-gantt-row">
                <div>
                  <strong>e-Commerce Module</strong>
                  <div style={{ fontSize: 12, color: 'var(--erp-muted)' }}>Rupayan Group</div>
                </div>
                <div className="s3-gantt-track">
                  <div className="s3-gantt-bar" style={{ left: '2%', width: '92%' }}>
                    92% &middot; Review
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {activeTab === 'allocation' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Team Allocation &amp; Resource Planning</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Team Member</th>
                    <th>Primary Project</th>
                    <th>Allocated</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Tanvir Hasan</td>
                    <td>Website Redesign</td>
                    <td>36h / 40h (90%)</td>
                    <td>
                      <span className="adv-pill adv-pill-green">Optimal</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Nusrat Jahan</td>
                    <td>Nirvor ERP Integration</td>
                    <td>38h / 40h (95%)</td>
                    <td>
                      <span className="adv-pill adv-pill-amber">Near Capacity</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Rifat Karim</td>
                    <td>e-Commerce Module</td>
                    <td>30h / 40h (75%)</td>
                    <td>
                      <span className="adv-pill adv-pill-green">Available</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'services' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Service Requests &amp; Retainer Contracts</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Contract ID</th>
                    <th>Client</th>
                    <th>Scope</th>
                    <th>Monthly Retainer</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>CNT-2026-09</td>
                    <td>Rupayan Group</td>
                    <td>ERP Support &amp; POS SLA</td>
                    <td>BDT 85,000</td>
                    <td>
                      <span className="adv-pill adv-pill-green">Active</span>
                    </td>
                  </tr>
                  <tr>
                    <td>CNT-2026-12</td>
                    <td>Bengal Textiles</td>
                    <td>Custom Reporting &amp; VAT</td>
                    <td>BDT 65,000</td>
                    <td>
                      <span className="adv-pill adv-pill-green">Active</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'billing' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Project Billing Summary</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Invoice Ref</th>
                    <th>Project</th>
                    <th>Billable Hours</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>PBL-2026-44</td>
                    <td>Website Redesign (Milestone 2)</td>
                    <td>64.0h</td>
                    <td>BDT 1,28,000</td>
                    <td>
                      <span className="adv-pill adv-pill-green">Invoiced</span>
                    </td>
                  </tr>
                  <tr>
                    <td>PBL-2026-45</td>
                    <td>Nirvor ERP Integration</td>
                    <td>42.0h</td>
                    <td>BDT 94,500</td>
                    <td>
                      <span className="adv-pill adv-pill-amber">Pending Approval</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>

      {logModalOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-time-title"
        >
          <form className="adv-modal-card" onSubmit={handleLogTime}>
            <h2 id="log-time-title" className="adv-card-title">
              Log Project Time
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="ts-member">
                Team Member
              </label>
              <input
                id="ts-member"
                type="text"
                className="adv-form-input"
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="ts-proj">
                Project
              </label>
              <select
                id="ts-proj"
                className="adv-form-input"
                value={newProject}
                onChange={(e) => setNewProject(e.target.value)}
              >
                <option value="Website Redesign">Website Redesign</option>
                <option value="Nirvor ERP Integration">Nirvor ERP Integration</option>
                <option value="e-Commerce Module">e-Commerce Module</option>
              </select>
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="ts-task">
                Task Description
              </label>
              <input
                id="ts-task"
                type="text"
                className="adv-form-input"
                placeholder="Completed sprint QA"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                required
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="ts-hours">
                Hours
              </label>
              <input
                id="ts-hours"
                type="number"
                step="0.5"
                min="0.5"
                className="adv-form-input"
                value={newHours}
                onChange={(e) => setNewHours(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setLogModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Save Time
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
