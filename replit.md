# Vibe Coding Platform

## Overview
An OSS multi-agent AI app builder that uses a 4-phase pipeline of 25+ specialized AI agents to generate world-class web applications from natural language prompts.

## Architecture
- **Monorepo**: `apps/vibe-coding-platform/` (pnpm workspace)
- **Framework**: Next.js 16 with Turbopack, running on port 5000
- **AI Gateway**: Vercel AI SDK with custom gateway routing

## Agent Pipeline (4 Phases)

### Phase 1 — Prompt Analysis
- Single agent analyzes user prompt, classifies aesthetics, generates brief
- Model: Claude Sonnet (default EXECUTION_MODEL)

### Phase 2 — Research (3 agents)
- Competitor research, trend research, user psychology
- Model: Claude Sonnet (EXECUTION_MODEL)

### Phase 3 — Design Decisions (13 agents, ALL on Google Gemini 3 Flash)
- typography, colorSystem, density, icon, image, video, atmosphere, animation, structure, microinteraction, statesTransitions, accessibility, synthesisValidator
- 6 agents output `npmPackages` arrays: icon, image, video, atmosphere, animation, microinteraction
- `collectDependencies()` aggregates all Phase 3 npm packages for pre-installation
- Structure agent can select from component libraries (HeroUI v3, Mantine, MUI, Chakra, Ant Design, etc.)

### Phase 4 — Code Generation (14-step pipeline)
- Steps 1-5: Foundation (Haiku 4.5) — tokens, layout, atmosphere, typography, icons
- Steps 6-10: Components (Haiku 4.5) — primitives, microinteractions, composites, media, animations
- Steps 11-14: Polish (Sonnet 4.6) — accessibility, visual quality, critic, integration
- Component coders import from selected library (HeroUI, Mantine, etc.) or build from Radix + Tailwind

## Key Files
- `ai/constants.ts` — Model enum (GoogleGemini3Flash added), AGENT_MODELS mapping
- `ai/agents/types.ts` — All Zod schemas (npmPackageSchema added to 6 schemas)
- `ai/agents/pipeline.ts` — Pipeline orchestration, collectDependencies(), buildPhase4Spec()
- `ai/agents/phase4/coding-agents.ts` — 14-step coding pipeline with world-class prompts
- `ai/constraints.ts` — Massively expanded dependency whitelist (150+ packages)
- `ai/gateway.ts` — Model routing (gateway auto-routes unrecognized IDs like Gemini 3 Flash)
- `app/api/chat/route.ts` — API route with Phase 4 bootstrap + dep injection

## npm Package Flow
Phase 3 agents → `npmPackages: [{name, reason}]` → `collectDependencies()` → "AGENT-SELECTED DEPENDENCIES" in Phase 4 spec → included in package.json by coding agents

## Supported Component Libraries (whitelist)
- **HeroUI v3**: `@heroui/react` + 30+ individual component packages (`@heroui/button`, `@heroui/modal`, etc.)
- **Mantine**: `@mantine/core`, `@mantine/hooks`, `@mantine/form`, `@mantine/dates`, `@mantine/notifications`, and 8+ more
- **MUI**: `@mui/material`, `@mui/icons-material`, `@mui/lab`, `@mui/x-data-grid`, `@mui/x-date-pickers`
- **Chakra UI**: `@chakra-ui/react`, `@chakra-ui/next-js`, `@chakra-ui/icons`
- **Ant Design**: `antd`, `@ant-design/icons`, `@ant-design/cssinjs`
- **Radix UI**: 25+ individual primitives (`@radix-ui/react-dialog`, etc.)
- **Others**: Flowbite React, DaisyUI, Tremor, PrimeReact, React Spectrum

## Expanded Whitelist Categories
- **UI Libraries**: HeroUI, Mantine, MUI, Chakra, Ant Design, Radix, Flowbite, DaisyUI, Tremor, PrimeReact
- **Animation**: framer-motion, gsap, @gsap/react, three.js ecosystem, lottie, theatre.js
- **Data/Charts**: recharts, chart.js, d3, nivo, ag-grid, react-data-grid
- **Utilities**: react-use, usehooks-ts, react-intersection-observer, react-countup, react-fast-marquee, react-wrap-balancer
- **DnD/Virtual**: @hello-pangea/dnd, react-beautiful-dnd, react-virtuoso, react-window
- **Carousel/Slider**: embla-carousel, swiper, keen-slider, splide
