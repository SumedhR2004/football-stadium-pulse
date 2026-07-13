import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';

// Mock Recharts to avoid layout issues in JSDOM
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
  AreaChart: ({ children }) => <div data-testid="area-chart">{children}</div>,
  Area: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  Tooltip: () => <div />,
}));

describe('Stadium Pulse App Component Tests', () => {
  it('renders the branding title in the header', () => {
    render(<App />);
    expect(screen.getByText('STADIUM PULSE')).toBeInTheDocument();
    expect(screen.getByText('FIFA World Cup 2026 Operations')).toBeInTheDocument();
  });

  it('renders the Overview system landing by default', () => {
    render(<App />);
    expect(screen.getByText('GenAI Stadium Operations MVP')).toBeInTheDocument();
    expect(screen.getByText(/Launch Staff Dashboard/i)).toBeInTheDocument();
  });

  it('can navigate to the Staff View tab', () => {
    render(<App />);
    const staffTabButton = screen.getByRole('tab', { name: /staff operations view tab/i });
    fireEvent.click(staffTabButton);
    expect(screen.getByText('Live Gate Density Monitor')).toBeInTheDocument();
    expect(screen.getByText('AI Operations Alerts')).toBeInTheDocument();
  });

  it('can navigate to the Fan Assistant tab', () => {
    render(<App />);
    const fanTabButton = screen.getByRole('tab', { name: /fan assistant chat tab/i });
    fireEvent.click(fanTabButton);
    expect(screen.getByText('Multilingual Presets')).toBeInTheDocument();
    expect(screen.getByText('Knowledge Base Explorer')).toBeInTheDocument();
  });
});
