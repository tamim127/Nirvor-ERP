'use client';

import Link from 'next/link';
import { type FormEvent, useMemo, useState } from 'react';
import { ErpShell } from '../erp-shell';
import '../erp-advanced.css';

type FolderKind = 'Contracts' | 'Invoices' | 'HR Docs' | 'Tax & VAT';
type AccessLevel = 'Internal Team' | 'Restricted (Finance/HR)' | 'Client View';

interface DocumentRecord {
  id: string;
  title: string;
  folder: FolderKind;
  version: string;
  size: string;
  updatedAt: string;
  owner: string;
  access: AccessLevel;
  versions: { ver: string; note: string; date: string }[];
}

const FOLDERS: ('All Folders' | FolderKind)[] = [
  'All Folders',
  'Contracts',
  'Invoices',
  'HR Docs',
  'Tax & VAT',
];

const INITIAL_DOCS: DocumentRecord[] = [
  {
    id: 'DOC-401',
    title: 'Rupayan Group Annual Supply Contract.pdf',
    folder: 'Contracts',
    version: 'v2.1',
    size: '2.4 MB',
    updatedAt: 'Nov 30, 2026',
    owner: 'Ahmed Rahman',
    access: 'Restricted (Finance/HR)',
    versions: [
      { ver: 'v2.1', note: 'Updated payment milestone schedule', date: 'Nov 30, 2026' },
      { ver: 'v2.0', note: 'Legal counsel sign-off', date: 'Nov 18, 2026' },
      { ver: 'v1.0', note: 'Initial draft uploaded', date: 'Nov 02, 2026' },
    ],
  },
  {
    id: 'DOC-402',
    title: 'Mushak-6.3 VAT Return November 2026.xlsx',
    folder: 'Tax & VAT',
    version: 'v1.3',
    size: '840 KB',
    updatedAt: 'Nov 29, 2026',
    owner: 'Nusrat Jahan',
    access: 'Restricted (Finance/HR)',
    versions: [
      { ver: 'v1.3', note: 'Reconciled Chattogram branch VAT', date: 'Nov 29, 2026' },
      { ver: 'v1.0', note: 'Generated from Accounting ledger', date: 'Nov 27, 2026' },
    ],
  },
  {
    id: 'DOC-403',
    title: 'INV-2026-0891_BengalTextiles.pdf',
    folder: 'Invoices',
    version: 'v1.0',
    size: '410 KB',
    updatedAt: 'Nov 28, 2026',
    owner: 'Rifat Karim',
    access: 'Client View',
    versions: [{ ver: 'v1.0', note: 'Issued to client portal', date: 'Nov 28, 2026' }],
  },
  {
    id: 'DOC-404',
    title: 'Employee Handbook & Leave Policy 2026.pdf',
    folder: 'HR Docs',
    version: 'v3.0',
    size: '1.9 MB',
    updatedAt: 'Nov 20, 2026',
    owner: 'Sharmin Akter',
    access: 'Internal Team',
    versions: [
      { ver: 'v3.0', note: 'Added ESS attendance guidelines', date: 'Nov 20, 2026' },
      { ver: 'v2.0', note: 'Updated Bangladesh govt holiday list', date: 'Jan 05, 2026' },
    ],
  },
];

export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocumentRecord[]>(INITIAL_DOCS);
  const [selectedDocId, setSelectedDocId] = useState<string>(INITIAL_DOCS[0]?.id ?? '');
  const [activeFolder, setActiveFolder] = useState<'All Folders' | FolderKind>('All Folders');
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);

  // Upload form
  const [newTitle, setNewTitle] = useState('');
  const [newFolder, setNewFolder] = useState<FolderKind>('Contracts');
  const [newAccess, setNewAccess] = useState<AccessLevel>('Internal Team');

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return docs.filter((doc) => {
      const matchesFolder = activeFolder === 'All Folders' || doc.folder === activeFolder;
      const matchesQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q) ||
        doc.folder.toLowerCase().includes(q);
      return matchesFolder && matchesQuery;
    });
  }, [docs, activeFolder, searchQuery]);

  const selectedDoc = docs.find((d) => d.id === selectedDocId) ?? filteredDocs[0] ?? docs[0];

  function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTitle.trim()) return;
    const created: DocumentRecord = {
      id: `DOC-${405 + docs.length}`,
      title: newTitle.trim(),
      folder: newFolder,
      version: 'v1.0',
      size: '1.2 MB',
      updatedAt: 'Today',
      owner: 'Ahmed Rahman',
      access: newAccess,
      versions: [{ ver: 'v1.0', note: 'Initial upload', date: 'Today' }],
    };
    setDocs((prev) => [created, ...prev]);
    setSelectedDocId(created.id);
    setNewTitle('');
    setUploadOpen(false);
  }

  function handleChangeAccess(nextAccess: AccessLevel) {
    if (!selectedDoc) return;
    setDocs((prev) =>
      prev.map((doc) => (doc.id === selectedDoc.id ? { ...doc, access: nextAccess } : doc)),
    );
  }

  return (
    <ErpShell
      searchPlaceholder="Search documents, contracts, VAT files..."
      onSearchChange={setSearchQuery}
    >
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Organization</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Document Management</span>
            </nav>
            <h1 className="adv-title">Document Center</h1>
            <p className="adv-subtitle">
              Centralized contracts, Mushak VAT filings, invoices, and HR records with version
              control.
            </p>
          </div>

          <div className="adv-head-actions">
            <button type="button" className="adv-btn-primary" onClick={() => setUploadOpen(true)}>
              + Upload Document
            </button>
          </div>
        </div>

        <section className="adv-kpi-grid" aria-label="Document center KPIs">
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Total Documents</div>
            <div className="adv-kpi-value">{docs.length + 312}</div>
            <div className="adv-kpi-delta">+18 this week</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Storage Used</div>
            <div className="adv-kpi-value">4.8 GB</div>
            <div className="adv-kpi-delta">of 50 GB workspace</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Pending Review</div>
            <div className="adv-kpi-value">6</div>
            <div className="adv-kpi-delta tone-amber">Contracts &amp; VAT</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Client Shared</div>
            <div className="adv-kpi-value">
              {docs.filter((d) => d.access === 'Client View').length}
            </div>
            <div className="adv-kpi-delta">Encrypted links</div>
          </div>
        </section>

        <div className="adv-tabs-row" role="tablist" aria-label="Document folders">
          {FOLDERS.map((folder) => (
            <button
              key={folder}
              type="button"
              role="tab"
              aria-selected={activeFolder === folder}
              className={`adv-tab-btn ${activeFolder === folder ? 'is-active' : ''}`}
              onClick={() => setActiveFolder(folder)}
            >
              {folder}
            </button>
          ))}
        </div>

        <div className="adv-main-split">
          <div className="adv-left-col">
            <section className="adv-card" aria-label="Document library">
              <div className="adv-filter-bar">
                <input
                  type="search"
                  aria-label="Search documents"
                  className="adv-search-input"
                  placeholder="Search by file name, ID, or folder..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Folder</th>
                      <th>Version</th>
                      <th>Size</th>
                      <th>Updated</th>
                      <th>Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDocs.map((doc) => (
                      <tr key={doc.id}>
                        <td>
                          <button
                            type="button"
                            className="adv-row-btn"
                            onClick={() => setSelectedDocId(doc.id)}
                          >
                            {doc.title}
                          </button>
                          <div style={{ fontSize: 11.5, color: 'var(--erp-muted)' }}>
                            {doc.id} &middot; {doc.owner}
                          </div>
                        </td>
                        <td>
                          <span className="adv-pill adv-pill-neutral">{doc.folder}</span>
                        </td>
                        <td>{doc.version}</td>
                        <td>{doc.size}</td>
                        <td>{doc.updatedAt}</td>
                        <td>
                          <span
                            className={`adv-pill ${
                              doc.access === 'Client View'
                                ? 'adv-pill-blue'
                                : doc.access === 'Internal Team'
                                  ? 'adv-pill-green'
                                  : 'adv-pill-amber'
                            }`}
                          >
                            {doc.access}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {selectedDoc ? (
            <aside className="adv-right-col" aria-label="Document details and permissions">
              <section className="adv-card">
                <div className="adv-card-head">
                  <div>
                    <h2 className="adv-card-title">{selectedDoc.title}</h2>
                    <p className="adv-card-sub">
                      {selectedDoc.id} &middot; {selectedDoc.folder}
                    </p>
                  </div>
                  <span className="adv-pill adv-pill-green">{selectedDoc.version}</span>
                </div>

                <div className="adv-meta-grid">
                  <div>
                    <span className="adv-meta-label">Owner</span>
                    <span className="adv-meta-val">{selectedDoc.owner}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">File Size</span>
                    <span className="adv-meta-val">{selectedDoc.size}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Last Updated</span>
                    <span className="adv-meta-val">{selectedDoc.updatedAt}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Access</span>
                    <span className="adv-meta-val">{selectedDoc.access}</span>
                  </div>
                </div>
              </section>

              <section className="adv-card">
                <div className="adv-card-head">
                  <h2 className="adv-card-title">Share Permissions</h2>
                </div>
                <div className="adv-form-field">
                  <label className="adv-form-label" htmlFor="doc-access-select">
                    Visibility Level
                  </label>
                  <select
                    id="doc-access-select"
                    className="adv-form-input"
                    value={selectedDoc.access}
                    onChange={(e) => handleChangeAccess(e.target.value as AccessLevel)}
                  >
                    <option value="Internal Team">Internal Team</option>
                    <option value="Restricted (Finance/HR)">Restricted (Finance/HR)</option>
                    <option value="Client View">Client View</option>
                  </select>
                </div>
              </section>

              <section className="adv-card">
                <div className="adv-card-head">
                  <h2 className="adv-card-title">Version History</h2>
                </div>
                <ul className="adv-check-list">
                  {selectedDoc.versions.map((ver) => (
                    <li key={ver.ver} className="adv-check-btn" style={{ cursor: 'default' }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>
                          {ver.ver} — {ver.note}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--erp-muted)' }}>{ver.date}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          ) : null}
        </div>
      </div>

      {uploadOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-doc-title"
        >
          <form className="adv-modal-card" onSubmit={handleUpload}>
            <h2 id="upload-doc-title" className="adv-card-title">
              Upload Document
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="doc-title-input">
                Document Name
              </label>
              <input
                id="doc-title-input"
                type="text"
                className="adv-form-input"
                placeholder="Supplier SLA Agreement 2026.pdf"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="doc-folder-select">
                Folder
              </label>
              <select
                id="doc-folder-select"
                className="adv-form-input"
                value={newFolder}
                onChange={(e) => setNewFolder(e.target.value as FolderKind)}
              >
                <option value="Contracts">Contracts</option>
                <option value="Invoices">Invoices</option>
                <option value="HR Docs">HR Docs</option>
                <option value="Tax & VAT">Tax &amp; VAT</option>
              </select>
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="doc-access-input">
                Access Level
              </label>
              <select
                id="doc-access-input"
                className="adv-form-input"
                value={newAccess}
                onChange={(e) => setNewAccess(e.target.value as AccessLevel)}
              >
                <option value="Internal Team">Internal Team</option>
                <option value="Restricted (Finance/HR)">Restricted (Finance/HR)</option>
                <option value="Client View">Client View</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setUploadOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Upload File
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
