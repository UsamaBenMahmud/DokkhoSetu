import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../data/store';
import { ConfirmDialog } from './ConfirmDialog';
import { DemoGuide } from './DemoGuide';

const HEADER_LINKS = [
  { href: '/demand', label: 'Demand' },
  { href: '/employer', label: 'Employers' },
  { href: '/curriculum', label: 'Curriculum' },
  { href: '/coach', label: 'Coach' },
  { href: '/outcomes', label: 'Outcomes' },
  { href: '/launch', label: 'Launch' },
  { href: '/features', label: 'Features' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    pathname,
    navigate,
    storageAvailable,
    recoveredFromCorrupt,
    storageWriteError,
    resetAllDemoData,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetDoneMsg, setResetDoneMsg] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(href);
  };

  const confirmReset = () => {
    resetAllDemoData();
    setResetOpen(false);
    setResetDoneMsg(true);
    setTimeout(() => setResetDoneMsg(false), 4000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B1424]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="font-display text-xl font-bold text-[#0B1424] whitespace-nowrap shrink-0 flex items-center gap-2 min-h-[44px]"
          >
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] bg-[#0B1424] text-[#35D6C0] text-sm font-bold"
              aria-hidden="true"
            >
              DS
            </span>
            DokkhoSetu
          </a>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {HEADER_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 min-h-[44px] inline-flex items-center text-sm font-medium whitespace-nowrap shrink-0 rounded-[8px] transition-colors ${
                    active
                      ? 'text-[#0F766E] underline underline-offset-8 decoration-2'
                      : 'text-[#475569] hover:text-[#0B1424]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[10px] border border-[#CBD5E1] text-[#0B1424] cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-1"
          >
            {HEADER_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  aria-current={active ? 'page' : undefined}
                  className={`block min-h-[44px] flex items-center px-3 rounded-[10px] text-base font-medium ${
                    active
                      ? 'bg-[#F8FAFC] text-[#0F766E] border border-[#CBD5E1]'
                      : 'text-[#0B1424] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        )}
      </header>

      {(!storageAvailable || storageWriteError) && (
        <div role="alert" className="bg-[#F4BD62] text-[#0B1424] border-b border-[#D99B2B]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 text-sm font-medium">
            Browser storage is unavailable or full. You can still use every page, but additions and edits will not be kept after a reload.
          </div>
        </div>
      )}

      {recoveredFromCorrupt && (
        <div role="status" className="bg-[#F4BD62] text-[#0B1424] border-b border-[#D99B2B]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 text-sm font-medium">
            Previously saved browser data could not be read, so DokkhoSetu loaded the clean synthetic demo dataset safely.
          </div>
        </div>
      )}

      {resetDoneMsg && (
        <div role="status" aria-live="polite" className="bg-[#0F766E] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 text-sm font-medium">
            Demo data restored to the original 72 requirements and 40 graduate records.
          </div>
        </div>
      )}

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="bg-white border-t border-[#E2E8F0] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="space-y-2">
              <p className="font-display font-bold text-[#0B1424]">DokkhoSetu</p>
              <p className="text-sm text-[#475569]">
                Synthetic demo data only. No accounts, no shared database, and no real job feeds. Additions are stored only in this browser and are not shared.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0B1424]">Verification &amp; documentation</p>
              <div className="flex flex-wrap gap-4">
                <a
                  href="/testing"
                  onClick={(e) => handleLinkClick(e, '/testing')}
                  className="text-sm text-[#0F766E] underline underline-offset-4 min-h-[44px] inline-flex items-center"
                >
                  Testing
                </a>
                <a
                  href="/about"
                  onClick={(e) => handleLinkClick(e, '/about')}
                  className="text-sm text-[#0F766E] underline underline-offset-4 min-h-[44px] inline-flex items-center"
                >
                  About
                </a>
                <a
                  href="/features"
                  onClick={(e) => handleLinkClick(e, '/features')}
                  className="text-sm text-[#0F766E] underline underline-offset-4 min-h-[44px] inline-flex items-center"
                >
                  Features
                </a>
              </div>
            </div>

            <div className="space-y-2 md:text-right">
              <p className="text-sm text-[#475569]">
                Restore the original seed dataset at any time.
              </p>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium hover:bg-[#F8FAFC] transition-colors cursor-pointer"
              >
                Reset demo data
              </button>
            </div>
          </div>
        </div>
      </footer>

      <ConfirmDialog
        open={resetOpen}
        title="Reset demo data?"
        description="This removes all additions, edits, and deletions saved in this browser and restores the 72 demo requirements and 40 graduate records."
        confirmLabel="Reset demo data"
        destructive
        onConfirm={confirmReset}
        onCancel={() => setResetOpen(false)}
      />

      <DemoGuide />
    </div>
  );
};
