# Interactive Experience Intake - Visual Conventions

## Color Palette

### Primary Accent
- **Purple:** `#6d28d9`
- **Hover:** `#5b21b6`
- **Light background:** `#ede9fe`

**Usage:**
- Primary workflow buttons (Extract Content, Generate Draft, Submit for Review)
- Focus states (inputs, textareas, selects)
- Checkboxes (accent-color)
- Links
- Active states

### Neutral
- **Background:** `#fff` (white)
- **Surface:** `#f8f9fa` (light gray)
- **Border:** `#dadce0` (gray)
- **Text primary:** `#1f1f1f` (near-black)
- **Text secondary:** `#5f6368` (muted gray)

**Usage:**
- Form field backgrounds
- Secondary buttons
- AI-generated draft notice
- Populated fields (including autofill)

### Status Colors

#### Required Input
- **Background:** `#fefce8` (pale yellow)
- **Applied to:** Empty required fields that need creator input
- **Auto-removes:** When field populated or option selected

#### AI Suggestions
- **Border:** `#f59e0b` (amber), 3px left border
- **Applied to:** Medium and low confidence AI-generated fields
- **Purpose:** Restrained indicator for fields needing review

#### Success
- **Text:** `#137333` (green)
- **Applied to:** Successful operations (extraction complete)

#### Error
- **Text:** `#c5221f` (red)
- **Applied to:** Validation errors (shown on submit)

#### Warning
- **Border:** `#b45309` (amber)
- **Background:** `#fff7ed` (pale orange)
- **Applied to:** Pilot mode warning, important notices

---

## Button Styling

### Primary Buttons
**Visual:** Solid purple background, white text  
**Used for:** Extract Content, Generate Draft, Submit for Review  
**CSS:**
```css
background: #6d28d9;
color: #fff;
border: 0;
```
**Hover:** `background: #5b21b6`

### Secondary Buttons
**Visual:** White background, gray border, gray text  
**Used for:** Clear, Cancel, other non-primary actions  
**CSS:**
```css
background: #fff;
color: #5f6368;
border: 1px solid #dadce0;
```
**Hover:** `background: #f1f3f4`

### Disabled Buttons
**CSS:**
```css
background: #dadce0;
color: #888;
cursor: not-allowed;
```

---

## Form Field States

### Default (Empty Optional)
- Background: `#fff`
- Border: `#dadce0`
- Text: `#1f1f1f`

### Hover
- Border: `#bdc1c6`

### Focus
- Border: `#6d28d9` (purple)
- Shadow: `0 0 0 3px rgba(109, 40, 217, 0.1)`

### Required & Empty
- Background: `#fefce8` (pale yellow)
- Border: `#dadce0`
- **Note:** `.needs-input` class applied, automatically removed when populated

### Populated
- Background: `#fff`
- Border: `#dadce0`
- **Note:** `.needs-input` class removed

### Autofill
- Background: `#fff` (forced via box-shadow)
- **Note:** Prevents browser default autofill yellow

### AI Medium/Low Confidence
- Background: `#fff`
- Border-left: `3px solid #f59e0b` (amber)
- **Note:** Restrained indicator, not persistent green for high confidence

### Error
- Border: `#dadce0` (unchanged)
- **Note:** Error text shown below field, not persistent red border

---

## AI Metadata Indicators

### Confidence Summary (Collapsed)
**Label:** "AI suggestions to review"  
**Display:** "X fields to review" (combines medium + low counts)  
**Color:** Amber `#f59e0b`

**Example:**
- "3 fields to review" (medium + low combined)
- "1 field to review" (singular)
- "Review all fields before submitting" (all high confidence)

### Confidence Detail (Expanded)
**Trigger:** Click "Details ›"  
**Shows:**
- Model and prompt version
- Review notes
- Individual field confidence data

### Field-Level Indicators
**Medium/Low Confidence:**
- Amber left border (3px)
- No persistent green for high confidence
- Preserves confidence data for detailed explanation

**High Confidence:**
- No visual treatment
- Confidence data tracked but not highlighted
- **Rationale:** High AI confidence ≠ human verification

---

## Validation & Messaging

### Validation Errors (Submit)
- **Display:** Red text below form with missing field list
- **Color:** `#c5221f`
- **Timing:** Shown on submit attempt, not persistent during form fill

### Success Messages
- **Display:** Green text
- **Color:** `#137333`
- **Example:** "✓ Content extracted successfully"

### AI-Generated Draft Notice
- **Background:** `#f8f9fa` (neutral gray)
- **Border:** `#dadce0`
- **Text:** "Review all AI-generated fields before submitting"
- **Style:** Simplified, neutral (not blue)
- **Visibility:** Shown when a Gemini draft was generated; hidden and replaced by the Manual Entry Notice when extraction or generation fails, then restored after a successful generation.

### Manual Entry Notice
- **Background:** `#fff7ed` (pale orange)
- **Border-left:** `4px solid #b45309` (amber)
- **Text:** "Automatic drafting was unavailable. Complete all required fields below manually before submitting."
- **Applied to:** Step 3 when Arcade AI Video extraction or draft generation fails and the form opens for manual completion.

### Pilot Mode Warning
- **Background:** `#fff7ed` (pale orange)
- **Border-left:** `4px solid #b45309` (amber)
- **Text:** "Pilot mode — please don't enter sensitive or confidential information."

---

## Layout Conventions

### Form Sections
- **Border-top:** `2px solid #dadce0`
- **Padding-top:** `20px`
- **Margin-top:** `28px`

### Cards
- **Border:** `1px solid #dadce0`
- **Border-radius:** `8px`
- **Padding:** `20px 24px`
- **Background:** `#fff`

### Two-Column Layout
- **CSS:** `display: grid; grid-template-columns: 1fr 1fr; gap: 16px;`
- **Used for:** Related fields (Language + Other Language, Product + Other Products)

---

## Accessibility

### Focus Visible
All interactive elements have visible focus states using purple accent:
- Border: `#6d28d9`
- Shadow: `rgba(109, 40, 217, 0.1)`

### Color Contrast
- Primary text: `#1f1f1f` on `#fff` (AAA)
- Secondary text: `#5f6368` on `#fff` (AA)
- Error text: `#c5221f` on `#fff` (AAA)
- Success text: `#137333` on `#fff` (AAA)

### Required Field Indicators
- Visual: Pale yellow background + asterisk (*)
- Programmatic: required attribute on inputs
- Error feedback: Clear text listing missing fields

---

## Reusable Patterns

### Conditional Field Visibility
**Pattern:** Show/hide based on selection  
**Example:** Taxonomy Mapping Notes appears when "Needs mapping" selected  
**Implementation:**
```javascript
function toggleTaxonomyMappingNotes() {
  const needsMapping = tdp === 'Needs mapping' || ...;
  document.getElementById('taxonomyMappingNoteRow').style.display = 
    needsMapping ? 'block' : 'none';
}
```

### Required Field Highlighting
**Pattern:** Auto-highlight/remove based on content  
**Applied to:** Required fields that need creator input  
**Implementation:**
```javascript
// Add to empty required fields
el.classList.add('needs-input');

// Remove when populated
el.addEventListener('input', () => {
  if (el.value && el.value.trim() !== '') {
    el.classList.remove('needs-input');
  }
});
```

### Multi-Select Helper Buttons
**Pattern:** Clear button for multi-select dropdowns  
**Styling:** Secondary button (neutral, not purple)  
**Example:** Language clear, Other Products clear

---

## Future Content Paths

When adding new content types (Arcade AI Video, YouTube, Other Video):

### Preserve
- Purple accent for primary actions
- Neutral styling for secondary actions
- Pale yellow for required empty fields
- Amber for AI suggestions (medium/low confidence)
- No persistent green for high confidence
- Validation errors shown on submit (not persistent)

### Adapt
- Content-type-specific field visibility (use conditional toggles)
- Content-type-specific validation rules (server-side + client-side)
- Content-type-specific AI metadata generation

### Do Not
- Add new persistent color indicators without clear purpose
- Use green for unverified AI suggestions
- Use persistent yellow on ordinary incomplete fields
- Create inconsistent button styles per content path

---

## Component Reference

### Primary Workflow Buttons
- Extract Content
- Generate Draft
- Submit for Review

### Secondary Actions
- Clear (multi-select)
- Other helper actions

### Form Field Types
- Text inputs (title, description, etc.)
- Textareas (long-form content)
- Single-select dropdowns (Content Type, Journey Stage, etc.)
- Multi-select dropdowns (Language, Products, Topics)
- Checkboxes (distribution channels, requirements)
- Hidden fields (Asset Type, AI Video Subtype)

### Conditional Fields
- Other Language (shown when "Other" selected in Language)
- Other Product (shown when "Other" in Products)
- Other Topic (shown when "Other" in Topics)
- Taxonomy Mapping Notes (shown when "Needs mapping" in taxonomy fields)
- Event Detail (shown when Event Campaigns distribution selected)

---

**Last Updated:** 2026-12-02  
**Phase:** Phase 1 - Shared Metadata Foundation  
**Status:** Production-ready visual conventions
