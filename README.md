# CLOVER: an AI companion for perimenopause

**Team 7 · Women's Health Research Acceleration Challenge (WHRAC) 2026**
Nucleate PNW × Creative Destruction Lab × Anthropic (AI for Science)

CLOVER (Compassionate, Loving, Open, Versatile, Empowering, Reliable) is an AI companion for people navigating perimenopause, especially those who feel uncertain about their changing experiences, lack emotional or social support, or find it hard to talk about their needs with doctors and family.

CLOVER listens first (the CARE protocol: Connect, Affirm, Reflect & ask, Explore), gives plain-language information with an evidence label, helps users prepare for conversations with doctors and family, and connects them with women who have walked the same road. It is not a doctor or therapist and says so; red-flag symptoms and mental-health crises are escalated to professional and crisis resources.

## Links

Submission components, in the order of the WHRAC final package:

| Component | Link |
|---|---|
| 1. ▶️ **MVP or workflow** | [Try the CLOVER agent](https://claude.ai/artifact/6zf2oxCzDdzYCPzuT8CWyi) · this repo (README, example input/output, steps to run) |
| 2. 🎬 **Recorded demonstration** | [2–3 min video demo](https://youtu.be/ao5QqCHJhWw) |
| 3. 📄 **Project writeup** | [CLOVER Writeup (Google Doc)](https://docs.google.com/document/d/1w3vp3rXLHsis79_Q8onPOfoURZsFxPd8BCF0hPbBd_g/edit) |
| 4. 📊 **Pitch deck** | [Google Slides](https://docs.google.com/presentation/d/1vPhRnZyMG-yGJBeG3_bhYYO5wOBTjuZYC8L7be8hZSs/edit?usp=sharing) |

Supporting material: 🧪 [Agent test & evaluation (Google Drive folder)](https://drive.google.com/drive/folders/1PiAxWjsVy_m9y5ny-PpfJ8TNMOULyhtg?usp=drive_link) · baseline test code in [`baseline_test/`](baseline_test/)

## What's in this repo

This repository holds the **interactive app prototype**: a clickable React version of the CLOVER screens (Agent home and chat, Monthly Recap, Wisdom & Legacy, Together, Resources), with a scripted demo mode used for the pitch video. The conversational agent itself is the MVP linked above; its test cases and evaluation results are in the Agent test & evaluation folder.

## Quick start

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

### Demo controls

The app opens on the lock screen with CLOVER's proactive check-in.

| Key | Action |
|---|---|
| **Space** | Next step (types her line, taps the next chip, opens the suggested card, walks the feature flow) |
| **P** | Autoplay on / off |
| **R** | Restart the scenario |
| ← / → | Jump between screens |

**Scenarios A–F** (add `?scenario=B` to the URL, or pick in the side panel), one per user-input category:

- **A** Proactive check-in (Sophia, the main story)
- **B** Symptoms
- **C** Relief
- **D** Emotions & relationships
- **E** Finding people
- **F** Doctor visits

Only the opening chat differs between scenarios; the feature flows after a card are shared. Scripts live in `src/demo/scenarios.ts`.

## Disclaimer

CLOVER is a hackathon prototype. It does not provide medical advice, diagnosis or treatment. In the US, if you are in crisis, call or text **988**; for a medical emergency, call **911**.

---

# Prototype details

A clickable React version of the CLOVER app screens from the Figma file
"Prototypes" (`j8kKCyxvxAMHYZAKCpqTcz`, frame `1:1082` final screens + `18:319` agent chat flow).
It covers the four features on slides p25–p28: Monthly Recap, Wisdom & Legacy, Together, Resources,
plus the Agent home and chat.

## Run it (details)

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). The phone frame scales to fit the window.

- Jump to any screen with the dropdown on the right, or with the ← / → arrow keys.
- Link straight to a screen with a hash, e.g. `http://localhost:5173/#wisdom`.
- `?bare=1` renders only the 390×844 screen with no frame (for screenshots / screen recording).

## Pitch demo mode (scripted)

Opens on the lock screen with CLOVER's proactive check-in. The dark panel on the right is outside the phone, so a recording can crop it off.

- **Space**: next step (types her line, taps the next chip, opens the first suggested card, then walks the feature flow)
- **P**: autoplay on/off · **R**: restart the scenario · `?scenario=B` in the URL picks a scenario
- **Scenarios A–F**, one per user-input category on the feature map: A Proactive check-in (Sophia, the main story), B Symptoms, C Relief, D Emotions & relationships, E Finding people, F Doctor visits. Only the opening chat differs; the feature flows after a card are shared.
- Shared flows: Together · For you (matched stories → anonymous draft → Post anonymously), Wisdom (draft → "Draft saved to Wisdom › My Dear"), Resources, Monthly Recap ("Logged ✓" items; after "2 weeks later", replies to her question + the T68 note).
- Scripts live in `src/demo/scenarios.ts`. Story cards and replies are rewritten from the team's Reddit observation sheet.

## Demo path (follows the Figma prototype links)

1. **Home** (the flowers sway gently) → tap the chat box → **Chat**. CLOVER shows typing dots, then writes its greeting word by word.
2. Tap the empty chat box (or press Enter): the next scripted line from the demo video types itself into the box, letter by letter, and sends.
   CLOVER "thinks" for a moment, then streams its answer paragraph by paragraph. Do it twice to reach the three suggestion buttons.
   You can also type your own message; CLOVER replies with a gentle fallback.
3. Buttons: "Learn more about estrogen Fluctuation" and "Curate detailed therapy & relief resources" lead to **Resources**;
   "Check tonight's entry in Diary Notes" → "Read monthly recap" → **Monthly Recap** (4 pages, arrow button to go on),
   and its "Write what's on my mind" button leads to **My Dear** letters.
   Timing of the thinking / typing effect is in `T` at the top of `src/screens/Chat.tsx`.
   Related posts open **Together**, the trending talk opens **Weekly Talk**, and closing the last page goes to **Wisdom**.
4. **Wisdom** → "My Dear" → pick a template → **Writing** (the letter is editable) → done → **Share** sheet
   (pick an envelope, "Generate the link", "Save draft" goes back to Wisdom, X goes to Together).
5. **Together**: Me too / Hug toggle, Stories ↔ Weekly Talk tabs, open the Week 2 card → **poll** (tap to vote) and **fill in the blank** (type and send to add your answer).
6. **Resources** → first Family Talk Guide → **Article** (tap a conversation starter to mark it used).
7. The bottom tab bar works on every screen that has one.

## How it is built

- Vite + React + TypeScript, no UI library.
- `src/tokens/tokens.css`: Figma variables (Background `#fdf9f6`, Section `#f1e8e1`, Action `#f06131`,
  Paragraphs `#81776f`, Footnote `#348d50`, Surface `#d9d9d9`) plus the few raw colors used in the frames.
- `src/components/`: shared pieces (status bar, tab bar, chat input, recap header, link card, page header, search field…).
- `src/screens/`: one file per feature (Home, Chat, Recap, Wisdom, Together, Resources).
- `public/assets/`: images and icons exported from Figma (real assets, no placeholders).
- `reference/`: the Figma screenshot of each frame, used for the visual check.

## Fonts

The titles in Figma use **Reckless Standard M / Reckless Neue (trial)**, which can't be shipped on the web.
The prototype uses **Newsreader** as the closest free serif. If you have Reckless installed locally,
it is listed first in `--font-serif` and will be picked up automatically. Body text is **Manrope**
(same as Figma). iOS UI text uses the system SF Pro font.

## Visual check against Figma

```bash
npm run dev            # in one terminal
npx playwright install chromium   # first time only, if you don't have Google Chrome
npm run compare        # in another terminal
```

This renders each screen at 390×844, compares it pixel by pixel with `reference/*.png`, and writes
side-by-side images (Figma | prototype | diff) to `.compare/`. At hand-off, every screen differed from
Figma by 0.5–5.6% of pixels, mostly from the serif font substitution and text anti-aliasing.
