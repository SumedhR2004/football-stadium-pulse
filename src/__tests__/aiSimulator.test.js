import { describe, it, expect } from 'vitest';
import { simulateAIResponse } from '../utils/aiSimulator';

describe('AI Simulation Utility', () => {
  it('should detect Spanish language and return Spanish reply', () => {
    const { reply, lang } = simulateAIResponse('¿Cómo llego a la puerta B o metro?');
    expect(lang).toBe('Spanish');
    expect(reply).toContain('Puerta B');
  });

  it('should detect German language and return German reply', () => {
    const { reply, lang } = simulateAIResponse('Wo ist der sensorisch Ruheraum?');
    expect(lang).toBe('German');
    expect(reply).toContain('Ruheraum');
  });

  it('should detect French language and return French reply', () => {
    const { reply, lang } = simulateAIResponse('Où sont les bagages consignes Porte C?');
    expect(lang).toBe('French');
    expect(reply).toContain('Porte C');
  });

  it('should default to English and answer general navigation queries', () => {
    const { reply, lang } = simulateAIResponse('Where is lost and found?');
    expect(lang).toBe('English');
    expect(reply).toContain('Lost and Found');
  });
});
