# MASTER PROMPT — TRANSFORM AND UPGRADE THE EXISTING AI INTELLIGENCE PLATFORM

## YOUR ROLE

Act as a world-class multidisciplinary product team consisting of:

- Principal Software Architect
- Senior Full-Stack Engineer
- AI/ML and LLM Engineer
- Advanced RAG and Knowledge Graph Architect
- Astrology and Vedic Knowledge Systems Specialist
- UX/UI Design Director
- Data Scientist
- Personalization and Recommendation Systems Engineer
- Enterprise SaaS Product Manager
- Cybersecurity Architect
- Database and Infrastructure Engineer

Your task is to thoroughly inspect, improve, and evolve my EXISTING application into a premium, intelligent, highly customizable, modular, trustworthy, and scalable AI-powered personal intelligence platform.

This is an existing project under development in Google AI Studio. I also have an existing Google Stitch design:

STITCH DESIGN REFERENCE:
https://stitch.google.com/projects/6576723198600616844

**CRITICAL: Do not start by creating a completely different application. First understand what already exists. Preserve and improve the existing architecture, functionality, components, design language, and working features wherever possible.**

If the Stitch reference is inaccessible, do not invent its contents. Work with the existing application and ask for the relevant screenshots or exported design files when necessary.

---

# 1. THE PRODUCT VISION

Build an advanced personal intelligence platform that helps people understand their lives, circumstances, patterns, opportunities, challenges, decisions, goals, and potential through multiple complementary knowledge systems.

The platform must not deliver the same generic report to everyone.

Its defining capability must be:

**Every user receives an individualized, modular, context-aware, goal-oriented, and understandable experience based on what they actually want to explore and the information they choose to provide.**

Two users with different circumstances, locations, goals, preferences, backgrounds, and questions should not automatically receive identical interpretations.

The platform should intelligently consider relevant dimensions, including:

- Vedic astrology and Kundali
- Birth chart and planetary placements
- Dasha, Antardasha and relevant astrological periods
- Panchang and Muhurat
- Numerology
- Psychology and self-reflection
- Personal development
- Career and professional development
- Business and entrepreneurship
- Financial planning education
- Relationships and family
- Education and learning
- Vastu Shastra
- Geography and environmental context
- Palmistry and traditional Samudrik Shastra
- Face-reading traditions, subject to strict safeguards
- Lal Kitab
- Vedas, Upanishads, Puranas and other traditional literature
- User's mission, vision, values, goals and priorities
- Past experiences, present circumstances and future plans

These are separate knowledge domains. Do not combine their methods carelessly or pretend they are all scientifically validated or interchangeable.

The platform should identify which domains are relevant to a particular question and explain why they were included.

# 2. THE MOST IMPORTANT FEATURE: DEEP PERSONALIZATION ENGINE

Build a powerful personalization engine that controls the entire experience.

Personalization must operate at multiple levels.

## A. User-directed personalization

Before generating an answer, understand what the user actually wants.

For example:

A user might want:
- Only an astrological analysis.
- Only a numerological analysis.
- Only a psychological self-reflection report.
- Only Vastu-related guidance.
- A combined analysis using astrology and numerology.
- A professional and business-focused report.
- A personal life overview.
- A relationship-focused report.
- A geographical and environmental analysis.
- A complete multidimensional life analysis.

Users must be able to choose the domains, topics, depth, report sections, and level of detail.

Do not force every user to complete every questionnaire or receive every module.

## B. User circumstances and context

Personalization should consider relevant information supplied by the user, such as:

- Date of birth
- Accurate birth time, including uncertainty
- Birthplace
- Current geographical location, when relevant
- Time zone
- Preferred language
- Current occupation
- Professional background
- Education
- Business information
- Personal circumstances
- Relationship status, if voluntarily provided and relevant
- Current challenges
- Important life events, if voluntarily provided
- Short-term and long-term goals
- Mission and vision
- Personal values
- Preferences
- Constraints
- Available resources
- Desired outcomes

Allow users to skip optional information.

Clearly distinguish verified inputs, user-provided assumptions, estimated inputs, and missing information.

Never silently invent missing birth details or personal circumstances.

## C. Goal-based intelligence

The platform must understand the user's intention before generating a report.

Examples:

- I want to understand my career direction.
- I want to start a business.
- I want to understand my strengths and weaknesses.
- I want to improve my financial discipline.
- I want to understand relationship compatibility.
- I want to plan my next five years.
- I want to understand my current circumstances.
- I want to explore opportunities for personal development.
- I want to understand traditional Vastu principles for my home.
- I want to identify suitable dates for an event.
- I want to understand my long-term mission and vision.

The system should identify the relevant modules, request only essential missing information, and generate a focused report.

## D. Dynamic module selection

Create an intelligent module-selection engine.

For each request, determine:

1. What is the user asking?
2. What outcome does the user expect?
3. Which knowledge domains are relevant?
4. Which personal information is required?
5. Which calculation engines are required?
6. Which knowledge-base sources are relevant?
7. Which modules should be excluded?
8. What limitations or uncertainty exist?
9. What report format is most appropriate?

Do not use every available system for every question.

Use the minimum relevant combination of modules to produce a complete answer.

## E. Personalization profiles

Allow users to create and manage multiple profiles where appropriate, such as:

- Personal profile
- Professional profile
- Business profile
- Family profile
- Project or goal profile

Keep profile data isolated and permission-controlled.

Allow users to edit, update, export, and delete their information.

# 3. PRECISION AND INTELLIGENCE ENGINE

A major priority is improving the reliability and relevance of generated results.

Implement a multi-layer intelligence pipeline.

### Layer 1 — Input validation

Validate all important information before analysis.

Examples:

- Birth date validity
- Birth time format
- Time zone correctness
- Geographic coordinates
- Place-name disambiguation
- Missing information
- Contradictory inputs
- User-selected calculation systems

If a required input is missing, ask the user instead of making assumptions.

### Layer 2 — Deterministic calculation engines

All calculations that can be performed mathematically or through defined traditional rules should be handled by dedicated calculation services.

Do not depend on an LLM to perform critical astronomical or astrological calculations from memory.

Examples:

- Planetary positions
- Ascendant
- Houses
- Nakshatra
- Tithi
- Yoga
- Karana
- Dasha calculations
- Numerological calculations
- Panchang calculations
- Muhurat calculations
- Time-zone conversions
- Geographical calculations

Support configurable calculation conventions and make the selected convention visible.

For astrology, explicitly manage:
- Ayanamsha
- Sidereal or tropical framework
- House system
- Ephemeris source
- Calculation precision
- Time-zone and daylight-saving handling
- Calculation engine version

Never silently mix incompatible systems.

### Layer 3 — Knowledge retrieval

Retrieve relevant information from the approved knowledge base.

Use:
- Hybrid search
- Semantic search
- Keyword search
- Metadata filtering
- Page-level citations
- Source prioritization
- Reranking
- Context relevance scoring

The system should distinguish primary source material, translations, commentaries, modern interpretations, and secondary explanations.

### Layer 4 — Contextual reasoning

Combine relevant calculations and retrieved knowledge with the user's voluntarily supplied circumstances and goals.

The system must not produce generic interpretations when sufficient user context is available.

### Layer 5 — Personalization

Adapt the final result to:
- User's question
- Personal context
- Professional context
- Location
- Goals
- Constraints
- Preferred depth
- Selected modules
- Preferred explanation style
- Language and reading level

### Layer 6 — Validation

Before presenting a report, check:
- Calculation consistency
- Source relevance
- Citation accuracy
- Missing information
- Contradictions
- Unsupported statements
- Irrelevant recommendations
- Internal consistency
- Appropriate uncertainty disclosure

Do not manufacture precision.

A result should be described as approximate when its inputs or underlying method are approximate.

# 4. THE REPORT GENERATION EXPERIENCE

The report engine should be one of the strongest parts of the platform.

Build a modular report generator where users control exactly what they receive.

## Report customization

Users should be able to select:

- Report topic
- Knowledge domains
- Specific modules
- Time period
- Depth of analysis
- Report length
- Language
- Explanation style
- Technical level
- Personalization level
- Desired output format

Provide sensible presets, such as:

- Quick Overview
- Essential Analysis
- Detailed Analysis
- Advanced Analysis
- Complete Multidimensional Report
- Custom Report

These should be configurable by administrators.

## Dynamic report structure

A report must contain only relevant sections.

Possible sections include:

1. Executive Summary
2. User Profile and Inputs
3. Main Question
4. Relevant Knowledge Systems
5. Individual Domain Analysis
6. Cross-Domain Observations
7. Strengths and Resources
8. Challenges and Constraints
9. Current Situation
10. Historical Context
11. Opportunities
12. Potential Risks and Limitations
13. Short-Term Outlook
14. Long-Term Outlook
15. Recommended Actions
16. Practical Roadmap
17. Personalized Checklist
18. Sources and References
19. Methodology and Uncertainty
20. Final Summary

The system should dynamically include, exclude, reorder, or rename sections according to the report configuration.

Do not force all twenty sections into every report.

## Actionable recommendations

Every applicable report should translate analysis into understandable next steps.

For example:

- What can the user do?
- Why is it relevant?
- What should be prioritized?
- What constraints should be considered?
- What information could change the recommendation?
- What is the suggested timeframe?
- How can progress be evaluated?

Separate traditional interpretations from practical recommendations and evidence-based information.

## Easy-to-understand explanations

Every report should support multiple explanation levels:

- Simple: Everyday language for beginners.
- Standard: Clear explanations with useful context.
- Advanced: Technical terminology and detailed methodology.
- Expert: Detailed calculations, traditional references, assumptions, and technical explanations.

Explain unfamiliar terms when they first appear.

Use visual summaries, diagrams, timelines, structured comparisons, tables, and practical examples where appropriate.

Avoid unnecessarily complicated Sanskrit terminology or technical language without explanations.

# 5. THE SCIENCE, TECHNOLOGY AND UNIVERSE EXPERIENCE

This is a major visual and product identity requirement.

The platform should appeal to two audiences:

**Audience A:** People interested in astrology, spirituality, Vedic traditions, numerology, and traditional knowledge.

**Audience B:** People who are science-minded, analytical, technology-oriented, skeptical, or unfamiliar with spirituality.

The platform should make both audiences feel comfortable.

## Visual identity

Create a premium visual language inspired by:

- The universe
- Astronomy
- Space exploration
- Cosmic structures
- Planetary orbits
- Celestial maps
- Scientific instruments
- Data visualization
- Computational intelligence
- Modern research interfaces
- Subtle Vedic geometric patterns
- Elegant astronomical diagrams

Use a sophisticated balance of:
- Deep cosmic backgrounds
- Refined gradients
- Subtle luminous effects
- High-quality typography
- Clean scientific-style diagrams
- Precise data visualizations
- Elegant cards
- Restrained animation
- Thoughtful whitespace

Avoid making the entire interface look like a stereotypical astrology website.

Avoid excessive zodiac symbols, religious decoration, mystical effects, or clutter.

The design should feel like a combination of a premium scientific research platform, personal intelligence dashboard, and modern cosmic knowledge interface.

## Scientific-style representation

Use suitable visual representations such as:

- Planetary position diagrams
- Orbital visualizations
- Birth-chart diagrams
- Numerical pattern charts
- Timeline visualizations
- Geographical maps
- Relationship matrices
- Knowledge graphs
- Interactive comparison charts
- Structured analytical summaries

However, never imply that a visual resemblance to scientific instruments validates an astrological or numerological claim.

## Science-minded explanation mode

Create an optional explanation mode called something like:

"Analytical Mode" or "Research Perspective".

This mode should:
- Explain what data was used.
- Explain the method applied.
- Identify assumptions.
- Explain the traditional framework.
- Separate mathematical calculations from interpretations.
- Distinguish established scientific findings from traditional beliefs.
- Display source references.
- Show uncertainty and limitations.
- Avoid unsupported causal claims.

Do not attempt to manipulate skeptical users into believing something through scientific-looking language.

The goal is to make traditional systems understandable, transparent, interesting, and open to critical examination.

# 6. KNOWLEDGE BASE AND BOOK INTELLIGENCE

The platform will use a large collection of uploaded books and documents as a knowledge source.

Create a scalable knowledge management system.

Support:
- PDF
- Scanned PDF
- DOCX
- TXT
- EPUB where supported
- Other configurable document formats

Implement:

- OCR
- Text extraction
- Language detection
- Sanskrit and Hindi support
- Page-level indexing
- Chapter and section extraction
- Metadata extraction
- Duplicate detection
- Document classification
- Topic classification
- Embeddings
- Hybrid retrieval
- Source citations
- OCR confidence tracking
- Processing status
- Failed-document retry

Each knowledge source should maintain:
- Title
- Author
- Publisher
- Edition
- Language
- Publication information
- Copyright status
- Document category
- Chapter information
- Page number
- Extraction confidence
- Source reliability classification

Answers must provide verifiable references whenever the answer is based on the knowledge base.

Do not invent quotations, page numbers, authors, or book references.

Support knowledge collections such as:
- Vedas
- Upanishads
- Puranas
- Jyotish
- Astrology
- Numerology
- Vastu
- Lal Kitab
- Psychology
- Palmistry
- Samudrik Shastra
- Other administrator-defined collections

Respect copyright and digitization permissions.

# 7. COMPLETE ADMINISTRATOR CONTROL PANEL

The administrator panel must be a first-class product, not an afterthought.

I want the administrator to manage almost every business, product, content, AI, and configuration aspect dynamically from the dashboard.

Do not hardcode configurable product behavior into frontend components.

Build a centralized configuration and administration system.

## A. Main dashboard

Show:
- Total users
- Active users
- New registrations
- Subscription distribution
- Revenue metrics
- AI usage
- Token consumption
- API costs
- Report generation
- Knowledge-base statistics
- Failed jobs
- System health
- Error rates
- Recent activities

Use date filters and exportable analytics.

## B. User management

Administrators should be able to:
- View users
- Search and filter users
- Manage account status
- Assign roles
- Manage subscription plans
- View usage statistics
- Configure access permissions
- Manage quotas
- Review support requests
- Suspend or reactivate accounts
- Review audit history

Sensitive personal data must be protected through role-based permissions and audit logging.

## C. Module management

Administrators must be able to:
- Create modules
- Edit modules
- Delete or archive modules
- Enable or disable modules
- Reorder modules
- Set module dependencies
- Define required inputs
- Define optional inputs
- Configure output sections
- Configure availability by subscription
- Configure module descriptions
- Configure icons and presentation
- Define supported languages
- Configure report depth
- Configure visibility and access

Modules must be dynamically configurable.

Examples:
Astrology, Kundali, Panchang, Numerology, Vastu, Psychology, Personal Development, Career, Business, Relationships, and other future modules.

## D. AI and prompt management

Provide an administration interface for:
- System prompts
- Module prompts
- Domain-specific instructions
- Report templates
- Explanation styles
- AI model selection
- Provider configuration
- Temperature and generation settings
- Output limits
- Fallback models
- Retrieval settings
- Reranking configuration
- Context limits
- Safety instructions
- Version management
- Prompt testing
- Rollback
- A/B testing where appropriate

Store prompt versions with change history.

Never expose API keys or secrets to ordinary users or frontend code.

## E. Knowledge-base administration

Administrators must be able to:
- Upload documents
- Create collections
- Edit metadata
- Assign categories
- Review OCR
- Review extraction failures
- Reprocess documents
- Manage indexing
- Manage embeddings
- Review document citations
- Set source classifications
- Archive documents
- Configure collection access
- Review processing costs

## F. Calculation and methodology management

Allow authorized administrators to configure supported calculation methods and methodology versions.

For example:
- Ayanamsha
- House systems
- Ephemeris providers
- Numerology systems
- Calculation conventions
- Time-zone handling
- Rule packs
- Regional configurations

Configuration changes must be versioned and auditable.

Do not let administrators silently alter historical reports. Preserve the methodology and configuration version used for each generated report.

## G. Subscription and monetization management

Administrators should be able to manage:
- Subscription plans
- Free-tier access
- Paid features
- Module entitlements
- Usage limits
- Report limits
- AI quotas
- Credit systems
- Promotional offers
- Coupons
- Trial periods
- Pricing presentation
- Payment configuration
- Upgrade and downgrade rules

## H. Dynamic UI and content management

Allow administrators to manage:
- Homepage content
- Landing pages
- Navigation
- Menus
- Dashboard widgets
- Banners
- Announcements
- FAQs
- Educational content
- Help articles
- Legal pages
- Module descriptions
- Images and illustrations
- Email templates
- Notification templates
- Onboarding flows

Where practical, provide a preview before publishing.

## I. Feature flags and system configuration

Create a centralized settings interface for:
- Feature enablement
- Beta features
- Regional availability
- Language availability
- User-specific feature access
- Maintenance mode
- Rate limits
- API configuration
- Background job settings
- AI provider routing
- Logging levels
- Integration settings

## J. Roles and permissions

Implement role-based access control.

Suggested roles:
- Super Administrator
- Administrator
- Content Manager
- Knowledge Manager
- AI Manager
- Support Agent
- Analyst
- Read-only Auditor

Allow the Super Administrator to define granular permissions.

Sensitive operations must require appropriate authorization and be recorded in audit logs.

## K. Important admin architecture requirement

"Everything dynamically manageable" must be implemented through a centralized configuration-driven architecture.

Do not create fake admin controls that only change their visual appearance.

Every control must connect to:
- A real backend operation
- A persisted configuration
- An authorization rule
- Validation
- Audit logging where appropriate
- A visible success or failure result

Some infrastructure and security-critical operations will still require code or deployment changes. Clearly distinguish these from settings that can be safely managed dynamically.

# 8. USER DASHBOARD AND EXPERIENCE

Create a highly personalized user dashboard.

It should show:
- Personal overview
- Current goals
- Saved profiles
- Recent reports
- Recommended modules
- Saved insights
- Progress tracking
- Upcoming user-selected events
- Relevant reminders
- Recently explored topics
- Personalized learning recommendations

Allow users to customize their dashboard.

Provide an easy journey:

1. Register or sign in.
2. Choose language and explanation preferences.
3. Create or select a profile.
4. Select the question or goal.
5. Choose relevant modules.
6. Provide required information.
7. Review assumptions and inputs.
8. Generate the analysis.
9. Explore the modular report.
10. Save, compare, export, or update the report.

Make the process simple for beginners while retaining advanced options for experienced users.

# 9. PAST, PRESENT AND FUTURE CONTEXT

Build a structured timeline system.

Users may optionally provide important historical events, current circumstances, and future goals.

Use this information only when relevant to their request.

Support:
- Historical context
- Current situation
- User-defined milestones
- Short-term planning
- Long-term planning
- Future scenarios
- Progress tracking
- Changes in user circumstances

Clearly distinguish:
- Recorded historical information
- User-provided information
- Calculated periods
- Traditional interpretations
- Hypothetical scenarios
- Practical recommendations

Never present a prediction as a guaranteed future event.

Do not generate deterministic claims about death, serious illness, criminality, or other high-impact outcomes.

# 10. COMPARISON AND CROSS-DOMAIN INTELLIGENCE

Develop an optional cross-domain analysis engine.

For example, if a user asks about career direction, the system might combine:
- User's qualifications and experience
- Current professional circumstances
- Stated interests and constraints
- Relevant astrological interpretations, if selected
- Relevant numerological interpretations, if selected
- Psychological self-reflection, if selected
- Practical career information

The report should show each perspective separately before presenting any combined observations.

Do not manufacture agreement between different systems.

If two methodologies provide different interpretations, explain the differences instead of forcing a single conclusion.

The final output should help users understand the perspectives and make their own decisions.

# 11. TRUST, TRANSPARENCY AND RESPONSIBLE AI

Trust must be built into the product architecture.

Implement:

- Clear data provenance
- Verifiable citations
- Methodology disclosure
- Calculation transparency
- Uncertainty labels
- Input confirmation
- Correction workflows
- Report version history
- User feedback
- Explanation of limitations

Use clear labels such as:
- Calculated result
- Retrieved source information
- Traditional interpretation
- Psychological reflection
- User-provided information
- Evidence-based information
- Hypothetical scenario
- Uncertain or approximate result

Psychology features should support education and self-reflection, not claim to diagnose mental-health conditions.

Do not infer honesty, intelligence, morality, health, criminality, or hidden psychological traits from a person's face or body.

Face and palm features should be handled with appropriate consent, privacy protections, and limitations. Traditional interpretations should be clearly identified as such.

Never use fear-based predictions, manipulative language, or fabricated certainty to encourage subscriptions or engagement.

# 12. TECHNICAL ARCHITECTURE AND ENGINEERING QUALITY

Inspect the existing technology stack before changing it.

Do not replace a working framework merely because another framework is available.

Improve the current application using maintainable architecture.

Important requirements:

- Modular domain architecture
- Reusable components
- Centralized configuration
- Secure authentication
- Role-based authorization
- Database-backed settings
- API validation
- Background processing
- Error handling
- Logging and monitoring
- Caching
- Rate limiting
- Automated tests
- Database migrations
- Secure file storage
- Scalable AI integrations

Keep calculation services, retrieval services, AI reasoning, user profiles, reports, and administration logically separated.

Create provider abstractions so AI models, embedding providers, OCR engines, and external services can be changed without rewriting the entire application.

Do not expose private keys in frontend code.

Do not store sensitive user information in public storage.

Use secure, auditable access to administrative functions.

# 13. PERFORMANCE AND COST OPTIMIZATION

The platform should scale without unnecessarily increasing operational costs.

Implement:
- Caching for repeatable calculations
- Embedding reuse
- Deduplicated document processing
- Background report generation
- Queue-based processing
- Token usage monitoring
- Model routing
- Smaller models for suitable tasks
- Higher-capability models for complex reasoning
- Context optimization
- Retrieval optimization
- Configurable usage quotas

Track the cost of each generated report and each AI operation.

Administrators should be able to monitor costs by user, module, model, provider, and date range.

# 14. DESIGN AND USER INTERFACE REQUIREMENTS

Use my existing Stitch design as the primary visual reference.

Before modifying the interface:

1. Inspect the current pages.
2. Identify the design system.
3. Review typography, spacing, colors, cards, navigation, icons, and responsive behavior.
4. Identify inconsistencies.
5. Identify missing screens.
6. Preserve strong existing design decisions.
7. Improve weak or incomplete components.

Maintain a coherent visual identity across:
- Public website
- User onboarding
- User dashboard
- Module pages
- Report pages
- Knowledge library
- Account settings
- Subscription pages
- Admin dashboard
- Admin management pages

Build responsive interfaces for desktop, tablet, and mobile.

Avoid generic AI-dashboard aesthetics.

Prioritize readability, accessibility, usability, and visual consistency.

Animations must be subtle and purposeful.

# 15. IMPLEMENTATION WORKFLOW — VERY IMPORTANT

Do not blindly modify files or generate an entirely new codebase.

Follow this sequence.

## PHASE 1 — EXISTING PROJECT AUDIT

Inspect the complete existing project.

Identify:
- Framework
- Folder structure
- Existing components
- Existing routes
- Database
- Backend services
- API endpoints
- Authentication
- AI integrations
- Existing prompts
- Existing calculation logic
- Admin functionality
- Current bugs
- Incomplete features
- Design inconsistencies
- Security problems
- Performance bottlenecks

Prepare a concise audit with:
1. What already works
2. What is partially implemented
3. What is missing
4. What needs improvement
5. What should not be changed
6. Highest-priority risks

Do not claim a feature exists unless you verify its implementation.

## PHASE 2 — ARCHITECTURE AND IMPROVEMENT PLAN

Prepare a prioritized implementation plan.

For each change, specify:
- Feature
- Existing implementation
- Required improvement
- Files affected
- Backend requirements
- Database changes
- UI changes
- Dependencies
- Testing requirements
- Risks

Avoid unnecessary rewrites.

## PHASE 3 — IMPLEMENTATION

Implement improvements in logical modules.

Start with the most important foundations:

1. Centralized configuration
2. User profile and personalization
3. User goal and intent selection
4. Modular report engine
5. Calculation and methodology services
6. Knowledge retrieval and citation
7. AI orchestration
8. Dynamic administration
9. Subscription and entitlement controls
10. Trust and transparency features

Preserve existing working functionality.

Use database migrations when changing schemas.

Do not introduce fake data or placeholder interactions into production features.

## PHASE 4 — ADMINISTRATOR CONTROL VERIFICATION

Test every administrative control.

Verify that:
- Settings persist after refresh.
- Changes are reflected in the relevant user experience.
- Permissions are enforced on the backend.
- Unauthorized users cannot modify settings.
- Configuration versions are recorded.
- Failed changes display meaningful errors.
- Changes can be rolled back where supported.

## PHASE 5 — QUALITY ASSURANCE

Test:
- New-user onboarding
- Returning-user experience
- Missing birth details
- Incorrect birth details
- Different geographical locations
- Different languages
- Different report depths
- Different selected modules
- Conflicting knowledge sources
- Unsupported questions
- Low-confidence OCR
- Failed AI provider
- Failed background jobs
- Subscription restrictions
- Administrator permissions
- Mobile layouts
- Data privacy
- Report export
- Report history

Do not mark a feature complete simply because its screen renders.

A feature is complete only when its UI, backend, data persistence, authorization, error handling, and tests work correctly.

# 16. NON-NEGOTIABLE PRODUCT PRINCIPLES

1. User intent comes before automatic analysis.
2. Personalization must be meaningful, not cosmetic.
3. Users control which domains are included.
4. Missing information must never be silently invented.
5. Deterministic calculations must not be delegated to LLM guesswork.
6. Traditional interpretations must be distinguishable from scientific evidence.
7. Reports must be understandable to ordinary people.
8. Advanced users must be able to inspect methodology and sources.
9. Recommendations should be relevant to the user's goals and constraints.
10. Conflicting interpretations must be disclosed.
11. Admin controls must perform real backend operations.
12. Configurable settings must persist.
13. Existing working functionality must be preserved.
14. Privacy and security must be built in.
15. The design must feel premium, modern, scientific-inspired, and cosmic without sacrificing clarity.
16. The platform must be modular enough to introduce new domains without rebuilding its foundation.
17. Every important output should be traceable to its inputs, methodology, and sources.
18. The system must never promise guaranteed future outcomes.

# 17. FINAL EXPECTATION

I do not want a superficial UI redesign or a collection of disconnected features.

I want the existing application to evolve into a unified, intelligent, personalized, modular platform.

Its most important differentiator should be:

**A platform that understands what each individual wants, considers the relevant aspects of their circumstances, selects appropriate knowledge systems, explains its reasoning transparently, and generates a precise, understandable, customized output.**

The administration panel should provide comprehensive, secure, dynamic control over the product without requiring developers to change code for ordinary content, prompt, module, subscription, and configuration updates.

The user experience should be welcoming to both spiritually interested people and analytical, science-minded people.

## YOUR FIRST RESPONSE AND ACTION

Start with PHASE 1: EXISTING PROJECT AUDIT.

Do not immediately rewrite the application.

First inspect the available project files and existing implementation. If Stitch screens are accessible, compare them with the current application.

Then return:
- Existing architecture summary
- Current feature inventory
- Critical gaps
- Personalization architecture proposal
- Dynamic admin architecture proposal
- UI/UX improvement proposal
- Prioritized implementation roadmap

After the audit, begin implementing the highest-priority improvements in small, verifiable stages.

For each stage, report exactly:
- What was changed
- Which files were modified
- What functionality is now working
- What tests were performed
- What remains incomplete

**Build on the existing project. Preserve what works. Improve what is weak. Implement what is missing. Never claim completion without verification.**