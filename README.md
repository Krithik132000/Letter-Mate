# Student Letter Generator

Student Letter Generator is a responsive React application for creating formal Indian college letters from reusable, administrator-managed templates. Students choose a letter type, complete a dynamically generated form, edit the result, and print or download an A4 PDF. Administrators manage every format without changing source code.

## Features

### Student experience

- Browse only active letter formats, ordered by the administrator
- Generate every form from its format configuration—there are no hard-coded letter-specific React forms
- Reusable validation for required fields, length, range, email, phone, pattern, selection, and related date ranges
- Automatic inclusive leave-day calculation
- A4 formal-letter preview with editable subject, salutation, body, and closing
- Multi-page PDF export using jsPDF and html2canvas
- Print-only A4 layout that hides navigation, forms, and controls
- Optional device-local storage for common student profile fields
- One-click removal of saved profile details
- Optional AI-assisted body generation and rewrite actions; template generation and manual editing remain available when AI is unavailable
- Optional institution selector on each form, with Universal as the safe default
- Independent professional email draft mode with recipient validation, copy, and Gmail compose

### Administrator experience

- Demo login, protected routes, logout, session storage, and a 30-minute session expiration
- Dashboard totals for active, inactive, built-in, and custom formats
- Add, edit, live-preview, duplicate, reorder, enable, disable, export, and import formats
- Delete custom formats with confirmation; built-in formats cannot be deleted
- Restore any modified built-in format to its original configuration
- Dynamic field builder with keyboard-accessible move buttons
- Text, textarea, number, email, phone, date, time, select, radio, and checkbox inputs
- Validation rules, select/radio options, defaults, help text, and custom patterns
- Separate From, To, Date, Subject, Salutation, Body, Closing, and Signature templates
- Click-to-insert placeholder list that follows the field builder
- Editable sample data with desktop and mobile live-preview modes
- JSON export for one or all formats and validated single/multiple import
- Duplicate-ID handling: replace, create a new ID, or cancel
- A separate Institutional Formats library managed by the same administrator account
- Institution grouping/filtering plus add, edit, preview, duplicate, enable/disable, and permanent delete actions
- Optional per-format email recipient, CC, and Email Mode settings

## Institutional formats

Universal formats remain the default and continue to work exactly as before. The single administrator can open **Institutional formats**, create an institution-specific version, enter an institution name, and map it to a Universal letter type. The application derives the internal institution ID from the name and stores the format under:

```text
studentLetterGenerator.institutionFormats.<institutionId>
```

Institutional formats are grouped by institution in the admin panel. Students do not select an institution on the home page. Instead, the optional selector appears at the top of the relevant letter form and lists only institutions with an active matching version. Switching versions preserves common profile details. Missing, disabled, or corrupted institution data always falls back to Universal.

To create one:

1. Sign in and open **Institutional formats**.
2. Choose **Add institutional format**.
3. Type or select the institution name and choose the Universal letter type it replaces.
4. Configure the same basic information, fields, validation, and templates used by the standard editor.
5. Optionally configure email defaults and save. Active formats immediately appear in the matching student form selector.

The format ID and institution name are read-only after creation. To move a format to another institution, create or duplicate the desired version and remove the original.

## Email draft mode

Formats support Email Mode by default. On the preview page, **Email Format** creates a separate editable email version containing the subject, salutation, body, closing, and a compact student signature. Postal From/To blocks are excluded. Letter edits and email edits remain independent.

Enter a valid recipient email and optionally CC addresses, then choose **Open in Gmail**. Gmail opens in a new tab with encoded To, CC, Subject, and Body values. **Copy Email Content** supports other mail clients. Opening Gmail never sends the message automatically; the student must review and send it. Administrators can disable Email Mode or set default recipient/CC values in the format editor.

## Built-in letter formats

1. Leave Letter
2. Bonafide Certificate Request
3. On-Duty Letter
4. Permission Letter
5. Internship Request Letter
6. Fee-Related Request Letter
7. Custom Letter

Built-in definitions live in `src/config/defaultLetterFormats.js`. Common reusable student fields live in `src/config/commonFields.js`. Saved changes never modify those source defaults, which makes **Restore Default** possible.

## Technology

- React with Vite and JavaScript
- Bootstrap 5 plus application-specific responsive CSS
- React Router
- React Context API
- jsPDF and html2canvas
- Lucide React icons
- Local storage and session storage
- Google Generative AI SDK, called only from the server-side Worker

## Gemini letter generation

The **Generate letter** button validates the completed form and sends the selected format ID plus form details to `POST /api/generate-letter`. The Worker builds a letter-type-specific prompt, asks Gemini for a concise subject and body, and returns `{ subject, body }`. Subject generation uses a small token budget; if the free-tier model is unavailable or rate-limited, a format-specific deterministic subject is returned while the generated letter remains usable. If body generation is unavailable, the configured administrator template is used automatically, so letter creation is never blocked. The browser never receives the Gemini API key. The preview also calls `POST /api/rewrite-letter` for formalise, shorten, grammar, translation, and custom add/remove-instruction actions.

For local Worker development, set `GEMINI_API_KEY` in a `.dev.vars` file (which is ignored by Git). In hosted deployments, configure the same key as a protected runtime secret. Do not use a `VITE_`-prefixed variable for this key because Vite would expose it to the browser.

## Install and run

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm run dev
```

Open the local address printed by Vite. To create an optimized build:

```bash
npm run build
npm run preview
```

## Demo administrator credentials

```text
Username: admin
Password: hisollava
```

The demo values are isolated in `src/config/adminConfig.js` so that authentication can be replaced later. The password is **not** written to local storage. Login state and expiry are stored in session storage.

> Local authentication is only a demonstration. It does not provide real security because client code can be inspected. Production deployments must use secure server-side authentication, hashed passwords, protected APIs, server-managed sessions, authorization, rate limiting, and audit logs.

## Creating a letter format

1. Open **Admin panel** and sign in.
2. Choose **Add new format**.
3. Enter a name, unique ID, description, category, icon, display order, and status.
4. Add fields. Configure a label, unique key, input type, defaults, requirements, validation, and options where relevant.
5. Write the template sections. Click any available placeholder to insert it into the currently focused section.
6. Edit the generated sample values and verify the live A4 preview. Switch between desktop and mobile modes if needed.
7. Save. Invalid IDs, duplicate keys, missing messages/options, bad conditionals, unknown placeholders, or empty subject/body templates are rejected.
8. If the format is active, it appears automatically on the student home page. If it is inactive, it stays visible only to administrators.

Format IDs must be unique and match this pattern:

```text
lowercase letters, numbers, hyphens, and underscores only
medical-leave-request
```

## Placeholders and conditional sections

Placeholders use double curly braces and refer to field keys:

```text
Request for leave from {{startDate}} to {{endDate}}
```

Optional sections use one safe `if` condition based on whether a field has a value:

```text
{{#if organizationName}}
The certificate is required by {{organizationName}}.
{{/if}}
```

The renderer replaces configured placeholders, formats ISO date values for Indian letter display, removes missing values cleanly, and includes conditional blocks only when their field has a value. It never evaluates JavaScript or code from a template or imported JSON file.

## Importing and exporting templates

- **Export all** downloads the whole format library as JSON.
- The JSON icon on a format row exports one format.
- **Import** accepts one format object or an array of formats.
- Imported items pass the same structural, placeholder, field, conditional, and option validation as editor-created formats.
- If an ID already exists, the app asks whether to replace it, import with a newly generated unique ID, or cancel.

Treat exported JSON as configuration, not executable code. The importer parses data only and does not evaluate scripts.

## Modifying and restoring defaults

All built-in formats appear in **Letter formats**. They can be edited, reordered, duplicated, enabled, or disabled. They cannot be permanently deleted. **Restore default** replaces the edited built-in format with its original value from `src/config/defaultLetterFormats.js` while preserving the format ID.

## PDF download and printing

On the preview page, student edits are kept separately from the administrator template and are rendered into the final output. **Download PDF** captures the clean A4 letter at high resolution, creates portrait A4 pages, and names the file from the format and student name, for example `Leave_Letter_Krithik.pdf`. Long captures are continued onto additional pages.

**Print** opens the browser print dialog. Print CSS hides all application controls and prints only the letter with A4 dimensions and margins. For the closest result, choose A4 paper, portrait orientation, 100% scale, and disable browser headers and footers.

## Local data model and privacy

The first version uses:

```text
studentLetterGenerator.formats
studentLetterGenerator.studentProfile
studentLetterGenerator.settings
studentLetterGenerator.institutionConfig
studentLetterGenerator.institutionFormats.<institutionId>
studentLetterGenerator.selectedInstitution
studentLetterGenerator.formatUsage
studentLetterGenerator.letterHistory
studentLetterGenerator.signature
```

Format changes and custom formats share the formats key. Common profile storage is opt-in and includes only name, register number, department, degree, year, section, college, email, and phone. Letter-specific form data and final edited content are stored only when a history entry is created, under a separate history key. Users can delete individual history entries. Corrupted local data falls back safely to built-in defaults.

Local storage belongs to one browser on one device. Export JSON regularly if the configured format library matters.

## Extended student and institution features

- Content safety checks distinguish blocking errors from advisory warnings. Required values and reversed date ranges block generation; past request dates, overlapping ranges, and lightweight inappropriate-language matches are highlighted for review.
- Department, recipient department, and degree fields use institution-controlled dropdowns. Choosing **Other** reveals an accessible text input and preserves the custom value in templates and the saved profile.
- The Letter date field is editable and starts with today’s date. The selected date is printed left-aligned in the generated letter and displayed using the existing Indian date formatter.
- Format usage counts and last-used timestamps create a **Recently used** section above the complete active format library.
- A PNG or JPG signature up to 1.5 MB can be saved, replaced, or removed. It appears only when present and is captured in both print and PDF output.
- Letter history stores up to 100 generated letters with their form data and final edited content. Reopened letters remain editable and can be downloaded or printed again.
- The preview provides one-step AI rewrite actions with a single undo: make formal, shorten, improve grammar, translate, or describe details to add/remove in the instruction box. A failed backend request disables AI actions for that session without disabling manual editing, and a **Try again** action can re-enable them after a temporary outage.
- The Universal preview has no forced institution letterhead. Institution names or branding appear only when the administrator deliberately includes them in that institution's template/configuration.
- There is one demo administrator account: `admin / hisollava`. Credentials and local-storage authorization are demonstration-only and must be replaced by secure server-side authentication before production use.

## Routes

```text
/                         Student home
/letter/:formatId         Dynamic form
/preview                  Generated letter preview
/history                  Device-local letter history
/admin/login              Admin login
/admin                    Dashboard (protected)
/admin/formats            Manage formats (protected)
/admin/formats/new        Add format (protected)
/admin/formats/:id/edit   Edit and preview format (protected)
/admin/institutional-formats                 Institutional format library (protected)
/admin/institutional-formats/new             Add institutional format (protected)
/admin/institutional-formats/:formatId/edit  Edit institutional format (protected)
/admin/settings           Settings (protected)
```

## Project structure

```text
student-letter-generator/
├── public/
│   └── og.png
├── src/
│   ├── admin/
│   │   ├── components/
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── FieldBuilder.jsx
│   │   │   └── TemplateEditor.jsx
│   │   └── pages/
│   │       ├── AdminDashboardPage.jsx
│   │       ├── AdminLoginPage.jsx
│   │       ├── AdminSettingsPage.jsx
│   │       ├── FormatEditorPage.jsx
│   │       └── ManageFormatsPage.jsx
│   ├── components/
│   │   ├── DynamicForm.jsx
│   │   ├── FormField.jsx
│   │   ├── Header.jsx
│   │   ├── LetterPreview.jsx
│   │   ├── LetterTypeCard.jsx
│   │   └── ProtectedRoute.jsx
│   ├── config/
│   │   ├── adminConfig.js
│   │   ├── commonFields.js
│   │   └── defaultLetterFormats.js
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── LetterContext.jsx
│   │   └── LetterFormatContext.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── LetterFormPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── PreviewPage.jsx
│   ├── styles/
│   │   ├── admin.css
│   │   ├── global.css
│   │   ├── letter.css
│   │   └── print.css
│   ├── utils/
│   │   ├── dateFormatter.js
│   │   ├── formatStorage.js
│   │   ├── importExport.js
│   │   ├── pdfGenerator.js
│   │   ├── profileStorage.js
│   │   ├── templateRenderer.js
│   │   └── validation.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## How the dynamic architecture works

`LetterFormatContext` is the single source of truth for both student cards and administrator management. The home page filters that same configuration to active formats and sorts by `displayOrder`. `DynamicForm` maps the selected format’s `fields` array through reusable `FormField` controls. Therefore an active administrator-created format automatically becomes a fully working student flow without a new React component.

The student letter context holds the selected format, submitted data, rendered letter, and independent student-edited copy. Authentication, formats, and the current letter are separated into focused contexts.

## Future backend improvements

- Replace demo credentials with institutional identity or secure email/password authentication
- Store users, roles, formats, version history, and audit records in a database
- Add authenticated APIs with server-side schema validation and permission checks
- Encrypt sensitive data in transit and at rest
- Add account-based profile synchronization and explicit retention controls
- Add template approval workflows and multi-administrator roles
- Move PDF generation to a server service when exact cross-browser pagination is required
- Add automated unit, accessibility, integration, and end-to-end test suites in CI
- Add cloud backup, institution accounts, and administrator-managed multi-tenant switching

## Production checklist

Before production, replace demo authentication, add server-side authorization and validation, publish a privacy policy, review templates with the institution, run accessibility and browser compatibility audits, and define data retention and backup procedures.
