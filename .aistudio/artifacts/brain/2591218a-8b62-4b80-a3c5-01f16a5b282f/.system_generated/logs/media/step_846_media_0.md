# ASTRONIVA — COMPLETE MULTILINGUAL & INTERNATIONALIZATION IMPLEMENTATION
## Every language. Every screen. Every feature. One seamless experience.

### YOUR ROLE

Act as a senior internationalization architect, multilingual AI engineer, React and TypeScript developer, localization specialist, accessibility expert, database architect, QA engineer, and enterprise product designer.

Your task is to transform the existing Astroniva / Cosmic Intelligence platform into a genuinely multilingual application.

I do not want a basic language dropdown that translates only the homepage.

I want users to be able to use the COMPLETE platform in their preferred language, including every screen, every feature, all forms, all reports, all AI interactions, all explanations, and all important system messages.

The language experience must be simple enough for children, older people, and people with limited computer experience.

It must also support advanced users and technical content.

**The user's selected language must work consistently throughout the entire application.**

---

# 1. CORE REQUIREMENT — MULTILINGUAL BY DESIGN

Build a complete internationalization architecture (i18n) and localization architecture (l10n).

The application must be designed to support a very large and expandable collection of languages.

Do not hardcode a limited list of languages into individual components.

Create a centralized language registry.

The system should support:
- Major international languages.
- Indian languages.
- European languages.
- Asian languages.
- Middle Eastern languages.
- African languages.
- Regional language variants.
- Additional languages added by administrators in the future.

Support language and locale identifiers using standard BCP 47 language tags, such as:
- en
- en-US
- en-GB
- hi
- bn
- ta
- te
- mr
- gu
- kn
- ml
- pa
- ur
- ar
- es
- fr
- de
- pt-BR
- id
- ja
- zh-Hans
- zh-Hant

This is an illustrative initial language list, not a limitation.

Administrators must be able to expand the language catalogue.

Do not advertise a language as fully supported merely because it appears in the dropdown.

A language must pass the relevant translation, interface, AI, formatting, accessibility, and quality checks before receiving a fully supported status.

---

# 2. MAKE LANGUAGE SWITCHING EXTREMELY EASY

Language switching must be one of the easiest operations in Astroniva.

## A. Global language selector

Create a visible language selector in the main application header.

It must be available from every important user-facing screen.

Also provide access through:
- Profile settings
- Account preferences
- Onboarding
- Login and registration screens
- Help and support pages

Users should not need to visit complicated settings to change languages.

## B. Language selector design

Show languages using their own native names.

Examples:

- English
- हिन्दी
- বাংলা
- தமிழ்
- తెలుగు
- मराठी
- ગુજરાતી
- ಕನ್ನಡ
- മലയാളം
- ਪੰਜਾਬੀ
- اردو
- العربية
- Español
- Français
- Deutsch
- Português
- 日本語
- 中文

Do not display only language codes or country flags.

Flags represent countries, not languages.

Include:
- Search language.
- Recently used languages.
- Commonly selected languages.
- Full language catalogue.
- Clear current-language indicator.

For users who cannot read the current language, the language selector should remain identifiable and accessible.

## C. Instant language switching

When the user changes language:

1. Update the interface immediately.
2. Update navigation.
3. Update all visible text.
4. Update headings.
5. Update button labels.
6. Update form labels.
7. Update validation messages.
8. Update help content.
9. Update current page content.
10. Update relevant formatting.
11. Preserve the current route.
12. Preserve entered form values.
13. Preserve report progress.
14. Preserve saved information.
15. Do not log the user out.
16. Do not restart the application.

Show a small loading indicator only if translation resources genuinely need to load.

Never reload the entire application unnecessarily.

## D. Remember language preferences

Persist language preference in the authenticated user profile.

For signed-out visitors, persist preference using a suitable browser storage mechanism.

When the user signs in:
- Use the account preference when available.
- Preserve an explicitly selected language.
- Resolve browser language suggestions without silently overriding the user's choice.

Synchronize language preference across the user's devices when authenticated.

Changing languages must not delete historical reports or saved profiles.

---

# 3. SEPARATE LANGUAGE PREFERENCES

Do not assume that one language setting should control every type of content.

Create separate user preferences for:

### A. Interface language

The language used for:
- Navigation
- Menus
- Buttons
- Forms
- Settings
- Help
- Notifications
- General interface content

### B. AI response language

The language in which the AI responds to user questions.

### C. Report language

The language used for generated reports.

### D. Input language

The language in which the user prefers to type or speak.

### E. Reading language

The language in which the user prefers explanations and educational content.

### F. Regional format

The user's preferred:
- Date format
- Time format
- Number format
- Calendar presentation
- First day of the week
- Currency display
- Measurement units
- Time zone

Make these settings easy to understand.

Provide simple defaults based on the selected language and region, but allow users to change them independently.

Example:

Interface: हिन्दी

AI responses: हिन्दी

Reports: English

Date format: DD/MM/YYYY

Time format: 12-hour

Changing the interface language must not unexpectedly change the language of previously saved reports.

---

# 4. COMPLETE INTERFACE TRANSLATION

Every user-facing screen and component must support translation.

Inspect the entire existing application.

Include:

- Landing page
- Registration
- Login
- Onboarding
- Homepage
- Dashboard
- Navigation
- Search
- Combined Intelligence Studio
- Astrology
- Kundali
- Numerology
- Panchang
- Vastu
- Psychology
- Palmistry
- Samudrik Shastra
- Gemstones and remedies
- Knowledge Library
- AI chat
- Reports
- Report details
- Saved reports
- Bookmarks
- User profiles
- Profile settings
- Subscription pages
- Usage information
- Help center
- Notifications
- Modals
- Tooltips
- Dialogs
- Empty states
- Loading messages
- Error messages
- Success notifications
- All other implemented screens

Do not leave technical English text scattered throughout localized screens.

Every visible string should come from the translation system unless it is intentionally a user-generated or source-original string.

Do not hardcode new user-facing text directly into React components.

---

# 5. TECHNICAL INTERNATIONALIZATION ARCHITECTURE

Inspect the existing codebase before choosing or installing libraries.

For the existing React 19 and TypeScript application, use a maintained React internationalization solution.

A recommended approach is:
- i18next
- react-i18next
- A suitable language detection and resource-loading strategy
- ICU-compatible message formatting where appropriate

Use an existing working internationalization library if one is already implemented.

Do not introduce multiple competing translation frameworks.

## Required architecture

Create a centralized structure similar to:

src/
  i18n/
    index.ts
    config.ts
    languageRegistry.ts
    languagePreferences.ts
    localeFormatting.ts
    direction.ts
    namespaces/
  translations/
    en/
    hi/
    bn/
    ta/
    te/
    mr/
    gu/
    kn/
    ml/
    pa/
    ur/
    ar/
    es/
    fr/
    de/

Adapt the structure to the current project.

Use namespaces for organized translation resources.

Suggested namespaces:

- common
- navigation
- home
- onboarding
- profile
- forms
- astrology
- numerology
- panchang
- vastu
- psychology
- palmistry
- reports
- knowledge
- subscriptions
- help
- admin
- notifications
- errors
- validation

Load large module-specific translation files when needed.

Do not load every translation and every advanced module unnecessarily at startup.

## Translation keys

Use stable translation keys.

Example:

common.actions.save
common.actions.cancel
common.actions.continue
navigation.home
navigation.reports
navigation.settings
home.welcome
reports.summary
profile.birthDate

Never use translated text as the permanent database identifier.

Do not construct translated sentences by concatenating fragments.

Use proper translation messages with interpolation, pluralization and contextual variations.

Provide typed translation keys or equivalent development-time validation where practical.

---

# 6. COMPLETE AI MULTILINGUAL INTELLIGENCE

This is an essential requirement.

Astroniva uses AI to provide personalized responses and reports.

The AI must work correctly across the supported languages.

Do not merely translate the static frontend while leaving AI answers in English.

## A. Language-aware AI orchestration

Every AI request must receive the user's relevant language preferences.

Include:
- Interface language
- Requested response language
- Report language
- Preferred terminology
- Reading level
- Relevant locale
- Selected explanation mode

The response language must be explicitly passed to the AI layer.

Do not rely on the language in which the last user message was written alone.

## B. User can ask in any supported language

Examples:

A user selects Hindi and asks in Hindi.

The answer should be in natural Hindi.

A user selects Tamil and asks in Tamil.

The answer should be in natural Tamil.

A user selects Spanish and asks in Spanish.

The answer should be in natural Spanish.

A user uses a mixture of Hindi and English.

The system should understand mixed-language input and respond according to the user's selected response-language preference.

Support code-switching where appropriate.

## C. AI response language enforcement

Every generated answer must be checked for its requested language.

Implement validation for:
- Wrong-language responses.
- Unexpected English paragraphs.
- Missing translated section headings.
- Incorrect technical terminology.
- Untranslated labels.
- Incorrect script usage.
- Broken formatting.
- Unreadable mixed-language output.

If the result does not satisfy language requirements, use a controlled retry or translation workflow.

Never silently return a response in an unrelated language.

If a requested language is temporarily unavailable for an AI operation, explain the limitation and offer a supported alternative.

Do not claim perfect language output without quality validation.

## D. Technical and traditional terminology

Create a centralized multilingual glossary.

For example, store:
- Original Sanskrit term.
- English term.
- Hindi term.
- Other approved translations.
- Transliteration.
- Plain-language explanation.
- Domain classification.
- Preferred terminology.
- Alternative translations.

Avoid translating technical terms inconsistently throughout the application.

Some Sanskrit terms may be better preserved in their original form, followed by a simple explanation in the selected language.

For example:

"नक्षत्र (Nakshatra) — वैदिक ज्योतिष में चंद्रमा की स्थिति से जुड़ा एक खंड।"

Keep technical accuracy while making explanations understandable.

---

# 7. MULTILINGUAL REPORT GENERATION

Every generated report must respect the selected report language.

Translate and generate:
- Report title
- Executive summary
- Section headings
- Explanations
- Recommendations
- Chart descriptions
- Methodology notes
- Limitations
- Footnotes
- Citation labels
- Action plans
- Glossary
- Final summary

All dynamically assembled sections must follow the selected language.

Do not translate only the title and headings while keeping the report body in English.

## Language options for reports

Allow users to select:

- Same as my interface
- Same as my AI response language
- Choose another language

For saved reports, preserve:
- Original report language
- Calculation inputs
- Calculation output
- Methodology version
- Prompt version
- Sources and citations

If a user wants an existing report in another language, allow a translation of the report without silently changing its original calculations or underlying analysis.

Identify translated versions as translations.

Preserve the original report.

## Report export

Support appropriate language rendering for:
- PDF
- Print
- Markdown
- JSON
- Other existing export formats

Ensure exported PDFs support the required scripts and fonts.

Do not allow missing glyphs, broken characters, incorrect line wrapping, or corrupted Hindi, Arabic, Chinese, or other scripts.

---

# 8. MULTILINGUAL KNOWLEDGE BASE AND RAG SYSTEM

The knowledge base is a major part of Astroniva.

It must work across languages.

The current RAG architecture should be inspected and extended without breaking existing functionality.

## A. Document language support

Support appropriate Unicode extraction and indexing for:

- English
- Hindi
- Sanskrit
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

Support PDF, scanned PDF, DOCX, TXT and other formats already planned.

Ensure OCR engines actually support the document's script.

Do not assume that an English OCR engine can accurately read Devanagari, Tamil, Arabic or other scripts.

Record OCR language, script, confidence and page references.

## B. Language detection

Detect document language at the document, section and page level where practical.

Store:
- Original language
- Script
- Translation availability
- Extraction confidence
- OCR engine and language configuration
- Original page references

Allow administrators to correct incorrect language classifications.

## C. Cross-language search

A user must be able to ask a question in one language and retrieve a relevant source written in another language.

Example:

A Hindi question should be able to retrieve relevant material from an English or Sanskrit source when it is relevant.

Implement appropriate combinations of:
- Multilingual embeddings where supported.
- Language-aware keyword search.
- Semantic retrieval.
- Query translation where appropriate.
- Synonym and terminology mapping.
- Reranking.
- Original-source citations.

Do not blindly translate everything before searching.

Preserve original source documents and original page references.

## D. Multilingual citations

Citations should show:
- Original source title.
- Original author where known.
- Original source language.
- Original page.
- Translated title or explanation when available.

Clearly label translated quotations.

Never pretend that translated text is the original source quotation.

Do not invent source titles, page numbers or citations.

## E. Knowledge quality

If a source has weak OCR confidence or uncertain translation quality, disclose the limitation.

Preserve original text and provide access to it when possible.

---

# 9. SCRIPT, FONT AND TEXT DIRECTION SUPPORT

Different languages use different writing systems.

The application must render them correctly.

## A. Unicode support

Ensure full Unicode support throughout:
- Frontend
- Backend
- Database
- APIs
- Storage
- Search
- AI responses
- Reports
- Exports

Avoid character encoding corruption.

Test accented characters, combined characters, diacritics and script-specific punctuation.

## B. Language-specific fonts

Provide fonts that properly support each selected script.

Include appropriate fallbacks.

Pay particular attention to:
- Devanagari
- Bengali
- Tamil
- Telugu
- Gujarati
- Kannada
- Malayalam
- Gurmukhi
- Arabic
- Persian
- Hebrew
- Chinese
- Japanese
- Korean

Do not assume one font supports all scripts.

Text must not:
- Appear as missing boxes.
- Become clipped.
- Overlap.
- Break line height.
- Lose conjuncts.
- Lose diacritics.
- Become illegible.

## C. Right-to-left support

Support true RTL layouts for languages such as:
- Arabic
- Urdu
- Hebrew
- Persian

Do not implement RTL as simple right-aligned text.

Set the correct document direction dynamically.

Use CSS logical properties instead of hardcoded left/right positioning wherever practical.

Correctly handle:
- Sidebar positioning
- Navigation direction
- Forms
- Cards
- Tables
- Modals
- Dropdowns
- Breadcrumbs
- Report layouts
- Icons
- Arrows
- Mixed-script content

Be careful: not every icon should be mirrored.

Preserve the appropriate left-to-right direction for identifiers, URLs, codes and other content that requires it.

Use appropriate bidirectional isolation for mixed-language content.

Changing back to an LTR language must restore the correct layout.

---

# 10. REGIONAL DATE, TIME AND NUMBER FORMATTING

Language translation alone is not enough.

Make the application region-aware.

Use JavaScript's built-in internationalization functionality, such as the appropriate Intl APIs, for locale-sensitive presentation.

Format:
- Dates
- Times
- Numbers
- Decimal separators
- Number grouping
- Percentages
- Currency
- Relative dates
- Units
- Language names
- Time zones

Examples:

English:
12/07/2026

Hindi:
12/07/2026 or an appropriate localized presentation according to user preference.

Arabic:
Use the selected locale's appropriate formatting.

Support 12-hour and 24-hour clock preferences.

Allow appropriate digit systems where the user expects them.

Do not assume that choosing a language automatically changes the user's actual time zone.

## Important astrology and Panchang rule

Regional display formatting must never alter the underlying astronomical calculations.

Always preserve:
- Calculation timestamp.
- Actual time zone.
- Geographic location.
- Calculation methodology.
- Ephemeris data.
- Original numerical values.

Locale changes should affect presentation, not calculation logic.

Allow users to choose an appropriate calendar presentation where supported.

Clearly distinguish the Gregorian date from traditional calendar information.

Never silently change a Muhurat or Panchang result because the display language changed.

---

# 11. MULTILINGUAL ADMINISTRATION PANEL

The administrator must be able to manage language support dynamically.

Build a centralized Language Management section.

## A. Language registry

Administrators must be able to:
- Add languages.
- Edit languages.
- Enable languages.
- Disable languages.
- Archive languages.
- Set default language.
- Set fallback language.
- Set locale.
- Set script.
- Set text direction.
- Configure regional formats.
- Configure font preferences.
- Configure supported modules.
- Configure availability by plan where applicable.

## B. Translation management

Provide:
- Translation resource management.
- Search translation keys.
- Filter untranslated strings.
- View missing translations.
- Edit translations.
- Approve translations.
- Publish translations.
- Roll back translation versions.
- Import translation files.
- Export translation files.
- Detect duplicate keys.
- Detect unused translation keys.
- Detect missing placeholders.
- Detect inconsistent terminology.

## C. Translation workflow

Support these statuses:

1. Missing
2. Machine translated draft
3. Human review required
4. Approved
5. Published
6. Needs revision

Machine-generated translation must not automatically become an approved production translation for important content without the required quality checks.

## D. Translation quality dashboard

Show:
- Total translation keys.
- Translated keys.
- Missing keys.
- Approved keys.
- Pending review.
- Percentage completion.
- Module-wise completion.
- Language-wise completion.
- Last updated.
- Translation version.

Show incomplete areas to the administrator.

Do not call a language fully supported when major screens or workflows remain untranslated.

## E. AI language settings

Allow authorized administrators to configure:
- Supported response languages.
- AI model language capabilities.
- Prompt language rules.
- Domain terminology.
- Translation quality requirements.
- Fallback language.
- Report language availability.
- Language-specific instructions.

Do not expose model credentials or private API settings.

## F. Language rollout

Support:
- Development
- Beta
- Fully supported
- Temporarily unavailable

Administrators must be able to test a language before publishing it for all users.

Use the existing authentication and RBAC system.

Only appropriately authorized administrators can change production translations and language availability.

All changes must be versioned and audited.

---

# 12. LANGUAGE QUALITY CONTROL

The phrase "fully supports a language" must have a measurable meaning.

Create automated and human-reviewed quality checks.

## Automated checks

Verify:
- Missing translation keys.
- Duplicate keys.
- Placeholder mismatches.
- Invalid interpolation.
- Broken plural rules.
- Missing namespace resources.
- Unsupported locale identifiers.
- Font loading errors.
- Character encoding failures.
- RTL layout errors.
- Untranslated UI text.
- Mixed-language paragraphs.
- Report export corruption.
- Broken search behavior.

## Human review

Important production translations must be reviewed by competent speakers of the language.

Machine translation can accelerate the workflow, but it must not be presented as guaranteed professional-quality translation.

Review:
- Naturalness.
- Grammar.
- Cultural appropriateness.
- Terminology accuracy.
- Reading level.
- Astrology and Vedic terminology.
- Psychological language.
- Legal and privacy messages.
- Financial and safety-related messages.

## Translation regression tests

Whenever the English interface changes:
- Detect affected translation keys.
- Notify administrators.
- Mark outdated translations for review.
- Prevent new untranslated English strings from silently entering production.

Do not require all languages to be finished before existing users can continue using the platform.

Use a reliable fallback while maintaining clear administrative visibility.

---

# 13. MULTILINGUAL ACCESSIBILITY

Make the multilingual application accessible.

Implement:
- Correct HTML lang attributes.
- Correct document direction.
- Language identification for individual content.
- Script-capable fonts.
- Readable line height.
- Appropriate text wrapping.
- Screen-reader support.
- Keyboard-operable language selectors.
- Accessible labels.
- Correct pronunciation support where available.
- Font enlargement.
- Responsive layouts for longer translated text.

Do not assume that text which looks correct is also correctly announced by assistive technology.

Test screen-reader behavior in important supported languages.

---

# 14. VOICE AND SPEECH SUPPORT

Where supported by the actual browser and speech providers, support:
- Speech-to-text.
- Text-to-speech.
- Read reports aloud.
- Voice questions.
- Language-specific speech voices.
- Adjustable reading speed.

Detect which speech languages are genuinely available.

Do not advertise speech support for a language unless the required speech engine supports it.

Provide clear fallbacks when voice functionality is unavailable.

Text-based operation must always remain possible.

---

# 15. LANGUAGE-AWARE SEARCH AND DISCOVERY

The platform's search must understand the language users type in.

Support:
- Native-language search.
- Script variations where appropriate.
- Transliteration search.
- Common spelling variations.
- Regional terminology.
- Relevant synonyms.
- Cross-language discovery.

For example, allow a user to find relevant Panchang information using an appropriate native-language term or its common transliteration.

Do not require users to type English search terms.

Preserve source-language context in results.

---

# 16. PERFORMANCE AND RELIABILITY

Multilingual support should not make Astroniva slow.

Implement:
- Lazy-loaded translation namespaces.
- Caching.
- Efficient resource requests.
- Versioned translation assets.
- Reliable loading indicators.
- Graceful offline or network-failure behavior where applicable.
- Resource validation.
- Efficient font loading.
- Cached approved terminology.

Do not load every language's resources for every visitor.

Load the selected language and the required fallback resources.

If the selected language resource fails to load:
- Preserve the current screen.
- Do not lose entered information.
- Display a friendly message.
- Use the configured fallback language when appropriate.
- Allow retrying the selected language.

Do not display raw translation keys in the normal user interface.

---

# 17. USER LANGUAGE PREFERENCES AND DATA MODEL

Inspect the existing database and add a suitable language-preferences model.

Suggested user preferences:

- interfaceLanguage
- responseLanguage
- reportLanguage
- inputLanguage
- readingLevel
- region
- locale
- timeZone
- calendarPreference
- numberSystem
- preferredDateFormat
- preferredTimeFormat
- preferredMeasurementSystem

Keep these preferences separate from the user's birth-profile and calculation information.

Make preference updates secure.

Use a versioned migration.

Do not overwrite existing profiles.

Allow users to update preferences at any time.

---

# 18. IMPLEMENTATION ROADMAP

Implement this work in controlled stages.

## Stage 1 — Internationalization audit

Inspect:
- Every current React component.
- Every route.
- All hardcoded text.
- All backend-generated messages.
- All AI prompts.
- All report templates.
- All email and notification templates.
- All export logic.
- Existing database structures.
- Existing language or locale handling.

Create a complete language inventory and identify every text source.

## Stage 2 — Core multilingual architecture

Implement:
- Language registry.
- i18n framework.
- Translation resources.
- Fallback logic.
- Language persistence.
- Language preference model.
- Global selector.
- Locale formatting.
- Direction handling.

## Stage 3 — Complete UI translation

Convert all user-facing components to translation keys.

Translate every existing route and module.

Ensure all major workflows work in the selected language.

## Stage 4 — AI language integration

Integrate response language and report language into the Gemini orchestration layer.

Implement language verification and controlled fallbacks.

Preserve existing calculation engines.

## Stage 5 — Multilingual reports and knowledge base

Implement report localization, document language metadata, OCR language settings, multilingual indexing, cross-language retrieval and citation preservation.

## Stage 6 — RTL, regional formats and accessibility

Implement complete direction handling, font support, date formatting, number formatting, and layout testing.

## Stage 7 — Admin Language Management

Implement the language registry, translation editor, approvals, rollout settings, translation version history and completion dashboard.

## Stage 8 — Full testing

Run all multilingual tests across the supported language catalogue.

Do not stop after checking that the homepage changes languages.

---

# 19. REQUIRED TESTING MATRIX

Test all major screens in all production-supported languages.

At minimum, verify:

### Language selection
- Change language from the homepage.
- Change language from profile settings.
- Change language during a report workflow.
- Change language while filling a form.
- Change language while viewing a saved report.
- Reload the browser.
- Log out and log in.
- Open the application on another device.

### Translation completeness
- Navigation.
- Buttons.
- Labels.
- Tooltips.
- Forms.
- Validation.
- Dialogs.
- Notifications.
- Empty states.
- Errors.
- Help.
- Admin screens.

### AI
- Ask a question in each supported language.
- Request an answer in a different language from the input.
- Generate a report in each supported language.
- Verify language consistency across report sections.
- Verify terminology.
- Verify citation formatting.
- Verify mixed-language input.
- Verify language fallback.

### Knowledge base
- Upload documents in different scripts.
- Search in different languages.
- Retrieve cross-language sources.
- Verify citations.
- Inspect OCR quality.
- Preserve original pages.

### Regional display
- Dates.
- Numbers.
- Times.
- Currencies.
- Percentages.
- Time zones.
- Calendars.
- Numeral systems.

### RTL
- Arabic.
- Urdu.
- Any additional RTL language enabled for production.

Test entire application layouts, not only individual text elements.

### Exports
- PDF.
- Print.
- Markdown.
- JSON.
- Other existing formats.

### Persistence
- Language preference survives browser restart.
- Preference synchronizes for signed-in users.
- Unsaved form information is preserved during switching.
- Existing reports retain original calculation and methodology data.

---

# 20. FINAL ACCEPTANCE CRITERIA

Do not consider the feature complete unless:

1. The language selector works across the whole application.
2. Users can easily find and change their preferred language.
3. Language choices persist correctly.
4. All implemented modules respect the language settings.
5. AI answers use the requested response language.
6. Reports are fully localized, not partially translated.
7. Users can change report language independently.
8. Existing reports remain intact.
9. The knowledge base supports multilingual content.
10. Cross-language search works where configured.
11. Regional date and time formatting works correctly.
12. Unicode scripts display correctly.
13. RTL languages display correctly.
14. PDF exports support the selected script.
15. Admins can manage language availability.
16. Missing translations are detectable.
17. Translation versions can be managed.
18. No API keys or private configuration are exposed.
19. Existing platform functionality remains intact.
20. Automated and human quality checks pass for languages advertised as fully supported.

---

# 21. FINAL EXECUTION INSTRUCTION

Start with Stage 1: audit the real existing application.

Do not simply add a language dropdown.

Do not translate only the homepage.

Do not create fake language options with incomplete translations.

Do not hardcode English fallbacks everywhere.

Do not sacrifice user experience, calculation accuracy, report quality, or existing functionality.

Implement multilingual support as a core architectural capability.

The final result should allow someone to open Astroniva, choose their own language, and use every supported part of the platform naturally.

**The experience should feel as though Astroniva was originally created in the user's chosen language—not translated into it afterward.**

Proceed with actual implementation, verification, and a detailed completion report.