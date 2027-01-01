# General Machines assignment — Shreyansh Rajput

## 1. Live link

https://shreyansh018.github.io/fieldnote-bangkok-plot-feasibility/

## 2. Repo

https://github.com/shreyansh018/fieldnote-bangkok-plot-feasibility

## 3. One-pager

### 1. What I understood

I saw the problem as helping a real estate developer evaluate a plot before spending time and money on architectural planning. The developer needs to know which regulations apply, how much they can potentially build, and what the building could look like.

The 3D building was the easier part. The hard part was turning fragmented Bangkok planning regulations, including Thai-language documents, into constraints a person can understand and use.

I approached it as an early-stage feasibility tool that connects plot geometry, zoning calculations, road-access conditions and building concepts in one interactive experience. The assignment also asked for more than a visual prototype: realistic plot geometry, a real surrounding environment, multiple building concepts, transparent pass/fail checks and immediate updates when inputs change.

### 2. What I did, and why

I chose a sample plot in Sukhumvit 31, Watthana, Bangkok, and focused on the ย.10 high-density residential zone under the 2013 Bangkok Comprehensive Plan.

One of my first decisions was which planning framework to use. The fourth revision of Bangkok's comprehensive plan was still going through review after the public inspection period in November 2026, so I used the 2013 plan as the legal baseline and did not treat the draft as enforceable.

I developed three concepts on the same plot so the developer could compare different approaches:

The courtyard concept is a balanced mid-rise layout with a more open internal arrangement.
The slim-plate concept has a narrower footprint and explores a different balance between floor count and open space.
The tower concept has a compact footprint and goes higher.

I also separated regulatory screening from actual legal approval. The tool shows its assumptions, limitations and failed checks, and does not present indicative calculations as guaranteed construction permission.

### 3. Technical decisions, and why

Stack. I used React, Vite and TypeScript because I needed a responsive application, predictable state management and reliable calculations on a tight deadline.

Maps and 3D context. I used MapLibre GL JS with OpenFreeMap and OpenStreetMap-derived data to place the plot among real buildings and roads without depending on a paid map API.

Plot geometry. I used GeoJSON for editable plot boundaries and Turf.js negative buffering to calculate an indicative inward buildable envelope. This works with non-rectangular polygons. For the current high-rise massing study I used a uniform 6 m buffer, which is an approximation and not a parcel-specific statutory setback.

Regulatory calculations. I translated the relevant zoning and building provisions into application logic, including FAR, open-space requirements, permeable-area assumptions and road-access checks. Each concept's GFA is a percentage of the FAR ceiling, and its footprint is GFA divided by the proposed number of floors, which keeps the floor-area numbers consistent.

Research. I referred to the Bangkok Comprehensive Plan B.E. 2556 (2013), Ministerial Regulation No. 33 and Ministerial Regulation No. 55. Working out how road width, building access, frontage and clearances affected feasibility was one of the most research-heavy parts of the assignment.

Performance and deployment. Everything runs on a single interactive map. It updates GeoJSON and application state without reloading the page, and saves user inputs in browser local storage. I deployed it through GitHub Pages. The production bundle is about 404 kB gzipped, and the app runs directly in a browser.

### 4. What's still wrong, and what I'd do next

I consider the current version a useful screening tool, but I would not claim full regulatory accuracy in these areas:

The sample zone is predefined. The app does not yet identify the legally applicable zoning for every parcel.
The uniform 6 m setback is an approximation. Actual setbacks need to be calculated separately for each plot edge and building condition.
Road width and frontage are currently user assumptions. Road continuity, fire access and other parcel-specific conditions need further verification.
Open space and permeability are indicative area checks, not complete statutory compliance validations.
The app needs more testing against surveyed parcel boundaries, official zoning data and qualified local planning interpretation.

Next, I would integrate official parcel-level zoning data, calculate setbacks per boundary edge, improve road and access geometry, strengthen the validation engine and split the bundle so it loads faster.

My main takeaway is that a tool like this should make its assumptions as visible as its results. A convincing-looking building is not useful if nobody can explain the feasibility calculations behind it.

## 4. Transcripts

### What the AI missed and how I caught it

During early research, I noticed the AI was suggesting setback and road-access rules that sounded reasonable but weren't properly supported by the regulations. I went back to the original Thai-language documents, including MR33 and MR55, and checked the clauses, road-width thresholds and frontage requirements myself.

I also found that the GFA, floor count and footprint in the AI-generated building concepts did not match mathematically. I corrected the calculation logic so the numbers reconciled across all three. AI can speed up research and implementation, but I still need to check legal sources, assumptions and numbers independently.

### Transcript links

Initial MCP connection, assignment understanding and first research session: [Transcript 1](https://github.com/shreyansh018/fieldnote-bangkok-plot-feasibility/blob/main/submission/transcript-raw.md)
Bangkok regulations research and technical planning: (same continuous raw session as Transcript 1 — see link above)
Research validation and implementation planning: (same continuous raw session as Transcript 1 — see link above)

## 5. Your setup

### 1. What tools, models and agents do you use day to day, and for what?

I mainly use OpenCode and ChatGPT. OpenCode is my main AI-assisted coding environment, where I explore codebases, build features, debug and work with coding agents. I use ChatGPT for technical research, learning unfamiliar concepts, comparing approaches, reviewing logic and challenging assumptions.

I have used the OpenAI and Gemini APIs to build AI-powered applications and experiment with LLM integrations. In my agentic RAG project, I used Groq and Portkey for model access and the LLM gateway, and LangGraph, Qdrant and NeMo Guardrails for agent workflows, retrieval and guardrails.

I also use VS Code, Git and GitHub for development, version control and deployment.

### 2. How do you run them?

I break larger tasks into small, well-defined pieces instead of asking one agent to build everything. I usually keep research, implementation, debugging and validation separate, use focused agent sessions for independent tasks, and record important technical decisions and assumptions in the codebase.

I track changes with Git and rely on local runs and browser testing to check that the generated code actually works. For this assignment, I also worked with the provided MCP application server and treated the assignment requirements as the source of truth.

### 3. Roughly how many tokens, or how much money, do you spend a month?

I don't keep a combined token count across providers, so I'd rather give actual spend than an unreliable token estimate. I spend about ₹[INSERT YOUR ACTUAL MONTHLY RANGE] a month on AI tools and APIs.

### 4. What's the most ambitious thing you've built mostly with AI? Add a link. Where did the AI break?

One of my most ambitious AI-assisted projects is Fieldnote, the Bangkok Plot Feasibility app I built for this assignment. It combines regulatory research, geospatial calculations, interactive mapping and 3D building massing in one browser-based tool.

Code: https://github.com/shreyansh018/fieldnote-bangkok-plot-feasibility

AI was especially useful for speeding up implementation and exploring unfamiliar technologies. It struggled with precise regulatory interpretation and mathematical consistency. Some answers sounded technically convincing without being grounded in fact, so I checked the original regulations, corrected assumptions and validated the calculations myself. Knowing when not to trust the output mattered as much as getting the code written.

### 5. How do you get up to speed on a codebase or domain you've never seen?

I start with the problem and the expected outcome before writing anything. Then I explore the codebase, understand its architecture, identify important dependencies and run it locally.

In an unfamiliar domain, I start with primary documents and reliable sources, using AI to help interpret terminology and find areas to research. I then build something small to test my understanding before expanding it, check assumptions and edge cases, and document key technical decisions.

This assignment is a good example. In a limited time, I had to go from unfamiliar Thai building regulations to geospatial calculations and interactive 3D visualisation.

### 6. Have you worked with 3D, vision, diffusion, local or open-source models? Say what you did.

My strongest hands-on experience is in software engineering and AI-powered applications, particularly LLM integrations, agent workflows and RAG systems.

This assignment gave me practical experience with 3D geospatial visualisation using MapLibre, GeoJSON, polygon geometry and interactive building massing. In my RAG experiments, I have worked with open-source components and models, including Groq-hosted models, Qdrant and LangGraph.

I have not yet built or fine-tuned a production diffusion or computer-vision model, or trained models on dedicated GPUs. I'd like to explore that further, and I'd rather be clear about what I have actually built while showing I can learn new technical areas quickly.

## 6. Your best project

Enterprise Agentic RAG

Technology: Python, LangGraph, LangChain, Groq API, Qdrant Cloud, Gemini Embeddings, NVIDIA NeMo Guardrails, FastAPI, Streamlit, LangSmith and RAGAS.

Project link: https://github.com/shreyansh018/Enterprise-RAG-Application

I built an Agentic RAG application that answers questions from uploaded documents using multi-step reasoning and context-aware retrieval.

LangGraph manages query planning, conversational routing and persistent conversation memory. I implemented document ingestion and semantic search with Qdrant Cloud and Gemini embeddings, and used FlashRank reranking to improve retrieval relevance.

I also added NVIDIA NeMo Guardrails to identify off-topic queries, jailbreak attempts and prompt injection. Portkey routes LLM requests through primary and fallback Groq configurations.

The app has a FastAPI backend and a Streamlit interface, and supports PDF, HTML, TXT, DOCX and PPTX documents. For observability and evaluation I used Pydantic Logfire, LangSmith and RAGAS, and tested the system on 100 queries through manual and automated evaluation.

My contribution: I worked on the implementation end to end, including agent workflow design, document ingestion, retrieval pipelines, guardrails, API integration, conversation memory and evaluation. I used AI tools to speed up development and debugging, and I was responsible for the architecture, integration and validation of the system.

## 7. About you

### Who I am

I'm a Computer Science graduate with 1.5 years of full-time experience as an Associate Software Engineer at Forbes Technologies, plus a six-month internship. I worked on backend performance, product experimentation and data processing. I improved API performance by 85% and increased affiliate product engagement by 40% through more than 70 A/B experiments.

I'm now pursuing a PGDM in Analytics at SOIL School of Business Design, Gurgaon, while continuing to explore AI engineering and applied technology.

I enjoy working in unfamiliar domains, using AI agents to solve problems faster, and owning projects from the first idea to a deployed product. I'm especially interested in places where engineering, AI research and real business problems meet.

### Enterprise Agentic RAG

Technology: Python, LangGraph, LangChain, Groq API, Qdrant Cloud, Gemini Embeddings, NVIDIA NeMo Guardrails, FastAPI, Streamlit, LangSmith and RAGAS.

Project link: https://github.com/shreyansh018/Enterprise-RAG-Application

I built an Agentic RAG application that answers questions from uploaded documents using multi-step reasoning and context-aware retrieval.

LangGraph manages query planning, conversational routing and persistent conversation memory. I implemented document ingestion and semantic search with Qdrant Cloud and Gemini embeddings, and added FlashRank reranking to improve retrieval relevance.

NVIDIA NeMo Guardrails identifies off-topic queries, jailbreak attempts and prompt injection, and Portkey routes LLM requests through primary and fallback Groq configurations. The app has a FastAPI backend and a Streamlit interface, and supports PDF, HTML, TXT, DOCX and PPTX files. I set up observability and evaluation with Pydantic Logfire, LangSmith and RAGAS, and tested the system on 100 queries through manual and automated evaluation.

I worked on the implementation end to end, including agent workflow design, ingestion, retrieval, guardrails, API integration, conversation memory and evaluation. I used AI tools to speed up development and debugging, and I was responsible for the architecture, integration and validation.

### Links

- Résumé: https://drive.google.com/file/d/1jtFImN5O8BJGEYB1elHsMne3Bjj2A24B/view?usp=sharing
- LinkedIn: https://www.linkedin.com/in/shreyansh-rajput-121525190/
- GitHub: https://github.com/shreyansh018
