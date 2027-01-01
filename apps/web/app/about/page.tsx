'use client';

import Link from 'next/link';
import { useState } from 'react';
import '../home/home.css';
import type { HomeLanguage } from '../home/home-copy';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';

const LEADERSHIP = [
  {
    name: 'Ahmed Rahman',
    role: 'Founder & Chief Architect',
    bio: '14+ years building financial ledgers and multi-branch supply chain platforms in Dhaka.',
  },
  {
    name: 'Nusrat Jahan',
    role: 'VP of Product & Compliance',
    bio: 'Leads Bangladesh NBR VAT (Mushak), local payroll, and SME usability research.',
  },
  {
    name: 'Tanvir Hasan',
    role: 'Head of Customer Success',
    bio: 'Guides 240+ trading, retail, and manufacturing teams through zero-downtime ERP onboarding.',
  },
];

const FAQS = [
  {
    q: 'Is Nirvor ERP built specifically for Bangladesh businesses?',
    a: 'Yes. Currency (BDT), Fiscal Year (July–June), NBR VAT (15% / 7.5% / 5%), Bangla & English UI, and local payment workflows are built in from day one.',
  },
  {
    q: 'Can we start with Sales & Inventory and add HR or Accounting later?',
    a: 'Yes. Our modular architecture lets you enable only the modules you need today and activate more modules as your organization grows.',
  },
  {
    q: 'How is our company data isolated and backed up?',
    a: 'Every organization runs with strict tenant isolation, role-based access control, audit trails, and encrypted daily automated backups.',
  },
];

export default function AboutPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  return (
    <div className="home-root">
      <SiteHeader
        lang={lang}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
        onOpenModal={setModalKind}
      />

      <main className="home-container" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
        <section style={{ maxWidth: '780px', margin: '0 auto 48px', textAlign: 'center' }}>
          <span
            style={{
              display: 'inline-block',
              padding: '6px 14px',
              borderRadius: '999px',
              background: '#e6f6ef',
              color: '#066d45',
              fontSize: '13px',
              fontWeight: 700,
              marginBottom: '14px',
            }}
          >
            Built in Dhaka • Engineered for Growth
          </span>
          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 44px)',
              fontWeight: 800,
              margin: '0 0 14px',
              color: '#112420',
            }}
          >
            Empowering Businesses Across Bangladesh with Dependable ERP
          </h1>
          <p style={{ fontSize: '16.5px', lineHeight: 1.65, color: '#4d615c', margin: '0 0 24px' }}>
            Nirvor means &ldquo;dependable&rdquo;. We built Nirvor ERP so growing trading houses,
            manufacturers, retailers, and service teams can replace fragmented spreadsheets with one
            unified, fast, bilingual platform.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-primary-pill"
              onClick={() => setModalKind('trial')}
            >
              Start 14-Day Free Trial
            </button>
            <Link href="/erp" className="btn-signin">
              Explore Live ERP Demo
            </Link>
          </div>
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '16px',
            marginBottom: '52px',
          }}
          aria-label="Nirvor ERP impact metrics"
        >
          {[
            { value: '248+', label: 'Active Organizations' },
            { value: '6,420+', label: 'Daily ERP Users' },
            { value: '99.98%', label: 'Platform Uptime SLA' },
            { value: 'BDT 24Cr+', label: 'Monthly Transactions Tracked' },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: '#ffffff',
                border: '1px solid #dfe8e5',
                borderRadius: '16px',
                padding: '22px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: '28px',
                  fontWeight: 800,
                  color: '#0a8f5b',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {stat.value}
              </div>
              <div
                style={{ fontSize: '13.5px', color: '#5b706b', marginTop: '4px', fontWeight: 600 }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </section>

        <section style={{ marginBottom: '52px' }} aria-label="Leadership team">
          <h2
            style={{ fontSize: '26px', fontWeight: 800, textAlign: 'center', marginBottom: '24px' }}
          >
            Leadership &amp; Product Team
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '16px',
            }}
          >
            {LEADERSHIP.map((person) => (
              <article
                key={person.name}
                style={{
                  background: '#ffffff',
                  border: '1px solid #dfe8e5',
                  borderRadius: '16px',
                  padding: '22px',
                }}
              >
                <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 700 }}>
                  {person.name}
                </h3>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0a8f5b',
                    marginBottom: '10px',
                  }}
                >
                  {person.role}
                </div>
                <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.55, color: '#5b706b' }}>
                  {person.bio}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          style={{ maxWidth: '800px', margin: '0 auto' }}
          aria-label="Frequently asked questions"
        >
          <h2
            style={{ fontSize: '26px', fontWeight: 800, textAlign: 'center', marginBottom: '20px' }}
          >
            Frequently Asked Questions
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {FAQS.map((item) => (
              <article
                key={item.q}
                style={{
                  background: '#ffffff',
                  border: '1px solid #dfe8e5',
                  borderRadius: '14px',
                  padding: '18px 20px',
                }}
              >
                <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 700 }}>{item.q}</h3>
                <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.55, color: '#5b706b' }}>
                  {item.a}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
