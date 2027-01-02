'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HOME_COPY, type HomeLanguage } from './home-copy';
import {
  ArrowRightIcon,
  BoxIcon,
  ChevronDownIcon,
  CloseIcon,
  GlobeIcon,
  LayersIcon,
  MenuIcon,
  NirvorLogoMark,
} from './icons';

type DropdownKey = 'product' | 'solutions' | 'industries' | 'resources';
export type ModalKind = 'overview' | 'trial' | 'demo' | null;

interface SiteHeaderProps {
  lang: HomeLanguage;
  onToggleLanguage: () => void;
  onOpenModal: (kind: ModalKind) => void;
  activePage?: 'home' | 'modules';
}

export function SiteHeader({
  lang,
  onToggleLanguage,
  onOpenModal,
  activePage = 'home',
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const copy = HOME_COPY[lang];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleDropdown = (key: DropdownKey) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const dropdownOrder: { key: DropdownKey; label: string }[] = [
    { key: 'product', label: copy.nav.product },
    { key: 'solutions', label: copy.nav.solutions },
    { key: 'industries', label: copy.nav.industries },
  ];

  return (
    <header className={`home-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="home-container header-inner">
        <Link href="/" className="home-brand" aria-label={copy.brandName}>
          <img
            src="/brand/logo-color.svg"
            alt={copy.brandName}
            width={156}
            height={33}
            style={{ height: '32px', width: 'auto', display: 'block' }}
          />
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {dropdownOrder.map((item) => {
            const isOpen = openDropdown === item.key;
            const isHighlighted = activePage === 'modules' && item.key === 'product';
            return (
              <div key={item.key} className="nav-dropdown-wrap">
                <button
                  type="button"
                  className={`nav-link-btn ${isOpen ? 'is-open' : ''} ${isHighlighted ? 'is-current' : ''}`}
                  aria-expanded={isOpen}
                  onClick={() => toggleDropdown(item.key)}
                >
                  <span>{item.label}</span>
                  <ChevronDownIcon className="nav-chevron" />
                </button>
                {isOpen && (
                  <div className="nav-dropdown-panel" role="menu">
                    {copy.dropdowns[item.key].map((sub) => (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        className="nav-dropdown-item"
                        onClick={() => setOpenDropdown(null)}
                      >
                        <strong>{sub.label}</strong>
                        <span>{sub.desc}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <Link href="/pricing" className="nav-link-plain">
            {copy.nav.pricing}
          </Link>

          <div className="nav-dropdown-wrap">
            <button
              type="button"
              className={`nav-link-btn ${openDropdown === 'resources' ? 'is-open' : ''}`}
              aria-expanded={openDropdown === 'resources'}
              onClick={() => toggleDropdown('resources')}
            >
              <span>{copy.nav.resources}</span>
              <ChevronDownIcon className="nav-chevron" />
            </button>
            {openDropdown === 'resources' && (
              <div className="nav-dropdown-panel" role="menu">
                {copy.dropdowns.resources.map((sub) => (
                  <Link
                    key={sub.label}
                    href={sub.href}
                    className="nav-dropdown-item"
                    onClick={() => setOpenDropdown(null)}
                  >
                    <strong>{sub.label}</strong>
                    <span>{sub.desc}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="lang-pill"
            onClick={onToggleLanguage}
            aria-label={lang === 'en' ? 'Switch language to Bangla' : 'Switch language to English'}
          >
            <GlobeIcon className="icon-sm" />
            <span>{lang === 'en' ? 'EN' : 'বাংলা'}</span>
            <ChevronDownIcon className="icon-xs" />
          </button>

          <Link href="/sign-in" className="btn-signin desktop-only-btn">
            {copy.nav.signIn}
          </Link>

          <button
            type="button"
            className="btn-primary-pill desktop-only-btn"
            onClick={() => onOpenModal('trial')}
          >
            <span>{copy.nav.startTrial}</span>
            <ArrowRightIcon className="icon-sm arrow-slide" />
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <CloseIcon className="icon-md" /> : <MenuIcon className="icon-md" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <div className="mobile-drawer-list">
            <Link href="/" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
              <span>{copy.mobileBar.home}</span>
              <ArrowRightIcon className="icon-sm" />
            </Link>
            <Link
              href="/modules"
              className="mobile-drawer-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>{copy.nav.product}</span>
              <ArrowRightIcon className="icon-sm" />
            </Link>
            <Link
              href="/solutions"
              className="mobile-drawer-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>{copy.nav.industries}</span>
              <ArrowRightIcon className="icon-sm" />
            </Link>
            <Link
              href="/pricing"
              className="mobile-drawer-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>{copy.nav.pricing}</span>
              <ArrowRightIcon className="icon-sm" />
            </Link>
            <Link
              href="/erp"
              className="mobile-drawer-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>ERP Dashboard</span>
              <ArrowRightIcon className="icon-sm" />
            </Link>
            <Link
              href="/contact"
              className="mobile-drawer-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>{copy.cta.bookDemo}</span>
              <ArrowRightIcon className="icon-sm" />
            </Link>
          </div>
          <div className="mobile-drawer-actions">
            <Link href="/sign-in" className="btn-signin mobile-full">
              {copy.nav.signIn}
            </Link>
            <button
              type="button"
              className="btn-primary-pill mobile-full"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenModal('trial');
              }}
            >
              <span>{copy.nav.startTrial}</span>
              <ArrowRightIcon className="icon-sm" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter({ lang }: { lang: HomeLanguage }) {
  const copy = HOME_COPY[lang];
  return (
    <footer className="home-footer">
      <div className="home-container">
        <div className="footer-top">
          <div className="footer-brand-col">
            <Link href="/" className="home-brand" aria-label={copy.brandName}>
              <img
                src="/brand/logo-slogan.svg"
                alt={copy.brandName}
                width={176}
                height={47}
                style={{ height: '42px', width: 'auto', display: 'block' }}
              />
            </Link>
          </div>

          <div className="footer-links-grid">
            {copy.footer.columns.map((col) => (
              <div key={col.heading} className="footer-col">
                <h3 className="footer-col-title">{col.heading}</h3>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="footer-col">
              <h3 className="footer-col-title">{copy.footer.followUs}</h3>
              <div className="footer-socials">
                <a href="#cta-banner" aria-label="Facebook" className="social-btn">
                  f
                </a>
                <a href="#cta-banner" aria-label="LinkedIn" className="social-btn">
                  in
                </a>
                <a href="#cta-banner" aria-label="YouTube" className="social-btn">
                  ▶
                </a>
                <a href="#cta-banner" aria-label="X" className="social-btn">
                  𝕏
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>{copy.footer.copyright}</p>
          <div className="footer-legal">
            <Link href="/faq">{lang === 'bn' ? 'প্রশ্নোত্তর' : 'FAQ'}</Link>
            <Link href="/privacy">{copy.footer.legal[0]}</Link>
            <Link href="/terms">{copy.footer.legal[1]}</Link>
            <Link href="/cookies">{copy.footer.legal[2]}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function MobileAppBar({
  lang,
  activePage = 'home',
  onOpenModal,
}: {
  lang: HomeLanguage;
  activePage?: 'home' | 'modules';
  onOpenModal: (kind: ModalKind) => void;
}) {
  const copy = HOME_COPY[lang];
  return (
    <nav className="mobile-app-bar" aria-label="Quick mobile navigation">
      <Link href="/" className={`mobile-bar-link ${activePage === 'home' ? 'is-active' : ''}`}>
        <NirvorLogoMark className="mobile-bar-icon" />
        <span>{copy.mobileBar.home}</span>
      </Link>
      <Link
        href="/modules"
        className={`mobile-bar-link ${activePage === 'modules' ? 'is-active' : ''}`}
      >
        <LayersIcon className="mobile-bar-icon" />
        <span>{copy.mobileBar.modules}</span>
      </Link>
      <Link href="/#industries" className="mobile-bar-link">
        <BoxIcon className="mobile-bar-icon" />
        <span>{copy.mobileBar.industries}</span>
      </Link>
      <button type="button" className="mobile-bar-cta" onClick={() => onOpenModal('trial')}>
        <span>{copy.mobileBar.trial}</span>
        <ArrowRightIcon className="icon-xs" />
      </button>
    </nav>
  );
}

export function SiteActionModal({
  lang,
  modalKind,
  onClose,
}: {
  lang: HomeLanguage;
  modalKind: ModalKind;
  onClose: () => void;
}) {
  const copy = HOME_COPY[lang];
  if (!modalKind) return null;

  return (
    <div
      className="home-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="home-modal-title"
    >
      <button
        type="button"
        className="home-modal-scrim"
        aria-label={copy.modal.close}
        onClick={onClose}
      />
      <div className="home-modal-card">
        <div className="home-modal-head">
          <h2 id="home-modal-title">
            {modalKind === 'overview' && copy.modal.overviewTitle}
            {modalKind === 'trial' && copy.modal.trialTitle}
            {modalKind === 'demo' && copy.modal.demoTitle}
          </h2>
          <button
            type="button"
            className="home-modal-close"
            aria-label={copy.modal.close}
            onClick={onClose}
          >
            <CloseIcon className="icon-md" />
          </button>
        </div>
        <p className="home-modal-desc">
          {modalKind === 'overview' && copy.modal.overviewDesc}
          {modalKind === 'trial' && copy.modal.trialDesc}
          {modalKind === 'demo' && copy.modal.demoDesc}
        </p>
        <div className="home-modal-actions">
          <Link
            href={modalKind === 'trial' ? '/sign-up' : modalKind === 'demo' ? '/contact' : '/erp'}
            className="btn-primary-pill"
            onClick={onClose}
          >
            <span>
              {modalKind === 'trial'
                ? copy.nav.startTrial
                : modalKind === 'demo'
                  ? copy.cta.bookDemo
                  : 'Open Live ERP Demo'}
            </span>
            <ArrowRightIcon className="icon-sm" />
          </Link>
          <button type="button" className="btn-secondary-pill" onClick={onClose}>
            {copy.modal.close}
          </button>
        </div>
      </div>
    </div>
  );
}
