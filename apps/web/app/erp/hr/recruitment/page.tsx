'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-stage2-ops.css';

type CandidateStage = 'Applied' | 'Screening' | 'Interview' | 'Offer';

interface Candidate {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: string;
  experience: string;
  expectedSalary: string;
  stage: CandidateStage;
  email: string;
  phone: string;
  notes: string;
}

interface JobRequisition {
  id: string;
  title: string;
  department: string;
  branch: string;
  openings: number;
  applicants: number;
  status: 'Open' | 'Urgent';
}

const STAGES: CandidateStage[] = ['Applied', 'Screening', 'Interview', 'Offer'];

const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 'c1',
    name: 'Nadia Rahman',
    initials: 'NR',
    role: 'Senior Accountant',
    department: 'Accounts',
    experience: '5 yrs',
    expectedSalary: 'BDT 65,000',
    stage: 'Offer',
    email: 'nadia@mail.com',
    phone: '+880 1711 223 445',
    notes: 'Strong VAT & Mushak compliance background.',
  },
  {
    id: 'c2',
    name: 'Sajidul Islam',
    initials: 'SI',
    role: 'Sales Executive',
    department: 'Sales',
    experience: '3 yrs',
    expectedSalary: 'BDT 38,000',
    stage: 'Interview',
    email: 'sajid@mail.com',
    phone: '+880 1812 998 112',
    notes: 'B2B FMCG & corporate account experience.',
  },
  {
    id: 'c3',
    name: 'Tasnim Jahan',
    initials: 'TJ',
    role: 'Inventory Coordinator',
    department: 'Operations',
    experience: '2 yrs',
    expectedSalary: 'BDT 32,000',
    stage: 'Screening',
    email: 'tasnim@mail.com',
    phone: '+880 1914 334 556',
    notes: 'Hands-on experience with barcode WMS.',
  },
  {
    id: 'c4',
    name: 'Mehedi Hasan',
    initials: 'MH',
    role: 'Full-Stack Engineer',
    department: 'IT',
    experience: '4 yrs',
    expectedSalary: 'BDT 85,000',
    stage: 'Applied',
    email: 'mehedi@mail.com',
    phone: '+880 1755 667 788',
    notes: 'Next.js, NestJS & PostgreSQL.',
  },
  {
    id: 'c5',
    name: 'Farhana Akter',
    initials: 'FA',
    role: 'HR Officer',
    department: 'HR',
    experience: '3 yrs',
    expectedSalary: 'BDT 42,000',
    stage: 'Interview',
    email: 'farhana@mail.com',
    phone: '+880 1611 445 223',
    notes: 'Payroll & attendance automation.',
  },
];

const INITIAL_JOBS: JobRequisition[] = [
  {
    id: 'JOB-104',
    title: 'Senior Accountant',
    department: 'Accounts',
    branch: 'Head Office (Dhaka)',
    openings: 1,
    applicants: 18,
    status: 'Urgent',
  },
  {
    id: 'JOB-103',
    title: 'Sales Executive',
    department: 'Sales',
    branch: 'Chattogram Branch',
    openings: 3,
    applicants: 29,
    status: 'Open',
  },
  {
    id: 'JOB-102',
    title: 'Inventory Coordinator',
    department: 'Operations',
    branch: 'Uttara Branch',
    openings: 2,
    applicants: 14,
    status: 'Open',
  },
  {
    id: 'JOB-101',
    title: 'Full-Stack Engineer',
    department: 'IT',
    branch: 'Head Office (Dhaka)',
    openings: 1,
    applicants: 41,
    status: 'Open',
  },
];

const DEPARTMENTS = [
  {
    name: 'Sales & CRM',
    head: 'Tanvir Hasan',
    count: 16,
    roles: ['Sales Manager', 'Account Executive', 'CRM Lead'],
  },
  {
    name: 'Operations & Inventory',
    head: 'Shamima Akter',
    count: 14,
    roles: ['Warehouse Lead', 'Logistics Officer', 'Procurement'],
  },
  {
    name: 'Finance & Accounts',
    head: 'Rafiq Khan',
    count: 8,
    roles: ['Chief Accountant', 'VAT Specialist', 'Billing Officer'],
  },
  {
    name: 'HR & Admin',
    head: 'Nusrat Islam',
    count: 10,
    roles: ['HR Manager', 'Talent Acquisition', 'Office Admin'],
  },
];

export default function HrRecruitmentPage() {
  const [activeTab, setActiveTab] = useState<
    'Recruitment Pipeline' | 'Job Requisitions' | 'Departments & Designations' | 'Org Chart'
  >('Recruitment Pipeline');
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [jobs, setJobs] = useState<JobRequisition[]>(INITIAL_JOBS);
  const [selectedCandId, setSelectedCandId] = useState(INITIAL_CANDIDATES[0]?.id ?? 'c1');
  const [search, setSearch] = useState('');
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [jobTitle, setJobTitle] = useState('Supply Chain Analyst');
  const [jobDept, setJobDept] = useState('Operations');
  const [jobBranch, setJobBranch] = useState('Head Office (Dhaka)');
  const [jobOpenings, setJobOpenings] = useState(2);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q),
    );
  }, [candidates, search]);

  const selectedCand =
    candidates.find((c) => c.id === selectedCandId) ?? filteredCandidates[0] ?? candidates[0];

  const moveCandidate = (id: string, nextStage: CandidateStage) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, stage: nextStage } : c)));
    notify(`Moved candidate to ${nextStage}`);
  };

  const handleCreateJob = (event: React.FormEvent) => {
    event.preventDefault();
    const id = `JOB-${105 + (jobs.length - INITIAL_JOBS.length)}`;
    const created: JobRequisition = {
      id,
      title: jobTitle.trim() || 'New Role',
      department: jobDept,
      branch: jobBranch,
      openings: Math.max(1, jobOpenings),
      applicants: 0,
      status: 'Open',
    };
    setJobs((prev) => [created, ...prev]);
    setJobModalOpen(false);
    setActiveTab('Job Requisitions');
    notify(`Published ${created.title} (${id})`);
  };

  return (
    <ErpShell
      searchPlaceholder="Search candidate, job requisition, department..."
      onSearchChange={setSearch}
    >
      <div className="erp-breadcrumb">
        <Link href="/erp">HR &amp; Payroll</Link>
        <span>›</span>
        <span>Recruitment &amp; Org Chart</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">HR Recruitment, Departments &amp; Org Chart</h1>
          <p className="erp-page-sub">
            Manage hiring pipelines, open job requisitions, departments and organizational
            hierarchy.
          </p>
        </div>
        <div className="erp-header-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setJobModalOpen(true)}
          >
            + Create Job
          </button>
        </div>
      </div>

      <section className="erp-kpi-grid-4" aria-label="HR recruitment KPIs">
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            📋
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Open Positions</div>
            <div className="erp-kpi-value">{jobs.reduce((s, j) => s + j.openings, 0)}</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            👥
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Active Candidates</div>
            <div className="erp-kpi-value">{candidates.length}</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ◷
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Interviews Scheduled</div>
            <div className="erp-kpi-value">
              {candidates.filter((c) => c.stage === 'Interview').length}
            </div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ★
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Offers Extended</div>
            <div className="erp-kpi-value">
              {candidates.filter((c) => c.stage === 'Offer').length}
            </div>
          </div>
        </article>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="HR recruitment tabs">
        {(
          [
            'Recruitment Pipeline',
            'Job Requisitions',
            'Departments & Designations',
            'Org Chart',
          ] as const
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

      {activeTab === 'Recruitment Pipeline' && selectedCand ? (
        <div className="erp-split-grid-wide erp-animate-in">
          <section className="erp-card" aria-label="Candidate Kanban pipeline">
            <div className="erp-kanban-grid">
              {STAGES.map((stage) => {
                const list = filteredCandidates.filter((c) => c.stage === stage);
                return (
                  <div key={stage} className="erp-kanban-col">
                    <div className="erp-kanban-head">
                      <strong>
                        {stage} ({list.length})
                      </strong>
                    </div>
                    {list.map((cand) => (
                      <button
                        key={cand.id}
                        type="button"
                        className={`erp-kanban-card ${cand.id === selectedCand.id ? 'erp-kanban-card-active' : ''}`}
                        onClick={() => setSelectedCandId(cand.id)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            className="erp-avatar"
                            style={{ width: '28px', height: '28px', fontSize: '11px' }}
                          >
                            {cand.initials}
                          </span>
                          <div>
                            <div className="erp-list-title">{cand.name}</div>
                            <div className="erp-list-sub">{cand.role}</div>
                          </div>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            width: '100%',
                            fontSize: '12px',
                          }}
                        >
                          <span className="erp-list-sub">{cand.experience}</span>
                          <strong>{cand.expectedSalary}</strong>
                        </div>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="erp-drawer-panel" aria-label="Candidate profile">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">{selectedCand.name}</h2>
                <div className="erp-list-sub">
                  {selectedCand.role} • {selectedCand.department}
                </div>
              </div>
              <span className="erp-badge erp-badge-success">{selectedCand.stage}</span>
            </div>
            <div className="erp-kv-list" style={{ marginBottom: '12px' }}>
              <div className="erp-kv-row">
                <span>Experience</span>
                <strong>{selectedCand.experience}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Expected Salary</span>
                <strong>{selectedCand.expectedSalary}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Email</span>
                <strong>{selectedCand.email}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Phone</span>
                <strong>{selectedCand.phone}</strong>
              </div>
            </div>
            <div className="erp-list-row" style={{ marginBottom: '12px' }}>
              <span className="erp-list-sub">{selectedCand.notes}</span>
            </div>
            <div className="erp-stage-stepper">
              {STAGES.map((st, idx) => {
                const curIdx = STAGES.indexOf(selectedCand.stage);
                const cls =
                  idx === curIdx
                    ? 'erp-stage-step erp-stage-step-current'
                    : idx < curIdx
                      ? 'erp-stage-step erp-stage-step-done'
                      : 'erp-stage-step';
                return (
                  <button
                    key={st}
                    type="button"
                    className={cls}
                    onClick={() => moveCandidate(selectedCand.id, st)}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      ) : null}

      {activeTab === 'Job Requisitions' ? (
        <section className="erp-card erp-animate-in" aria-label="Job requisitions">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Role Title</th>
                  <th>Department</th>
                  <th>Branch</th>
                  <th>Openings</th>
                  <th>Applicants</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <strong>{job.id}</strong>
                    </td>
                    <td>
                      <strong>{job.title}</strong>
                    </td>
                    <td>{job.department}</td>
                    <td>{job.branch}</td>
                    <td>{job.openings}</td>
                    <td>{job.applicants}</td>
                    <td>
                      <span
                        className={`erp-badge ${job.status === 'Urgent' ? 'erp-badge-warning' : 'erp-badge-success'}`}
                      >
                        {job.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Departments & Designations' ? (
        <section className="erp-kpi-grid-4 erp-animate-in" aria-label="Departments">
          {DEPARTMENTS.map((dept) => (
            <article key={dept.name} className="erp-card">
              <div className="erp-card-head">
                <h2 className="erp-card-title">{dept.name}</h2>
                <span className="erp-badge erp-badge-success">{dept.count} staff</span>
              </div>
              <div className="erp-list-sub" style={{ marginBottom: '10px' }}>
                Department Head: <strong>{dept.head}</strong>
              </div>
              <div className="erp-list-stack">
                {dept.roles.map((r) => (
                  <div key={r} className="erp-list-row">
                    <span className="erp-list-title">{r}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {activeTab === 'Org Chart' ? (
        <section className="erp-card erp-animate-in" aria-label="Visual Organization Chart">
          <div className="erp-orgchart">
            <div className="erp-org-root-card">
              <div style={{ fontSize: '12px', opacity: 0.85 }}>ABC Trading Ltd.</div>
              <strong style={{ fontSize: '16px' }}>Ahmed Rahman</strong>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>
                Managing Director &amp; System Admin
              </div>
            </div>
            <div className="erp-org-branches">
              {DEPARTMENTS.map((dept) => (
                <div key={dept.name} className="erp-org-dept-card">
                  <strong>{dept.name}</strong>
                  <div className="erp-list-sub">
                    Lead: {dept.head} ({dept.count})
                  </div>
                  {dept.roles.map((r) => (
                    <div key={r} className="erp-org-member">
                      {r}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {jobModalOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Create job requisition">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Create Job Requisition</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setJobModalOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateJob} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>Role Title</span>
                <input
                  type="text"
                  className="erp-input"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Department</span>
                <select
                  className="erp-select"
                  value={jobDept}
                  onChange={(e) => setJobDept(e.target.value)}
                >
                  <option>Operations</option>
                  <option>Sales</option>
                  <option>Accounts</option>
                  <option>HR</option>
                  <option>IT</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Openings</span>
                <input
                  type="number"
                  min={1}
                  className="erp-input"
                  value={jobOpenings}
                  onChange={(e) => setJobOpenings(Number(e.target.value) || 1)}
                  required
                />
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Branch</span>
                <input
                  type="text"
                  className="erp-input"
                  value={jobBranch}
                  onChange={(e) => setJobBranch(e.target.value)}
                  required
                />
              </label>
              <div
                className="erp-form-field-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="erp-btn" onClick={() => setJobModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Publish Job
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
