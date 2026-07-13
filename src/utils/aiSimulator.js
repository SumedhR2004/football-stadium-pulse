// Local high-fidelity AI responder rules engine for offline/fallback execution

export const simulateAIResponse = (text) => {
  const textLower = text.toLowerCase();
  let lang = 'English';
  
  // 1. Language Detection
  if (textLower.includes('puerta') || textLower.includes('dónde') || textLower.includes('donde') || textLower.includes('gracias') || textLower.includes('metro') || textLower.includes('baño') || textLower.includes('estacionamiento')) {
    lang = 'Spanish';
  } else if (textLower.includes('wo ') || textLower.includes('bahnhof') || textLower.includes('ruheraum') || textLower.includes('danke') || textLower.includes('u-bahn') || textLower.includes('eingang')) {
    lang = 'German';
  } else if (textLower.includes('oui ') || textLower.includes('bagages') || textLower.includes('merci') || textLower.includes('covoiturage') || textLower.includes('entrée') || textLower.includes('se trouve')) {
    lang = 'French';
  }

  // 2. Knowledge Base Query Mapping
  let reply = '';
  if (lang === 'Spanish') {
    if (textLower.includes('puerta b') || textLower.includes('metro') || textLower.includes('estación') || textLower.includes('estacion')) {
      reply = `¡Hola! Para llegar a la estación de metro Metropolis (Línea 1 - Red Line), salga por la Puerta B (East Concourse Gate). La estación se encuentra a solo 5 minutos a pie. La tarifa es gratuita presentando su entrada del partido de la Copa del Mundo.`;
    } else if (textLower.includes('ruheraum') || textLower.includes('silencio') || textLower.includes('sensorial') || textLower.includes('calma')) {
      reply = `La sala sensorial de tranquilidad (Sensory Quiet Room) está ubicada detrás de la Sección 118 en el corredor inferior. Cuenta con aislamiento acústico, luces bajas y mantas de peso para los aficionados que necesiten un descanso del ruido.`;
    } else if (textLower.includes('silla') || textLower.includes('discapacitado') || textLower.includes('accesible') || textLower.includes('ruedas')) {
      reply = `La Puerta F (Gate F) es la entrada de accesibilidad dedicada con acceso sin escalones optimizado para sillas de ruedas. Cuenta con servicio de préstamo de sillas de ruedas y personal de asistencia de ADA en el mostrador principal.`;
    } else if (textLower.includes('bolsa') || textLower.includes('mochila') || textLower.includes('maleta')) {
      reply = `Solo se permiten bolsas transparentes de menos de 12x6x12 pulgadas (30x15x30 cm). Las mochilas y bolsos grandes están prohibidos. Hay casilleros de almacenamiento gratuitos disponibles cerca de la Puerta C.`;
    } else if (textLower.includes('comida') || textLower.includes('comer') || textLower.includes('vegano') || textLower.includes('vegetariano') || textLower.includes('alergia')) {
      reply = `Encontrará opciones vegetarianas, veganas y sin gluten en 'Concourse D Dining' (Puerta D). Los vendedores de comida Halal certificada están en la Sección 120, y la comida Kosher en la Sección 142.`;
    } else {
      reply = `¡Hola! Con gusto le ayudo a navegar el Estadio 26. Basado en nuestra base de datos, puedo darle indicaciones sobre las puertas (Puerta A a F), accesibilidad (rampas en Puerta F, ascensores en Sección 104) y transporte (metro en Puerta B, Uber en Lote 7). ¿Qué desea buscar?`;
    }
  } else if (lang === 'German') {
    if (textLower.includes('metro') || textLower.includes('bahnhof') || textLower.includes('u-bahn') || textLower.includes('zug')) {
      reply = `Hallo! Die Metropolis U-Bahn-Station (Rote Linie 1) is nur 5 Gehminuten von Tor B (East Concourse Gate) entfernt. Nach dem Spiel fahren die Züge alle 3 Minuten. Die Fahrt ist mit Ihrem WM-Ticket kostenlos.`;
    } else if (textLower.includes('ruheraum') || textLower.includes('sensorisch') || textLower.includes('stille') || textLower.includes('leise')) {
      reply = `Der reizarme Ruheraum (Sensory Quiet Room) befindet sich hinter Abschnitt 118 auf dem unteren Concourse. Er ist schallisoliert, gedimmt beleuchtet und bietet gewichtete Decken für sensorische Pausen.`;
    } else if (textLower.includes('rollstuhl') || textLower.includes('barrierefrei') || textLower.includes('behinderung')) {
      reply = `Tor F (Gate F) ist unser barrierefreier Spezialeingang mit stufenlosem Zugang für Rollstuhlfahrer. Dort gibt es einen ADA-Concierge-Service und einen kostenlosen Rollstuhlverleih.`;
    } else if (textLower.includes('tasche') || textLower.includes('rucksack') || textLower.includes('gepäck')) {
      reply = `Es sind nur durchsichtige Taschen unter 30x15x30 cm erlaubt. Rucksäcke sind verboten. Kostenlose Aufbewahrungsschließfächer finden Sie in der Nähe von Tor C.`;
    } else {
      reply = `Hallo! Ich helfe Ihnen gerne bei der Orientierung im Stadion 26. Ich kann Ihnen Auskunft über die Tore A-F, Barrierefreiheit (Aufzüge bei Abschnitte 104/124) und Transport (Shuttles an Tor A, Taxis an Lot 7) geben. Wie kann ich helfen?`;
    }
  } else if (lang === 'French') {
    if (textLower.includes('metro') || textLower.includes('gare') || textLower.includes('station') || textLower.includes('train')) {
      reply = `Bonjour ! La station de métro Metropolis (Ligne 1 - Ligne Rouge) se trouve à 5 minutes à pied de la Porte B (East Concourse). Les rames circulent toutes les 3 minutes après le match, et l'accès est gratuit avec votre billet de match.`;
    } else if (textLower.includes('quiet') || textLower.includes('sensorial') || textLower.includes('silence') || textLower.includes('calme')) {
      reply = `La salle sensorielle (Sensory Quiet Room) est située derrière la Section 118. Elle est insonorisée, dotée d'une lumière tamisée et de couvertures lestées pour les personnes sensibles au bruit.`;
    } else if (textLower.includes('fauteuil') || textLower.includes('roulant') || textLower.includes('accessible') || textLower.includes('handicap')) {
      reply = `La Porte F (Gate F) propose un accès de plain-pied sans marche optimisé pour les fauteuils roulants. Un comptoir d'assistance ADA et un service de prêt de fauteuils y sont disponibles.`;
    } else if (textLower.includes('sac') || textLower.includes('sac à dos') || textLower.includes('bagage')) {
      reply = `Seuls les sacs transparents de moins de 30x15x30 cm sont autorisés. Les sacs à dos sont interdits. Des consignes à bagages gratuites sont installées près de la Porte C.`;
    } else {
      reply = `Bonjour ! Je suis ravi de vous guider au Stade 26. Je peux vous renseigner sur les Portes A à F, l'accessibilité (ascenseurs aux Sections 104, 124, 148) et les transports (navettes Porte A, Uber au parking Lot 7). Quelle est votre question ?`;
    }
  } else {
    // English
    if (textLower.includes('gate a') || textLower.includes('section 120') || textLower.includes('how do i get')) {
      reply = `To navigate to Section 120 from Gate A (North Plaza), walk clockwise along the lower concourse. Pass Section 112, and Section 120 will be on your left, next to the East Concourse dietary vendors. It is about a 3-minute walk.`;
    } else if (textLower.includes('metro') || textLower.includes('subway') || textLower.includes('train') || textLower.includes('transit')) {
      reply = `The Metropolis Subway Station (Red Line 1) is a 5-minute walk from Gate B. Trains arrive every 3 minutes after the match. Transit is free when you show your official FIFA World Cup match ticket.`;
    } else if (textLower.includes('quiet') || textLower.includes('sensory') || textLower.includes('calm') || textLower.includes('noise')) {
      reply = `Our Sensory Quiet Room is located behind Section 118 on the lower concourse. It is fully soundproofed with dim lighting and sensory equipment to assist guests who need a break from high crowd noise.`;
    } else if (textLower.includes('wheelchair') || textLower.includes('accessible') || textLower.includes('ada') || textLower.includes('elevator') || textLower.includes('ramp')) {
      reply = `Gate F is our designated step-free entry for wheelchair users. Elevators are located at Sections 104 (East), 124 (South), and 148 (West). Wheelchair loans are available at the ADA desk at Gate F.`;
    } else if (textLower.includes('bag') || textLower.includes('backpack') || textLower.includes('purse') || textLower.includes('lockers')) {
      reply = `Only clear plastic, vinyl, or PVC bags smaller than 12x6x12 inches are permitted inside the stadium. Backpacks are prohibited. Free bag storage lockers are located outside Gate C.`;
    } else if (textLower.includes('food') || textLower.includes('eat') || textLower.includes('vegan') || textLower.includes('halal') || textLower.includes('kosher') || textLower.includes('dietary')) {
      reply = `Dietary options (gluten-free, vegan) are concentrated at Concourse D Dining (Gate D). Halal-certified vendors operate at Section 120 (East Concourse) and Kosher vendors at Section 142 (South Concourse).`;
    } else if (textLower.includes('lost') || textLower.includes('found') || textLower.includes('item')) {
      reply = `Lost and Found is situated at the main Guest Services desk near Gate B (Section 114). You can report items or inquire about lost property with any stadium steward.`;
    } else {
      reply = `Welcome to Stadium 26 support. I can guide you on gate details (Gates A to F), accessibility (sensory room at Section 118, ramps at Gate F), transport (subway near Gate B, rideshare lot 7 near Gate D), and stadium policies. What can I help you find?`;
    }
  }

  return { reply, lang };
};
