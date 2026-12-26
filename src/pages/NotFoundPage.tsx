import React, { useEffect } from 'react';
import { useApp } from '../data/store';

export const NotFoundPage: React.FC = () => {
  const { pathname, navigate } = useApp();

  useEffect(() => {
    document.title = 'Page not found — DokkhoSetu';
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1424]">
        Page not found
      </h1>
      <p className="text-[#475569]">
        There is no page at <span className="formula-mono">{pathname}</span>. Choose one of the main sections below to continue.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {[
          { label: 'Home', href: '/' },
          { label: 'Demand', href: '/demand' },
          { label: 'Employers', href: '/employer' },
          { label: 'Curriculum', href: '/curriculum' },
          { label: 'Coach', href: '/coach' },
          { label: 'Outcomes', href: '/outcomes' },
        ].map((link) => (
          <button
            key={link.href}
            type="button"
            onClick={() => navigate(link.href)}
            className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#CBD5E1] bg-white text-[#0B1424] font-medium hover:border-[#0F766E] cursor-pointer"
          >
            {link.label}
          </button>
        ))}
      </div>
    </div>
  );
};
