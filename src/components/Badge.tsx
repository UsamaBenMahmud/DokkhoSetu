import React from 'react';

export const DemoBadge: React.FC<{ label?: string }> = ({ label = 'Synthetic demo data' }) => (
  <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] bg-[#F4BD62] text-[#0B1424] text-sm font-medium leading-tight whitespace-nowrap shrink-0">
    {label}
  </span>
);

export const AiSourceBadge: React.FC<{ source: 'gemini' | 'fallback' }> = ({ source }) =>
  source === 'gemini' ? (
    <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] bg-[#5B4BD6] text-white text-sm font-medium leading-tight whitespace-nowrap shrink-0">
      AI-generated (Gemini), check before use
    </span>
  ) : (
    <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] bg-[#F4BD62] text-[#0B1424] text-sm font-medium leading-tight whitespace-nowrap shrink-0">
      Rule-based fallback
    </span>
  );

export const OriginLabel: React.FC<{ origin: 'seed' | 'user' | 'edited' }> = ({ origin }) => {
  if (origin === 'user') {
    return <span className="text-sm font-medium text-[#0F766E]">Added by you</span>;
  }
  if (origin === 'edited') {
    return <span className="text-sm font-medium text-[#5B4BD6]">Edited by you</span>;
  }
  return <span className="text-sm text-[#475569]">Demo</span>;
};

export const AiPrivacyNotice: React.FC = () => (
  <p className="text-sm text-[#475569] mt-2">
    When AI is configured on the server, submitted text is sent to Google&apos;s Gemini API for structured processing. Do not include personal contact details or ID numbers.
  </p>
);
