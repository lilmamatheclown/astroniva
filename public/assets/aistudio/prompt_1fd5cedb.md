# ASTRONIVA — COMPLETE SIMPLE-BY-DESIGN UX TRANSFORMATION
## Make the entire platform understandable and usable for everyone

### YOUR ROLE

Act as an elite team of:

- Principal UX/UI Designer
- Universal Accessibility Specialist
- Senior Product Designer
- Human-Computer Interaction Researcher
- Cognitive Load and Usability Specialist
- Senior React Engineer
- Frontend Architect
- Full-Stack Developer
- Design System Engineer
- UX Content Designer
- Quality Assurance Engineer

Your mission is to transform the EXISTING Astroniva / Cosmic Intelligence platform into an exceptionally simple, intuitive, accessible, welcoming, and easy-to-use experience.

The target is an application that can be used independently by:

1. A 10-year-old child who has never used a complicated application.
2. A 60-year-old person with little computer or smartphone experience.
3. A person who cannot easily understand technical English.
4. Someone who has never used astrology, numerology, Vastu, or any other traditional knowledge system.
5. Someone who understands technology but wants a fast and uncomplicated experience.
6. An advanced professional who still needs access to detailed tools, calculations, controls, and specialist features.

The platform must be simple without becoming limited.

**DO NOT REMOVE ADVANCED FUNCTIONALITY. MAKE ADVANCED FUNCTIONALITY EASY TO FIND, EASY TO UNDERSTAND, AND EASY TO USE.**

---

# 1. THE CORE PRODUCT VISION

The existing application contains many powerful knowledge systems and intelligent features.

However, users should never need to understand the platform's internal complexity before they can benefit from it.

A user should be able to open Astroniva and immediately understand:

- What is this application?
- What can I do here?
- Where should I start?
- What information do I need to provide?
- What will happen when I click something?
- Where can I find my results?
- How can I understand those results?
- How do I explore more advanced information?
- Where can I get help?

The application should feel like a friendly guide.

It should not feel like a complicated control panel, professional research dashboard, or technical astrology software when someone first opens it.

## Our central design philosophy

**One screen. One clear purpose. One obvious next step.**

Every screen should answer three questions:

1. Where am I?
2. What can I do here?
3. What should I do next?

Never force users to understand complicated terminology, long menus, technical options, or multiple unrelated controls.

---

# 2. IMPORTANT: PRESERVE THE ENTIRE EXISTING APPLICATION

Before changing the application, inspect its actual current state.

The earlier project audit identified these architectural components:

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Express
- Google Gemini integration
- Deterministic calculation engines
- Astrology engine
- Numerology engine
- Panchang engine
- Vastu engine
- Psychology engine
- RAG knowledge engine
- Combined analysis orchestrator
- Workspace and profile functionality
- AdminLabView
- ObservatoryShell
- ThreeLensCard
- Existing custom astronomical and Vedic visualizers

These are initial audit references, not permission to assume that the current deployment still has exactly the same implementation.

Reinspect the current repository, deployed application, routes, components, and latest changes.

Preserve every working feature.

Do not:
- Replace the application with a new starter project.
- Delete working calculation engines.
- Remove knowledge-base functionality.
- Remove advanced report sections.
- Delete administrative tools.
- Replace actual functionality with mock screens.
- Create dead buttons or decorative controls.
- Break existing APIs.
- Make the application less powerful.

The transformation is primarily about how users discover, understand, and operate existing capabilities.

---

# 3. CREATE A SIMPLE DEFAULT EXPERIENCE

Implement a new default experience called:

**Easy Mode**

Easy Mode must be enabled by default for new users.

It should make the entire platform straightforward to understand.

Create a clearly accessible option to switch between:

### Easy Mode
For beginners, children, elderly users, and people who prefer simplicity.

### Advanced Mode
For experienced users who want deeper controls, specialist terminology, full calculations, detailed settings, and more technical information.

Important:

These must NOT be two different applications.

They must be two presentation levels using the same backend, data, permissions, calculation engines, and features.

Users can switch modes at any time.

Remember their preference in their profile.

Do not make the user feel that Easy Mode is inferior.

Easy Mode must still provide access to every important feature.

When an advanced feature is opened from Easy Mode, explain what it does before asking the user to use it.

Example:

Instead of showing:

"Ayanamsha Configuration"

Show:

"Chart calculation settings"

Help text:

"This setting changes how your birth chart is calculated."

Add an optional "More details" link to explain the technical concept.

---

# 4. REDESIGN THE ENTIRE NAVIGATION SYSTEM

Navigation must become extremely simple.

The user should never need to search through a large complicated sidebar to find common tasks.

## Suggested primary navigation

Use a small number of familiar destinations:

1. Home
2. Ask
3. My Reports
4. My Details
5. Help

Create a separate "Explore" area for discovering all platform capabilities.

Use the existing design and navigation structure as a starting point, but simplify its presentation.

### Home

Show the user's starting point.

### Ask

Let the user ask any question in natural language.

### My Reports

Show all previously generated reports in an easy-to-understand format.

### My Details

Allow users to view and update their profiles, preferences, goals, and relevant information.

### Help

Explain how to use the application and answer questions about its features.

## Explore

Group existing modules into simple categories:

**Myself**
- Understand myself
- Astrology and birth chart
- Numerology
- Psychology and self-reflection
- Palmistry
- Traditional face-reading knowledge

**My Life**
- Career and work
- Business
- Money and planning
- Family and relationships
- Education and learning
- Personal development

**My Home and Place**
- Vastu
- Home layout guidance
- Geography-related context
- Traditional environmental guidance

**Time and Planning**
- Daily Panchang
- Tithi
- Nakshatra
- Muhurat
- Choghadiya
- Important dates and timing

**Ancient Knowledge**
- Vedas
- Upanishads
- Puranas
- Jyotish literature
- Lal Kitab
- Other knowledge collections

All existing modules must remain accessible.

The names above are beginner-friendly presentation labels. Preserve original technical names inside each module where appropriate.

## Navigation rules

- Never show too many choices simultaneously.
- Use short labels.
- Use recognizable icons together with text.
- Avoid icon-only navigation.
- Keep the navigation consistent on every screen.
- Keep primary destinations visible.
- Put specialist tools under Explore or Advanced Tools.
- Never hide important actions behind hover-only interactions.
- Provide a visible Home or Back action.
- Clearly indicate the current location.

On mobile, consider a simple bottom navigation with no more than five primary destinations.

On desktop, use a compact sidebar or a similarly clear navigation layout.

---

# 5. COMPLETELY REDESIGN THE HOME DASHBOARD

The home screen is the most important screen in the product.

A beginner must understand it immediately without needing a tutorial.

## Home screen structure

### A. Friendly welcome

Example:

"Hello! Welcome to Astroniva."

"Let's explore what you would like to understand today."

Avoid long introductory paragraphs.

### B. One main question box

Make this the most prominent action.

Heading:

**What would you like help with today?**

Placeholder:

"Type your question here..."

Examples:

- Help me understand my career.
- I want to start a business.
- Tell me about my birth chart.
- Help me understand myself.
- I want to know about my home.
- Help me plan an important date.
- I want to explore my future goals.

Provide an obvious "Get Help" or "Ask" button.

Allow voice input if supported, but never force users to use a microphone.

### C. Simple category cards

Display six to eight useful starting options.

Examples:

- Understand myself
- Work and business
- Family and relationships
- Home and Vastu
- Choose an important date
- Personal growth
- Explore ancient knowledge
- View my reports

Use short labels, large clickable cards, clear icons, and one-line descriptions.

Do not place detailed technical information on these cards.

### D. Continue where you left off

Show:
- Recent reports
- Saved profiles
- Active goals
- Recently explored topics

### E. Helpful guidance

Show one or two contextual recommendations.

Do not overwhelm the homepage with dozens of recommendations, statistics, graphs, and banners.

### F. Help button

Provide a visible help option at all times.

---

# 6. BUILD AN INTELLIGENT GUIDED EXPERIENCE

This is one of the most important functional improvements.

Most users do not know which tool or module they need.

Do not expect users to understand the architecture of the application.

Instead, guide them from their goal.

## Example: Career guidance

The user clicks:

"I want help with my career."

The application should start a friendly guided journey.

### Step 1 — Understand the goal

Ask:

"What would you like to understand about your career?"

Possible choices:
- I want to find a career direction.
- I want to grow in my current job.
- I want to change my career.
- I want to start a business.
- I want to understand my strengths.
- I have a different question.

### Step 2 — Understand the user

Ask only relevant questions.

Examples:
- What do you currently do?
- What are you trying to achieve?
- What is your biggest difficulty?
- What would you like to improve?

Allow the user to skip optional questions.

### Step 3 — Choose the analysis

Show relevant approaches in simple language.

For example:

- Personal strengths and self-reflection
- Birth chart insights
- Numerology insights
- Practical career guidance
- A combined analysis

Explain each choice in one simple sentence.

Recommend a suitable default combination based on the user's goal, but let the user make the final choice.

### Step 4 — Review information

Show a simple summary of the information provided.

Allow editing before generating a report.

### Step 5 — Generate the result

Show a friendly progress indicator.

Explain what is happening using understandable language.

Do not display technical backend logs or model terminology.

### Step 6 — Show a clear report

Present the important information first.

Make further detail available through clearly labeled sections.

## Apply this guided experience across ALL modules.

Examples:

- Business guidance
- Numerology
- Kundali
- Vastu
- Relationship analysis
- Panchang
- Muhurat
- Psychology
- Personal growth
- Knowledge-library questions
- Combined multidimensional analysis

Users should not need to know the name of the underlying feature.

They should start with what they want to accomplish.

---

# 7. SIMPLIFY ALL FORMS AND QUESTIONNAIRES

The existing platform may require users to enter several pieces of information.

Make every input flow simple.

## Form design rules

1. Ask one understandable question at a time when a guided flow is appropriate.
2. Avoid putting 20 fields on one screen.
3. Divide longer forms into small steps.
4. Clearly show progress.
5. Make optional questions visibly optional.
6. Explain why an important piece of information is needed.
7. Allow users to go back.
8. Allow users to skip optional information.
9. Save progress where practical.
10. Show errors directly beside the field.
11. Never clear already entered information after an error.
12. Allow users to review all information before submitting.

## Date of birth

Use a clear date picker.

Show an example of the expected format.

## Birth time

Explain why birth time matters.

Offer:

- I know my birth time.
- I am not completely sure.
- I do not know my birth time.

When the birth time is unknown, do not invent it.

Explain which results may become approximate or unavailable.

## Birthplace

Allow users to search for a place by name.

Show the selected location clearly.

Explain the purpose of location information.

Do not make users manually enter latitude, longitude, or time-zone codes in Easy Mode.

Keep specialist configuration available in Advanced Mode.

## User circumstances and goals

Use familiar questions.

Avoid specialist terminology.

For example:

Instead of "Professional profile context", use:

"What kind of work do you do?"

Instead of "Temporal objective", use:

"What would you like to achieve, and by when?"

---

# 8. MAKE COMPLEX KNOWLEDGE EASY TO UNDERSTAND

The platform contains many specialized concepts.

A beginner should never be expected to know their meaning.

Create a plain-language explanation system.

Examples:

| Technical term | Beginner-friendly explanation |
|---|---|
| Kundali | Your birth chart |
| Lagna | Your rising sign or ascendant |
| Nakshatra | A section of the Moon's path used in Vedic astrology |
| Dasha | A planetary period in Vedic astrology |
| Antardasha | A smaller period within a main planetary period |
| Ayanamsha | A calculation setting used in certain astrology systems |
| Tithi | A lunar day |
| Muhurat | A traditionally chosen time for an activity |
| Choghadiya | A traditional method of dividing the day into time periods |
| Brahmasthan | The central area in a traditional Vastu layout |
| Lo Shu Grid | A number arrangement used in one numerology method |

These are examples. Build a reusable glossary from the actual terms used throughout the application.

## Explanation behavior

Whenever a technical term first appears:

- Show its familiar meaning.
- Explain it in one or two simple sentences.
- Provide an example where useful.
- Offer a "Learn more" action.

Allow users to open a small explanation panel without leaving their current page.

Do not remove technical terminology entirely.

Show specialist terms in Advanced Mode and in the detailed sections of reports.

---

# 9. REDESIGN ALL REPORTS AND AI ANSWERS

The report engine must be understandable even for someone with very little reading experience.

The application may generate complex multidimensional reports, but the presentation must be simple.

## Report structure

Every report should begin with a clear overview.

### First section — Your answer

Start with:

"Here is what we found."

Provide a short summary that directly answers the user's question.

### Second section — The important points

Show a small number of key observations.

Use plain language and short paragraphs.

### Third section — What this means for you

Explain how the information relates to the user's question and stated goals.

### Fourth section — What you can do next

Provide practical and understandable next steps where appropriate.

### Fifth section — Learn more

Let users open detailed analysis sections individually.

### Sixth section — How we reached this result

Allow users to see:
- Information they provided
- Calculations performed
- Knowledge sources used
- Traditional interpretations
- Assumptions
- Limitations
- Uncertain inputs

Do not make users read all technical details before understanding the main answer.

## Report interaction

Every section should have clear controls:

- Read more
- Explain this
- Why is this important?
- Show calculation
- Show sources
- Save this
- Ask a follow-up question

Do not use obscure icons without labels.

## Explanation levels

Retain the existing four levels:

1. Simple
2. Standard
3. Advanced
4. Expert

Make Simple the default.

Provide a clear, visible way to change the level.

The language should change according to the selected level, not merely the amount of content.

## Report readability

- Use short paragraphs.
- Use descriptive headings.
- Use numbered steps where appropriate.
- Use simple comparison tables.
- Use diagrams only when they improve understanding.
- Explain every important chart.
- Avoid excessive technical abbreviations.
- Avoid unexplained Sanskrit or English specialist vocabulary.
- Provide clear units and labels.
- Avoid long uninterrupted walls of text.

## Honesty and trust

Clearly distinguish between:
- Mathematical calculation
- Retrieved source information
- Traditional interpretation
- Evidence-based information
- Psychological self-reflection
- User-provided information
- Estimated or uncertain results

Do not portray astrology, numerology, Vastu interpretations, or traditional predictions as established scientific facts.

Do not use scientific-looking graphics to imply that an interpretation has been scientifically proven.

---

# 10. MAKE EVERY EXISTING MODULE EASY TO USE

Inspect every existing module and transform its complete user experience.

Do not limit improvements to the homepage.

## A. Astrology and Kundali

Make the following approachable:
- Birth chart
- Planet information
- Houses
- Nakshatra
- Yogas
- Doshas
- Dasha
- Antardasha
- Compatibility

The first screen should show an easy-to-understand overview.

Allow users to open detailed chart components individually.

Every diagram must have an explanation.

## B. Numerology

Provide simple number summaries and clear explanations.

Allow users to explore different supported systems without overwhelming them.

Explain the difference between Pythagorean and Chaldean systems.

## C. Panchang and Muhurat

Make date and time selection straightforward.

Explain each relevant Panchang element.

Provide easy-to-understand date summaries and time windows.

Display the location and time zone used.

## D. Vastu

Allow users to provide relevant room, home, or layout information through an understandable guided flow.

Do not require users to understand complex Vastu terminology before starting.

Show visual explanations and clearly labeled guidance.

Keep structural and professional building advice within appropriate limitations.

## E. Psychology

Use clear and sensitive questions.

Explain the purpose of self-reflection exercises.

Do not make the user feel judged.

Make results supportive, understandable, and non-diagnostic.

## F. Palmistry and Samudrik Shastra

Explain what information is needed and why.

Make consent and privacy visible.

Keep traditional interpretations clearly labeled.

Do not infer sensitive psychological, medical, moral, or criminal traits from someone's physical appearance.

## G. Gemstones and Remedies

Show understandable information.

Explain traditional context, limitations, and safety considerations.

Do not make expensive purchases feel compulsory.

## H. Ancient Knowledge Library

Users should be able to:
- Search for a topic.
- Ask a question.
- Find a book.
- Read a simple answer.
- Open the original reference.
- Understand difficult terminology.

Hide complex indexing and OCR terminology from ordinary users.

## I. Combined Intelligence Studio

This is an advanced capability and must become easy for beginners.

A user should choose a goal rather than being forced to select four or five technical systems.

Automatically suggest relevant modules.

Let the user customize their selections when desired.

Explain which systems are included and why.

Keep separate interpretations distinct before presenting combined observations.

---

# 11. CREATE A UNIVERSAL HELP SYSTEM

No user should feel lost.

Create an easy-to-find help system available throughout the application.

## Help center

Include:
- How to get started
- How to create a profile
- How to enter birth information
- How to ask a question
- How to create a report
- How to understand a report
- How to find saved reports
- How to use every major module
- How to change settings
- How to switch modes

## Contextual help

Every important screen should provide relevant assistance.

Example:

On the birth-time field:

"Not sure about your birth time? That's okay. You can continue, but some chart details may be approximate."

On the report screen:

"Tap any section to understand it in more detail."

On the Panchang screen:

"Choose a date to see the traditional calendar information for that day."

## Guided first-use tour

Create an optional, short introduction.

Show no more than one helpful tip at a time.

Provide:
- Next
- Back
- Skip
- Do not show again

Do not force a long tutorial before the user can use the application.

## Easy AI help assistant

Create a friendly application-help assistant.

It should answer questions such as:

- Where do I find my reports?
- How can I create a Kundali?
- What does this word mean?
- How do I change my birth time?
- How do I generate a simple report?
- How do I use this feature?

The help assistant must explain how to use the application, not merely answer questions about astrology.

---

# 12. ADD OPTIONAL VOICE AND READ-ALOUD SUPPORT

Many users may find reading long reports difficult.

Where supported, provide:

- Read this page aloud
- Read this answer aloud
- Pause
- Resume
- Stop
- Adjust reading speed
- Speech-to-text for questions
- Language selection

Make these options easy to find.

Do not make audio automatic.

Do not require microphone permission to use the platform.

Always preserve a text alternative.

---

# 13. CREATE A VERY CLEAR DESIGN SYSTEM

Preserve Astroniva's identity and existing Stitch visual direction.

The design should continue to reflect:

- The universe
- Astronomy
- Knowledge
- Technology
- Scientific exploration
- Traditional wisdom

But simplify its visual implementation substantially.

The interface should feel:

- Clean
- Calm
- Warm
- Premium
- Familiar
- Friendly
- Modern
- Trustworthy
- Easy to read

It should NOT feel:
- Childish
- Overly mystical
- Overly decorative
- Like a complicated science dashboard
- Like a crowded administration panel
- Like a dense professional astrology calculator

## Color system

Retain the established design tokens where appropriate.

Use:
- Clear primary text
- Subtle backgrounds
- Strong contrast
- Consistent action colors
- restrained accent colors

Do not use too many competing gradients.

Avoid making important text low-contrast merely to preserve a decorative cosmic appearance.

## Typography

Prioritize readability over decorative typography.

Use:
- Large, clear headings
- Comfortable body text
- Consistent font sizes
- Readable line spacing
- Simple button labels

Keep decorative display fonts for appropriate headings only.

Use a highly readable body font.

Support text enlargement without breaking layouts.

## Buttons

Every important button should be:
- Large
- Clearly labeled
- Easy to identify
- Easy to tap
- Visually consistent

Prefer labels such as:
- Start
- Continue
- Next
- Back
- Save
- Cancel
- See details
- Get my report
- Ask a question

Avoid unclear labels such as:
- Execute
- Initialize
- Process
- Configure
- Synthesize

unless technical users specifically need them.

## Cards

Use simple cards with:
- One clear heading
- One short description
- One recognizable icon
- One obvious action

Do not overload cards with several buttons and unrelated information.

## Spacing

Provide generous spacing.

Separate related groups.

Avoid crowded layouts.

Make touch targets comfortable for people with limited motor precision.

## Icons

Icons should support text, not replace text.

Never assume everyone knows the meaning of an unfamiliar icon.

---

# 14. ACCESSIBILITY REQUIREMENTS

Treat accessibility as an essential product requirement, not a final optional enhancement.

Target WCAG 2.2 Level AA as the design and implementation baseline.

Implement the following:

### Readability
- Comfortable default text size.
- User-controlled font enlargement.
- Strong text contrast.
- Clear headings.
- Short and understandable instructions.
- Simple language.

### Motor accessibility
- Large interactive controls.
- Adequate spacing between buttons.
- Keyboard navigation.
- No feature that requires dragging alone.
- No hover-only controls.
- No unnecessarily precise pointer movements.

Aim for approximately 44–48 CSS pixels for common interactive controls.

Meet applicable WCAG target-size and spacing requirements.

### Visual accessibility
- Do not rely on color alone.
- Use text labels for statuses.
- Show visible focus outlines.
- Respect browser zoom.
- Support high-contrast preferences where practical.

### Cognitive accessibility
- Use predictable layouts.
- Keep navigation consistent.
- Avoid unexpected changes.
- Avoid unnecessary popups.
- Avoid too many choices at once.
- Give users time to read.
- Provide clear confirmation after actions.
- Explain mistakes in simple language.

### Screen readers
- Use semantic HTML.
- Label form controls.
- Describe important images.
- Ensure buttons and menus have meaningful accessible names.
- Announce important success and error feedback.

### Motion
- Avoid excessive animation.
- Support reduced-motion preferences.
- Never make an animation necessary to understand an instruction.

---

# 15. MOBILE EXPERIENCE MUST BE EXCELLENT

Many people will access the platform through smartphones.

Do not simply shrink the desktop interface.

Design a genuine mobile-friendly experience.

Requirements:
- Large touch controls.
- Clear mobile navigation.
- No unnecessary horizontal scrolling.
- Readable text.
- Simple cards.
- Short forms.
- Clear back navigation.
- Proper modal sizing.
- Easy-to-use date and location selection.
- Comfortable report reading.
- Responsive diagrams.
- No tiny icons or hidden actions.

Test at:
- 360 × 800
- 390 × 844
- 430 × 932
- 768 × 1024
- 1440 × 900

Preserve all features on mobile.

---

# 16. THE ADMIN PANEL MUST REMAIN POWERFUL

Important: This transformation is primarily for the ordinary user experience.

Do not damage administrator capabilities.

Keep the administrator panel separate from ordinary navigation.

Administrators still require access to:
- Users
- Roles and permissions
- Modules
- AI prompts
- Models
- Knowledge base
- OCR
- RAG evaluation
- Calculation methods
- Subscriptions
- Quotas
- CMS
- Feature flags
- Costs and usage
- Audit logs
- System settings

However, improve administrator usability too.

Use:
- Clear section names
- Searchable settings
- Descriptive labels
- Short explanations
- Grouped controls
- Preview before publishing
- Save confirmation
- Change history
- Rollback explanations
- Confirmation for destructive actions

Offer guided setup for complicated administrator tasks.

Do not remove advanced settings or reduce administrative permissions simply to make the screen look simpler.

Never expose admin controls to ordinary users.

---

# 17. MAKE THE ENTIRE PLATFORM CONSISTENT

Every part of the application must follow the same rules.

Create reusable components for:

- Page headers
- Navigation
- Section headings
- Buttons
- Cards
- Form fields
- Step-by-step flows
- Tooltips
- Help panels
- Modals
- Confirmations
- Notifications
- Progress indicators
- Report sections
- Source references
- Empty states
- Error states
- Loading states

Do not allow each module to invent its own different interaction style.

A user should learn how to use one module and then find other modules familiar.

The same button should behave consistently across the entire application.

---

# 18. WORDING AND CONTENT RULES

All user-facing text should be simple.

Prefer short familiar sentences.

Use common everyday English by default.

Avoid unnecessary:
- Technical terms
- Long paragraphs
- Abbreviations
- Complicated headings
- Scientific jargon
- Specialist terminology
- Abstract descriptions
- Ambiguous labels

Whenever an unfamiliar term is genuinely necessary, explain it.

For example:

Bad:

"Explore your multidimensional astrological and numerological attributes through advanced analytical synthesis."

Better:

"Understand your birth chart and numbers together."

Bad:

"Configure your preferred calculation methodology."

Better:

"Choose how your chart should be calculated."

Bad:

"Access historical analytical outputs."

Better:

"See your previous reports."

Never speak down to users.

The interface should be respectful and adult-friendly, not cartoonish or childish.

The goal is simplicity, not childish presentation.

Support configured languages consistently across the interface, reports, help content, and important system messages.

Do not leave half the application translated.

---

# 19. BUILD A FRIENDLY ERROR AND RECOVERY EXPERIENCE

Every error should tell the user:

1. What happened?
2. What does it mean?
3. What should the user do next?

Example:

Bad:

"API Error 500."

Better:

"We couldn't create your report right now. Your information has been saved. Please try again."

Example:

Bad:

"Invalid location coordinates."

Better:

"We couldn't find this place. Please select another location."

Never display raw server traces, code, API keys, stack traces, or internal technical messages to ordinary users.

Preserve entered information after recoverable errors.

Provide retry actions where appropriate.

Confirm before:
- Deleting information
- Replacing a saved profile
- Removing a report
- Cancelling an important operation

Where possible, provide undo for reversible actions.

---

# 20. KEEP THE ADVANCED FEATURES EASY TO DISCOVER

A major risk of simplification is hiding useful functionality.

Avoid this.

Create a clear hierarchy.

### Level 1 — Everyday use

The user sees simple, common actions.

### Level 2 — More options

The user can customize the report, add knowledge systems, and explore additional sections.

### Level 3 — Advanced tools

The user can access detailed calculations, technical configuration, expert reports, source analysis, comparisons and specialist options.

Advanced functions must remain reachable through clear links.

Do not bury them in obscure menus.

Do not remove them.

Users must always be able to return to the simple experience.

---

# 21. AUDIT THE REAL APPLICATION SCREEN BY SCREEN

Before implementing the transformation, perform a complete UX audit.

Inspect the currently deployed application and the current source code.

Do not assume the earlier audit is still fully current.

Inspect every implemented route and view.

Include at minimum:

- Landing/home screen
- Main dashboard
- Onboarding
- User profiles
- Workspace
- Combined Intelligence Studio
- Astrology
- Numerology
- Panchang
- Vastu
- Psychology
- Palmistry and Samudrika
- Gemstones and remedies
- Knowledge Library
- AI chat
- Reports
- Report details
- Saved items
- Settings
- Help
- Admin dashboard
- Knowledge administration
- OCR review
- RAG testing
- User management
- Other implemented screens

For each screen, document:

1. Its purpose.
2. Its current layout.
3. Every visible option.
4. Every visible button.
5. Every confusing term.
6. Every unnecessary choice.
7. Navigation problems.
8. Accessibility issues.
9. Mobile usability issues.
10. What should be simplified.
11. What advanced functionality must be preserved.

Create a screen-by-screen improvement matrix.

If a route or screen cannot be accessed, report that limitation rather than pretending to inspect it.

---

# 22. IMPLEMENTATION PLAN

Do not attempt a blind full rewrite.

Proceed in well-defined stages.

## Stage 1 — Full UX and visual audit

Inspect the existing site and source code.

Identify the most confusing screens and highest-impact problems.

Return a screen inventory and a prioritized redesign plan.

## Stage 2 — Information architecture

Simplify the navigation.

Define Easy Mode and Advanced Mode.

Create the new user journey.

Map every existing module to the new navigation.

Verify that no feature becomes unreachable.

## Stage 3 — Design system

Create or refine shared:
- Typography
- Spacing
- Colors
- Buttons
- Cards
- Navigation
- Forms
- Dialogs
- Help components
- Accessibility patterns

## Stage 4 — Home and navigation implementation

Build the new simple homepage.

Implement the new navigation.

Ensure it works on desktop and mobile.

## Stage 5 — Guided user journeys

Implement goal-first and module-first guided workflows.

Make input forms easier.

Reduce unnecessary questions.

Preserve accurate calculation requirements.

## Stage 6 — Report experience

Redesign report presentation.

Implement the simple summary, key points, practical actions, and expandable expert details.

Preserve all original analytical information.

## Stage 7 — All module experiences

Apply the design system and usability standards to every existing module.

Do not redesign only the most visible screens.

## Stage 8 — Help, accessibility and voice support

Implement contextual assistance, understandable explanations, read-aloud support where feasible, and accessibility improvements.

## Stage 9 — Administration and advanced functionality

Preserve full administrator functionality.

Make technical options easier to understand.

Keep advanced tools accessible.

## Stage 10 — Full quality assurance

Test the complete application at desktop, tablet and mobile sizes.

Test actual interactions, not merely screenshots.

---

# 23. REAL USABILITY TESTING

Create realistic task-based testing.

Test scenarios for users with very different levels of digital experience.

A simulated user profile must not be treated as proof of actual user comprehension. Where possible, conduct usability sessions with people representing the target audiences.

## Beginner test scenarios

Can the user:

1. Open Astroniva and understand what it does?
2. Ask a simple question?
3. Find the right feature without knowing its technical name?
4. Enter birth details?
5. Understand why the information is requested?
6. Generate a report?
7. Understand the main result?
8. Open additional explanations?
9. Save a report?
10. Find the report again?
11. Change personal information?
12. Get help when confused?

## Older or low-digital-literacy test scenarios

Can the user:

1. Read the screen comfortably?
2. Identify the main action?
3. Operate all important buttons?
4. Understand the labels?
5. Complete a form without assistance?
6. Go back without losing information?
7. Recover from an error?
8. Understand a report without specialist knowledge?
9. Find the Help area?
10. Return to the homepage?

## Advanced test scenarios

Can the user:

1. Open Advanced Mode?
2. Access specialist functionality?
3. Inspect calculation settings?
4. Customize a report?
5. Access source citations?
6. Use advanced knowledge tools?
7. Compare analyses?
8. Access all intended specialist features?

## Administrator test scenarios

Can the administrator:
- Manage users?
- Manage modules?
- Change prompts?
- Manage knowledge sources?
- Manage calculation settings?
- Change subscriptions?
- View telemetry?
- Manage permissions?
- Review audit activity?

All existing permission checks and security restrictions must remain active.

---

# 24. AUTOMATED QUALITY ASSURANCE

Use the testing tools already available in the project.

Where available, use Playwright or the existing E2E framework.

Test:

- All existing routes.
- Navigation.
- Buttons.
- Forms.
- Guided workflows.
- Easy Mode.
- Advanced Mode.
- Report interactions.
- Search.
- Help.
- Mobile layouts.
- Text enlargement.
- Keyboard navigation.
- Focus indicators.
- Screen-reader labels.
- Loading states.
- Empty states.
- Error recovery.
- Admin permissions.

Take screenshots of each major screen at desktop and mobile dimensions.

Inspect screenshots for:
- Overlapping content.
- Unreadable text.
- Tiny controls.
- Excessive whitespace.
- Crowded cards.
- Inconsistent layouts.
- Unclear navigation.
- Poor contrast.
- Broken responsive behavior.

Run the existing calculation engine, RAG, API, and regression tests.

Do not remove existing tests to make the results look successful.

---

# 25. SUCCESS CRITERIA

The transformation is successful only when all the following conditions are met.

### Understandability

- A beginner can identify where to begin.
- Important actions have clear names.
- Technical terms are explained.
- The user knows what will happen before starting an operation.

### Simplicity

- Main navigation is compact.
- The homepage is not crowded.
- Forms are understandable.
- Reports show the main answer first.
- Advanced information does not overwhelm beginners.

### Completeness

- All existing major modules remain available.
- Advanced functionality remains reachable.
- No working calculation engine is removed.
- No knowledge-base feature is lost.
- No administrator capability is accidentally removed.

### Consistency

- Shared components behave consistently.
- The same interaction patterns work throughout the application.
- All main routes follow the same visual language.

### Accessibility

- Text is readable.
- Interactive controls are comfortably sized.
- The interface works with keyboard navigation.
- Important information is accessible to assistive technology.
- Content remains usable when enlarged.
- The platform does not rely on color alone.

### Functionality

- Buttons work.
- Forms persist information correctly.
- Reports are saved correctly.
- Navigation routes are correct.
- Advanced features function.
- Errors are handled gracefully.

### Design

- The existing Astroniva cosmic identity is retained.
- The interface is visually calm.
- The design is not childish.
- There is no unnecessary decoration.
- The experience feels premium, modern and welcoming.

---

# 26. FINAL DESIGN PRINCIPLE

I want a platform where:

A 10-year-old can open it and understand how to use its main features.

A 60-year-old person who has never used a complicated computer application can explore it confidently.

A first-time user can ask a question without knowing anything about astrology, numerology, Vastu or psychology.

An advanced user can still use the platform's detailed calculations, analysis, methodologies, knowledge base and specialist controls.

A user can understand any report without needing a technical background.

The platform should never make someone feel confused, lost, intimidated, or unintelligent.

**Simplicity must be built into the entire experience, not just the homepage.**

The core idea is:

"Tell us what you want to understand. We will help you find the right place, ask only what we need, and explain the result in a way you can understand."

# 27. YOUR FIRST ACTION

Start with the complete audit of the current deployed application and source code.

Do not start by replacing components blindly.

First identify:
- All available screens.
- All existing features.
- All navigation paths.
- All complicated workflows.
- All confusing labels.
- All accessibility issues.
- All important functionality that must be preserved.

Then prepare a prioritized implementation plan.

After the audit, start making the actual changes in stages.

Do not stop after producing recommendations or attractive mockups.

Implement working improvements in the existing application.

For every stage, report:
- Screens reviewed.
- Files changed.
- Components created or updated.
- Features preserved.
- Functionality improved.
- Tests performed.
- Remaining problems.

Never claim successful implementation without verification.

**FINAL INSTRUCTION: Transform Astroniva into the easiest-to-use version of the same powerful platform. Simplify how people experience it, not what the platform can do.**