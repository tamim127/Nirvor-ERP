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

interface BlogArticle {
  id: string;
  category: 'VAT & Compliance' | 'Inventory' | 'Finance' | 'Product Updates';
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  author: string;
  body: string;
}

const ARTICLES: BlogArticle[] = [
  {
    id: 'b1',
    category: 'VAT & Compliance',
    title: 'Automating Mushak 6.3 & 15% VAT Invoices for Multi-Branch Businesses in Bangladesh',
    excerpt:
      'How trading and retail organizations streamline NBR VAT reporting across Dhaka and Chattogram outlets without manual reconciliation.',
    readTime: '5 min read',
    date: 'Nov 28, 2026',
    author: 'Nusrat Jahan',
    body: 'Multi-branch retail and distribution companies in Bangladesh face strict Mushak 6.3 invoice numbering and 15% VAT reporting rules. By unifying POS billing, sales orders, and general ledger postings inside Nirvor ERP, every transaction automatically generates compliant tax entries and branch-wise summaries.',
  },
  {
    id: 'b2',
    category: 'Inventory',
    title: 'Eliminating Stockouts Across Dhaka, Uttara & Chattogram Warehouses',
    excerpt:
      'Set smart reorder levels, track bin locations, and automate inter-branch stock transfers before peak seasonal demand.',
    readTime: '4 min read',
    date: 'Nov 22, 2026',
    author: 'Tanvir Hasan',
    body: 'When inventory is tracked in disconnected spreadsheets, branch managers often discover stockouts only after a customer order fails. Real-time warehouse visibility, reorder alerts, and digital stock transfer challans keep fulfillment rates above 98%.',
  },
  {
    id: 'b3',
    category: 'Finance',
    title: 'July–June Fiscal Year Closing Checklist for Growing SMEs',
    excerpt:
      'A practical month-end and year-end reconciliation guide for finance teams managing receivables, payables, and payroll.',
    readTime: '6 min read',
    date: 'Nov 14, 2026',
    author: 'Rafiq Khan',
    body: 'Closing the books on June 30 does not have to take weeks. Start by reconciling bank statements, verifying supplier advance adjustments, auditing cycle counts, and locking prior-period journal entries.',
  },
  {
    id: 'b4',
    category: 'Product Updates',
    title: 'Introducing Nirvor ERP v1.0: POS, E-commerce Sync & Super Admin Controls',
    excerpt:
      'Explore our latest release featuring bKash/Nagad storefront checkout, RBAC role matrices, and live BDT analytics.',
    readTime: '3 min read',
    date: 'Nov 05, 2026',
    author: 'Ahmed Rahman',
    body: 'Nirvor ERP v1.0 brings together unified Point of Sale billing, real-time online storefront catalog sync, HR recruitment pipelines, and enterprise multi-tenant administration in a single cohesive platform.',
  },
];

export default function BlogPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [category, setCategory] = useState<string>('All');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  const filtered = useMemo(() => {
    if (category === 'All') return ARTICLES;
    return ARTICLES.filter((a) => a.category === category);
  }, [category]);

  return (
    <div className="home-root">
      <SiteHeader
        lang={lang}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
        onOpenModal={setModalKind}
      />

      <main className="home-container" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
        <section style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              margin: '0 0 12px',
              color: '#112420',
            }}
          >
            Nirvor ERP Resources &amp; Insights
          </h1>
          <p style={{ fontSize: '16px', color: '#5b706b', margin: 0 }}>
            Guides on Bangladesh VAT compliance, multi-warehouse operations, finance, and ERP best
            practices.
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
          {['All', 'VAT & Compliance', 'Inventory', 'Finance', 'Product Updates'].map((cat) => (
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '18px',
          }}
          aria-label="Blog articles"
        >
          {filtered.map((article) => (
            <article
              key={article.id}
              style={{
                background: '#ffffff',
                border: '1px solid #dfe8e5',
                borderRadius: '16px',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: '#e6f6ef',
                    color: '#066d45',
                    fontSize: '12px',
                    fontWeight: 700,
                    marginBottom: '10px',
                  }}
                >
                  {article.category}
                </span>
                <h2
                  style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 8px', color: '#112420' }}
                >
                  {article.title}
                </h2>
                <p style={{ fontSize: '14px', lineHeight: 1.55, color: '#5b706b', margin: 0 }}>
                  {article.excerpt}
                </p>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '10px',
                  borderTop: '1px solid #eef3f1',
                }}
              >
                <span style={{ fontSize: '12.5px', color: '#5b706b' }}>
                  {article.date} • {article.readTime}
                </span>
                <button
                  type="button"
                  className="btn-signin"
                  style={{ padding: '6px 12px', fontSize: '12.5px' }}
                  onClick={() => setActiveArticle(article)}
                >
                  Read Article →
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      {activeArticle ? (
        <div
          className="home-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
        >
          <div className="home-modal-card" style={{ maxWidth: '580px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '12px',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0a8f5b',
                    marginBottom: '4px',
                  }}
                >
                  {activeArticle.category} • {activeArticle.readTime}
                </div>
                <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 800 }}>
                  {activeArticle.title}
                </h2>
                <div style={{ fontSize: '12.5px', color: '#5b706b', marginTop: '4px' }}>
                  By {activeArticle.author} • {activeArticle.date}
                </div>
              </div>
              <button type="button" className="btn-signin" onClick={() => setActiveArticle(null)}>
                Close
              </button>
            </div>
            <p style={{ fontSize: '15px', lineHeight: 1.7, color: '#1e3530', margin: '16px 0' }}>
              {activeArticle.body}
            </p>
            <button
              type="button"
              className="btn-primary-pill"
              onClick={() => setActiveArticle(null)}
            >
              Done Reading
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
