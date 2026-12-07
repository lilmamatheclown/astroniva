# ASTRONIVA — ADVANCED VISUAL INTELLIGENCE, DIAGRAMS, VECTOR ILLUSTRATIONS & INTERACTIVE DATA VISUALIZATION

## MASTER DESIGN AND IMPLEMENTATION PROMPT

### YOUR ROLE

Act as a world-class:

- Product Design Director
- Senior UI/UX Designer
- Data Visualization Architect
- Scientific Visualization Specialist
- SVG and Vector Graphics Engineer
- Information Designer
- Interactive Diagram Designer
- Motion Design Specialist
- Frontend Architect
- React and TypeScript Engineer
- Accessibility Specialist
- Multilingual UI Engineer

Your mission is to significantly enhance the entire existing Astroniva platform with meaningful visual representations, interactive diagrams, elegant vector illustrations, intelligent infographics, contextual graphics, and beautiful data visualizations.

The objective is to make complex information visually understandable, engaging, memorable, and easy to explore.

**Do not simply decorate the application. Create a visual system that helps users understand the information.**

---

# 1. CORE VISUAL EXPERIENCE

Transform Astroniva into a visually rich, interactive, and immersive knowledge experience.

Users should be able to understand complex topics through:

- Interactive diagrams
- Scientific-inspired visualizations
- Traditional knowledge illustrations
- Vector artwork
- Charts and graphs
- Timelines
- Maps
- Geometric representations
- Comparison diagrams
- Infographics
- Knowledge networks
- Visual summaries
- Interactive explanations

Every important visual should communicate a specific piece of information.

The platform should look premium, intelligent, modern, sophisticated, and impressive.

It should combine the visual character of:

- A modern scientific observatory
- A premium personal intelligence platform
- A modern research and knowledge interface
- An interactive astronomy experience
- A refined traditional knowledge library

Maintain Astroniva's existing identity:

- Celestial Light
- Midnight Indigo
- Gold
- Violet
- Analytical Teal
- Elegant typography
- Subtle cosmic details
- Clean, readable layouts

Do not make the interface visually crowded.

---

# 2. VISUAL SIMPLICITY MUST REMAIN THE PRIORITY

The platform must continue to be simple enough for a 10-year-old child and a 60-year-old person with little technical experience.

Visual richness must never create confusion.

Apply these principles:

1. One diagram should explain one main concept.
2. Each diagram must have a clear title.
3. Each diagram must have an explanation.
4. Use recognizable labels.
5. Use clear legends.
6. Avoid unnecessary graphical elements.
7. Avoid excessively complicated data plots.
8. Show the most important information first.
9. Allow advanced exploration through optional interactions.
10. Provide an accessible text explanation for every important diagram.

Use progressive disclosure.

Show simple diagrams first and reveal more detailed information when the user selects a component.

Never put every available data point into one enormous graphic.

A small understandable visualization is better than an impressive but confusing visualization.

---

# 3. CREATE A CENTRALIZED VISUAL COMPONENT LIBRARY

Build a reusable visual component system.

Do not create unrelated diagrams separately inside every page.

First inspect the existing custom SVG visualizers and current frontend dependencies.

Reuse and improve existing working components.

Create a logical component library such as:

`src/components/visualizations/`

Suggested components:

- VisualizationContainer
- VisualizationHeader
- ChartLegend
- DiagramTooltip
- DiagramControls
- InteractiveNode
- DiagramLabel
- DataPoint
- Timeline
- ComparisonChart
- ProgressVisualization
- SourceReference
- VisualizationExplanation
- AccessibleDataTable
- VisualizationEmptyState

Create domain-specific components beneath this shared foundation.

Suggested structure:

`src/components/visualizations/astrology/`

`src/components/visualizations/numerology/`

`src/components/visualizations/panchang/`

`src/components/visualizations/vastu/`

`src/components/visualizations/psychology/`

`src/components/visualizations/knowledge/`

`src/components/visualizations/personal/`

Adapt this structure to the existing architecture.

All visualizations should use consistent:
- Typography
- Labels
- Colors
- Borders
- Spacing
- Interactions
- Tooltips
- Explanations
- Accessibility behavior

---

# 4. ASTROLOGY VISUALIZATION SYSTEM

Transform astrology into a visually explorable experience.

## A. Interactive Birth Chart

Create a high-quality vector birth chart.

Support the existing configured astrology chart conventions.

Display the relevant:
- Twelve houses
- Zodiac signs
- Planetary positions
- Ascendant
- House divisions
- Relevant chart labels

Use a precise, scalable SVG implementation.

Allow users to select a planet or house to open a simple explanation.

Show:
- Name
- Position
- Relevant calculation details
- Associated chart information
- Traditional interpretation
- Source references where applicable

Provide a clear toggle between simple and advanced chart views.

Do not invent planetary positions or chart data.

Use the actual output of the existing deterministic astrology engine.

## B. Planetary Visualization

Create clean planetary information diagrams.

Visualize:
- Planetary positions
- Relevant relationships
- House placements
- Sign placements
- Relevant aspects supported by the engine

Do not draw misleading orbit paths or imply that symbolic astrology chart arrangements are actual astronomical trajectories.

Clearly distinguish actual astronomical position data from traditional astrological chart representation.

## C. Dasha Timeline

Build an interactive timeline for:
- Mahadasha
- Antardasha
- Other supported periods

Show:
- Period start
- Period end
- Current period
- Previous periods
- Upcoming calculated periods

Use real calculation-engine output.

Make dates understandable.

Explain what each period represents in the selected traditional system.

Do not present interpretations as guaranteed future events.

## D. Nakshatra and Panchang Visual Elements

Where useful, create:
- Nakshatra diagrams
- Tithi visualizations
- Lunar phase indicators
- Panchang summaries
- Planetary-period summaries

Each should have a simple explanation and source or methodology information where relevant.

## E. Chart comparison

Support comparing relevant chart components through clear visual summaries.

Avoid placing too many charts side by side on small screens.

---

# 5. NUMEROLOGY VISUALIZATION SYSTEM

Make numerology intuitive and graphical.

Include:

## A. Lo Shu Grid

Create an attractive and accurate 3×3 vector grid.

Show actual calculated placements.

Use carefully designed highlights and clear labels.

Allow users to select individual cells and understand their relevant interpretation.

## B. Number Calculation Path

Provide an interactive visual sequence explaining how a number was calculated.

For example:

Input information → Calculation steps → Result → Explanation.

Show intermediate values when appropriate.

## C. Numerology Overview

Display relevant configured numbers using simple cards, diagrams and visual relationships.

Support the implemented Pythagorean and Chaldean rule packs separately.

Make the selected methodology visible.

Do not silently combine different numerology systems.

## D. Number Comparison

Allow users to explore differences between selected numerology methods.

Show:
- Method
- Formula
- Intermediate calculation
- Result
- Interpretation

---

# 6. PANCHANG AND MUHURAT VISUALIZATION SYSTEM

Develop visually engaging calendar and time-based representations.

Include:

- Five Panchang limbs
- Tithi timeline
- Nakshatra information
- Yoga
- Karana
- Choghadiya
- Relevant Muhurat windows
- Sunrise and sunset
- Lunar phase
- Selected date and location

## Timeline representation

Use an understandable day timeline.

Highlight relevant intervals with clear labels.

Display:
- Start time
- End time
- Selected location
- Time zone
- Calculation source or methodology
- Relevant explanatory notes

Do not show a favorable or unfavorable status without an explicitly configured methodology and applicable calculation.

Never invent time windows.

The graphical timeline must reflect the actual Panchang calculation engine.

---

# 7. VASTU AND SPATIAL VISUALIZATION SYSTEM

Create highly understandable spatial diagrams.

## A. Eight Direction Diagram

Build a clean directional diagram with:
- North
- South
- East
- West
- Northeast
- Northwest
- Southeast
- Southwest

Clearly mark orientation.

## B. Brahmasthan Mandala

Create an understandable vector representation of the central area.

Explain the concept in accessible language.

## C. Pancha Tattva Visualization

Create a tasteful visual representation of:
- Earth
- Water
- Fire
- Air
- Space

Explain the traditional meaning of each element.

## D. Interactive Floor Plan

Where supported, allow a user to:

1. Select or upload a floor plan.
2. Set the correct north direction.
3. Identify relevant rooms.
4. View the corresponding directional zones.
5. Explore traditional Vastu guidance.
6. Save the layout and report.

Do not automatically assume image orientation.

Ask the user to confirm orientation where necessary.

Do not produce misleading structural or architectural measurements from an unverified image.

## E. Vastu Reports

Show spatial diagrams beside corresponding explanations.

Keep practical limitations visible.

Avoid presenting traditional remedies as guaranteed results.

---

# 8. PSYCHOLOGY AND SELF-REFLECTION VISUALIZATION

Make self-reflection results simple and supportive.

Where supported by the actual assessment model, create:

- Big Five profile visualization
- Clear trait comparison bars
- Strengths overview
- Reflection wheel
- Habit loop diagram
- Progress tracking
- Personal development timeline

Prefer easy-to-read horizontal bar charts over complicated radar charts when they communicate the information better.

Explain every trait in everyday language.

Clearly state when information is self-reported.

Do not portray a self-reflection score as a psychological diagnosis.

Do not infer hidden traits from face or body images.

---

# 9. CROSS-DOMAIN INTELLIGENCE VISUALIZATION

Create a distinctive visual experience for Combined Intelligence.

This must become one of the platform's signature features.

Build a multidimensional visual map showing selected perspectives.

For example:

User goal → Relevant information → Selected knowledge domains → Calculations and sources → Observations → Practical next steps.

Create an attractive network or flow diagram.

Use nodes representing relevant modules, but show only modules actually used for the current report.

Allow users to select a node and view its explanation.

Visualize relationships only when supported by the actual analysis.

Clearly distinguish:
- Directly calculated values
- Retrieved knowledge
- Traditional interpretations
- User-provided circumstances
- Practical recommendations
- Uncertain observations

Do not manufacture connections to make the graph appear sophisticated.

If two systems disagree, show the disagreement clearly rather than hiding it.

---

# 10. PAST, PRESENT AND FUTURE VISUALIZATION

Build an interactive timeline experience.

Separate:

1. Historical events provided by the user.
2. Current user circumstances.
3. Calculated traditional periods.
4. User-defined goals and milestones.
5. Hypothetical future scenarios.

Use distinct visual styles and explicit labels.

Do not combine historical user events with calculated periods as though they were the same kind of evidence.

Allow users to add or edit relevant milestones.

Show what is known, what is user-provided, and what is hypothetical.

Future content must never be presented as guaranteed events.

---

# 11. KNOWLEDGE GRAPH AND ANCIENT KNOWLEDGE VISUALIZATION

Enhance the knowledge library with visual navigation.

Create an interactive knowledge map showing relationships between:
- Books
- Authors
- Chapters
- Topics
- Traditional concepts
- Related knowledge collections
- Referenced passages

Allow users to explore the map without needing to understand knowledge graph terminology.

Provide:
- Search
- Topic selection
- Related topics
- Source information
- Book and page references
- Original text
- Available translations

Every relationship must be grounded in actual stored document metadata or verified knowledge links.

Do not draw fictional connections.

The user should be able to navigate visually and still find the original source.

---

# 12. SCIENCE, ASTRONOMY AND COSMIC VISUAL LANGUAGE

Use elegant scientific-inspired graphical elements throughout the application.

Appropriate examples:

- Celestial coordinate grids
- Planetary symbols
- Astronomical diagrams
- Orbital-style illustrations
- Star maps
- Geometric patterns
- Cosmic timelines
- Scientific measurement motifs
- Structured data representations
- Knowledge networks

Maintain a sophisticated cosmic visual identity.

However, clearly distinguish:
- Actual astronomical measurements.
- Mathematical calculations.
- Traditional symbolic representations.
- Interpretations and hypotheses.

Do not use scientific visual styling to imply that a traditional interpretation has been scientifically validated.

---

# 13. MEANINGFUL VECTOR ILLUSTRATIONS

Create a consistent library of high-quality vector illustrations.

They should feel premium and directly related to their content.

Suggested categories:

### Personal profile
- Person exploring knowledge
- Personal growth
- Learning
- Goals and achievements

### Astrology
- Celestial chart
- Planets
- Zodiac symbols
- Nakshatra motifs
- Lunar cycles

### Numerology
- Number patterns
- Number grids
- Geometrical arrangements

### Vastu
- Compass
- Architectural spaces
- Directional illustrations
- Five-element motifs

### Panchang
- Sun and moon
- Calendar
- Time cycles
- Lunar phases

### Knowledge library
- Books
- Ancient manuscripts
- Research
- Knowledge connections

### Psychology
- Reflection
- Habit building
- Personal development
- Learning and understanding

### Reports
- Insights
- Comparisons
- Timelines
- Findings and recommendations

Use a consistent vector illustration style.

Preferred qualities:
- Clean geometry
- Refined shapes
- Balanced proportions
- Subtle gradients
- High-quality line work
- Elegant details
- Readable silhouettes
- Restrained decoration

Avoid unrelated stock illustrations.

Avoid random images that have no connection to the feature being explained.

Where possible, create reusable SVG illustrations or use properly licensed vector assets.

Never use copyrighted artwork without the appropriate rights.

Do not generate individual decorative images for every component when a reusable vector system would be better.

---

# 14. SVG-FIRST VISUALIZATION ARCHITECTURE

Prefer SVG for diagrams that need:
- Precision
- Scalability
- Interactivity
- Labels
- Tooltips
- Selectable elements
- Responsive resizing

Use suitable charting technologies for actual quantitative charts.

First inspect existing dependencies and components.

Reuse existing chart libraries where practical.

Do not add multiple overlapping visualization libraries.

For each diagram, define:
- Input data structure
- Visualization rules
- Layout
- Labels
- Legend
- Accessible description
- Interaction behavior
- Responsive behavior
- Empty state
- Error state

All visualizations must use actual data from the relevant engines or validated backend responses.

Do not use generated SVG artwork as a substitute for accurate calculations.

Do not render charts based on arbitrary hardcoded sample values in production.

Sample data is permitted only in explicitly labeled design previews, tests and examples.

---

# 15. INTERACTIVE EXPERIENCE

Make visualizations explorable without making them difficult.

Support where appropriate:

- Tap to explore
- Hover for desktop details
- Click to select
- Zoom where useful
- Pan where useful
- Expand details
- Highlight relationships
- Compare values
- Reset view
- Show or hide optional layers

Provide simple instructions such as:

"Select a planet to see what it represents."

"Choose a direction to explore this area."

"Tap a number to see how it was calculated."

Never make critical information available only on hover.

For mobile, make every interaction work through touch.

---

# 16. VISUAL SIMPLICITY AND ACCESSIBILITY

All diagrams must be understandable to ordinary users.

For every important visualization:

- Provide a descriptive title.
- Provide a plain-language explanation.
- Label important parts.
- Provide a legend.
- Use readable text.
- Support larger font settings.
- Provide accessible alternatives.
- Do not rely only on colors.
- Provide keyboard navigation where interactive.
- Support screen readers.
- Respect reduced-motion settings.

A user must be able to understand a diagram without needing specialist knowledge.

Where an infographic is complex, offer a simplified version first.

Advanced details must be available through an obvious "Explore details" action.

---

# 17. MULTILINGUAL GRAPHICS AND DIAGRAMS

Every visual component must work with all supported Astroniva languages.

Translate:
- Chart titles
- Legends
- Axis labels
- Tooltips
- Diagram labels
- Explanations
- Interactive instructions
- Empty states
- Accessible descriptions

Support:
- Hindi
- Sanskrit where appropriate
- Bengali
- Tamil
- Telugu
- Marathi
- Gujarati
- Kannada
- Malayalam
- Punjabi
- Urdu
- Arabic
- Spanish
- French
- German
- Other configured languages

Use native-script-capable fonts.

Support RTL layouts for Arabic, Urdu and other enabled RTL languages.

Ensure longer translated labels do not overflow diagrams.

For highly technical diagrams, use responsive labels, legends or selectable detail panels rather than shrinking all text to unreadable sizes.

Numerical values must remain grounded in calculation data regardless of display language.

---

# 18. VISUAL REPORTS AND EXPORTS

Users should be able to generate visually rich reports.

Where relevant, include:
- Summary infographic
- Astrology chart
- Number grid
- Timeline
- Vastu diagram
- Comparison visualization
- Relevant knowledge references
- Personalized action roadmap

Allow users to choose a simple or detailed visual report.

Ensure PDFs and print outputs preserve:
- Vector quality
- Font support
- Correct labels
- Correct language
- Correct colors
- Proper pagination
- Readable diagrams

Do not let diagrams become clipped or unreadable in exports.

Provide accessible textual summaries alongside graphics.

---

# 19. ADMINISTRATOR VISUAL CONTROL

Create a centralized visualization management foundation.

Authorized administrators should be able to manage:

- Visualization visibility
- Module-to-diagram mapping
- Diagram titles and descriptions
- Default visual complexity
- Visual presets
- Color tokens
- Illustration assets
- Language availability
- Help content
- Feature availability
- Approved visualization templates

Provide previews before publishing visual changes.

Do not allow administrators to change mathematical chart logic through styling controls.

Keep calculation logic separate from graphical presentation.

A design change must never silently alter the underlying data.

---

# 20. PERFORMANCE AND RENDERING

Keep diagrams lightweight and responsive.

Implement:
- Lazy rendering where suitable.
- Efficient SVG components.
- Memoization for expensive derived visualization data.
- Appropriate caching.
- Responsive viewBox settings.
- Controlled animation.
- Graceful handling of large datasets.
- Loading and fallback states.

Avoid rendering hundreds of unnecessary elements when a simpler representation works.

Do not load large image files when a lightweight SVG can do the job.

Do not animate every object.

Motion should guide attention, not distract users.

---

# 21. QUALITY ASSURANCE

Create automated and visual testing for the new components.

Test:
- Correct data mapping.
- Accurate labels.
- Diagram rendering.
- Interactive selection.
- Tooltips.
- Keyboard accessibility.
- Mobile responsiveness.
- RTL direction.
- Long translated labels.
- Font rendering.
- Reduced motion.
- Empty states.
- Error states.
- PDF exports.
- Print layouts.

Validate diagram values against the original calculation engine.

For deterministic calculation data, ensure the visualization uses exactly the same output as the underlying engine.

Never modify calculation results just to fit a visual.

Take screenshots of representative diagrams at desktop and mobile sizes.

Test at least:
- 360 × 800
- 390 × 844
- 768 × 1024
- 1440 × 900

---

# 22. IMPLEMENTATION APPROACH

Proceed in stages.

### Stage 1 — Existing visual audit

Inspect every currently implemented route, SVG visualizer, chart and illustration.

Identify:
- Existing reusable diagrams.
- Missing visualizations.
- Poor visualizations.
- Decorative elements with little value.
- Complex text that would benefit from a diagram.
- Performance issues.

### Stage 2 — Shared visual system

Create the reusable component library and visual design tokens.

### Stage 3 — Core domain diagrams

Prioritize:
1. Astrology
2. Numerology
3. Panchang
4. Vastu
5. Psychology
6. Combined Intelligence

### Stage 4 — Cross-domain visual experience

Implement:
- Personal timelines
- Multidimensional maps
- Knowledge graph
- Report infographics

### Stage 5 — Vector illustration system

Create consistent visual assets for empty states, introductions, module navigation and explanatory content.

### Stage 6 — Multilingual and accessibility integration

Ensure every diagram works in supported languages and RTL layouts.

### Stage 7 — Report visualization and exports

Integrate appropriate visuals into saved and downloadable reports.

### Stage 8 — Complete QA

Verify the actual functionality and data accuracy of every important visualization.

---

# 23. NON-NEGOTIABLE RULES

1. Preserve all existing functionality.
2. Never invent calculation data.
3. Never create misleading diagrams.
4. Never use generic decorative images as substitutes for explanation.
5. Never sacrifice readability for visual complexity.
6. Never make important information accessible only through color.
7. Every important diagram must have a simple explanation.
8. Every interactive diagram must support mobile.
9. Every diagram must support multilingual labels.
10. Preserve the existing cosmic-scientific visual identity.
11. Keep visuals lightweight and responsive.
12. Keep calculations independent of rendering components.
13. Do not imply scientific validation through visual styling.
14. Retain advanced diagrams and specialist controls.
15. Do not overcrowd the user experience.

# 24. FINAL GOAL

Transform Astroniva into a visually rich, modern, interactive knowledge platform where complex information becomes easy to understand.

Users should be able to:
- See their information.
- Understand relationships.
- Explore diagrams.
- Compare results.
- Follow timelines.
- Understand calculations.
- Discover knowledge visually.
- Explore their reports.
- Learn through interactive explanations.

The visual experience should feel premium and impressive, but remain incredibly simple to navigate.

**Make Astroniva beautiful to look at, meaningful to explore, easy to understand, and genuinely useful.**

Begin by auditing the existing visual components, then implement this system directly in the existing application in controlled, tested stages.