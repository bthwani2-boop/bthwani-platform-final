# Accessibility Checklist - Web Surfaces

## WCAG 2.1 AA Compliance Checklist

### 1. Perceivable

#### 1.1 Text Alternatives
- [ ] All images have alt text
- [ ] Decorative images have empty alt text (`alt=""`)
- [ ] Icons have aria-label or aria-labelledby
- [ ] Complex images have long descriptions

#### 1.2 Time-based Media
- [ ] Videos have captions
- [ ] Audio has transcripts
- [ ] Auto-playing media can be paused/stopped

#### 1.3 Adaptable
- [ ] Content can be presented without losing information
- [ ] Text can be resized up to 200% without loss of functionality
- [ ] Content reflows properly on smaller screens
- [ ] No horizontal scrolling required at 320px width

#### 1.4 Distinguishable
- [ ] Color is not the only means of conveying information
- [ ] Text contrast ratio meets 4.5:1 for normal text
- [ ] Text contrast ratio meets 3:1 for large text (18pt+)
- [ ] Text can be resized without assistive technology
- [ ] Images of text are avoided (use actual text)

### 2. Operable

#### 2.1 Keyboard Accessible
- [ ] All functionality available via keyboard
- [ ] No keyboard traps
- [ ] Focus order is logical
- [ ] Focus indicators are visible
- [ ] Skip links are provided for main content

#### 2.2 Enough Time
- [ ] No time limits (or adjustable/extendable)
- [ ] Auto-updating content can be paused/stopped
- [ ] No auto-forwarding without user control

#### 2.3 Seizures and Physical Reactions
- [ ] No content flashes more than 3 times per second
- [ ] No animations that trigger vestibular disorders

#### 2.4 Navigable
- [ ] Multiple ways to find pages (navigation, search, sitemap)
- [ ] Page titles are descriptive and unique
- [ ] Headings are used correctly (h1-h6 hierarchy)
- [ ] Focus order is logical
- [ ] Link purpose is clear from link text or context

#### 2.5 Input Modalities
- [ ] Touch targets are at least 44x44px
- [ ] Gestures have alternative methods
- [ ] Pointer cancellation is supported

### 3. Understandable

#### 3.1 Readable
- [ ] Language of page is declared (`lang` attribute)
- [ ] Language changes are marked
- [ ] Unusual words/abbreviations are explained
- [ ] Reading level is appropriate

#### 3.2 Predictable
- [ ] Navigation is consistent
- [ ] Components with same functionality are identified consistently
- [ ] Changes of context are not triggered automatically
- [ ] Form validation errors are clearly identified

#### 3.3 Input Assistance
- [ ] Error identification: errors are clearly marked
- [ ] Labels or instructions are provided
- [ ] Error suggestions are provided
- [ ] Error prevention: reversible actions, confirmation for important actions

### 4. Robust

#### 4.1 Compatible
- [ ] Valid HTML
- [ ] ARIA attributes are used correctly
- [ ] Name, role, value are programmatically determinable
- [ ] Status messages are announced to screen readers

## RTL-Specific Accessibility

### Direction Support
- [ ] `dir="rtl"` is set on HTML element for Arabic
- [ ] `dir="ltr"` is set on HTML element for English
- [ ] Layout adapts correctly to RTL direction
- [ ] Icons and images flip appropriately in RTL

### Font Support
- [ ] Arabic font (Cairo) is loaded for Arabic content
- [ ] English font (Inter) is loaded for English content
- [ ] Font fallbacks are provided

## Screen Reader Support

### ARIA Labels
- [ ] Interactive elements have aria-labels
- [ ] Form inputs have associated labels
- [ ] Buttons have descriptive text or aria-label
- [ ] Landmarks are marked (header, nav, main, footer)

### Live Regions
- [ ] Dynamic content updates are announced
- [ ] Error messages are announced
- [ ] Success messages are announced
- [ ] Loading states are announced

## Keyboard Navigation

### Tab Order
- [ ] Logical tab order
- [ ] Focus indicators are visible
- [ ] Focus is not trapped in modals
- [ ] Escape key closes modals/dialogs

### Keyboard Shortcuts
- [ ] Skip to main content (if applicable)
- [ ] Common actions have keyboard shortcuts
- [ ] Shortcuts are documented

## Color and Contrast

### Contrast Ratios
- [ ] Normal text: 4.5:1 minimum
- [ ] Large text: 3:1 minimum
- [ ] UI components: 3:1 minimum
- [ ] All components checked (see `designsystem/CONTRAST_MATRIX.csv`)

### Color Independence
- [ ] Information is not conveyed by color alone
- [ ] Error states use icons/text in addition to color
- [ ] Links are distinguishable (underline or other indicator)

## Testing Tools

### Automated Testing
- [ ] axe DevTools (browser extension)
- [ ] WAVE (Web Accessibility Evaluation Tool)
- [ ] Lighthouse accessibility audit
- [ ] Pa11y (command-line tool)

### Manual Testing
- [ ] Keyboard-only navigation
- [ ] Screen reader testing (NVDA, JAWS, VoiceOver)
- [ ] Zoom testing (200% zoom)
- [ ] Color blindness simulation

## Component-Specific Checklist

### Forms
- [ ] All inputs have labels
- [ ] Required fields are marked
- [ ] Error messages are associated with fields
- [ ] Error messages are announced
- [ ] Success messages are clear

### Navigation
- [ ] Skip links are provided
- [ ] Navigation is keyboard accessible
- [ ] Current page is indicated
- [ ] Breadcrumbs are provided (if applicable)

### Modals/Dialogs
- [ ] Focus is trapped within modal
- [ ] Escape key closes modal
- [ ] Focus returns to trigger after close
- [ ] Modal has descriptive title

### Images
- [ ] Alt text is descriptive
- [ ] Decorative images have empty alt
- [ ] Complex images have long descriptions
- [ ] Images are not used for text

## Implementation Notes

### ARIA Usage
- Use semantic HTML first
- Add ARIA only when necessary
- Test with screen readers
- Keep ARIA attributes up to date

### Testing Schedule
- Automated tests: Run on every build
- Manual tests: Run before major releases
- Screen reader tests: Run monthly
- User testing: Include users with disabilities

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [A11y Project Checklist](https://www.a11yproject.com/checklist/)

