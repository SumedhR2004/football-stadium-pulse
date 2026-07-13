import { describe, it, expect } from 'vitest';
import { getStatus, simulateTick, INITIAL_GATES, EVENT_PHASES } from '../utils/crowdSimulation';

describe('Crowd Simulation Utility', () => {
  describe('getStatus', () => {
    it('should return Critical for density >= 90', () => {
      expect(getStatus(90)).toBe('Critical');
      expect(getStatus(105)).toBe('Critical'); // Overflow case
    });

    it('should return Heavy for density between 70 and 89', () => {
      expect(getStatus(70)).toBe('Heavy');
      expect(getStatus(85)).toBe('Heavy');
    });

    it('should return Normal for density < 70', () => {
      expect(getStatus(69)).toBe('Normal');
      expect(getStatus(35)).toBe('Normal');
      expect(getStatus(0)).toBe('Normal'); // 0% edge case
    });

    it('should handle malformed input gracefully', () => {
      expect(getStatus('95')).toBe('Critical'); // Numeric string
      expect(getStatus('invalid')).toBe('Normal'); // Malformed non-numeric string
      expect(getStatus(null)).toBe('Normal'); // Null input
      expect(getStatus(-5)).toBe('Normal'); // Negative input
    });
  });

  describe('simulateTick', () => {
    it('should update gate metrics and keep a maximum of 10 history items', () => {
      const updatedGates = simulateTick(INITIAL_GATES, EVENT_PHASES.PRE_MATCH);
      expect(updatedGates).toHaveLength(INITIAL_GATES.length);
      
      updatedGates.forEach(g => {
        expect(g.history.length).toBeLessThanOrEqual(10);
        expect(typeof g.density).toBe('number');
        expect(g.density).toBeGreaterThanOrEqual(0); // 0% edge case bounds check
        expect(g.density).toBeLessThanOrEqual(105); // 105% overflow boundaries check
        expect(['Normal', 'Heavy', 'Critical']).toContain(g.status);
      });
    });

    it('should adapt to different event phases correctly', () => {
      const duringMatchGates = simulateTick(INITIAL_GATES, EVENT_PHASES.DURING_MATCH);
      const postMatchGates = simulateTick(INITIAL_GATES, EVENT_PHASES.POST_MATCH);
      
      const averagePostFlow = postMatchGates.reduce((acc, g) => acc + g.flowRate, 0) / postMatchGates.length;
      const averageDuringFlow = duringMatchGates.reduce((acc, g) => acc + g.flowRate, 0) / duringMatchGates.length;
      
      expect(averagePostFlow).toBeGreaterThan(averageDuringFlow);
    });

    it('should handle malformed list inputs and empty parameters safely', () => {
      // Test non-array input
      expect(simulateTick(null)).toEqual([]);
      expect(simulateTick(undefined)).toEqual([]);
      expect(simulateTick({})).toEqual([]);
      
      // Test malformed objects inside array list
      const malformedList = [
        { id: 'gate-test', capacity: 'invalid', currentCount: null, history: 'not-an-array' }
      ];
      
      const result = simulateTick(malformedList, EVENT_PHASES.PRE_MATCH);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('gate-test');
      expect(result[0].capacity).toBe(10000); // Standard fallback capacity
      expect(result[0].density).toBeDefined();
    });
  });
});
