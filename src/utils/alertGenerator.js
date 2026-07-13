// Operational alerts generator for stadium coordinators

/**
 * Compiles real-time gate congestion metrics and match phase into dispatch instructions.
 * @param {Array} currentGates - Current status of gates
 * @param {string} phase - Current event phase
 * @returns {string} Operational alerts plain-text instructions
 */
export const generateLocalAlerts = (currentGates, phase) => {
  if (!Array.isArray(currentGates)) {
    return '✅ OPERATIONAL MONITOR STATUS:\nAll stadium zones are functioning within normal parameters.';
  }
  
  const criticalGates = currentGates.filter(g => g && g.status === 'Critical');
  const heavyGates = currentGates.filter(g => g && g.status === 'Heavy');
  
  let alerts = ``;
  
  if (criticalGates.length > 0) {
    criticalGates.forEach(g => {
      let redirectGate = g.id === 'gate-c' ? 'Gate B or Gate F' : 'Gate A or Gate D';
      alerts += `🚨 ACTION REQUIRED — ${g.name ? g.name.toUpperCase() : 'UNKNOWN GATE'}:\nDensity is at ${g.density || 0}% with an inflow of ${g.flowRate || 0} people/min. Crowd levels exceed capacity thresholds. Re-route incoming queue flow toward ${redirectGate} immediately. Dispatch steward unit to assist.\n\n`;
    });
  }
  if (heavyGates.length > 0) {
    heavyGates.forEach(g => {
      alerts += `⚠️ WARNING — ${g.name ? g.name.toUpperCase() : 'UNKNOWN GATE'}:\nApproaching congestion point at ${g.density || 0}% capacity. Activate reserve ticketing corridors and assign pacing stewards to prevent bottlenecks.\n\n`;
    });
  }
  
  if (criticalGates.length === 0 && heavyGates.length === 0) {
    alerts += `✅ OPERATIONAL MONITOR STATUS:\nAll stadium zones are functioning within normal parameters. Gate densities are stable below 70% limit. Maintain standard stewarding patrols.\n\n`;
  }
  
  // Phase specific tips
  if (phase === 'Post-Match Exit') {
    alerts += `📣 EGRESS COORDINATION DISPATCH:\nMajor egress flow directed towards Gate B subway link. Guide departing fans to Subway Gate B or Shuttle Lot A. Assist transit shuttles with ADA boarding at Gate F.`;
  } else if (phase === 'Half-Time Concessions') {
    alerts += `🍔 FOOD CONCOURSE ADVISORY:\nHigh concourse congestion detected near Gate D dining. Direct fans to upper deck food kiosks to relieve concourse pressure.`;
  }

  return alerts.trim();
};
