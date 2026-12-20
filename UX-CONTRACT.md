# Stockflow interaction contract

## Product context

Staff manage products, orders, customers, employees and service teams. Follow README.md for authentication and FRONTEND_GUIDE.md for payloads and endpoint capabilities. Use English, USD and date-only calendar values without timezone shifts. Target WCAG 2.2 AA. See DESIGN.md for the light theme and runtime token map.

## Canonical UI Map

| Capability | Canonical owner | Source of truth | Allowed variants | Verification |
|---|---|---|---|---|
| Select/Listbox | Input.vue | Native platform select | Single or multiple | Open and select by keyboard |
| Date | Input.vue | Platform date control | Native | Check a calendar date |
| Form | Input.vue and useForm.js | API fields | Auth, create, edit | Test errors and first focus |
| Scrollbar | src/main.css | DESIGN.md | Global with stable page gutter | Inspect computed style |
| Toast | App.vue | Shared status message | Success | Live region |
| CRUD | useRecords.js and apiClient.js | Frontend guide | Owning list, read-only history | Create, edit, cancel, delete, retry |

## Dataset navigation

The API returns entire arrays. Filter locally and paginate tables ten at a time. Keep page and status in the URL and clamp after deletion. Keep searches in memory because they can contain contact data. Clearing returns focus to the input. Distinguish loading, failure, empty lists and no matches. On phones show fields with their labels. Preserve document scrolling.

## Flow ledger

| Operation | Pending | Success | Failure |
|---|---|---|---|
| Log in or register | Lock submit | Store the existing token and open dashboard | Keep input, explain error |
| Create or edit | Lock submit | Close dialog, announce, refresh same list | Keep draft and show errors |
| Delete or remove | Name item and confirm verb, lock submit | Announce and refresh list | Keep confirmation open |
| Cancel or Escape | Check for edits | Restore trigger or list heading | Keep working if discarded navigation is cancelled |
| Log out | Confirm and send best-effort request | Clear local token and return to login | Preserve existing local logout behavior |

## Navigation and recovery

The home page and demo are public. The API owns authorization. Show unavailable data with retry or a login link for session failures. Keep the mobile navigation dismissible and expose the current route. Give each page a document title. Use native modal dialogs for focus containment and restoration. Focus the safe choice in confirmations. Keep success messages in one polite live region and critical errors inline.

Use pessimistic writes. Prevent duplicates, never automatically retry a write, and distinguish an uncertain outcome from server validation. Discard stale reads. Mask passwords with an accessible reveal control, allow paste, and keep secrets out of URLs and status messages. Associate inline validation with each field and focus the first invalid one.

## Verification

Run `npm run build` and `npm run test:ui`. The browser suite in tests/ui.test.js covers the mobile tour, motion controls, product creation, validation failure, editing, cancellation, deletion and mobile order validation. Also check formatting, design lint, the static audit and keyboard flows in Chrome on desktop and narrow viewports. Compare product and customer forms. Exercise delayed and failed responses and empty results.
