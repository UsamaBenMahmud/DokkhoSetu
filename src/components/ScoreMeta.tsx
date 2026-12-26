import React from 'react';

interface ScoreMetaProps {
  formula: string;
  requirementCount: number;
  label?: string;
}

export const ScoreMeta: React.FC<ScoreMetaProps> = ({
  formula,
  requirementCount,
  label = 'requirement',
}) => (
  <div className="mt-2 space-y-1 text-sm text-[#475569]">
    <p>
      <span className="font-medium text-[#0B1424]">Formula: </span>
      <span className="formula-mono text-[14px]">{formula}</span>
    </p>
    <p>
      Calculated from <span className="font-medium text-[#0B1424] tabular-nums">{requirementCount}</span>{' '}
      {label}
      {requirementCount === 1 ? '' : 's'}. Measures overlap with this demo data, not programme quality or employability.
    </p>
  </div>
);
