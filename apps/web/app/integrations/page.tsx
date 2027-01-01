'use client';

import { useMemo, useState } from 'react';
import '../home/home.css';
import type { HomeLanguage } from '../home/home-copy';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';

interface IntegrationItem {
  id: string;
  name: string;
  category: 'Payments' | 'Logistics' | 'Accounting' | 'Productivity';
  summary: string;
  status: 'Official' | 'Verified';
  setup: string;
}

const INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'i1',
    name: 'bKash',
    category: 'Payments',
    summary: 'Accept instant mobile wallet payments on POS & online storefront.',
    status: 'Official',
    setup: 'Connect bKash Merchant App Key & Webhook Secret.',
  },
  {
    id: 'i2',
    name: 'Nagad',
    category: 'Payments',
    summary: 'Seamless Nagad checkout and automatic invoice reconciliation.',
    status: 'Official',
    setup: 'Configure Nagad Merchant ID & RSA keys in Settings.',
  },
  {
    id: 'i3',
    name: 'SSLCommerz',
    category: 'Payments',
    summary: 'Cards, net banking & mobile wallets via Bangladesh’s #1 gateway.',
    status: 'Official',
    setup: 'Enter Store ID & Store Password for live or sandbox mode.',
  },
  {
    id: 'i4',
    name: 'Pathao Courier',
    category: 'Logistics',
    summary: 'Auto-create parcel bookings and track COD settlements.',
    status: 'Official',
    setup: 'Authorize Pathao Merchant API token.',
  },
  {
    id: 'i5',
    name: 'Steadfast Courier',
    category: 'Logistics',
    summary: 'One-click Steadfast consignment dispatch from Sales Orders.',
    status: 'Verified',
    setup: 'Add Steadfast API Key & Secret Key.',
  },
  {
    id: 'i6',
    name: 'QuickBooks',
    category: 'Accounting',
    summary: 'Two-way chart of accounts and journal synchronization.',
    status: 'Verified',
    setup: 'Connect via OAuth 2.0 in Accounting Integrations.',
  },
  {
    id: 'i7',
    name: 'Slack',
    category: 'Productivity',
    summary: 'Real-time approval alerts and daily BDT sales digests.',
    status: 'Official',
    setup: 'Install Nirvor ERP Slack app into your workspace.',
  },
  {
    id: 'i8',
    name: 'Google Drive',
    category: 'Productivity',
    summary: 'Archive Mushak invoices and HR documents automatically.',
    status: 'Official',
    setup: 'Link Google Workspace Drive folder.',
  },
];

export default function IntegrationsPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [category, setCategory] = useState('All');
  const [activeItem, setActiveItem] = useState<IntegrationItem | null>(null);

  const filtered = useMemo(() => {
    if (category === 'All') return INTEGRATIONS;
    return INTEGRATIONS.filter((i) => i.category === category);
  }, [category]);

  return (
    <div className="home-root">
      <SiteHeader
        lang={lang}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
        onOpenModal={setModalKind}
      />

      <main className="home-container" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
        <section style={{ maxWidth: '720px', margin: '0 auto 30px', textAlign: 'center' }}>
          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              margin: '0 0 12px',
              color: '#112420',
            }}
          >
            Integrations Ecosystem
          </h1>
          <p style={{ fontSize: '16px', color: '#5b706b', margin: 0 }}>
            Connect Nirvor ERP with Bangladesh payment gateways, nationwide couriers, accounting
            tools, and team apps.
          </p>
        </section>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: '28px',
          }}
        >
          {['All', 'Payments', 'Logistics', 'Accounting', 'Productivity'].map((cat) => (
            <button
              key={cat}
              type="button"
              className={category === cat ? 'btn-primary-pill' : 'btn-signin'}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '16px',
          }}
          aria-label="Integrations directory"
        >
          {filtered.map((item) => (
            <article
              key={item.id}
              style={{
                background: '#ffffff',
                border: '1px solid #dfe8e5',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px',
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#0a8f5b' }}>
                    {item.category}
                  </span>
                  <span
                    style={{
                      fontSize: '11.5px',
                      padding: '3px 9px',
                      borderRadius: '999px',
                      background: '#e6f6ef',
                      color: '#066d45',
                      fontWeight: 700,
                    }}
                  >
                    {item.status}
                  </span>
                </div>
                <h2 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 6px' }}>
                  {item.name}
                </h2>
                <p style={{ fontSize: '13.5px', lineHeight: 1.55, color: '#5b706b', margin: 0 }}>
                  {item.summary}
                </p>
              </div>
              <button
                type="button"
                className="btn-signin"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => setActiveItem(item)}
              >
                View Integration →
              </button>
            </article>
          ))}
        </section>
      </main>

      {activeItem ? (
        <div
          className="home-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.name}
        >
          <div className="home-modal-card" style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 800 }}>{activeItem.name}</h2>
              <button type="button" className="btn-signin" onClick={() => setActiveItem(null)}>
                Close
              </button>
            </div>
            <p style={{ fontSize: '14.5px', color: '#5b706b', lineHeight: 1.6 }}>
              {activeItem.summary}
            </p>
            <div
              style={{
                padding: '12px',
                borderRadius: '10px',
                background: '#f4fbf8',
                border: '1px solid #d7ece2',
                fontSize: '13.5px',
              }}
            >
              <strong>Setup:</strong> {activeItem.setup}
            </div>
            <button
              type="button"
              className="btn-primary-pill"
              style={{ marginTop: '14px', width: '100%', justifyContent: 'center' }}
              onClick={() => setActiveItem(null)}
            >
              Done
            </button>
          </div>
        </div>
      ) : null}

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
