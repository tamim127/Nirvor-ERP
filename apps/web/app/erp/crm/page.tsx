'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ApiError, type LeadState, apiTransitionCrmLead } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { ErpShell } from '../erp-shell';

type DealStage = 'New Lead' | 'Qualified' | 'Proposal' | 'Won';

interface Deal {
  id: string;
  company: string;
  initials: string;
  title: string;
  amount: number;
  amountFormatted: string;
  age: string;
  owner: string;
  stage: DealStage;
  contact: string;
  email: string;
  phone: string;
  probability: string;
  expectedClose: string;
  activities: { title: string; detail: string; time: string }[];
}

const STAGES: DealStage[] = ['New Lead', 'Qualified', 'Proposal', 'Won'];

const INITIAL_DEALS: Deal[] = [
  {
    id: 'd1',
    company: 'Rahim Textiles Ltd.',
    initials: 'RT',
    title: 'ERP Consultation',
    amount: 250000,
    amountFormatted: 'BDT 2,50,000',
    age: '3d',
    owner: 'Tanvir H.',
    stage: 'New Lead',
    contact: 'Md. Rahim Uddin',
    email: 'rahim@rahimtextiles.com',
    phone: '+880 1711 223 344',
    probability: '25%',
    expectedClose: 'Dec 22, 2026',
    activities: [
      {
        title: 'Inbound inquiry received',
        detail: 'Requested manufacturing & inventory demo.',
        time: 'Today, 09:40 AM',
      },
    ],
  },
  {
    id: 'd2',
    company: 'Metro Food & Beverage',
    initials: 'MF',
    title: 'Inventory & Sales',
    amount: 300000,
    amountFormatted: 'BDT 3,00,000',
    age: '4d',
    owner: 'Shamima A.',
    stage: 'New Lead',
    contact: 'Kamrul Islam',
    email: 'kamrul@metrofood.bd',
    phone: '+880 1914 552 310',
    probability: '30%',
    expectedClose: 'Dec 28, 2026',
    activities: [
      {
        title: 'Discovery call scheduled',
        detail: 'Chattogram depot integration review.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 'd3',
    company: 'Bright Electronics',
    initials: 'BE',
    title: 'Full ERP Implementation',
    amount: 480000,
    amountFormatted: 'BDT 4,80,000',
    age: '5d',
    owner: 'Rafiq K.',
    stage: 'New Lead',
    contact: 'Imran Hossain',
    email: 'imran@brightbd.com',
    phone: '+880 1733 654 210',
    probability: '35%',
    expectedClose: 'Jan 05, 2027',
    activities: [
      {
        title: 'Initial scope sent',
        detail: 'POS + multi-branch inventory checklist.',
        time: 'Nov 26, 2026',
      },
    ],
  },
  {
    id: 'd4',
    company: 'Green Agro Ltd.',
    initials: 'GA',
    title: 'ERP + Inventory',
    amount: 500000,
    amountFormatted: 'BDT 5,00,000',
    age: '2d',
    owner: 'Nusrat I.',
    stage: 'Qualified',
    contact: 'Tariq Mahmud',
    email: 'tariq@greenagro.bd',
    phone: '+880 1811 224 890',
    probability: '50%',
    expectedClose: 'Dec 18, 2026',
    activities: [
      {
        title: 'Requirements workshop',
        detail: 'Validated 4 warehouse locations.',
        time: 'Today, 10:15 AM',
      },
    ],
  },
  {
    id: 'd5',
    company: 'Delta Pharma',
    initials: 'DP',
    title: 'Sales & Accounting',
    amount: 720000,
    amountFormatted: 'BDT 7,20,000',
    age: '3d',
    owner: 'Tanvir H.',
    stage: 'Qualified',
    contact: 'Dr. Ashfaq Ahmed',
    email: 'ashfaq@deltapharma.com',
    phone: '+880 1715 908 112',
    probability: '55%',
    expectedClose: 'Dec 19, 2026',
    activities: [
      {
        title: 'VAT compliance walkthrough',
        detail: 'Mushak 6.3 & batch tracking verified.',
        time: 'Nov 28, 2026',
      },
    ],
  },
  {
    id: 'd6',
    company: 'Prime Packaging',
    initials: 'PP',
    title: 'Production & Inventory',
    amount: 670000,
    amountFormatted: 'BDT 6,70,000',
    age: '4d',
    owner: 'Rafiq K.',
    stage: 'Qualified',
    contact: 'Saiful Islam',
    email: 'saiful@primepack.bd',
    phone: '+880 1722 889 100',
    probability: '60%',
    expectedClose: 'Dec 21, 2026',
    activities: [
      {
        title: 'Factory visit completed',
        detail: 'Gazipur plant BOM mapping.',
        time: 'Nov 27, 2026',
      },
    ],
  },
  {
    id: 'd7',
    company: 'Rupayan Group',
    initials: 'RG',
    title: 'ERP Implementation',
    amount: 900000,
    amountFormatted: 'BDT 9,00,000',
    age: '1d',
    owner: 'Shamima A.',
    stage: 'Proposal',
    contact: 'Md. Faisal Karim',
    email: 'faisal@rupayangroup.com',
    phone: '+880 1712 345 678',
    probability: '70%',
    expectedClose: 'Dec 10, 2026',
    activities: [
      {
        title: 'Call with Faisal Karim',
        detail: 'Discussed proposal and pricing.',
        time: 'Today, 11:20 AM',
      },
      {
        title: 'Proposal Sent',
        detail: 'ERP implementation proposal (v2) shared.',
        time: 'Nov 28, 2026',
      },
      { title: 'Meeting', detail: 'Requirement review with their IT team.', time: 'Nov 26, 2026' },
    ],
  },
  {
    id: 'd8',
    company: 'City Super Store',
    initials: 'CS',
    title: 'Retail ERP (Multi-branch)',
    amount: 640000,
    amountFormatted: 'BDT 6,40,000',
    age: '2d',
    owner: 'Nusrat I.',
    stage: 'Proposal',
    contact: 'Zahid Hasan',
    email: 'zahid@citysuper.bd',
    phone: '+880 1790 112 233',
    probability: '75%',
    expectedClose: 'Dec 14, 2026',
    activities: [
      {
        title: 'POS hardware quote sent',
        detail: '12 outlets barcode & receipt printers.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 'd9',
    company: 'Akij Logistics',
    initials: 'AL',
    title: 'Operations & Inventory',
    amount: 500000,
    amountFormatted: 'BDT 5,00,000',
    age: '3d',
    owner: 'Tanvir H.',
    stage: 'Proposal',
    contact: 'Mahmudul Hasan',
    email: 'mahmud@akijlogistics.com',
    phone: '+880 1711 404 505',
    probability: '70%',
    expectedClose: 'Dec 15, 2026',
    activities: [
      {
        title: 'Commercial terms review',
        detail: 'Annual subscription & SLA.',
        time: 'Nov 27, 2026',
      },
    ],
  },
  {
    id: 'd10',
    company: 'Bashundhara Foods',
    initials: 'BF',
    title: 'Full ERP Suite',
    amount: 1200000,
    amountFormatted: 'BDT 12,00,000',
    age: '2d',
    owner: 'Tanvir H.',
    stage: 'Won',
    contact: 'Ashraful Alam',
    email: 'ashraful@bfoods.com',
    phone: '+880 1711 998 877',
    probability: '100%',
    expectedClose: 'Nov 29, 2026',
    activities: [
      {
        title: 'Contract signed',
        detail: 'Onboarding kickoff scheduled Dec 02.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 'd11',
    company: 'Nova Garments Ltd.',
    initials: 'NG',
    title: 'HR, Payroll & Accounts',
    amount: 780000,
    amountFormatted: 'BDT 7,80,000',
    age: '4d',
    owner: 'Shamima A.',
    stage: 'Won',
    contact: 'Sadia Afrin',
    email: 'sadia@novagarments.com',
    phone: '+880 1612 773 440',
    probability: '100%',
    expectedClose: 'Nov 26, 2026',
    activities: [
      { title: 'PO received', detail: '500 employee payroll migration.', time: 'Nov 26, 2026' },
    ],
  },
  {
    id: 'd12',
    company: 'Shakti Engineering',
    initials: 'SE',
    title: 'Inventory & Projects',
    amount: 500000,
    amountFormatted: 'BDT 5,00,000',
    age: '5d',
    owner: 'Rafiq K.',
    stage: 'Won',
    contact: 'Engr. Tareq Aziz',
    email: 'tareq@shaktieng.bd',
    phone: '+880 1819 334 556',
    probability: '100%',
    expectedClose: 'Nov 24, 2026',
    activities: [
      { title: 'Go-live completed', detail: 'Phase 1 modules live.', time: 'Nov 24, 2026' },
    ],
  },
];

function stageBadgeClass(stage: DealStage): string {
  switch (stage) {
    case 'New Lead':
      return 'erp-badge erp-badge-info';
    case 'Qualified':
      return 'erp-badge erp-badge-warning';
    case 'Proposal':
      return 'erp-badge erp-badge-success';
    case 'Won':
      return 'erp-badge erp-badge-success';
  }
}

function mapStageToLeadState(stage: DealStage): LeadState {
  switch (stage) {
    case 'New Lead':
      return 'new';
    case 'Qualified':
      return 'qualified';
    case 'Proposal':
      return 'qualified';
    case 'Won':
      return 'converted';
  }
}

export default function CrmPipelinePage() {
  const [deals, setDeals] = useState<Deal[]>(INITIAL_DEALS);
  const [search, setSearch] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [selectedDealId, setSelectedDealId] = useState('d7');
  const [drawerTab, setDrawerTab] = useState<'Overview' | 'Activities' | 'Notes' | 'Files'>(
    'Overview',
  );
  const [subTab, setSubTab] = useState<
    'Pipeline' | 'Leads' | 'Customers' | 'Activities' | 'Reports'
  >('Pipeline');
  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const [leadCompany, setLeadCompany] = useState('Apex Footwear Ltd.');
  const [leadTitle, setLeadTitle] = useState('Retail POS + ERP');
  const [leadAmount, setLeadAmount] = useState(450000);
  const [leadContact, setLeadContact] = useState('Nabil Chowdhury');
  const [leadOwner, setLeadOwner] = useState('Tanvir H.');
  const [toast, setToast] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<Record<string, number>>({});
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  const filteredDeals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deals.filter((d) => {
      const matchesQuery =
        !q ||
        d.company.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.contact.toLowerCase().includes(q);
      const matchesOwner = ownerFilter === 'All' || d.owner === ownerFilter;
      return matchesQuery && matchesOwner;
    });
  }, [deals, search, ownerFilter]);

  const selectedDeal = deals.find((d) => d.id === selectedDealId) ?? filteredDeals[0] ?? deals[0];
  if (!selectedDeal) {
    return null;
  }

  const updateStage = async (dealId: string, nextStage: DealStage) => {
    setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage: nextStage } : d)));
    const expectedRevision = revisions[dealId] ?? 1;
    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      await apiTransitionCrmLead(
        {
          leadId: dealId,
          commandId: crypto.randomUUID(),
          expectedRevision,
          toState: mapStageToLeadState(nextStage),
        },
        scope,
      );
      setRevisions((prev) => ({ ...prev, [dealId]: expectedRevision + 1 }));
      setSyncStatus({
        mode: 'live',
        message: `Synced with live API — deal ${dealId} moved to ${nextStage}.`,
      });
      setToast(`Synced stage: ${nextStage}`);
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
        message: `Local preview mode (${reason}) — stage change to ${nextStage} is shown locally only and not persisted to the server.`,
      });
      setToast(`Preview only: ${nextStage}`);
    } finally {
      setTimeout(() => setToast(null), 2400);
    }
  };

  const handleAddLead = (event: React.FormEvent) => {
    event.preventDefault();
    const company = leadCompany.trim() || 'New Company';
    const words = company.split(/\s+/);
    const initials =
      `${words[0]?.[0] ?? 'N'}${words[1]?.[0] ?? words[0]?.[1] ?? 'L'}`.toUpperCase();
    const val = Math.max(1000, leadAmount);
    const id = `d${Date.now()}`;
    const created: Deal = {
      id,
      company,
      initials,
      title: leadTitle.trim() || 'ERP Inquiry',
      amount: val,
      amountFormatted: `BDT ${val.toLocaleString('en-IN')}`,
      age: 'Just now',
      owner: leadOwner,
      stage: 'New Lead',
      contact: leadContact.trim() || 'Primary Contact',
      email: 'contact@lead.com.bd',
      phone: '+880 1711 556 677',
      probability: '25%',
      expectedClose: 'Dec 30, 2026',
      activities: [
        { title: 'Lead created', detail: 'Added from CRM Dashboard.', time: 'Just now' },
      ],
    };
    setDeals((prev) => [created, ...prev]);
    setSelectedDealId(id);
    setAddLeadOpen(false);
    setToast(`Added lead: ${company}`);
    setTimeout(() => setToast(null), 2400);
  };

  return (
    <ErpShell
      searchPlaceholder="Search lead, customer, deal, activity..."
      onSearchChange={setSearch}
    >
      <div className="erp-breadcrumb">
        <Link href="/erp">Sales &amp; CRM</Link>
        <span>›</span>
        <span>CRM Dashboard</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">CRM Dashboard</h1>
          <p className="erp-page-sub">
            Track leads, manage opportunities and grow customer relationships.
          </p>
        </div>

        <div className="erp-header-actions">
          <select className="erp-select" aria-label="CRM date range">
            <option>Nov 1 - Nov 30, 2026</option>
            <option>Last 90 Days</option>
          </select>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setAddLeadOpen(true)}
          >
            + Add Lead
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

      {/* 4 CRM KPI Cards */}
      <section className="erp-kpi-grid-4" aria-label="CRM KPIs">
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ◉
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Leads</div>
            <div className="erp-kpi-value">248</div>
            <div className="erp-kpi-trend">↑ +12.5%</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ◫
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Open Opportunities</div>
            <div className="erp-kpi-value">64</div>
            <div className="erp-kpi-trend">↑ +8.9%</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ৳
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Pipeline Value</div>
            <div className="erp-kpi-value">BDT 76,40,000</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ★
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Won This Month</div>
            <div className="erp-kpi-value">BDT 24,80,000</div>
            <div className="erp-kpi-trend">↑ +18.2%</div>
          </div>
        </article>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="CRM sections">
        {(['Pipeline', 'Leads', 'Customers', 'Activities', 'Reports'] as const).map((tab) => (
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

      {/* Main Split: Kanban Pipeline + Deal Detail Drawer */}
      <div className="erp-split-grid-wide">
        <section className="erp-card" aria-label="Opportunity Pipeline">
          <div className="erp-filter-bar">
            <div>
              <h2 className="erp-card-title">Opportunity Pipeline</h2>
              <div className="erp-list-sub">
                Select any deal card to inspect or update its stage.
              </div>
            </div>
            <div className="erp-filter-search">
              <span className="erp-search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                className="erp-input"
                placeholder="Search opportunities, company or contact..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Filter pipeline opportunities"
              />
            </div>
            <select
              className="erp-select"
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              aria-label="Filter by owner"
            >
              <option value="All">All Owners</option>
              <option value="Tanvir H.">Tanvir H.</option>
              <option value="Shamima A.">Shamima A.</option>
              <option value="Nusrat I.">Nusrat I.</option>
              <option value="Rafiq K.">Rafiq K.</option>
            </select>
          </div>

          <div className="erp-kanban-grid">
            {STAGES.map((stage) => {
              const stageDeals = filteredDeals.filter((d) => d.stage === stage);
              const total = stageDeals.reduce((sum, d) => sum + d.amount, 0);
              return (
                <div key={stage} className="erp-kanban-col">
                  <div className="erp-kanban-head">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <strong style={{ fontSize: '13.5px' }}>
                        {stage} ({stageDeals.length})
                      </strong>
                    </div>
                    <span className="erp-list-sub">BDT {total.toLocaleString('en-IN')}</span>
                  </div>

                  {stageDeals.map((deal) => {
                    const active = deal.id === selectedDeal.id;
                    return (
                      <button
                        key={deal.id}
                        type="button"
                        className={`erp-kanban-card ${active ? 'erp-kanban-card-active' : ''}`}
                        onClick={() => setSelectedDealId(deal.id)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            className="erp-avatar"
                            style={{ width: '28px', height: '28px', fontSize: '11px' }}
                          >
                            {deal.initials}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div className="erp-list-title">{deal.company}</div>
                            <div className="erp-list-sub">{deal.title}</div>
                          </div>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            width: '100%',
                            fontSize: '12.5px',
                          }}
                        >
                          <strong>{deal.amountFormatted}</strong>
                          <span className="erp-list-sub">{deal.age}</span>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            width: '100%',
                            alignItems: 'center',
                          }}
                        >
                          <span className="erp-list-sub">{deal.owner}</span>
                          <span className={stageBadgeClass(deal.stage)}>{deal.stage}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Deal Detail Drawer */}
        <aside className="erp-drawer-panel" aria-label="Deal detail drawer">
          <div className="erp-card-head" style={{ marginBottom: '4px' }}>
            <div>
              <h2 className="erp-card-title">{selectedDeal.company}</h2>
              <div className="erp-list-sub">Opportunity • {selectedDeal.stage}</div>
            </div>
            <span className={stageBadgeClass(selectedDeal.stage)}>{selectedDeal.stage}</span>
          </div>

          <div className="erp-drawer-tabs" role="tablist" aria-label="Deal detail tabs">
            {(['Overview', 'Activities', 'Notes', 'Files'] as const).map((tab) => (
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
                <span>Company</span>
                <strong>{selectedDeal.company}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Contact Person</span>
                <strong>{selectedDeal.contact}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Email</span>
                <strong>{selectedDeal.email}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Phone</span>
                <strong>{selectedDeal.phone}</strong>
              </div>
            </div>

            <div className="erp-list-row" style={{ justifyContent: 'space-between' }}>
              <div>
                <div className="erp-list-sub">Deal Value</div>
                <strong>{selectedDeal.amountFormatted}</strong>
              </div>
              <div>
                <div className="erp-list-sub">Probability</div>
                <strong>{selectedDeal.probability}</strong>
              </div>
              <div>
                <div className="erp-list-sub">Expected Close</div>
                <strong>{selectedDeal.expectedClose}</strong>
              </div>
            </div>

            <div>
              <div className="erp-list-title">Current Stage</div>
              <div className="erp-stage-stepper">
                {STAGES.map((st, idx) => {
                  const currentIdx = STAGES.indexOf(selectedDeal.stage);
                  const cls =
                    idx === currentIdx
                      ? 'erp-stage-step erp-stage-step-current'
                      : idx < currentIdx
                        ? 'erp-stage-step erp-stage-step-done'
                        : 'erp-stage-step';
                  return (
                    <button
                      key={st}
                      type="button"
                      className={cls}
                      onClick={() => updateStage(selectedDeal.id, st)}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="erp-list-title" style={{ marginBottom: '6px' }}>
                Recent Activities
              </div>
              <div className="erp-list-stack">
                {selectedDeal.activities.map((act) => (
                  <div key={act.title} className="erp-list-row">
                    <div>
                      <div className="erp-list-title">{act.title}</div>
                      <div className="erp-list-sub">{act.detail}</div>
                    </div>
                    <span className="erp-list-sub">{act.time}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => {
                  setToast(`Logged activity for ${selectedDeal.company}`);
                  setTimeout(() => setToast(null), 2200);
                }}
              >
                Add Activity
              </button>
              <button
                type="button"
                className="erp-btn erp-btn-sm erp-btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  const nextIdx = (STAGES.indexOf(selectedDeal.stage) + 1) % STAGES.length;
                  const nextStage = STAGES[nextIdx] ?? 'New Lead';
                  updateStage(selectedDeal.id, nextStage);
                }}
              >
                Advance Stage →
              </button>
            </div>
          </div>
        </aside>
      </div>

      {addLeadOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Add CRM Lead">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Add New Lead</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setAddLeadOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleAddLead} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>Company Name</span>
                <input
                  type="text"
                  className="erp-input"
                  value={leadCompany}
                  onChange={(e) => setLeadCompany(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Opportunity Title</span>
                <input
                  type="text"
                  className="erp-input"
                  value={leadTitle}
                  onChange={(e) => setLeadTitle(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Deal Value (BDT)</span>
                <input
                  type="number"
                  min={1000}
                  className="erp-input"
                  value={leadAmount}
                  onChange={(e) => setLeadAmount(Number(e.target.value) || 1000)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Owner</span>
                <select
                  className="erp-select"
                  value={leadOwner}
                  onChange={(e) => setLeadOwner(e.target.value)}
                >
                  <option>Tanvir H.</option>
                  <option>Shamima A.</option>
                  <option>Nusrat I.</option>
                  <option>Rafiq K.</option>
                </select>
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Contact Person</span>
                <input
                  type="text"
                  className="erp-input"
                  value={leadContact}
                  onChange={(e) => setLeadContact(e.target.value)}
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
                <button type="button" className="erp-btn" onClick={() => setAddLeadOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Add to Pipeline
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
