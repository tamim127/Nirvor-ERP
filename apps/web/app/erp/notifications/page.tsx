'use client';

import Link from 'next/link';
import { type FormEvent, useMemo, useState } from 'react';
import { ErpShell } from '../erp-shell';
import '../erp-advanced.css';
import '../erp-stage3-ops.css';

type NotifTab = 'notifications' | 'activity' | 'mentions' | 'announcements';

interface NotificationRecord {
  id: string;
  title: string;
  body: string;
  type: 'Approval' | 'Inventory' | 'Finance' | 'System';
  time: string;
  unread: boolean;
}

interface AnnouncementRecord {
  id: string;
  title: string;
  message: string;
  author: string;
  date: string;
}

const INITIAL_NOTIFICATIONS: NotificationRecord[] = [
  {
    id: 'n1',
    title: 'PO-2026-0178 awaiting Finance approval',
    body: 'Purchase order for BDT 1,45,000 from Bengal Steel Mills triggered the > BDT 50,000 workflow rule.',
    type: 'Approval',
    time: '10 mins ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Low stock alert: Monitor 24" FHD',
    body: 'Chattogram Branch has 9 pcs remaining (below reorder level of 15 pcs).',
    type: 'Inventory',
    time: '45 mins ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'bKash settlement batch #BK-904 reconciled',
    body: 'BDT 3,24,500 across 18 POS transactions matched automatically.',
    type: 'Finance',
    time: '2 hours ago',
    unread: false,
  },
];

const INITIAL_ANNOUNCEMENTS: AnnouncementRecord[] = [
  {
    id: 'ann1',
    title: 'November Mushak-6.3 VAT Filing Deadline',
    message:
      'All branch accountants must finalize November purchase & sales ledgers by Dec 08, 2026.',
    author: 'Ahmed Rahman (System Admin)',
    date: 'Nov 30, 2026',
  },
  {
    id: 'ann2',
    title: 'ESS Portal Live for All Branches',
    message: 'Employees can now clock in, request leave, and download monthly payslips at /ess.',
    author: 'Sharmin Akter (HR Lead)',
    date: 'Nov 25, 2026',
  },
];

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<NotifTab>('notifications');
  const [notifications, setNotifications] = useState<NotificationRecord[]>(INITIAL_NOTIFICATIONS);
  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');
  const [selectedNotifId, setSelectedNotifId] = useState<string>(
    INITIAL_NOTIFICATIONS[0]?.id ?? '',
  );

  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>(INITIAL_ANNOUNCEMENTS);
  const [announceOpen, setAnnounceOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');

  const visibleNotifications = useMemo(
    () => (filterMode === 'unread' ? notifications.filter((n) => n.unread) : notifications),
    [notifications, filterMode],
  );

  const selectedNotif =
    notifications.find((n) => n.id === selectedNotifId) ??
    visibleNotifications[0] ??
    notifications[0];

  function handleSelectNotification(id: string) {
    setSelectedNotifId(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  function handlePostAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    setAnnouncements((prev) => [
      {
        id: `ann-${Date.now()}`,
        title: annTitle.trim(),
        message: annMessage.trim(),
        author: 'Ahmed Rahman (System Admin)',
        date: 'Today',
      },
      ...prev,
    ]);
    setAnnTitle('');
    setAnnMessage('');
    setAnnounceOpen(false);
    setActiveTab('announcements');
  }

  return (
    <ErpShell searchPlaceholder="Search notifications, activity, announcements...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Organization</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Notification Center</span>
            </nav>
            <h1 className="adv-title">Notification Center &amp; Announcements</h1>
            <p className="adv-subtitle">
              Stay updated on workflow approvals, stock alerts, team mentions, and company news.
            </p>
          </div>

          <div className="adv-head-actions">
            <button type="button" className="adv-btn-secondary" onClick={handleMarkAllRead}>
              Mark All Read
            </button>
            <button type="button" className="adv-btn-primary" onClick={() => setAnnounceOpen(true)}>
              + Post Announcement
            </button>
          </div>
        </div>

        <div className="adv-tabs-row" role="tablist" aria-label="Notification center views">
          {(
            [
              [
                'notifications',
                `Notifications (${notifications.filter((n) => n.unread).length} unread)`,
              ],
              ['activity', 'Company Activity Feed'],
              ['mentions', 'Mentions & Comments'],
              ['announcements', 'Announcement Center'],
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

        {activeTab === 'notifications' ? (
          <div className="adv-main-split">
            <section className="adv-card">
              <div className="adv-card-head">
                <h2 className="adv-card-title">Inbox</h2>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className={`adv-tab-btn ${filterMode === 'all' ? 'is-active' : ''}`}
                    style={{ minHeight: 34, padding: '4px 10px', fontSize: 12 }}
                    onClick={() => setFilterMode('all')}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    className={`adv-tab-btn ${filterMode === 'unread' ? 'is-active' : ''}`}
                    style={{ minHeight: 34, padding: '4px 10px', fontSize: 12 }}
                    onClick={() => setFilterMode('unread')}
                  >
                    Unread
                  </button>
                </div>
              </div>

              <div className="s3-notif-list">
                {visibleNotifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`s3-notif-btn ${item.unread ? 'is-unread' : ''}`}
                    onClick={() => handleSelectNotification(item.id)}
                  >
                    <div className="s3-notif-top">
                      <strong>{item.title}</strong>
                      <span className="adv-pill adv-pill-neutral">{item.type}</span>
                    </div>
                    <span style={{ fontSize: 12.5, color: 'var(--erp-muted)' }}>{item.time}</span>
                  </button>
                ))}
              </div>
            </section>

            {selectedNotif ? (
              <aside className="adv-card" aria-label="Notification details">
                <div className="adv-card-head">
                  <span className="adv-pill adv-pill-blue">{selectedNotif.type}</span>
                  <span style={{ fontSize: 12, color: 'var(--erp-muted)' }}>
                    {selectedNotif.time}
                  </span>
                </div>
                <h2 className="adv-card-title">{selectedNotif.title}</h2>
                <p
                  className="adv-card-sub"
                  style={{ marginTop: 8, fontSize: 13.5, lineHeight: 1.55 }}
                >
                  {selectedNotif.body}
                </p>
              </aside>
            ) : null}
          </div>
        ) : null}

        {activeTab === 'activity' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Company Activity Feed
            </h2>
            <ul className="adv-check-list">
              <li className="adv-check-btn" style={{ cursor: 'default' }}>
                <span>Rifat Karim created Sales Order SO-2026-0148 (Rupayan Group)</span>
                <span className="adv-pill adv-pill-green">10:24 AM</span>
              </li>
              <li className="adv-check-btn" style={{ cursor: 'default' }}>
                <span>Nusrat Jahan uploaded Mushak-6.3 VAT Return November 2026</span>
                <span className="adv-pill adv-pill-neutral">Yesterday</span>
              </li>
              <li className="adv-check-btn" style={{ cursor: 'default' }}>
                <span>Tanvir Hasan completed Milestone: UI/UX Design (Website Redesign)</span>
                <span className="adv-pill adv-pill-neutral">Nov 28</span>
              </li>
            </ul>
          </section>
        ) : null}

        {activeTab === 'mentions' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Mentions &amp; Comments
            </h2>
            <ul className="adv-check-list">
              <li className="adv-check-btn" style={{ cursor: 'default' }}>
                <span>
                  <strong>@Ahmed Rahman</strong> please review the Chattogram Branch stock transfer.
                  — <em>Nusrat Jahan</em>
                </span>
                <span className="adv-pill adv-pill-blue">Inventory</span>
              </li>
              <li className="adv-check-btn" style={{ cursor: 'default' }}>
                <span>
                  <strong>@Ahmed Rahman</strong> updated the BOM v1.2 pricing for Office Chair. —{' '}
                  <em>Tanvir Hasan</em>
                </span>
                <span className="adv-pill adv-pill-blue">Manufacturing</span>
              </li>
            </ul>
          </section>
        ) : null}

        {activeTab === 'announcements' ? (
          <section className="s3-notif-list" aria-label="Company announcements">
            {announcements.map((ann) => (
              <article key={ann.id} className="s3-announcement-card">
                <div className="s3-notif-top">
                  <h2 className="adv-card-title">{ann.title}</h2>
                  <span className="adv-pill adv-pill-green">{ann.date}</span>
                </div>
                <p className="adv-card-sub" style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                  {ann.message}
                </p>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--erp-emerald-dark)' }}>
                  Posted by {ann.author}
                </span>
              </article>
            ))}
          </section>
        ) : null}
      </div>

      {announceOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ann-modal-title"
        >
          <form className="adv-modal-card" onSubmit={handlePostAnnouncement}>
            <h2 id="ann-modal-title" className="adv-card-title">
              Post Company Announcement
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="ann-title">
                Title
              </label>
              <input
                id="ann-title"
                type="text"
                className="adv-form-input"
                placeholder="Year-End Inventory Audit Schedule"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                required
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="ann-msg">
                Message
              </label>
              <textarea
                id="ann-msg"
                rows={3}
                className="adv-form-input"
                style={{ minHeight: 84 }}
                placeholder="Share details with all branches..."
                value={annMessage}
                onChange={(e) => setAnnMessage(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setAnnounceOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Publish Announcement
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
