# Changelog

All notable changes to the Just Start project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Added
- Streaming instrumentation across SSE client/server and LangGraph nodes to trace workflow lifecycle events.
- Python streaming runner, SSE API route, `usePRDWorkflow`, wizard UI, and workflow components to deliver the PRD flow end-to-end.
- Gemini and Anthropic agent guides with refreshed agent inventory.
- Test documentation for Hours 1-2 with recorded results.
- PRD markdown rendering with GFM, safer download filenames, clipboard confirmation, and workflow error boundary/reset controls.
- UI layout + error instrumentation on `/prd/new` (runId `ui-pre-fix`) to capture hero/step truncation context.

### Updated
- Dev scripts separated: `npm run dev` now runs Next.js only; `npm run dev:all` runs Next.js + Convex + LangGraph.
- Documentation aligned to the single-page `/prd/new` flow and streaming bridge.
- UX polish for streaming flow: spinner on submit, friendlier stream errors, retry/start-over affordances.

### Fixed
- Landing CTA now uses a Next.js `Link` (asChild button) so navigation to `/prd/new` works even if client-side handlers are delayed.
- `/prd/new` now creates projects before streaming and persists final PRDs to Convex.
- Tailwind config adjusted for ESM to keep the dev server stable.
- LangGraph protobuf dependency conflict resolved by migrating from google-generativeai to langchain-google-genai SDK. All 5 node files refactored to use ChatGoogleGenerativeAI instead of GenerativeModel. LangGraph Studio now starts without errors.

### Verified
- `npm run build` succeeds; LangGraph workflow end-to-end tests generate complete PRDs.

### Earlier (Dec 6, 2024)
- Initial bootstrap: Next.js 15 + Tailwind + shadcn/ui, Convex schema and mutations, LangGraph state graph and five nodes.
