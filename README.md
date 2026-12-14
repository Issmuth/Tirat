# Tirat

AI voice role-play training for hotel and hospitality staff.

A trainee talks through a realistic guest scenario, such as a check-in or an angry guest, with an AI voice agent playing the guest. When the call ends, a set of LLM agents grades the conversation against the hotel's own standard operating procedures (SOPs) and gives turn-by-turn feedback.

Built by Team Blitz at the ALX Hospitality Hackathon 2026, where it won 2nd place.

## How it works

1. **Pick a trainee and a scenario.** Managers keep a staff directory and a scenario library, and can write their own scenarios.
2. **Role-play by voice.** An ElevenLabs conversational agent plays the guest in real time. The camera can capture a few frames for a posture and eye-contact check.
3. **Grade against the hotel's SOPs.** The scenario's SOP is pulled from Supabase and injected into the prompt, so grading follows the property's own rules rather than generic advice. Three Gemini 2.5 Flash agents then review the transcript:
   - **Judge:** checks each SOP item and marks it passed or missed.
   - **Coach:** scores active listening, tone matching and problem resolution from 0 to 10.
   - **Lead assessor:** merges both reports, adds the visual check when frames are available, and returns a grade, a verdict and turn-by-turn notes as structured JSON.
4. **Review progress.** Session reports, staff profiles and a team dashboard show grades, weakest skills and top performers over time. Each session's recording can be played back.

## Tech stack

- Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- ElevenLabs Conversational AI for the voice agent, transcripts and recordings
- Google Gemini 2.5 Flash for evaluation, using JSON-mode output
- Supabase (Postgres) for staff, scenarios, SOPs and evaluations

## Project structure

| Path | What it holds |
| --- | --- |
| `app/page.tsx` | Team dashboard |
| `app/session/` | Scenario picker and the live voice session |
| `app/evaluate/`, `app/report/` | Evaluation flow and session reports |
| `app/library/`, `app/sops/`, `app/staff/` | Scenario library, SOP dictionary, staff directory |
| `app/api/evaluate/` | The Judge, Coach and lead assessor pipeline |
| `app/api/agent/token/` | Signed URL for the ElevenLabs agent |
| `app/api/conversations/[id]/audio/` | Streams a session's recording |
| `setup_sops.sql` | Creates and seeds the SOP table |

## Run locally

Prerequisites: Node.js, a Supabase project, an ElevenLabs conversational agent and a Gemini API key.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   GEMINI_API_KEY=your-gemini-api-key
   ELEVENLABS_API_KEY=your-elevenlabs-api-key
   AGENT_ID=your-elevenlabs-agent-id
   ```

3. Run `setup_sops.sql` in the Supabase SQL editor to create the SOP table with sample procedures. The app also reads `employees`, `scenarios` and `evaluations` tables.

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Then open http://localhost:3000.
