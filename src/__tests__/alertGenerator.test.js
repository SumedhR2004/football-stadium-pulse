import { describe, it, expect } from 'vitest';
import { generateLocalAlerts } from '../utils/alertGenerator';

describe('Alert Generator Utility', () => {
  const normalGates = [
    { id: 'gate-a', name: 'Gate A', status: 'Normal', density: 30, flowRate: 40 },
    { id: 'gate-b', name: 'Gate B', status: 'Normal', density: 50, flowRate: 80 }
  ];

  const heavyGates = [
    { id: 'gate-a', name: 'Gate A', status: 'Normal', density: 30, flowRate: 40 },
    { id: 'gate-b', name: 'Gate B', status: 'Heavy', density: 75, flowRate: 150 }
  ];

  const criticalGates = [
    { id: 'gate-c', name: 'Gate C', status: 'Critical', density: 95, flowRate: 220 }
  ];

  it('produces no alerts and shows status ok when all gates are normal density', () => {
    const alerts = generateLocalAlerts(normalGates, 'During Match');
    expect(alerts).toContain('✅ OPERATIONAL MONITOR STATUS');
    expect(alerts).not.toContain('🚨 ACTION REQUIRED');
    expect(alerts).not.toContain('⚠️ WARNING');
  });

  it('produces warning alerts when gate density is heavy', () => {
    const alerts = generateLocalAlerts(heavyGates, 'During Match');
    expect(alerts).toContain('⚠️ WARNING — GATE B');
    expect(alerts).not.toContain('🚨 ACTION REQUIRED');
  });

  it('produces critical action alerts when gate density is critical', () => {
    const alerts = generateLocalAlerts(criticalGates, 'During Match');
    expect(alerts).toContain('🚨 ACTION REQUIRED — GATE C');
    expect(alerts).toContain('Re-route incoming queue flow');
  });

  it('includes phase-specific egress dispatch instructions post match', () => {
    const alerts = generateLocalAlerts(normalGates, 'Post-Match Exit');
    expect(alerts).toContain('📣 EGRESS COORDINATION DISPATCH');
    expect(alerts).toContain('Subway Gate B');
  });

  it('includes phase-specific concession spike advisories at halftime', () => {
    const alerts = generateLocalAlerts(normalGates, 'Half-Time Concessions');
    expect(alerts).toContain('🍔 FOOD CONCOURSE ADVISORY');
    expect(alerts).toContain('dining');
  });

  it('returns default status message if gate data is invalid', () => {
    expect(generateLocalAlerts(null, 'During Match')).toContain('All stadium zones are functioning within normal parameters');
    expect(generateLocalAlerts([], 'During Match')).toContain('All stadium zones are functioning within normal parameters');
  });
});
