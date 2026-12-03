# Why This Word — Developer Onboarding

Welcome to the **Why This Word** project! We're excited to have you on board. This document is designed to help you understand the project's goals, architecture, and how to get started contributing quickly.

---

## 1. Project Overview

**Why This Word** is a quiet, scholarly reading companion for the Greek New Testament (and eventually, the Hebrew Old Testament). Instead of offering direct interlinear decoding or dogmatic commentary, it is built around a single question: **Why did the author choose this word, and not a nearby alternative?**

### The Core Philosophy

- **Contrastive Semantics:** We focus on the nuances between synonyms. What changes if a different word is swapped in?
- **Academic & Hedged Tone:** We avoid absolute theological declarations (e.g., "this proves that"). Instead, we use hedged language like "may suggest," "often associated with," or "could tilt."
- **Focus on the Text:** The app is a quiet, beautiful reading environment, heavily inspired by print aesthetics (using fonts like GFS Didot and EB Garamond).

---

## 2. Technology Stack

We use a modern, high-performance web stack:

- **Framework:** [TanStack Start](https://tanstack.com/router/v1/docs/start/overview) (React, Router, Query, SSR)
- **Styling:** Tailwind CSS v4 (CSS-first configuration)
- **UI Primitives:** Radix UI via shadcn/ui
- **Icons:** Lucide React
- **Build/Deployment:** Vite + Wrangler (Cloudflare Pages adapter)
- **Package Manager:** [Bun](https://bun.sh/) (Recommended) or npm

---

## 3. Local Setup & Quick Start

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) and [Bun](https://bun.sh/) installed.

### Installation

Clone the repository, then install dependencies:

```bash
bun install
```

### Running the Development Server

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application in the browser.

### Formatting & Linting

We enforce code quality using ESLint and Prettier. Run these before submitting PRs:

```bash
npm run lint
npm run format
```

---

## 4. Architecture & Key Directories

Here is a map of the important directories in the `src/` folder:

- `src/components/`: UI components.
  - `ui/`: Reusable shadcn/ui Radix primitives.
  - `verse-reader.tsx`: The interactive text reader.
  - `word-analysis-panel.tsx`: The dictionary & contrastive side-panel.
- `src/hooks/`: Custom React hooks (theme management, search history).
- `src/lib/`: Core utilities and data handling.
  - `corpus/`: Data structures, mock datasets, and type definitions (`types.ts`).
- `src/routes/`: TanStack Router page routing layout.
- `src/styles.css`: Tailwind CSS v4 stylesheet, containing our CSS variables for light/dark mode and fonts.
- `src/main.ts` & `src/server.ts`: Client and server entry points.

---

## 5. Understanding the Data Model

Familiarize yourself with the core data contracts found in `src/lib/corpus/types.ts`. Currently, the app works with:

- **`GreekToken`** (moving towards `CorpusToken`): Individual word representations with morphology and glosses.
- **`Verse`**: Multi-token containers with matching English text.
- **`Passage`**: Multi-verse Scripture blocks.
- **`WordAnalysis`**: Contrastive-semantics data package including:
  - `neighbours`: Curated synonyms with overlap, distinction, usage, and implications.
  - `examples`: Real-world Koine Greek usage examples.

_(Note: While the full 66-book biblical text is integrated and loaded dynamically from `src/lib/corpus/data/`, the curated contrastive semantic analysis data is currently a small mock dataset in `src/lib/corpus/mock/analyses.ts`. Generating analysis on-demand via the Gemini API is part of our upcoming roadmap.)_

---

## 6. Where We Are & Where We're Going

The project has successfully integrated the full 66-book original language text, loaded dynamically. However, curated semantic analyses are limited to a handful of words.

### Key Upcoming Phases:

1. **Corpus Optimization & Morphology Decoding:** Improving dynamic JSON chapter loading and translating raw parsing abbreviations (e.g. `V-PAI-3S`) to human-readable strings.
2. **LLM-Augmented Semantics:** Using the Gemini API to dynamically generate contrastive semantics for words on-the-fly when curated data isn't available.
3. **UI/UX Enhancements:** Adding visual cues for curated words, reader customization panels (font sizes, interlinear toggles), and audio pronunciation.
4. **Old Testament Support:** Introducing Right-to-Left (RTL) rendering, Hebrew/Aramaic parsing, and generalized schemas.
5. **User Accounts & Study Features:** Firebase Auth, bookmarking, and highlighting.

> For a deep dive into these phases, please read [roadmap.md](./roadmap.md) and [implementation-plan.md](./implementation-plan.md).

---

## 7. Next Steps for You

1. **Spin up the app:** Run `bun dev` and click around the passages to see how the TanStack router syncs URL state (`?w=token-id`) with the selected word.
2. **Read the Docs:** Skim through [AGENTS.md](../AGENTS.md), [roadmap.md](./roadmap.md), and [implementation-plan.md](./implementation-plan.md) to get the full context of what we are building.
3. **Pick an Issue:** Check the project board or chat with the team to pick up your first task (e.g., generalizing a component, adding a new UI primitive, or working on the AI synthesis pipeline).

Welcome to the team!
