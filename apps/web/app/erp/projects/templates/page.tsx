'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage5-ops.css';

type ProjTplTab = 'templates' | 'subtasks' | 'contracts' | 'profitability';

interface ProjectTemplate {
  id: string;
  name: string;
  category: string;
  duration: string;
  tasksCount: number;
}

const TEMPLATES: ProjectTemplate[] = [
  {
    id: 'PT-01',
    name: 'ERP Rollout & Branch Onboarding',
    category: 'Implementation',
    duration: '6 Weeks',
    tasksCount: 34,
  },
  {
    id: 'PT-02',
    name: 'E-commerce Storefront & POS Launch',
    category: 'Retail',
    duration: '4 Weeks',
    tasksCount: 28,
  },
  {
    id: 'PT-03',
    name: 'Annual VAT & Financial Audit',
    category: 'Finance',
    duration: '3 Weeks',
    tasksCount: 19,
  },
];

export default function ProjectTemplatesPage() {
  const [activeTab, setActiveTab] = useState<ProjTplTab>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate | null>(null);
  const [projectTitle, setProjectTitle] = useState('');
  const [notice, setNotice] = useState('');

  const [subtasks, setSubtasks] = useState([
    { id: 'st1', title: 'Configure Bangladesh NBR VAT 15% tax rules', done: true },
    { id: 'st2', title: 'Import initial SKU catalog from CSV', done: true },
    { id: 'st3', title: 'Train Chattogram Branch POS cashiers', done: false },
  ]);

  function handleUseTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTemplate || !projectTitle.trim()) return;
    setNotice(
      `Created project "${projectTitle.trim()}" from template "${selectedTemplate.name}" (${selectedTemplate.tasksCount} tasks).`,
    );
    setProjectTitle('');
    setSelectedTemplate(null);
  }

  function handleToggleSubtask(id: string) {
    setSubtasks((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  }

  return (
    <ErpShell searchPlaceholder="Search project templates, subtasks, SLAs...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp/projects">Projects</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Templates &amp; Profitability</span>
            </nav>
            <h1 className="adv-title">Project Templates, SLAs &amp; Reports</h1>
            <p className="adv-subtitle">
              Launch standardized delivery blueprints, track subtasks, and monitor project margins.
            </p>
          </div>
        </div>

        {notice ? (
          <div
            className="adv-card"
            role="status"
            style={{ background: '#eef9f4', borderColor: '#bfe3d2', padding: '10px 14px' }}
          >
            <strong>{notice}</strong>
          </div>
        ) : null}

        <div className="adv-tabs-row" role="tablist" aria-label="Project template sections">
          {(
            [
              ['templates', 'Project Templates'],
              ['subtasks', 'Task Details & Subtasks'],
              ['contracts', 'Service Contracts & SLAs'],
              ['profitability', 'Project Profitability Reports'],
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

        {activeTab === 'templates' ? (
          <section className="s5-preview-grid">
            {TEMPLATES.map((tpl) => (
              <article key={tpl.id} className="adv-card" style={{ display: 'grid', gap: 10 }}>
                <div className="adv-card-head" style={{ marginBottom: 0 }}>
                  <span className="adv-pill adv-pill-blue">{tpl.category}</span>
                  <span className="adv-pill adv-pill-neutral">{tpl.duration}</span>
                </div>
                <h2 className="adv-card-title">{tpl.name}</h2>
                <p className="adv-card-sub">{tpl.tasksCount} pre-built tasks &amp; milestones</p>
                <button
                  type="button"
                  className="adv-btn-primary"
                  onClick={() => setSelectedTemplate(tpl)}
                >
                  + Use Template
                </button>
              </article>
            ))}
          </section>
        ) : null}

        {activeTab === 'subtasks' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Task Checklist — ERP Rollout &amp; Branch Onboarding
            </h2>
            <ul className="adv-check-list">
              {subtasks.map((st) => (
                <li key={st.id}>
                  <button
                    type="button"
                    className="adv-check-btn"
                    onClick={() => handleToggleSubtask(st.id)}
                  >
                    <span>{st.title}</span>
                    <span className={`adv-pill ${st.done ? 'adv-pill-green' : 'adv-pill-amber'}`}>
                      {st.done ? 'Done' : 'Pending'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {activeTab === 'contracts' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Service Contracts &amp; SLAs
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Contract</th>
                    <th>Client</th>
                    <th>Response SLA</th>
                    <th>Compliance</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>SLA-2026-01</td>
                    <td>Rupayan Group</td>
                    <td>&lt; 2 Hours</td>
                    <td>
                      <span className="adv-pill adv-pill-green">99.6% Met</span>
                    </td>
                  </tr>
                  <tr>
                    <td>SLA-2026-04</td>
                    <td>Bengal Textiles</td>
                    <td>&lt; 4 Hours</td>
                    <td>
                      <span className="adv-pill adv-pill-green">100% Met</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'profitability' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Project Profitability Reports
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Billed (BDT)</th>
                    <th>Cost (BDT)</th>
                    <th>Margin</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Website Redesign</td>
                    <td>BDT 4,50,000</td>
                    <td>BDT 2,65,000</td>
                    <td>
                      <span className="adv-pill adv-pill-green">41.1%</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Nirvor ERP Integration</td>
                    <td>BDT 6,20,000</td>
                    <td>BDT 3,90,000</td>
                    <td>
                      <span className="adv-pill adv-pill-green">37.1%</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>

      {selectedTemplate ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="use-tpl-title"
        >
          <form className="adv-modal-card" onSubmit={handleUseTemplate}>
            <h2 id="use-tpl-title" className="adv-card-title">
              Use Template: {selectedTemplate.name}
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="tpl-proj-name">
                New Project Name
              </label>
              <input
                id="tpl-proj-name"
                type="text"
                className="adv-form-input"
                placeholder="Sylhet Branch Launch 2026"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setSelectedTemplate(null)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Create Project
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
