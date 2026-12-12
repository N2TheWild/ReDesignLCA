import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ValidationReport } from './ValidationReport';

// Images come from signed storage URLs; not needed to check the numbers.
vi.mock('./SignedImage', () => ({ SignedImage: () => null }));
vi.mock('recharts', async (orig) => {
  const actual = await orig<typeof import('recharts')>();
  return { ...actual, ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div style={{ width: 800, height: 400 }}>{children}</div> };
});

const totals = (gwp: number) => ({
  gwp, energy: gwp * 10, water: gwp / 2, toxicity: 0.001, processEnergy: 0, processGwp: 0,
  materialEnergy: gwp * 10, materialGwp: gwp, finishingGwp: 0, finishingEnergy: 0, finishingWater: 0, finishingToxicity: 0,
});
const eol = { landfillPercent: 50, incinerationPercent: 30, recycledPercent: 20 };
const tox = (level: 'Low' | 'Medium' | 'High', score: number) => ({ level, score, highMaterials: [], finishes: [] });

describe('Proof of Improvement', () => {
  it('includes the use phase: lighter materials but double the power reads as an increase', () => {
    render(
      <ValidationReport
        legacyTotals={totals(100)}
        proposedTotals={totals(60)}
        legacyLifeExpectancy={5}
        proposedLifeExpectancy={5}
        legacyToxicity={tox('High', 2.8)}
        proposedToxicity={tox('Low', 1.2)}
        legacyLifecycle={{ label: 'Legacy', embodied: { gwp: 100, energy: 1000, water: 50 }, usePhase: { powerWatts: 50, hoursPerDay: 10, gridIntensityId: 'world-avg' }, endOfLife: eol, lifeYears: 5, massKg: 10 }}
        proposedLifecycle={{ label: 'Redesign', embodied: { gwp: 60, energy: 600, water: 30 }, usePhase: { powerWatts: 100, hoursPerDay: 10, gridIntensityId: 'world-avg' }, endOfLife: eol, lifeYears: 5, massKg: 6 }}
      />,
    );
    expect(screen.getByText('Lifecycle Carbon')).toBeInTheDocument();
    expect(screen.getByText('Use phase (electricity over life)')).toBeInTheDocument();
    expect(screen.getAllByText(/per year of service/).length).toBeGreaterThan(0);
    // Carbon card shows an increase once the use phase counts.
    expect(document.body.textContent).toMatch(/Improvement Needed|increase/);
    // Toxicity is a relative level, never a CTUh number.
    expect(screen.getAllByText('High').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Low').length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/CTUh/);
  });

  it('says what is missing', () => {
    render(
      <ValidationReport
        legacyTotals={totals(100)}
        proposedTotals={totals(80)}
        legacyToxicity={tox('Medium', 2)}
        proposedToxicity={tox('Medium', 2)}
        legacyLifecycle={{ label: 'Legacy', embodied: { gwp: 100, energy: 1000, water: 50 }, usePhase: { powerWatts: 50, hoursPerDay: 10, gridIntensityId: 'world-avg' }, endOfLife: null, lifeYears: null, massKg: 10 }}
        proposedLifecycle={{ label: 'Redesign', embodied: { gwp: 80, energy: 800, water: 40 }, usePhase: null, endOfLife: null, lifeYears: null, massKg: 8 }}
      />,
    );
    expect(screen.getByText(/Legacy: use phase not counted/)).toBeInTheDocument();
    expect(screen.getByText(/Redesign: end of life not set/)).toBeInTheDocument();
    expect(screen.getByText(/Whole-life totals are compared/)).toBeInTheDocument();
  });
});
