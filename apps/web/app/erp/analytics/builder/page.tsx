'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage3-fin.css';

interface ScheduledReport {
  id: string;
  name: string;
  source: string;
  cadence: string;
  format: 'PDF' | 'XLSX' | 'CSV';
  recipients: string;
}

const REPORT_CATALOG = [
  {
    name: 'Monthly Sales by Branch',
    module: 'Sales & CRM',
    format: 'PDF / XLSX',
  },
  {
    name: 'Mushak-9.1 VAT Return Summary',
    module: 'Accounting',
    format: 'PDF',
  },
  {
    name: 'Warehouse Stock Valuation',
    module: 'Inventory',
    format: 'XLSX / CSV',
  },
  {
    name: 'Monthly Payroll & TDS Register',
    module: 'HR & Payroll',
    format: 'PDF / XLSX',
  },
];

const INITIAL_SCHEDULES: ScheduledReport[] = [
  {
    id: 'SCH-01',
    name: 'Weekly Executive P&L Snapshot',
    source: 'Accounting',
    cadence: 'Every Sunday • 9:00 AM',
    format: 'PDF',
    recipients: 'ahmed@abctrading.com',
  },
  {
    id: 'SCH-02',
    name: 'Daily Low-Stock Replenishment',
    source: 'Inventory',
    cadence: 'Daily • 8:00 AM',
    format: 'CSV',
    recipients: 'arif@abctrading.com',
  },
];

const EXPORT_QUEUE = [
  {
    id: 'EXP-401',
    file: 'Nov_2026_Branch_Sales.xlsx',
    format: 'XLSX',
    size: '420 KB',
    status: 'Ready',
  },
  {
    id: 'EXP-400',
    file: 'Mushak_9_1_VAT_Nov2026.pdf',
    format: 'PDF',
    size: '1.1 MB',
    status: 'Ready',
  },
  {
    id: 'EXP-399',
    file: 'Inventory_Valuation_Dhaka.csv',
    format: 'CSV',
    size: '285 KB',
    status: 'Ready',
  },
];

const AVAILABLE_COLUMNS = [
  'Branch',
  'Date',
  'Revenue (BDT)',
  'Expense (BDT)',
  'Net Profit',
  'Margin %',
];

export default function ReportBuilderPage() {
  const [activeTab, setActiveTab] = useState<'builder' | 'catalog' | 'schedules' | 'exports'>(
    'builder',
  );
  const [dataSource, setDataSource] = useState('Sales & Revenue');
  const [chartType, setChartType] = useState<'Bar' | 'Table'>('Bar');
  const [selectedCols, setSelectedCols] = useState<string[]>([
    'Branch',
    'Revenue (BDT)',
    'Net Profit',
    'Margin %',
  ]);
  const [schedules, setSchedules] = useState<ScheduledReport[]>(INITIAL_SCHEDULES);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [schName, setSchName] = useState('');
  const [schCadence, setSchCadence] = useState('Every Monday • 9:00 AM');
  const [schFormat, setSchFormat] = useState<'PDF' | 'XLSX' | 'CSV'>('PDF');
  const [schEmail, setSchEmail] = useState('ahmed@abctrading.com');

  const toggleColumn = (col: string) => {
    setSelectedCols((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
    );
  };

  const handleCreateSchedule = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!schName.trim()) return;
    const created: ScheduledReport = {
      id: `SCH-0${schedules.length + 1}`,
      name: schName.trim(),
      source: dataSource,
      cadence: schCadence,
      format: schFormat,
      recipients: schEmail,
    };
    setSchedules((prev) => [created, ...prev]);
    setSchName('');
    setShowScheduleModal(false);
    setToastMsg(`Scheduled report "${created.name}" (${created.format}).`);
  };

  return (
    <ErpShell searchPlaceholder="Search custom reports, schedules, or exports...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/analytics">Reports &amp; Analytics</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Custom Report Builder &amp; Exports</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Custom Report Builder &amp; Export Center</h1>
          <p className="erp-page-sub">
            Design custom ERP reports, automate email schedules, and download CSV/PDF/XLSX exports.
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowScheduleModal(true)}
          >
            + Create Schedule
          </button>
        </div>
      </header>

      {toastMsg && (
        <div className="erp-toast-banner" role="status">
          <span>{toastMsg}</span>
          <button type="button" className="erp-btn erp-btn-sm" onClick={() => setToastMsg('')}>
            Dismiss
          </button>
        </div>
      )}

      <div className="erp-subtabs" role="tablist" aria-label="Report builder sections">
        {(
          [
            { id: 'builder', label: 'Custom Report Builder' },
            { id: 'catalog', label: 'Report Catalog' },
            { id: 'schedules', label: 'Saved & Scheduled' },
            { id: 'exports', label: 'Export Center' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`erp-subtab ${activeTab === tab.id ? 'erp-subtab-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'builder' && (
        <div className="erp-s3-grid-main">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Live Report Preview — {dataSource}</h2>
              <button
                type="button"
                className="erp-btn erp-btn-primary erp-btn-sm"
                onClick={() => setToastMsg(`Exported "${dataSource}" custom report to XLSX.`)}
              >
                Export Preview
              </button>
            </div>

            {chartType === 'Bar' && (
              <svg
                viewBox="0 0 360 130"
                className="erp-chart-svg"
                aria-hidden="true"
                style={{ marginBottom: 14 }}
              >
                <rect x="30" y="20" width="44" height="90" rx="6" fill="#066d45" />
                <rect x="115" y="48" width="44" height="62" rx="6" fill="#0a8f5b" />
                <rect x="200" y="68" width="44" height="42" rx="6" fill="#34d399" />
                <rect x="285" y="76" width="44" height="34" rx="6" fill="#6ee7b7" />
                <text x="52" y="124" textAnchor="middle" fontSize="10" fill="#5b706b">
                  Dhaka
                </text>
                <text x="137" y="124" textAnchor="middle" fontSize="10" fill="#5b706b">
                  Ctg
                </text>
                <text x="222" y="124" textAnchor="middle" fontSize="10" fill="#5b706b">
                  Sylhet
                </text>
                <text x="307" y="124" textAnchor="middle" fontSize="10" fill="#5b706b">
                  Khulna
                </text>
              </svg>
            )}

            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    {selectedCols.map((c) => (
                      <th key={c} scope="col">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {selectedCols.includes('Branch') && <td>Head Office (Dhaka)</td>}
                    {selectedCols.includes('Date') && <td>Nov 2026</td>}
                    {selectedCols.includes('Revenue (BDT)') && <td>BDT 68,20,000</td>}
                    {selectedCols.includes('Expense (BDT)') && <td>BDT 49,20,000</td>}
                    {selectedCols.includes('Net Profit') && <td>BDT 19,00,000</td>}
                    {selectedCols.includes('Margin %') && <td>27.9%</td>}
                  </tr>
                  <tr>
                    {selectedCols.includes('Branch') && <td>Chattogram Branch</td>}
                    {selectedCols.includes('Date') && <td>Nov 2026</td>}
                    {selectedCols.includes('Revenue (BDT)') && <td>BDT 24,50,000</td>}
                    {selectedCols.includes('Expense (BDT)') && <td>BDT 18,60,000</td>}
                    {selectedCols.includes('Net Profit') && <td>BDT 5,90,000</td>}
                    {selectedCols.includes('Margin %') && <td>24.1%</td>}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <aside className="erp-drawer-panel erp-s2-drawer-enter">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Builder Configuration</h2>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Data Source</span>
                <select value={dataSource} onChange={(e) => setDataSource(e.target.value)}>
                  <option value="Sales & Revenue">Sales &amp; Revenue</option>
                  <option value="Procurement & Suppliers">Procurement &amp; Suppliers</option>
                  <option value="Inventory Valuation">Inventory Valuation</option>
                  <option value="Payroll & Attendance">Payroll &amp; Attendance</option>
                </select>
              </label>

              <label className="erp-form-field">
                <span>Visualization Mode</span>
                <select
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value === 'Table' ? 'Table' : 'Bar')}
                >
                  <option value="Bar">Bar Chart + Table</option>
                  <option value="Table">Data Table Only</option>
                </select>
              </label>

              <div className="erp-form-field">
                <span>Columns ({selectedCols.length} selected)</span>
                <div className="erp-s3-col-chips">
                  {AVAILABLE_COLUMNS.map((col) => {
                    const active = selectedCols.includes(col);
                    return (
                      <button
                        key={col}
                        type="button"
                        aria-pressed={active}
                        className={`erp-s3-col-chip ${active ? 'is-selected' : ''}`}
                        onClick={() => toggleColumn(col)}
                      >
                        {col}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {activeTab === 'catalog' && (
        <div className="erp-s3-two-col">
          {REPORT_CATALOG.map((rep) => (
            <div key={rep.name} className="erp-s3-bank-card">
              <div className="erp-s3-bank-head">
                <div>
                  <strong>{rep.name}</strong>
                  <div className="erp-list-sub">{rep.module}</div>
                </div>
                <span className="erp-badge erp-badge-info">{rep.format}</span>
              </div>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => {
                  setDataSource(rep.module);
                  setActiveTab('builder');
                }}
              >
                Open in Builder
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'schedules' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Saved &amp; Scheduled Reports</h2>
          </div>
          <div className="erp-list-stack">
            {schedules.map((sch) => (
              <div key={sch.id} className="erp-list-row">
                <div>
                  <div className="erp-list-title">
                    {sch.name} ({sch.format})
                  </div>
                  <div className="erp-list-sub">
                    {sch.cadence} • {sch.recipients}
                  </div>
                </div>
                <span className="erp-badge erp-badge-success">Active</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'exports' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Export Queue (CSV / PDF / XLSX)</h2>
          </div>
          <div className="erp-list-stack">
            {EXPORT_QUEUE.map((ex) => (
              <div key={ex.id} className="erp-list-row">
                <div>
                  <div className="erp-list-title">{ex.file}</div>
                  <div className="erp-list-sub">
                    {ex.format} • {ex.size}
                  </div>
                </div>
                <button
                  type="button"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setToastMsg(`Downloaded ${ex.file}`)}
                >
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showScheduleModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sch-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowScheduleModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreateSchedule}>
            <div className="erp-modal-head">
              <h2 id="sch-modal-title">Create Report Schedule</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowScheduleModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Schedule Name</span>
                <input
                  type="text"
                  required
                  value={schName}
                  onChange={(e) => setSchName(e.target.value)}
                  placeholder="e.g., Weekly Receivables Aging"
                />
              </label>
              <label className="erp-form-field">
                <span>Cadence</span>
                <input
                  type="text"
                  required
                  value={schCadence}
                  onChange={(e) => setSchCadence(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Format</span>
                <select
                  value={schFormat}
                  onChange={(e) =>
                    setSchFormat(
                      e.target.value === 'CSV' ? 'CSV' : e.target.value === 'XLSX' ? 'XLSX' : 'PDF',
                    )
                  }
                >
                  <option value="PDF">PDF</option>
                  <option value="XLSX">XLSX</option>
                  <option value="CSV">CSV</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Recipient Email</span>
                <input
                  type="email"
                  required
                  value={schEmail}
                  onChange={(e) => setSchEmail(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Save Schedule
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowScheduleModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
