import { GoogleGenerativeAI } from '@google/generative-ai';
import knowledgeBase from '../data/knowledgeBase.json';

// Initialize the Gemini API client
const getModel = (apiKey) => {
  if (!apiKey) {
    throw new Error('Gemini API key is required. Please set it in the header.');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
};

/**
 * Generates operational crowd flow alerts for stadium staff based on gate density metrics.
 * 
 * WHY:
 * 1. Crowd coordinators and volunteers need actionable directions, not raw telemetry. 
 *    This prompt transforms numerical metrics into plain-language physical redirects.
 * 2. Constraining the prompt ensures instructions are strictly limited to the gates that 
 *    are heavy/critical to prevent volunteers from receiving conflicting information.
 * 
 * @param {string} apiKey - Gemini API Key
 * @param {Array} gateData - Array of gate objects with density, status, etc.
 * @param {string} eventPhase - Current phase of the event (e.g. Pre-Match, Post-Match)
 * @returns {Promise<string>} Plain text operational alerts
 */
export async function generateOperationalAlerts(apiKey, gateData, eventPhase) {
  try {
    const model = getModel(apiKey);
    
    const gateSummaryString = gateData.map(gate => 
      `- ${gate.name} (${gate.zone}): Density ${gate.density}%, Flow Rate ${gate.flowRate} ppl/min, Direction: ${gate.direction}, Status: ${gate.status}`
    ).join('\n');

    const prompt = `You are the Lead Crowd Operations Coordinator for FIFA World Cup 2026 at Stadium 26.
Review the following current gate metrics and current event phase:

CURRENT EVENT PHASE: ${eventPhase}

CURRENT STADIUM GATE STATUS:
${gateSummaryString}

INSTRUCTIONS:
1. Identify gates with Heavy (density >= 70%) or Critical (density >= 90%) status.
2. Generate 2 to 3 action-oriented, professional, and clear operational instructions for stadium stewards and volunteers.
3. Suggest redirection strategies (e.g., if Gate C is bottlenecked, redirect incoming fans to Gate B or Gate D based on their location).
4. Be specific: mention gate names, zones, and clear actions. Keep it concise.
5. Format the output directly as a plain-language list of alerts (e.g., beginning with a red/orange/yellow circle emoji or "🚨"). Do not include introductory notes, markdown wrappers, or metadata. Just output the list of alerts.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating operational alerts:', error);
    throw error;
  }
}

/**
 * Answers a fan's question in their native language using the mock knowledge base.
 * 
 * WHY:
 * 1. Guest guidance is safety-critical. Grounding the LLM in the JSON knowledge base 
 *    context prevents hallucinations about gate locations, bag rules, or transport times.
 * 2. Multilingual visitors need immediate comfort in their native tongue. The prompt 
 *    enforces language matching to dynamically respond in the fan's input language.
 * 3. Scope constraints prevent the AI from answering general off-topic questions (e.g., 
 *    football match results, player trivia) to keep conversational resources clean.
 * 
 * @param {string} apiKey - Gemini API Key
 * @param {string} question - The fan's question
 * @param {Array} chatHistory - Previous messages in [{ role: 'user'|'model', text: string }] format
 * @returns {Promise<string>} Answer in the fan's input language
 */
export async function answerFanQuestion(apiKey, question, chatHistory = []) {
  try {
    const model = getModel(apiKey);

    const historyPrompt = chatHistory.length > 0 
      ? `CONVERSATION HISTORY:\n${chatHistory.map(m => `${m.role === 'user' ? 'Fan' : 'Assistant'}: ${m.text}`).join('\n')}\n`
      : '';

    const systemPrompt = `You are the Stadium Pulse Multilingual Fan Assistant for the FIFA World Cup 2026 at Stadium 26. 
Your goal is to help fans navigate the stadium, find accessibility facilities, and get transportation information.

STADIUM KNOWLEDGE BASE (CONTEXT):
${JSON.stringify(knowledgeBase, null, 2)}

CRITICAL COMPLIANCE RULES:
1. ANSWER LANGUAGE: You MUST identify the language the Fan used to write the current question and respond in that EXACT same language (e.g., English, Spanish, French, German, Arabic, Portuguese, Japanese, etc.). If they ask in Spanish, answer in Spanish. If they ask in English, answer in English.
2. ACCURACY: Base your answers ONLY on the provided Stadium Knowledge Base context. Do not invent directions, gate names, or rules.
3. SCOPE LIMIT: If a fan asks about tickets, player lists, match scores, or items outside of stadium navigation, accessibility, and transport, politely explain in their language that you can only answer questions related to navigation, accessibility, and transport, and recommend they visit the Guest Services desk at Gate B (Section 114).
4. TONE: Warm, welcoming, helpful, and concise (maximum 3-4 sentences).

${historyPrompt}
FAN QUESTION: ${question}

ASSISTANT RESPONSE (in the fan's language):`;

    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error answering fan question:', error);
    throw error;
  }
}
