import { describe, it, expect } from 'vitest';
import { getStatus, simulateTick, INITIAL_GATES, EVENT_PHASES } from '../utils/crowdSimulation';

describe('Crowd Simulation Utility', () => {
  describe('getStatus', () => {
    it('should return Critical for density >= 90', () => {
      expect(getStatus(90)).toBe('Critical');
      expect(getStatus(95)).toBe('Critical');
    });

    it('should return Heavy for density between 70 and 89', () => {
      expect(getStatus(70)).toBe('Heavy');
      expect(getStatus(85)).toBe('Heavy');
    });

    it('should return Normal for density < 70', () => {
      expect(getStatus(69)).toBe('Normal');
      expect(getStatus(40)).toBe('Normal');
    });
  });

  describe('simulateTick', () => {
    it('should update gate metrics and keep a maximum of 10 history items', () => {
      const updatedGates = simulateTick(INITIAL_GATES, EVENT_PHASES.PRE_MATCH);
      expect(updatedGates).toHaveLength(INITIAL_GATES.length);
      
      // Check that history items shift but do not exceed 10 items
      updatedGates.forEach(g => {
        expect(g.history.length).toBeLessThanOrEqual(10);
        expect(typeof g.density).toBe('number');
        expect(['Normal', 'Heavy', 'Critical']).toContain(g.status);
      });
    });

    it('should adapt to different event phases correctly', () => {
      const duringMatchGates = simulateTick(INITIAL_GATES, EVENT_PHASES.DURING_MATCH);
      const postMatchGates = simulateTick(INITIAL_GATES, EVENT_PHASES.POST_MATCH);
      
      // Post-Match egress flow rate should generally be higher or exits prioritized
      const averagePostFlow = postMatchGates.reduce((acc, g) => acc + g.flowRate, 0) / postMatchGates.length;
      const averageDuringFlow = duringMatchGates.reduce((acc, g) => acc + g.flowRate, 0) / duringMatchGates.length;
      
      expect(averagePostFlow).toBeGreaterThan(averageDuringFlow);
    });
  });
});
