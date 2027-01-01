# General Machines assignment — Shreyansh Rajput

> Draft prepared in the workspace. Replace every `TODO (yours)` before making
> the public doc. Parts 3, 5 and 7 must be in the candidate's own words.

## 1. Live link

https://shreyansh018.github.io/fieldnote-bangkok-plot-feasibility/
(Deployed from the `gh-pages` branch; build verified locally with
`npm run build`, and the live page checked 2027-01-01.)

## 2. Repo

https://github.com/shreyansh018/fieldnote-bangkok-plot-feasibility

## 3. One-pager

### 1. What you understood
TODO (yours). Factual anchors you may use: brief asks for one Bangkok zone done
properly — arbitrary plot shapes drawn on a real 3D site, live rule changes,
≥2 fitting designs with pass/fail checklists. Chosen scope: Sukhumvit 31,
Watthana; zone ย.10 (high-density residential) under the 2013 comprehensive
plan, because the plan revision was still a draft.

### 2. What you did, and why
TODO (yours). Factual anchors: researched the 2013 plan text (FAR 8:1, OSR 4%,
50% of open space permeable), MR33 high-rise road access (10 m / 18 m by GFA,
12 m frontage) and MR55/68 boundary clearances from Thai primary sources;
built draw-on-map parcel editing, live FAR/OSR/road checks, a Turf inward-buffer
buildable envelope, and three massing concepts (courtyard, slim plate, tower)
in a real OpenStreetMap 3D context.

### 3. Technical decisions, and why
TODO (yours). Factual anchors: React + Vite + TypeScript; MapLibre GL with
OpenFreeMap Liberty style and OSM 3D buildings; Turf buffer for the envelope;
concept GFA as fractions of the FAR ceiling with plate = GFA ÷ floors;
browser local-storage persistence; production bundle ~404 kB gzip (MapLibre
worker chunk noted as a follow-up optimisation).

### 4. What's still wrong, and what you'd do next
TODO (yours). Honest list to work from: no parcel-level zoning lookup (zone is
assumed for the sample site); setback envelope is a uniform buffer, not a
per-edge permit plan; OSR/permeable checks are area screens, not legal
validation; road width/frontage are user assumptions, continuity and fire
access unverified; ±3.2 m/floor height is illustrative; lint (Oxlint) blocked
locally by Windows application control.

## 4. Transcripts

Note TODO (yours): what did the AI miss, and how did you know it was missing?
What made you catch it, and how did you research it?

- Raw transcript of the first session (assignment start, research, planning):
  https://github.com/shreyansh018/fieldnote-bangkok-plot-feasibility/blob/main/submission/transcript-raw.md
  (exported from the session record; the server access key is redacted).
  Add 1–2 further early sessions if you have them.

## 5. Your setup

TODO (yours) — six short answers with real tools and numbers:
1. Tools/models/agents used day to day, and for what:
2. How you run them (parallel sessions, rules files, skills, MCP, automations):
3. Rough monthly token spend or AI spend:
4. Most ambitious thing built mostly with AI (link) + where the AI broke:
5. How you get up to speed on an unseen codebase/domain:
6. Experience with 3D / vision / diffusion / local or open-source models:

## 6. Your best project

TODO (yours): one link to the most complete project you owned end to end, plus
one line on which parts were yours.

## 7. About you

TODO (yours):
- Who you are (a few lines, past → now):
- Links: résumé https://drive.google.com/file/d/1jtFImN5O8BJGEYB1elHsMne3Bjj2A24B/view?usp=sharing,
  LinkedIn https://www.linkedin.com/in/shreyansh-rajput-121525190/,
  GitHub https://github.com/shreyansh018, portfolio/personal site TODO (if any):
- Other projects you want us to see: TODO
- Anything else (optional): TODO
