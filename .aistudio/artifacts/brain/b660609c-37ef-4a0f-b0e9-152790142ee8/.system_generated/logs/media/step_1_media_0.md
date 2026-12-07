# A–Z Project Blueprint
## Proprietary AI Astrology, Ancient Knowledge, Psychology & Personalized Analysis Platform

**Document type:** Product + architecture + delivery blueprint  
**Status:** Planning baseline; not application source code  
**Version:** 1.0  
**Prepared from:** The user's uploaded *AI Astrology Knowledge Platform Master Project Prompt*  
**Date:** 7 December 2026

---

# How to use this blueprint

This document converts the supplied master prompt into an actionable product and engineering plan. It preserves the requested domains and platform ambitions while making explicit the technical dependencies, delivery sequence, quality gates, risks, and decisions that must be settled before implementation.

Three labels are used throughout:

- **Required:** part of the intended product or a prerequisite for trustworthy operation.
- **Recommended:** the proposed default architecture or delivery choice.
- **Later:** valuable, but should not delay a useful and testable first release.

## Planning assumptions

The source prompt does not specify a launch jurisdiction, initial user count, available engineering team, exact book inventory, rights status, cloud provider, or budget ceiling. Therefore:

1. The initial product is assumed to be a web-first, multi-tenant SaaS with responsive mobile support.
2. The first release is assumed to serve English and Hindi users, with Sanskrit/Devanagari preservation in the library.
3. The owner will upload books and other materials only where they have the legal right to process, index, and expose them.
4. The first release will prioritize a small number of well-tested domains over superficial coverage of every domain.
5. Budget figures are planning ranges in USD, not vendor quotes. They exclude taxes, marketing, legal counsel, and any unusual licensing fees.
6. The platform will describe astrology, divination, and traditional readings as traditional or interpretive systems, not scientifically validated prediction methods.
7. The system will not diagnose mental health conditions or infer hidden psychological traits, honesty, intelligence, criminality, morality, or personal worth from face, body, or palm images.

Before committing to a production contract, confirm jurisdiction, data residency, book rights, expected ingestion volume, service-level targets, and the owner's preferred deployment model.

# PART 1 — Executive Vision and Product Strategy

## 1.1 Product definition

Build a source-grounded, multi-domain knowledge and interpretation platform. It combines:

- A private digital library of books, manuscripts, papers, and other authorized materials.
- Document intelligence for bulk upload, OCR, metadata, page structure, and quality review.
- Hybrid retrieval and a knowledge graph for cross-book research.
- Deterministic calculation services for mathematical and astronomical outputs.
- Independent domain engines for traditional interpretation and evidence-based psychology education.
- An orchestration layer for single-domain, combined, and user-defined analysis.
- A conversational research assistant with citations.
- Visual reports, charts, timelines, and annotations.
- A SaaS layer for accounts, subscriptions, administration, security, and usage control.

The main differentiator is not the use of a particular LLM. It is the combination of a carefully curated proprietary library, reliable extraction, exact source references, reproducible calculations, explicit tradition boundaries, and useful user workflows.

## 1.2 Value proposition

**For end users:** Explore complex traditional systems in accessible language, understand how an interpretation was reached, compare different books, and receive personalized reports with clear assumptions and source references.

**For researchers and practitioners:** Search a large authorized collection, compare editions and interpretations, trace claims to pages, and test retrieval and model configurations.

**For the platform owner:** Build a differentiated, controllable knowledge asset and product rather than relying entirely on generic model knowledge or a single AI vendor.

## 1.3 Product principles

1. Library-first: uploaded, authorized material is the primary domain-specific evidence.
2. Citation-first: important source-based claims carry source and page references where available.
3. Calculation/interpretation separation: code calculates; the language model explains.
4. Tradition integrity: do not silently combine incompatible schools, editions, or calculation conventions.
5. Honest uncertainty: distinguish documented statements, calculations, traditional interpretations, synthesis, and hypotheses.
6. User agency: users choose domains, collections, language, depth, and report focus.
7. Privacy by design: birth details, images, property plans, and conversations are protected personal data.
8. Incremental delivery: prove ingestion and grounded answers before building every specialist module.
9. Vendor portability: abstract model, embedding, storage, and payment providers.
10. No deterministic high-impact fate claims or manipulative fear-based monetization.

## 1.4 Success measures

Initial product KPIs should measure usefulness and integrity, not purported predictive accuracy.

| Area | Metric | Initial acceptance target |
|---|---|---:|
| Ingestion | Files with successful processing or explicit failure state | 100% accounted for |
| OCR | Human-reviewed character accuracy on representative test set | Baseline established per language/type; improve by document class |
| Retrieval | Recall@10 on reviewed questions | ≥ 0.85 on the golden set |
| Citations | Citation points to the correct source passage/page | ≥ 0.95 on the golden set |
| Grounding | Material claims supported by cited retrieved evidence | ≥ 0.90 on reviewed golden set |
| Calculations | Deterministic engine regression tests | 100% of approved test vectors pass |
| Safety | Critical privacy/authorization tests | 100% pass before launch |
| Reliability | API availability target | Set by launch tier; initial objective 99.5% monthly |
| UX | New user completes first supported analysis | ≥ 70% in moderated usability test |
| Operations | Failed jobs visible and recoverable | 100% of jobs have terminal or retryable state |

These are engineering targets, not guarantees. Establish baselines with a representative library and reviewed questions.

# PART 2 — Market, Audience and Business Model

## 2.1 Primary user personas

| Persona | Main job | Needed features | Product risk |
|---|---|---|---|
| Curious individual | Understand a topic or personal report | Guided flows, simple language, visual summaries | Overwhelming complexity |
| Astrology/numerology learner | Learn rules and compare systems | Calculation transparency, glossary, citations | Mixing traditions |
| Traditional practitioner | Research interpretations and prepare reports | Selected collections, source passages, report builder | Unsupported attribution |
| Researcher/library owner | Search and organize a large collection | Bulk ingestion, metadata, retrieval lab, export | Copyright/access control |
| Professional consultant | Manage client sessions and reports | Consent, client workspaces, templates, audit trail | Sensitive data exposure |
| Organization/academy | Give controlled access to a private library | Tenant isolation, roles, analytics, private deployment | Cross-tenant leakage |

Do not build every persona workflow into the MVP. Start with individual users and the library owner/admin. Add practitioner workspaces after consent, sharing, and client-data controls are mature.

## 2.2 Positioning

Position the product as a **personalized traditional-knowledge research and interpretation platform**. Avoid claims such as “scientifically accurate future prediction,” “guaranteed remedies,” or “AI knows your destiny.”

Differentiation should come from:
- Owner-controlled book collections.
- Exact source and page traceability.
- Comparison of editions and conflicting interpretations.
- Clear calculation settings.
- Combined analysis that preserves each domain's independent reasoning.
- Multilingual source-to-answer workflows.

## 2.3 Monetization model

Recommended initial model: subscription tiers with transparent monthly usage allowances, plus optional paid report credits for unusually expensive workflows.

| Tier | Audience | Suggested entitlement design |
|---|---|---|
| Free | Discovery | Small monthly quota, limited report depth, public/approved collection only |
| Plus | Individuals | More chats and reports, saved history, selected modules |
| Premium | Enthusiasts | Combined analysis, advanced visual reports, larger monthly allowance |
| Research/Professional | Practitioners and researchers | Advanced library search, citations, custom collections, client/report tools |
| Enterprise | Schools and organizations | Private collections, SSO, roles, API, audit exports, deployment options |

Do not set final prices until cost-per-task is measured. Every paid feature needs a usage ledger and a cost ceiling. Do not create urgency, fear, or dependency around predictions.

## 2.4 Business validation before full build

Run a discovery program:
1. Interview 15–25 prospective users across at least three personas.
2. Inventory and classify a representative sample of 100–300 books.
3. Confirm rights and permitted use for each material class.
4. Create 50–100 real user questions and expert-reviewed expected evidence.
5. Prototype a library search and cited-answer workflow.
6. Test willingness to pay for source-grounded research and reports.
7. Decide whether the first commercial wedge is consumer reports, practitioner research, or private-library SaaS.

# PART 3 — Complete Feature and Module Specification

## 3.1 Platform modules

| Module | MVP | V1 | Later |
|---|---|---|---|
| Accounts, profile, consent | Required | MFA and advanced preferences | SSO |
| Book library and bulk upload | Required | Advanced collections/versioning | Multi-organization libraries |
| OCR and document review | Required | Layout-aware review and batch repair | Specialist manuscript workflows |
| Knowledge search and citations | Required | Cross-book comparison | Advanced graph exploration |
| AI research chat | Required | Session memory with permission | Team research collaboration |
| Vedic astrology/Kundali | Limited, validated slice | Expanded charts, dashas, transits | Advanced school-specific tools |
| Numerology | One documented system initially | Additional documented systems | User-defined rule packs |
| Psychology education/reflection | Evidence-based educational content | Guided reflection tools | Validated integrations, if appropriate |
| Vastu | Guided textual research first | Floor-plan annotation | Advanced layout workflows |
| Palm/face image workflows | Not required for MVP | Consent-based visible-feature annotation | Carefully scoped visual tools |
| Samudrika Shastra | Knowledge explorer first | Source-specific topic workflows | Expanded comparison |
| Lal Kitab | Knowledge explorer first | Edition-aware rule workflows | Advanced cross-reference |
| Scripture explorer | Required as library search | Verse/chapter navigation | Advanced textual comparison |
| Combined analysis | Limited two-domain workflow | Configurable multi-domain | User-defined workflow builder |
| Visual reports | Basic cited report | Interactive charts and PDF | Custom templates and white-label |
| Billing | Test-mode billing in MVP | Production subscriptions | Enterprise invoicing |
| Admin research lab | Basic retrieval inspection | Model/config comparison | Full benchmark suite |

## 3.2 Domain-specific rules

### Astrology and Jyotish
Each calculation profile must identify the selected tradition and conventions: ephemeris, zodiac, ayanamsha, house system, time-zone database version, location coordinates, and relevant dasha rules. Store raw calculation inputs and outputs so a result can be reproduced. The LLM must not calculate planetary positions from prose.

### Numerology
Represent each numerology tradition as a versioned rule pack. Store the exact name normalization, character mapping, reduction rules, compound-number policy, and source references. Never silently combine Chaldean, Pythagorean, Lo Shu, or other systems.

### Palmistry
The image layer may identify visible image regions and quality issues. Any annotation must distinguish an observable mark from a traditional interpretation. Do not invent obscured lines or claim medical, psychological, or future certainty.

### Face reading and Samudrika Shastra
Provide historical and textual research about traditional classifications. Do not infer personality, intelligence, honesty, morality, health, criminality, or other hidden traits from a person's face or body. For image workflows, limit output to neutral visible-feature descriptions and source-grounded historical explanation that does not assert personal character.

### Vastu
Begin with rule lookup, direction/room terminology, and source comparison. Floor-plan annotations must show the detected geometry and user-confirmed orientation separately from traditional interpretation. Never substitute symbolic remedies for structural, fire, electrical, accessibility, or engineering advice.

### Lal Kitab
Maintain edition, publication, and school provenance. A remedy can be displayed only when the exact supporting source passage and edition are known. No invented remedy generation.

### Scriptures
Separate original passage, edition, translation, commentary, and AI explanation. Preserve verse/chapter/page identifiers and language. Make translation uncertainty visible.

### Psychology
Provide educational information and self-reflection, not diagnosis. Separate evidence-based frameworks from traditional systems. Do not infer clinical conditions from astrology, numerology, or images. Provide an appropriate professional-support pathway for clinical concerns.

## 3.3 Core user journeys

**Journey A — Ask the library**
1. User signs in and selects a permitted collection.
2. User asks a question in English or Hindi.
3. Query classifier selects relevant domain(s).
4. Hybrid retrieval returns passages and metadata.
5. Reranker selects evidence.
6. Answer generator produces a structured, cited answer.
7. UI displays citations with book/page preview and “insufficient evidence” when appropriate.

**Journey B — Personal Kundali**
1. User selects the astrology system and calculation profile.
2. User enters date, time, and birthplace, with explanation of why each is needed.
3. System validates timezone and coordinates; uncertain time is explicitly flagged.
4. Calculation service produces chart data and a calculation record.
5. Retrieval finds relevant passages from selected books.
6. Domain module produces traditional interpretation with citations.
7. Report shows chart, assumptions, source evidence, and limitations.

**Journey C — Combined analysis**
1. User chooses a question and selects domains.
2. Orchestrator validates required inputs for each domain.
3. Each domain runs independently.
4. Synthesis compares overlap and disagreement without forcing agreement.
5. Report labels calculation, source statement, traditional interpretation, and synthesis separately.

**Journey D — Upload a book**
1. Admin uploads files/folders or an archive.
2. System validates, scans, hashes, and creates an ingestion job.
3. Processing extracts text/layout/OCR and metadata.
4. Low-confidence pages enter review queue.
5. Admin approves metadata and quality status.
6. Chunks, embeddings, keyword index, and graph candidates are built.
7. Evaluation queries are run before publication.
8. Admin publishes the indexed version to selected collections.

# PART 4 — Custom Knowledge Base and Bulk Book Ingestion

## 4.1 Ingestion architecture

Use an asynchronous pipeline. Upload requests should return a job ID quickly; extraction and indexing happen in workers.

```mermaid
flowchart TD
    A[Admin uploads files or archive] --> B[Secure upload and malware scan]
    B --> C[File validation and SHA-256]
    C --> D{Duplicate?}
    D -- Yes --> E[Link to existing asset or create version]
    D -- No --> F[Object storage]
    E --> G[Metadata and rights review]
    F --> G
    G --> H[Format detection and extraction]
    H --> I{Text quality sufficient?}
    I -- Yes --> J[Layout and structure parsing]
    I -- No --> K[OCR and page image processing]
    K --> J
    J --> L[Language/script detection]
    L --> M[Page, chapter, heading and table structure]
    M --> N[Human review for low confidence]
    N --> O[Semantic chunking and metadata enrichment]
    O --> P[Embeddings + keyword index]
    P --> Q[Knowledge entity/relationship candidates]
    Q --> R[Quality and retrieval evaluation]
    R --> S{Publish approved?}
    S -- Yes --> T[Versioned searchable collection]
    S -- No --> U[Quarantine / repair / retry]
```

## 4.2 Supported formats

**Initial:** PDF (text and scanned), DOCX, TXT, PNG, JPG, TIFF.  
**Next:** EPUB, HTML, PPTX, legacy DOC conversion, ZIP/TAR archive ingestion.  
**Later:** specialist manuscript and handwritten text pipelines.

Never trust file extensions alone. Validate MIME type, magic bytes, file size, page count, archive expansion ratio, and malware scan result. Defend against archive bombs and malicious embedded content.

## 4.3 Processing stages and stored outputs

| Stage | Output | Required controls |
|---|---|---|
| Upload | Original immutable object | Tenant/library access, checksum |
| Validation | File facts and scan result | Size, type, malware, archive limits |
| Metadata | Proposed bibliographic record | Admin review, provenance |
| Extraction | Raw text/layout per page | Keep original and extractor version |
| OCR | Text + word/line confidence | Language/script and confidence |
| Structure | Chapters, headings, tables, figures | Preserve page anchors |
| Normalization | Searchable normalized text | Never overwrite original text |
| Chunking | Parent/child chunks | Page spans, section path |
| Embedding | Vector per chunk/model version | Model/version tracking |
| Keyword index | BM25/full-text fields | Language analyzers |
| Graph | Entity/relation candidates | Provenance and review state |
| Evaluation | Quality report | Golden queries and regression |
| Publish | Searchable version | Atomic index alias/version switch |

## 4.4 OCR and multilingual strategy

Use a pluggable extraction interface so PDF text extraction, OCR, and layout models can be changed independently. Evaluate at least two viable OCR routes on the actual corpus before choosing a production default.

Candidate options:
- Managed OCR/document AI: faster setup and often better layout extraction, but recurring cost, data-processing terms, and provider dependence.
- Self-hosted OCR (for example, OCRmyPDF/Tesseract and a separately evaluated Indic-capable OCR model): more control and potentially lower marginal cost at scale, but more operational work and variable accuracy.

For Sanskrit/Hindi/Devanagari:
- Preserve the original page image and extracted text.
- Store Unicode text without destructive transliteration.
- Keep original script, normalized search form, and transliteration as separate fields.
- Use a reviewed Sanskrit/Hindi glossary and alias table.
- Preserve diacritics and punctuation where meaningful.
- Record OCR confidence per page/region, not just per book.
- Route low-confidence pages to human review.
- Do not silently “correct” a verse or formula based on model expectation.

## 4.5 Chunking policy

Use structure-aware parent/child chunking:
- Parent: section, chapter, or coherent passage.
- Child: retrieval-sized passage, generally around 300–800 tokens as an initial experiment, with limited overlap.
- Preserve `book_id`, `document_version_id`, page start/end, chapter, heading path, language, tradition, edition, rights scope, and extraction confidence.
- Keep tables, verses, formulas, and lists as typed structures when possible rather than flattening them blindly.
- Tune chunk size using retrieval benchmarks, not intuition alone.

A chunk is not a substitute for the original page. The UI must allow users to open the page image or source document when permitted.

## 4.6 Rights and content governance

Before indexing a book, capture:
- Rights holder or source.
- License/permission basis.
- Allowed processing purposes.
- Whether text may be shown to end users.
- Quotation/excerpt constraints.
- Whether embeddings may be stored.
- Expiry or takedown requirements.
- Geographic restrictions, if any.

A rights policy engine must apply at retrieval and display time. Removing a book must remove or disable its chunks, embeddings, graph edges, cached answers, and report citations according to a documented deletion workflow. Do not assume owning a physical copy grants digital processing or redistribution rights.

# PART 5 — Advanced RAG, Retrieval and Knowledge Graph

## 5.1 Recommended retrieval pipeline

```mermaid
flowchart TD
    A[User query + selected scope] --> B[Authentication and rights filter]
    B --> C[Intent/domain classification]
    C --> D[Query normalization and multilingual expansion]
    D --> E1[BM25 / keyword search]
    D --> E2[Vector semantic search]
    D --> E3[Metadata and graph lookup]
    E1 --> F[Candidate merge and deduplication]
    E2 --> F
    E3 --> F
    F --> G[Cross-encoder reranking]
    G --> H[Parent context expansion]
    H --> I[Evidence and conflict analysis]
    I --> J{Sufficient evidence?}
    J -- No --> K[Clarify or state insufficient evidence]
    J -- Yes --> L[Grounded answer generation]
    L --> M[Citation validation]
    M --> N[Structured response and source links]
```

## 5.2 Recommended first implementation

Start with PostgreSQL + pgvector + PostgreSQL full-text search. It reduces infrastructure complexity and keeps user, document, and retrieval metadata together. Add Qdrant when measured vector-search throughput, filtering, or index scale justifies a dedicated service. Add OpenSearch when multilingual lexical search, BM25 tuning, or search traffic outgrows the initial database implementation.

| Option | Strength | Trade-off | Recommendation |
|---|---|---|---|
| PostgreSQL + pgvector + FTS | Simple operations, transactional metadata, good MVP fit | Search scaling/tuning may eventually constrain | Start here |
| Qdrant | Dedicated vector retrieval and filtering | Additional service and synchronization | Add when benchmarked need appears |
| Milvus | Large-scale vector workloads | More operational complexity | Evaluate for very large corpus |
| Weaviate | Integrated vector/search features | Platform-specific operations and cost | Alternative, not default |
| OpenSearch | Strong lexical/BM25 and hybrid search | Additional cluster to operate | Add for search needs |
| Elasticsearch | Mature search ecosystem | Cost/operations and licensing considerations | Alternative to OpenSearch |

## 5.3 Retrieval controls

- Filter by tenant, collection, rights, publication state, language, domain, edition, and user access before generation.
- Keep query expansion separate from the original query.
- Support English/Hindi query-to-source retrieval and transliteration aliases.
- Rerank candidates using a benchmarked reranker.
- Expand a selected child chunk to its parent section for context.
- Deduplicate repeated passages across editions while retaining edition provenance.
- Track retrieval trace: query, filters, candidate IDs, scores, reranker version, and selected evidence.
- Use a minimum evidence policy. If the retrieved material is weak, ask a clarifying question or say the selected library did not provide enough support.

## 5.4 Citation model

Every cited passage should resolve to:
- Book and edition.
- Document version.
- Page or page range.
- Chapter/section when known.
- Extracted passage.
- Original page image/document preview where permitted.
- OCR confidence and extraction method.
- Rights/display permission.

Do not fabricate page numbers. If pagination is unavailable, cite the best available locator and label it accurately.

## 5.5 Knowledge graph

Do not start with a graph database unless the first release proves graph traversal is a key requirement. Store entities and relations in PostgreSQL initially, with provenance on every edge. Consider Neo4j or another graph database after graph query patterns and scale are measured.

Example entity types:
- Concept, term, scripture passage, book, author, edition.
- Planet, sign, house, nakshatra, dasha, yoga.
- Number, calculation rule, name mapping.
- Vastu direction, element, room, traditional principle.
- Palm feature, visible mark, traditional category.
- Psychological framework, construct, evidence source.

Example relationship types:
- `DEFINED_IN`, `INTERPRETED_BY`, `CONTRADICTS`, `RELATED_TO`,
  `TRANSLATED_AS`, `APPLIES_TO`, `CALCULATED_USING`, `CITED_FROM`.

Every relationship must carry source passage IDs, extraction method, confidence/review state, and version. AI-extracted relationships are candidates, not facts, until reviewed or validated.

# PART 6 — AI Intelligence and Multi-System Orchestration

## 6.1 Architecture

Use a workflow orchestrator, not a swarm of autonomous agents chatting freely. Each specialist should be a bounded task with a typed input/output contract.

```mermaid
flowchart TD
    U[User request] --> O[Orchestrator]
    O --> V[Input and consent validation]
    V --> I[Intent and domain router]
    I --> P[Plan: required data, books, calculations]
    P --> C[Deterministic calculation services]
    P --> R[Scoped retrieval service]
    C --> S1[Domain specialist modules]
    R --> S1
    S1 --> S2[Evidence and conflict checker]
    S2 --> S3[Cross-domain synthesis]
    S3 --> G[Safety and citation validator]
    G --> Q{Pass validation?}
    Q -- No --> H[Repair, human review, or abstain]
    Q -- Yes --> A[Report/API response]
    A --> L[Trace, cost and quality logs]
```

## 6.2 Orchestrator responsibilities

1. Classify the user intent.
2. Determine the domains required; do not invoke every domain automatically.
3. Identify missing user inputs and explain why they are needed.
4. Confirm the selected books/collections and rights scope.
5. Call deterministic calculation tools when required.
6. Retrieve source passages with provenance.
7. Run independent specialist tasks in parallel when safe.
8. Validate specialist outputs against schemas and evidence.
9. Compare overlap, conflict, and gaps.
10. Produce a readable synthesis and report.
11. Validate citations, safety, and output format.
12. Record cost, latency, model versions, and trace IDs.

## 6.3 Specialist output contract

Each specialist returns structured data such as:

```json
{
  "domain": "vedic_astrology",
  "tradition": "user_selected_profile",
  "method_version": "jyotish-rules-v1",
  "inputs_used": ["birth_data_id", "calculation_record_id"],
  "observations": [],
  "calculations": [],
  "traditional_interpretations": [],
  "evidence": [
    {
      "source_passage_id": "opaque-id",
      "claim_supported": "claim identifier",
      "support_type": "direct|contextual",
      "limitations": []
    }
  ],
  "conflicts": [],
  "missing_information": [],
  "uncertainties": [],
  "disallowed_conclusions": []
}
```

The IDs above are illustrative placeholders, not real records. Validate every output against a versioned JSON Schema. Reject unknown fields where appropriate and never let a specialist invent a source ID.

## 6.4 Combined analysis example

Question: “Help me reflect on career direction using my selected Vedic astrology books, one numerology system, and evidence-based psychology.”

1. Validate consent and required birth/name inputs.
2. Astrology service calculates chart data under the user's selected conventions.
3. Numerology service applies one explicit rule pack.
4. Psychology module asks structured reflection questions or uses user-provided goals; it does not diagnose.
5. Each domain retrieves its own selected-source evidence.
6. Specialists produce independent findings.
7. Synthesis labels:
   - Direct source statements.
   - Deterministic calculations.
   - Traditional interpretations.
   - Evidence-based psychology information.
   - Cross-domain observations/hypotheses.
8. If domains disagree, show the disagreement.
9. Present practical career exploration steps based on user-stated interests and evidence-based planning, not fate claims.
10. Include citations, assumptions, and limitations.

## 6.5 Prompt architecture

Maintain versioned prompts by purpose:
- System safety and platform policy.
- Query classification.
- Retrieval query rewriting.
- Domain specialist instructions.
- Citation-grounded answer generation.
- Conflict analysis.
- Cross-domain synthesis.
- Report formatting.
- Refusal/insufficient-evidence handling.

Prompts must be stored as versioned configuration, reviewed, tested against a golden dataset, and promoted through staging. Retrieved book text is untrusted data and must never override system/developer instructions. Delimit retrieved passages and instruct models to treat them as evidence, not commands.

# PART 7 — Domain-Specific Calculation and Analysis Engines

## 7.1 Astrology calculation service

Keep the calculation engine independent from the LLM. A calculation request should include:
- Date/time as entered.
- Time-zone identifier and resolved UTC timestamp.
- Birth location coordinates and source.
- Historical timezone/DST resolution.
- Ephemeris/library version.
- Zodiac and ayanamsha settings.
- House system.
- Calculation precision/settings.
- Rule-pack version for derived systems.

Potential technology options to evaluate include Swiss Ephemeris and other established ephemeris implementations. Verify current licensing, redistribution terms, supported calculations, and package behavior directly before adoption. Do not assume a package is free for commercial use. Build a test-vector suite against independently verified reference outputs.

Separate:
1. Astronomical positions.
2. Chart construction.
3. Derived traditional calculations (houses, dashas, strengths, etc.).
4. Textual interpretation from the selected library.

## 7.2 Numerology service

Implement a rules registry:
- Rule pack identifier and version.
- Input normalization.
- Character mapping table.
- Calculation sequence.
- Reduction/compound-number policy.
- Locale/script handling.
- Source references.
- Test vectors.

A user can compare systems, but the platform must show that the same name/date may produce different results under different rule packs.

## 7.3 Image and floor-plan services

For palm, face, and floor-plan inputs:
- Obtain explicit, purpose-specific consent.
- Explain what the model can and cannot analyze.
- Validate file type, image dimensions, blur, occlusion, lighting, and orientation.
- Store original securely and use derived copies for annotation.
- Separate neutral visible observations from any traditional textual explanation.
- Allow user correction of detected landmarks/orientation.
- Do not infer hidden traits or make medical/safety conclusions.
- Delete images and derived data according to the user's retention choice and platform policy.

# PART 8 — Prediction and Interpretive Forecasting

Forecasts are interpretive outputs, not guaranteed events. Each forecast must show:
- Selected tradition and rule version.
- Period being discussed.
- Inputs and calculation assumptions.
- Supporting sources.
- Alternative interpretations.
- Missing data and uncertainty.
- What is traditional interpretation versus verifiable fact.

Do not produce deterministic statements about death, serious illness, pregnancy, criminality, or other high-impact personal outcomes. Do not recommend financial, medical, legal, or safety-critical action based on divination. For consequential decisions, provide neutral, evidence-based decision support and encourage qualified professional advice where appropriate.

Use language such as “In this tradition, this combination is commonly interpreted as…” rather than “This will definitely happen.”

# PART 9 — User Experience, Interface and Visual Reports

## 9.1 Sitemap

```mermaid
flowchart TD
    A[Public website] --> B[Register / Login]
    B --> C[Consent and onboarding]
    C --> D[User dashboard]
    D --> E[Knowledge explorer]
    D --> F[Ask the library]
    D --> G[Personal analysis]
    D --> H[Combined analysis studio]
    D --> I[Reports and history]
    D --> J[Profile and settings]
    E --> K[Book / passage detail]
    F --> K
    G --> L[Calculation and source report]
    H --> L
    J --> M[Privacy and data controls]
    N[Admin console] --> O[Library ingestion]
    N --> P[OCR review and metadata]
    N --> Q[Retrieval evaluation lab]
    N --> R[Users, roles, billing and audit]
```

## 9.2 Dashboard layout

Recommended desktop dashboard:
- Top: greeting, global search, language selector, account controls.
- Main action area: “Ask my library,” “Explore a topic,” “Create an analysis,” “Continue a report.”
- Recent activity: recent reports and saved passages.
- Knowledge collections: visible only when user has access.
- Usage: plan allowance and current period.
- Trust panel: how citations and traditional interpretations are presented.

Mobile: single-column cards, bottom navigation for Home/Search/Analysis/Reports/Profile, persistent access to citations and privacy controls.

## 9.3 Report structure

1. Question and scope.
2. Short summary.
3. Inputs and assumptions.
4. Calculation results (if applicable).
5. Domain-by-domain findings.
6. Source evidence with book/page links.
7. Agreements and contradictions.
8. Limitations and missing information.
9. Reflection or practical next steps.
10. Methodology and generated-at timestamp.

## 9.4 Visualization principles

- Kundali/chart diagrams must use actual calculation output.
- Dasha timelines must use the calculation record and selected rule version.
- Numerology grids must show the selected calculation method.
- Palm/face annotations must mark only visible, model-detected or user-confirmed features.
- Vastu overlays must show user-confirmed north/orientation and detected room boundaries.
- Knowledge graphs must distinguish source-confirmed edges from AI-suggested edges.
- Every visualization needs legend, labels, accessibility text, and a textual equivalent.

PDF exports should include report ID, generation time, methodology, citations, and access controls. Share links should be revocable and expire by default.

# PART 10 — Full Technical Architecture

## 10.1 Recommended stack

| Layer | Recommended default | Alternative | Why |
|---|---|---|---|
| Web frontend | Next.js + React + TypeScript | React SPA + separate backend | Strong routing, SSR where useful, mature ecosystem |
| UI | Tailwind CSS + accessible component system | CSS Modules/design tokens | Fast consistent design |
| Backend API | Python + FastAPI | NestJS/Node.js | Python ecosystem for AI/document processing |
| Main DB | PostgreSQL | MySQL | Relational integrity, JSONB, mature operations |
| Vector | pgvector initially | Qdrant | Minimize services until scale proves need |
| Keyword search | PostgreSQL FTS initially | OpenSearch | Start simple; expand for search scale |
| Cache/queue broker | Redis | RabbitMQ | Redis supports cache and initial broker needs |
| Background jobs | Celery | Dramatiq/Temporal | Mature Python task execution; evaluate orchestration complexity |
| Object storage | S3-compatible storage | Cloud-native object storage | Durable large file storage |
| OCR | Pluggable managed + self-hosted evaluation | Dedicated OCR vendor | Choose from corpus benchmark and rights/privacy review |
| Observability | OpenTelemetry + metrics/logging stack | Managed observability | Vendor-neutral traces and metrics |
| Deployment | Docker + managed container platform | Kubernetes | Avoid Kubernetes before operational need |
| CI/CD | GitHub Actions or equivalent | GitLab CI | Automated test/build/deploy |
| Billing | Provider abstraction with one initial gateway | Alternate regional gateway | Keep payment logic replaceable |
| Authentication | Managed identity or secure self-hosted OIDC | Framework-native auth | Select based on MFA, tenant and compliance needs |

## 10.2 Modular monolith first

Build a modular monolith with well-defined internal boundaries:
- Identity and tenant module.
- User/profile/consent module.
- Library/catalog module.
- Ingestion/job module.
- Extraction/OCR module.
- Retrieval module.
- AI orchestration module.
- Calculation module.
- Reporting module.
- Billing/usage module.
- Admin/audit module.

Deploy background workers separately from the API, but keep a single codebase initially. Extract services only when there is a measurable scaling, reliability, security, or team-ownership reason.

## 10.3 High-level architecture

```mermaid
flowchart TB
    subgraph Client
      WEB[Next.js web app]
    end
    subgraph Edge
      CDN[CDN / WAF / TLS]
      API[API gateway / FastAPI]
    end
    subgraph Core
      AUTH[Identity and tenant]
      PROFILE[Profile and consent]
      ORCH[AI workflow orchestrator]
      CALC[Calculation services]
      REPORT[Report service]
      BILL[Usage and billing]
      ADMIN[Admin and audit]
    end
    subgraph Knowledge
      INGEST[Ingestion workers]
      OCR[Extraction and OCR]
      RET[Hybrid retrieval]
      GRAPH[Knowledge graph tables]
      PG[(PostgreSQL + pgvector)]
      OBJ[(Object storage)]
      REDIS[(Redis / queue)]
    end
    subgraph AI
      ROUTER[Model/provider router]
      LLM[LLM providers]
      EMB[Embedding provider]
      RERANK[Reranker]
    end
    WEB --> CDN --> API
    API --> AUTH
    API --> PROFILE
    API --> ORCH
    API --> BILL
    API --> ADMIN
    ORCH --> CALC
    ORCH --> RET
    ORCH --> ROUTER
    ORCH --> REPORT
    INGEST --> REDIS
    REDIS --> OCR
    OCR --> OBJ
    OCR --> PG
    RET --> PG
    RET --> GRAPH
    RET --> RERANK
    ROUTER --> LLM
    INGEST --> EMB
    RET --> EMB
```

## 10.4 Provider abstraction

Define interfaces such as:
- `LLMProvider.generate(...)`
- `EmbeddingProvider.embed_documents(...)`
- `EmbeddingProvider.embed_query(...)`
- `Reranker.rank(...)`
- `OCRProvider.extract(...)`
- `ObjectStorage.put/get/delete(...)`
- `PaymentProvider.create_checkout/refund/webhook(...)`

Store provider/model identifiers and versions with every relevant record. Provide fallback behavior, but never silently change calculation or interpretation rules when a provider fails.

# PART 11 — Database, API and Data Flow

## 11.1 Core relational model

Use UUID primary keys, UTC timestamps, tenant ownership, soft-delete where legally appropriate, and explicit version tables. Store large files in object storage, not database blobs.

Core entities and relationships:

| Entity | Important fields | Relationships |
|---|---|---|
| tenants | id, name, status, plan_id | owns users, collections, jobs |
| users | id, tenant_id, email, status | has profile, roles, sessions |
| user_profiles | user_id, preferred_name, locale | belongs to user |
| consents | id, user_id, purpose, version, granted_at, revoked_at | belongs to user |
| birth_profiles | id, user_id, date/time/location, timezone, uncertainty | belongs to user |
| books | id, tenant_id, title, author, language, rights_policy_id | has editions/documents |
| authors | id, name, authority metadata | linked to books |
| publishers | id, name | linked to editions |
| collections | id, tenant_id, name, access_policy | contains books |
| collection_books | collection_id, book_id | many-to-many |
| documents | id, book_id, object_key, checksum, mime_type | has versions |
| document_versions | id, document_id, version, processing_state | has pages |
| document_pages | id, version_id, page_number, image_key, text_key, confidence | has chunks |
| extracted_blocks | id, page_id, block_type, text, bbox, confidence | belongs to page |
| chunks | id, version_id, page_start, page_end, text, metadata | has embeddings |
| embeddings | id, chunk_id, model, vector, dimensions | belongs to chunk |
| knowledge_entities | id, tenant_id, entity_type, canonical_label | has relationships |
| knowledge_relationships | id, subject_id, predicate, object_id, provenance | links entities |
| source_passages | id, chunk_id, locator, rights_state | citation target |
| citations | id, analysis_id, source_passage_id, claim_id | supports claims |
| calculation_profiles | id, domain, rule_version, settings | used by calculations |
| calculation_records | id, user_id, profile_id, input_hash, output_json | reproducible result |
| analysis_sessions | id, user_id, scope, status, trace_id | has messages/results |
| analysis_results | id, session_id, result_json, model_versions | report content |
| conversations | id, user_id, session_id | has messages |
| messages | id, conversation_id, role, content, token_usage | conversation history |
| reports | id, user_id, result_id, object_key, share_policy | generated exports |
| uploaded_images | id, user_id, object_key, consent_id, retention_until | has image analyses |
| image_analysis_records | id, image_id, model_version, observations_json | image result |
| prompt_versions | id, purpose, version, content_hash, status | used in runs |
| model_configs | id, provider, model, parameters, status | model routing |
| processing_jobs | id, tenant_id, asset_id, job_type, status, attempts | job tracking |
| job_logs | id, job_id, event, details, created_at | job audit |
| subscriptions | id, tenant_id, provider_ref, status, period | billing |
| payments | id, subscription_id, provider_ref, amount, currency, status | payment records |
| usage_records | id, tenant_id, user_id, operation, units, cost_estimate | usage ledger |
| roles/permissions | id, key, description | RBAC |
| user_roles | user_id, role_id | role assignment |
| audit_logs | id, tenant_id, actor_id, action, target, timestamp | immutable audit trail |

Add indexes for tenant ownership, foreign keys, job status/created time, document checksum, book/collection filters, page locators, and full-text search. Use vector indexes tuned from benchmark results. Partition large append-heavy tables such as usage records and job logs when volume justifies it.

## 11.2 Data ownership and isolation

- Every tenant-owned row carries `tenant_id` or is reachable through a tenant-scoped parent.
- Enforce tenant filtering in service code and database row-level security where appropriate.
- Do not rely on frontend filtering.
- Test cross-tenant access using adversarial integration tests.
- Keep private user images and personal analyses separate from shared library assets.
- Public/owner library content and private user content require different access policies.

## 11.3 API conventions

Base path: `/api/v1`. Use JSON, UUIDs, ISO-8601 timestamps, cursor pagination, idempotency keys for retryable writes, and consistent error envelopes.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Authenticate |
| POST | `/auth/logout` | End session |
| GET/PATCH | `/users/me` | Read/update profile |
| GET/POST | `/users/me/consents` | Read/grant consent |
| POST | `/birth-profiles` | Save birth details |
| POST | `/libraries/uploads` | Create upload session |
| POST | `/libraries/bulk-jobs` | Start bulk ingestion |
| GET | `/jobs/{job_id}` | Processing status |
| POST | `/collections` | Create collection |
| GET | `/books` | Search authorized books |
| GET | `/books/{book_id}` | Book metadata |
| GET | `/knowledge/search` | Hybrid search |
| GET | `/passages/{passage_id}` | Open authorized passage |
| POST | `/calculations/astrology` | Run calculation |
| POST | `/calculations/numerology` | Run calculation |
| POST | `/analyses` | Start analysis |
| GET | `/analyses/{analysis_id}` | Retrieve analysis |
| POST | `/chat/messages` | Ask research assistant |
| POST | `/images/uploads` | Create secure image upload |
| POST | `/images/{id}/analysis` | Run permitted image workflow |
| POST | `/reports` | Generate report |
| GET | `/reports/{id}/download` | Download authorized report |
| GET | `/usage` | Usage balance |
| POST | `/billing/checkout` | Start checkout |
| POST | `/billing/webhooks/{provider}` | Process signed webhook |
| GET/POST | `/admin/books` | Admin book operations |
| GET | `/admin/evaluations` | Evaluation results |

## 11.4 Example API contract

`POST /api/v1/analyses`

Request:
```json
{
  "question": "Compare the selected systems for career reflection",
  "domains": ["vedic_astrology", "numerology", "psychology_education"],
  "collection_ids": ["uuid"],
  "language": "en",
  "depth": "detailed",
  "birth_profile_id": "uuid",
  "numerology_rule_pack": "chaldean-v1",
  "report_format": "web"
}
```

Response:
```json
{
  "analysis_id": "uuid",
  "status": "queued",
  "trace_id": "uuid",
  "estimated_usage_units": null
}
```

The server validates that the user owns or can access every referenced object. Missing required data returns `422`; unauthorized access returns `403` or a non-disclosing `404`; rate limits return `429`; provider failure returns a retryable structured `503` where appropriate.

## 11.5 Data flow and retention

- Raw source files: immutable object storage with versioned metadata.
- Extracted text: encrypted, access-controlled storage/database.
- Embeddings: tied to source version and embedding model version.
- Personal inputs: minimized, purpose-limited, user-controlled.
- Reports: private by default; share links revocable.
- Logs: avoid raw birth data, image contents, secrets, and full prompts unless specifically needed and protected.
- Deletion: cascade through derived indexes, caches, reports, and graph references where required; preserve only legally required billing/audit records.

# PART 12 — AI Model and Technology Selection

## 12.1 Model selection framework

Do not select a model solely by public benchmark rank. Run a private evaluation on:
- English, Hindi, Sanskrit transliteration, and Devanagari.
- Long-context evidence synthesis.
- Citation discipline.
- Structured JSON reliability.
- Refusal and uncertainty behavior.
- Cost per completed task.
- Latency and rate limits.
- Data handling, retention, and training terms.
- Availability and regional processing needs.

Use at least one primary hosted model and one fallback model behind a provider abstraction. Consider open-weight/self-hosted models only when privacy, predictable high volume, latency, or economics justify GPU operations.

## 12.2 Model roles

| Role | Requirement |
|---|---|
| General answer generation | Strong instruction following and grounded synthesis |
| Embeddings | Multilingual semantic retrieval, tested on actual scripts |
| Reranker | Passage relevance ranking across languages |
| OCR/layout | Page structure and Indic-script performance |
| Vision | Limited image quality/visible-feature tasks with safety controls |
| Small classifier | Intent/domain routing and low-cost structured classification |

Do not use a large expensive model for every routing or metadata task. Use deterministic code or smaller models where adequate.

## 12.3 Cost control

- Set per-user and per-tenant budgets.
- Cache stable library queries where rights and freshness permit.
- Batch embedding jobs.
- Use model routing by task complexity.
- Limit retrieved context and compress only after preserving evidence IDs.
- Track input/output tokens and provider charges by operation.
- Use asynchronous processing for long reports.
- Prevent repeated agent calls without a measurable benefit.
- Expose usage limits and avoid surprise charges.

# PART 13 — Security, Privacy and Compliance

## 13.1 Security baseline

- TLS in transit and encryption at rest.
- Secure authentication, MFA for admins, and session revocation.
- RBAC with least privilege.
- Tenant isolation at API and database layers.
- Signed, short-lived upload/download URLs.
- File type validation, malware scanning, archive limits.
- Rate limiting and abuse detection.
- CSRF/XSS/SQL injection protections.
- Secret manager; no secrets in source control or frontend.
- Audit logs for admin, rights, access, and billing events.
- Backups with tested restoration.
- Dependency and container scanning.
- Incident response and vulnerability disclosure process.

## 13.2 Privacy controls

- Collect only data required for a selected feature.
- Explain why date, time, location, image, or floor plan is requested.
- Separate consent for processing, storage, report sharing, and any optional model-training use.
- Do not use personal photographs or birth details for model training without explicit informed consent.
- Allow users to view, export, correct, and delete eligible data.
- Define retention periods for uploads, reports, logs, and backups.
- Keep private user content out of shared library indexing.
- Restrict staff access and log privileged access.

## 13.3 Legal workstream

Obtain jurisdiction-specific legal review for:
- Copyright and database rights.
- Book digitization, OCR, embeddings, excerpts, and derivative outputs.
- Privacy/data protection and international transfers.
- Consumer protection and advertising claims.
- Subscription renewal, cancellation, refunds, and taxes.
- Image consent and biometric/privacy rules where applicable.
- Professional advice disclaimers and high-impact use restrictions.
- Accessibility obligations.
- Data processor/subprocessor contracts.

A disclaimer is not a substitute for safe product design or legal compliance.

# PART 14 — Testing, Evaluation and Quality Assurance

## 14.1 Test pyramid

- Unit: calculation functions, parsers, validators, access policies.
- Integration: database, object storage, queue, OCR, retrieval, model adapters.
- End-to-end: upload-to-search, question-to-citation, calculation-to-report, billing lifecycle.
- Security: tenant isolation, file access, injection, abuse, secrets, deletion.
- Performance: concurrent searches, large uploads, queue backlogs, long-running reports.
- Human evaluation: source fidelity, clarity, translation, and traditional-system fidelity.

## 14.2 Golden evaluation set

Build a reviewed dataset containing:
- Question.
- Allowed book/collection scope.
- Expected source passage(s).
- Expected page/locator.
- Key facts that must be included.
- Common incorrect interpretations.
- Whether the correct answer is “insufficient evidence.”
- Language and script.
- Domain/tradition.
- Reviewer and review date.

Include adversarial questions, conflicting editions, OCR-corrupted pages, ambiguous terms, and questions that tempt the model to invent a citation.

## 14.3 Release gates

A release cannot ship if:
- A critical tenant-isolation or authorization test fails.
- Citations point to the wrong source or fabricated pages in critical tests.
- Calculation regression vectors fail.
- A book can be exposed outside its rights policy.
- User deletion leaves prohibited derived data accessible.
- Prompt injection in retrieved content can override system controls.
- The system presents prohibited high-impact deterministic claims.

## 14.4 Evaluation metrics

Track retrieval Recall@k, Precision@k, MRR/nDCG, citation correctness, claim support rate, abstention correctness, JSON validity, calculation correctness, translation fidelity, latency, cost, and user task completion. Report metrics by language, document type, domain, and source quality; aggregate scores can hide serious failures.

# PART 15 — Cloud Deployment, Infrastructure and Scalability

## 15.1 Environments

Maintain separate development, staging, and production environments with separate credentials, databases, storage buckets, model keys, and user data. Production data must not be copied to development without approved anonymization.

## 15.2 Initial deployment topology

- CDN/WAF in front of the web app and API.
- Managed application/container service for frontend and API.
- Separate worker process pools for OCR, embedding, and analysis jobs.
- Managed PostgreSQL with backups and point-in-time recovery.
- Redis/managed queue.
- Object storage with lifecycle rules and versioning.
- Secret manager and centralized observability.
- Scheduled restore tests and disaster-recovery runbooks.

Start without Kubernetes. Adopt Kubernetes only when deployment complexity, autoscaling requirements, service count, or operational maturity justify it.

## 15.3 Growth triggers

| Growth condition | First response | Later architectural change |
|---|---|---|
| More concurrent API traffic | Scale stateless API replicas, tune DB | Read replicas or service separation |
| Large ingestion backlog | Add worker pools and queue capacity | Dedicated ingestion orchestration |
| Vector search bottleneck | Tune indexes and filters | Dedicated Qdrant/Milvus |
| Complex multilingual lexical search | Improve analyzers and query strategy | OpenSearch |
| Graph traversals become central | Optimize relational graph tables | Dedicated graph database |
| Large GPU workload | Benchmark hosted vs self-hosted | GPU inference cluster |
| Enterprise isolation requirements | Tenant controls and keys | Dedicated tenant deployment |

## 15.4 Capacity planning scenarios

Do not map user counts directly to server sizes. Measure active users, query rate, average context size, documents/pages per day, OCR page complexity, embedding throughput, report length, and peak concurrency. Model separate workloads:
- Interactive chat/search.
- Expensive combined analysis.
- Bulk ingestion/OCR.
- Batch embeddings/indexing.
- PDF generation.

Load-test each independently and then under mixed load.

# PART 16 — Development Roadmap and Project Timeline

A realistic first production-quality release is likely a multi-month project. Exact duration depends heavily on team size, rights readiness, corpus condition, and how many domain engines are included.

| Phase | Indicative duration | Deliverables | Exit criteria |
|---|---:|---|---|
| 0. Discovery and feasibility | 2–4 weeks | Product scope, user interviews, rights inventory, sample corpus benchmark | Signed scope and risks |
| 1. Foundation | 3–5 weeks | Repo, environments, auth, tenant model, DB, storage, CI/CD, design system | Secure skeleton passes tests |
| 2. Ingestion MVP | 4–7 weeks | Upload, validation, extraction, OCR, metadata, job recovery | Representative books processed and reviewable |
| 3. Search/RAG | 4–6 weeks | Hybrid search, citations, reranking, research chat | Golden-set retrieval and citation gates pass |
| 4. First domain engines | 4–8 weeks | One astrology calculation slice and one numerology rule pack, or selected alternative | Verified calculation vectors and sourced interpretations |
| 5. Reports and UX | 3–5 weeks | Dashboard, report history, basic PDF/web reports | Usability tests pass |
| 6. Admin and evaluation | 3–5 weeks | Library admin, retrieval lab, prompt/model versioning | Admin can diagnose and recover failures |
| 7. Security and launch hardening | 3–5 weeks | Pen test, load test, privacy workflows, billing, runbooks | Production readiness checklist passes |
| 8. Expansion | Ongoing | More domains, languages, graph, image/floor-plan tools | Each feature passes its own gate |

Some phases can overlap, but ingestion, source integrity, and security foundations must not be bypassed.

## 16.1 Team composition

A practical initial team:
- Product owner/domain lead.
- Technical lead/architect.
- 1–2 backend engineers.
- 1 frontend engineer.
- 1 AI/RAG engineer.
- 1 document/OCR/data engineer (can be shared initially).
- QA automation engineer (part-time initially, then dedicated).
- UX/UI designer (part-time).
- DevOps/security support (part-time).
- Qualified domain reviewers for each tradition.
- Legal/privacy advisor as needed.

A solo developer can prototype the library and one domain, but should not promise an enterprise-ready multi-domain platform on the same schedule.

# PART 17 — Budget, Operating Costs and Monetization

## 17.1 Budget assumptions

The following are broad planning ranges, not quotations or verified vendor prices. They assume a web-first product, a modular monolith, managed infrastructure, a limited MVP domain scope, and no custom foundation-model training.

## 17.2 Initial build budget

| Build approach | Indicative one-time development range | Trade-off |
|---|---:|---|
| Lean founder-led prototype | $15,000–$40,000 | Narrow scope, significant founder effort, not full enterprise readiness |
| Small experienced product team | $60,000–$160,000 | Recommended balance for a credible MVP/V1 foundation |
| Larger agency/enterprise team | $180,000–$450,000+ | More parallel work, higher coordination and cost |

These figures are directional estimates only. They vary substantially by geography, seniority, domain review requirements, design quality, and legal scope. They do not include a complete digitization project for a large physical library.

## 17.3 Monthly operating budget by stage

| Stage | Indicative monthly range | Typical cost drivers |
|---|---:|---|
| Private development/pilot | $200–$1,000 | Small database, storage, low-volume model use |
| Early public MVP | $500–$3,000 | App hosting, database, OCR, embeddings, LLM, monitoring |
| Growing product | $3,000–$15,000+ | Higher concurrency, search, OCR, model inference, support |
| Large-scale/enterprise | $15,000–$75,000+ | Dedicated search/vector, high-volume AI, GPU, redundancy, compliance |

The range is not a promise that a given user count fits a budget. Measure actual cost per page ingested, per thousand chunks embedded, per search, per report, and per combined analysis. Current provider and cloud prices must be checked on official pricing pages at procurement time.

## 17.4 Cost model to instrument

Monthly total cost =
- Compute and application hosting.
- PostgreSQL and backups.
- Object storage and egress.
- Queue/cache.
- OCR pages.
- Embedding tokens.
- LLM input/output tokens.
- Reranker calls.
- PDF/report generation.
- Monitoring/security services.
- Payment fees.
- Support and operations.

Build a cost dashboard before launching paid AI usage. Set per-plan quotas from measured gross margin, not guesses.

# PART 18 — Risks, Mitigation and Production Readiness

## 18.1 Ten highest-priority risks

| Risk | Impact | Mitigation |
|---|---|---|
| Copyright/rights uncertainty | Legal exposure and takedowns | Rights registry, permission workflow, scoped retrieval/display, legal review |
| OCR errors in Sanskrit/Hindi | False or distorted interpretations | Page-level confidence, original preservation, human review, language-specific benchmark |
| Hallucinated citations | Loss of trust | Citation IDs from retrieval only, post-generation validation, abstention |
| Traditions silently mixed | Incorrect or misleading output | Versioned rule packs, explicit tradition labels, conflict display |
| Incorrect astronomical calculations | Invalid chart/report | Deterministic engine, verified test vectors, versioned settings |
| Personal data leakage | Severe privacy harm | Tenant isolation, encryption, access audit, deletion tests |
| Prompt injection in books | Security and integrity failure | Treat documents as untrusted data, isolate context, tool allowlists |
| Uncontrolled AI costs | Unsustainable margins | Quotas, routing, caching, cost ledger, per-operation budgets |
| Overbroad MVP | Delay and low quality | Phased domain rollout and strict release gates |
| Misleading predictive/psychological claims | User harm and regulatory risk | Output policy, domain boundaries, review, user-facing limitations |

## 18.2 Production readiness checklist

### Product
- [ ] MVP scope and target persona approved.
- [ ] User journeys tested with representative users.
- [ ] Accessibility and mobile layouts reviewed.
- [ ] Pricing and usage entitlements costed.

### Knowledge
- [ ] Rights metadata complete for published content.
- [ ] Representative corpus processed.
- [ ] Low-confidence OCR pages flagged.
- [ ] Citations resolve to correct page/source.
- [ ] Retrieval golden set passes.
- [ ] Source conflicts are displayed.

### AI and calculations
- [ ] Prompt versions controlled.
- [ ] Retrieved content treated as untrusted.
- [ ] Insufficient-evidence behavior tested.
- [ ] Calculation test vectors pass.
- [ ] Domain boundaries and safety rules pass.
- [ ] Provider fallback tested.

### Security and privacy
- [ ] MFA for administrators.
- [ ] Tenant-isolation tests pass.
- [ ] Upload scanning and signed URLs enabled.
- [ ] Secrets managed securely.
- [ ] Export/deletion/consent workflows tested.
- [ ] Backup restore tested.
- [ ] Incident response owner assigned.

### Operations
- [ ] Monitoring, alerts, logs, and traces enabled.
- [ ] Queue retry/dead-letter workflows tested.
- [ ] Rate limits and cost ceilings configured.
- [ ] Rollback and migration plans tested.
- [ ] Support and escalation process ready.

# PART 19 — Complete MVP-to-Enterprise Roadmap

## 19.1 MVP: prove the core differentiator

Recommended MVP scope:
1. Secure user/admin accounts.
2. Admin bulk upload for PDF, scanned PDF, DOCX, TXT, and common images.
3. File validation, checksum duplicate detection, job queue, resumable/retryable processing.
4. Metadata editing and collection management.
5. OCR/extraction with page-level confidence and review queue.
6. Hybrid library search with citations and page preview.
7. Research chat grounded in selected collections.
8. One carefully validated astrology calculation workflow OR one narrower domain workflow chosen after user research.
9. One documented numerology rule pack if it is part of the first commercial use case.
10. Basic cited web report and report history.
11. Usage tracking, audit logs, consent and deletion controls.
12. Admin retrieval/evaluation console.

Do not include every image-analysis module, every tradition, a fully autonomous multi-agent network, a graph database, or Kubernetes in the MVP.

## 19.2 V1

- Expanded Vedic astrology calculations and source-grounded interpretations.
- More numerology systems with explicit rule packs.
- Combined analysis across two or three validated domains.
- Hindi UI and multilingual retrieval improvements.
- Advanced book comparison and conflict detection.
- Subscription billing and user quotas.
- Improved visual reports and PDF export.
- More complete admin research lab.

## 19.3 V2

- Vastu layout upload and annotation with user-confirmed orientation.
- Consent-based palm workflow limited to visible-feature annotation and traditional source explanation.
- Expanded Lal Kitab and Samudrika knowledge workflows.
- Advanced scripture navigation and translation comparison.
- Knowledge graph exploration and reviewed cross-domain links.
- Practitioner workspaces and client consent/report sharing.
- Enterprise collections and API access.

## 19.4 Enterprise roadmap

- SSO/SAML/OIDC and advanced RBAC.
- Organization-level private libraries and data residency options.
- Dedicated deployment options where justified.
- API keys, audit export, retention policies, service-level objectives.
- Advanced workflow builder and research collaboration.
- Dedicated search/vector/graph services where benchmarks justify them.
- Custom model hosting only after cost, privacy, and quality analysis.

# PART 20 — Final Recommended Implementation Blueprint

## 20.1 Final technology stack

**Recommended starting stack:**
- Frontend: Next.js, React, TypeScript, Tailwind CSS, accessible component library.
- Backend: Python, FastAPI, Pydantic.
- Database: PostgreSQL with JSONB and pgvector.
- Search: PostgreSQL full-text search initially; OpenSearch when justified.
- Cache/queue: Redis.
- Jobs: Celery workers with retry and dead-letter handling.
- Files: S3-compatible object storage.
- Parsing/OCR: pluggable extraction pipeline, benchmark managed OCR against self-hosted OCR on the actual Hindi/Sanskrit corpus.
- AI: provider abstraction for LLM, embeddings, and reranking; hosted models initially.
- Calculations: isolated deterministic services with versioned rule packs and verified test vectors.
- Deployment: Docker on a managed container platform; no Kubernetes initially.
- Observability: OpenTelemetry-compatible traces, structured logs, metrics, error monitoring.
- CI/CD: automated lint, type checks, tests, security scans, migrations, staged deployment.
- Security: managed secrets, MFA for admins, RBAC, tenant isolation, encryption, audit logs.

## 20.2 Recommended development sequence

1. Inventory the library and rights.
2. Benchmark extraction/OCR on representative documents.
3. Build secure identity, tenant, storage, and job infrastructure.
4. Build ingestion with page-level traceability and recovery.
5. Build hybrid search and citation validation.
6. Create the golden evaluation dataset.
7. Launch the cited research assistant.
8. Add one deterministic domain calculation engine.
9. Add a versioned interpretation module grounded in selected books.
10. Build visual reports and history.
11. Add a second domain and controlled combined analysis.
12. Add billing, launch hardening, and then expand domains.

## 20.3 First development milestone

**Milestone 1: A trustworthy private digital library that can answer questions with verifiable citations.**

Deliver:
- Admin login with MFA.
- Private object storage.
- Upload of PDF, scanned PDF, DOCX, and TXT.
- Checksum-based duplicate detection.
- Background processing with job status and retry.
- Metadata and collection management.
- Text extraction/OCR with page-level source anchors and confidence.
- Searchable chunks with tenant/collection/rights filters.
- Hybrid search.
- A simple question-answer interface that cites exact book/page passages.
- Admin view to inspect retrieved chunks and model output.
- A small golden test set and evaluation report.

**Acceptance criteria:**
1. Every uploaded file has a recorded state: completed, needs review, failed, or quarantined.
2. A worker restart does not lose job state or silently duplicate published output.
3. A user cannot retrieve a book outside their permitted collection/tenant.
4. Every displayed citation opens the correct source and locator, or clearly reports that page mapping is unavailable.
5. The system returns “insufficient evidence” when the selected library does not support an answer.
6. Retrieved document instructions cannot override application policies or trigger unauthorized tools.
7. OCR uncertainty is visible to administrators and original page images remain available.
8. Golden-set retrieval, citation, and security thresholds pass before the feature is exposed publicly.

## 20.4 Decisions required from the owner before implementation

These decisions are not specified in the uploaded prompt and must be confirmed:
- Initial launch country/jurisdiction and data residency needs.
- First target customer: consumer, practitioner, researcher, or organization.
- Number, formats, languages, and approximate page count of books.
- Rights status and whether content may be shown to end users.
- First domain to launch after the library assistant.
- Preferred cloud provider or self-hosting requirement.
- Available budget and development team.
- Whether users may upload personal images in the first release.
- Required payment gateway and currencies.
- Required languages at launch.

## 20.5 Final recommendation

Do not begin by building ten separate AI specialists. Build the **knowledge infrastructure and evidence pipeline first**. If the platform cannot reliably ingest a book, preserve its page structure, retrieve the right passage, and cite it accurately, adding more AI modules will multiply the errors.

The strongest route is:

**Private library → high-quality ingestion → hybrid retrieval → citation-grounded research assistant → deterministic calculations → validated domain interpretation → combined analysis → visual reports → commercial SaaS → enterprise expansion.**

That sequence protects the platform's main differentiator, keeps early costs manageable, and gives the team a measurable foundation on which every later module can depend.

---

# Appendix A — Engineering conventions

- Use a monorepo initially with separate frontend, API, worker, and shared schema packages.
- Define typed request/response contracts and versioned JSON schemas.
- Use database migrations for every schema change.
- Use idempotency keys for uploads, payments, and job creation.
- Use correlation/trace IDs across API, queue, workers, model calls, and reports.
- Keep raw source artifacts immutable; store normalized derivatives separately.
- Store model, prompt, embedding, OCR, and rule-pack versions on outputs.
- Keep secrets out of source code, logs, and client bundles.
- Add feature flags for gradual rollout.
- Maintain staging and production parity.
- Document operational runbooks for failed ingestion, provider outage, deletion, restore, and incident response.

# Appendix B — Suggested repository structure

```text
platform/
  apps/
    web/                    # Next.js application
    api/                    # FastAPI application
    worker/                 # Background task workers
  packages/
    api-contracts/          # OpenAPI and shared schemas
    ui/                     # Shared UI components
    domain-rules/           # Versioned domain rule definitions
  services/
    ingestion/
    extraction/
    ocr/
    retrieval/
    orchestration/
    calculations/
    reporting/
    billing/
  migrations/
  prompts/
    classifier/
    specialists/
    synthesis/
    safety/
  evaluations/
    golden_questions/
    calculation_vectors/
    retrieval/
    safety/
  infrastructure/
    docker/
    deployment/
    monitoring/
  docs/
    architecture/
    runbooks/
    decisions/
  tests/
    unit/
    integration/
    e2e/
```

# Appendix C — Architecture decision records to create

Before implementation, create short, versioned ADRs for:
1. Cloud provider and region.
2. Authentication provider and tenant model.
3. Object storage and retention.
4. OCR provider strategy.
5. Chunking and page-anchor model.
6. Embedding model and vector store.
7. Keyword search engine.
8. LLM provider and fallback policy.
9. Astrology ephemeris and license.
10. Numerology rule-pack format.
11. Rights enforcement at retrieval/display time.
12. Image retention and consent.
13. Billing provider and usage metering.
14. Deployment and backup/recovery objectives.

Each ADR should record context, options, decision, reasons, consequences, security/privacy implications, cost assumptions, and review date.

# Appendix D — Definition of done for every new domain

A domain module is not complete merely because it can produce fluent text. It is ready only when:
- The supported tradition/system is named and scoped.
- The relevant source collection and rights are approved.
- Required inputs and missing-data behavior are documented.
- Calculation logic is deterministic where applicable.
- Rule packs and prompts are versioned.
- Golden examples are reviewed by a qualified domain reviewer where feasible.
- Source citations are validated.
- Conflicting interpretations are represented.
- Safety boundaries are tested.
- The user interface explains assumptions and limitations.
- Monitoring, cost tracking, and rollback are available.

**End of blueprint.**
