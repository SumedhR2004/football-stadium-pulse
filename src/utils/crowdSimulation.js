// Stadium Gates crowd density simulation for FIFA World Cup 2026

export const EVENT_PHASES = {
  PRE_MATCH: 'Pre-Match Arrival',
  DURING_MATCH: 'During Match',
  HALF_TIME: 'Half-Time Concessions',
  POST_MATCH: 'Post-Match Exit',
};

export const INITIAL_GATES = [
  {
    id: 'gate-a',
    name: 'Gate A (North Plaza)',
    zone: 'North Zone',
    capacity: 12000,
    currentCount: 4200,
    density: 35,
    flowRate: 120, // people per minute
    direction: 'Entering',
    status: 'Normal',
    history: [30, 31, 32, 33, 34, 35]
  },
  {
    id: 'gate-b',
    name: 'Gate B (East Concourse)',
    zone: 'East Zone',
    capacity: 15000,
    currentCount: 11250,
    density: 75,
    flowRate: 240,
    direction: 'Entering',
    status: 'Heavy',
    history: [60, 63, 68, 70, 72, 75]
  },
  {
    id: 'gate-c',
    name: 'Gate C (South Gate)',
    zone: 'South Zone',
    capacity: 10000,
    currentCount: 9200,
    density: 92,
    flowRate: 180,
    direction: 'Entering',
    status: 'Critical',
    history: [80, 82, 85, 88, 90, 92]
  },
  {
    id: 'gate-d',
    name: 'Gate D (West Entry)',
    zone: 'West Zone',
    capacity: 14000,
    currentCount: 3500,
    density: 25,
    flowRate: 65,
    direction: 'Entering',
    status: 'Normal',
    history: [20, 21, 22, 23, 24, 25]
  },
  {
    id: 'gate-e',
    name: 'Gate E (VIP & Media)',
    zone: 'West Premium',
    capacity: 5000,
    currentCount: 2100,
    density: 42,
    flowRate: 30,
    direction: 'Entering',
    status: 'Normal',
    history: [40, 40, 41, 41, 42, 42]
  },
  {
    id: 'gate-f',
    name: 'Gate F (Accessibility & Shuttles)',
    zone: 'South-East Zone',
    capacity: 6000,
    currentCount: 3600,
    density: 60,
    flowRate: 95,
    direction: 'Entering',
    status: 'Normal',
    history: [50, 52, 55, 57, 59, 60]
  }
];

export const getStatus = (density) => {
  const parsed = Number(density);
  if (isNaN(parsed) || parsed < 0) return 'Normal';
  if (parsed >= 90) return 'Critical';
  if (parsed >= 70) return 'Heavy';
  return 'Normal';
};

export const simulateTick = (prevGates, phase = EVENT_PHASES.PRE_MATCH) => {
  if (!Array.isArray(prevGates)) return [];
  return prevGates.map(gate => {
    if (!gate || typeof gate !== 'object' || !gate.id) return gate;
    
    const capacity = Number(gate.capacity) || 10000;
    const currentCount = Number(gate.currentCount) || 0;
    const history = Array.isArray(gate.history) ? gate.history : [];
    
    let deltaCount = 0;
    let newDirection = gate.direction || 'Entering';
    let baseFlow = Number(gate.flowRate) || 50;

    // Define simulation behaviors based on the event phase
    switch (phase) {
      case EVENT_PHASES.PRE_MATCH:
        newDirection = 'Entering';
        // High entrance flows, especially Gate B & C (main public transits)
        if (gate.id === 'gate-c') {
          // Gate C approaches critical density
          deltaCount = Math.floor(Math.random() * 200) - 30; // Tend upward
        } else if (gate.id === 'gate-b') {
          deltaCount = Math.floor(Math.random() * 150) - 20;
        } else {
          deltaCount = Math.floor(Math.random() * 100) - 20;
        }
        baseFlow = Math.max(40, baseFlow + Math.floor(Math.random() * 21) - 10);
        break;

      case EVENT_PHASES.DURING_MATCH:
        // Flow slows down, mostly stationary/minor entering
        newDirection = Math.random() > 0.8 ? 'Exiting' : 'Entering';
        deltaCount = Math.floor(Math.random() * 60) - 45; // slightly fluctuates down
        baseFlow = Math.max(10, Math.floor(baseFlow * 0.7) + Math.floor(Math.random() * 11) - 5);
        break;

      case EVENT_PHASES.HALF_TIME:
        // Mixed direction: fans moving out to concourses, some arriving/leaving seats
        newDirection = 'Mixed';
        if (gate.id === 'gate-d' || gate.id === 'gate-a') {
          // Concourse gate areas see spike
          deltaCount = Math.floor(Math.random() * 250) - 50;
        } else {
          deltaCount = Math.floor(Math.random() * 100) - 60;
        }
        baseFlow = Math.max(60, baseFlow + Math.floor(Math.random() * 31) - 10);
        break;

      case EVENT_PHASES.POST_MATCH:
        newDirection = 'Exiting';
        // All gates face major outbound pressure
        deltaCount = Math.floor(Math.random() * 300) - 50;
        if (currentCount >= capacity) {
          deltaCount = -Math.floor(Math.random() * 200); // clearing out
        }
        baseFlow = Math.max(150, baseFlow + Math.floor(Math.random() * 41) - 10);
        break;

      default:
        deltaCount = Math.floor(Math.random() * 50) - 25;
    }

    // Apply delta and clamp to capacity boundaries (allow 105% overflow max, min 0)
    let newCount = Math.max(0, Math.min(capacity * 1.05, currentCount + deltaCount));
    newCount = Math.round(newCount);
    const newDensity = Math.round((newCount / capacity) * 100);
    const newStatus = getStatus(newDensity);

    // Keep history at 10 items
    const newHistory = [...history.slice(-9), newDensity];

    return {
      ...gate,
      capacity,
      currentCount: newCount,
      density: newDensity,
      flowRate: Math.round(baseFlow),
      direction: newDirection,
      status: newStatus,
      history: newHistory
    };
  });
};
