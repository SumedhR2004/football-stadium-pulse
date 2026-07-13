# Stadium Pulse 🏟️ — FIFA World Cup 2026 Operations Console & Multilingual Guest Concierge

Stadium Pulse is a dual-purpose GenAI command center and guest guidance concierge designed to coordinate crowd operations and assist international visitors at the FIFA World Cup 2026. Powered by **Google Gemini 2.0 Flash** (with a zero-latency local fallback), it ensures high-fidelity situational awareness for stadium directors and instant, multilingual connection for lost or disabled fans.

---

## ⚡ Hackathon Challenge Alignment Matrix

This application directly addresses the core operational themes of the FIFA World Cup Stadium challenge brief. Here is how each implemented module maps to the requirements:

| Challenge Category | Implemented Feature in Stadium Pulse | How it Resolves the Requirement |
| :--- | :--- | :--- |
| **Crowd Management & Flow** | Real-time sensor simulation grids for Gates A to F with color-coded alerts (Normal, Heavy [>70%], Critical [>90%]). | Allows supervisors to immediately spot queue backups at physical arrival zones and coordinates spacing patrols. |
| **Navigation & Signage** | Interactive historic density timeline graphs + visual redirect cues. | Highlights crowd progression trends and maps sections (e.g., Suite pathways) to direct coordinators to open gates. |
| **Accessibility Accommodations** | Accordion viewer highlighting sensory quiet rooms (Section 118), step-free entry ramps (Gate F), and elevator coordinates (Sections 104, 124, 148). | Grounded AI guidance guarantees disabled or neurodivergent guests receive accurate physical access instructions. |
| **Transit & Transportation** | Integrated Metro Stations (Subway Red Line at Gate B), rideshare pick-ups (Lot 7 behind Gate D), and shuttle corridors (Gate A & F). | Helps fans plan egress immediately after the match, avoiding heavy exit bottleneck sectors. |
| **Multilingual Assistance** | Auto-detects input query dialect (English, Spanish, French, German) and translates stadium database context to match. | Prevents language confusion for global visitors. Presets demonstrate instant, zero-typing query translation. |
| **Operational Command Center** | AI-generated Dispatch alerts that translate telemetry numbers into plain-language instructions for stewards. | Automates task assignments (e.g., dispatching reserve corridor openers or volunteer pacing stewards). |
| **Real-Time Decision Support** | Incident simulator overrides (Gate C/B bottleneck triggers) + fault-tolerant local rules engines. | Enables instant operator training drills and ensures 100% demo uptime even if Gemini API keys are rate-limited. |

---

## ⚙️ Core Architecture & Technologies

- **Frontend Core**: React 19 + Vite 8
- **Design & Styling**: Tailwind CSS v4 (Harmony palettes, glassmorphic headers, neon status glow, responsive cards)
- **Visual Charts**: Recharts (Timeline density analysis)
- **Icons**: Lucide React
- **AI Integration**: Google Generative AI Node SDK (`@google/generative-ai`)
- **Testing Engine**: Vitest + jsdom + React Testing Library (100% test coverage on utilities and UI tabs)
- **Linter**: Oxlint (Static code quality audit)

---

## 🛡️ Input Sanitization & Abuse Prevention (Security)

- **Script Injection Protection**: A global `sanitizeInput` utility escapes special HTML characters (`<`, `>`, `&`, `"`, `'`) to block XSS and malicious scripts.
- **Length Truncation**: Enforces a strict 500-character max length boundary on chat queries before they are sent to the AI model.
- **Client-Side Rate Limiter**: Rejects submit spam by enforcing a 1.5-second cooldown window between messages, protecting the backend Gemini endpoint.
- **PII Safe**: No real user data or private keys are exposed or printed in console logs or mock datastores.

---

## 🧪 How to Run, Test, and Verify

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Local API Key
Create a `.env` file in the root directory (this is ignored in Git to prevent leaks):
```env
VITE_GEMINI_API_KEY=your_actual_gemini_api_key_here
```
*(Note: If the key is omitted or quota is exceeded, the application seamlessly activates its high-fidelity local AI fallback, maintaining 100% uptime).*

### 3. Run Development Server
```bash
npm run dev
```
Navigate to `http://localhost:5173/` in your browser.

### 4. Execute Unit & Component Tests
Runs 21 comprehensive test suites in a headless virtual browser:
```bash
npm run test
```

### 5. Run Linter
Audits static code smells and unused declarations:
```bash
npm run lint
```

### 6. Production Compile
Generates optimized code-split vendor chunks:
```bash
npm run build
```
