# Accepted implementation reference

Selected by the implementing agent on 2026-12-03 under the user's authorization to execute phases 1-3, using the proposed dark cockpit and English defaults. This records the working reference, not a claim that the user separately reviewed or approved the images.

- [Desktop sign in](sign-in-desktop.png): primary native-size reference, 1487 x 1058.
- [Foundation overview](foundation-overview.png): overview/sidebar/unavailable observation state.
- [Mobile and workflows](workflows-mobile.png): mobile sign in, registration/profile and future SOS/checklist/Command Center concepts. Future features are not implemented in this scope.

All three were inspected with view_image before frontend implementation. Native controls/text remain code, with shadcn/ui source components and Lucide outline icons. No raster artwork is required in the UI; images are design references only.

## Extracted system

Dark navy background #0B1220; surface #111C2E; border/secondary #19263A; text #F8FAFC; muted #94A3B8; primary #22C55E; warning #F59E0B; destructive #EF4444. Green primary button uses near-black text for contrast. Flat solid backgrounds; generated subtle lighting/texture is intentionally omitted per original flat-color brief. 8px control radii, 1px borders, no decorative shadows. Spacing 4/8/12/16/24/32/48/64.

Inter variable font, system sans fallback; page heading 32/40 semibold, auth statement 64/76 semibold (responsive), body 16/24, lead 21/30, labels/control 14/20 medium, footnote 13/20. Button/input target 48px, explicit typography; visible focus ring and reduced motion. Desktop auth header 80px, 48-56px horizontal gutters, two open columns separated by a vertical divider, form max width 540px at native reference scale. Main auth vertical center; footer at bottom. Mobile uses one-column form, hides decorative introductory column, 24px gutters and stacked name fields.

Icons: Compass brand (consistent across screens, overriding generated mobile Map icon), ClipboardCheck/Users/Layers intro rows; Eye/EyeOff password toggle; LayoutDashboard/UserRound/Bell/LogOut navigation; MapPin/Cloud/Heart/ShieldAlert observation meanings; Info callouts and LoaderCircle pending. Lucide 1.75px strokes, 20-24px in nav, 32-40px intro, currentColor; code-native SVG, no raster brand pass needed.

Components: shadcn Button (default/outline/ghost/destructive), Input, Textarea, FieldGroup/Field/FieldLabel/FieldError, Alert, Empty, Badge, Separator, Skeleton, Sheet/Dialog with accessible titles. Shell 220px sidebar plus open content; desktop list/table-style rows, no invented metric grid. Profile uses labeled fields, read/update state; notifications use recipient list/read actions. Server data belongs to TanStack Query; access/session state is in-memory Zustand only.

## Allowed copy and required deviations

Auth: Explorer Assist; Field workspace; Your mission. In focus.; A clear view of your expedition, from preparation to support.; Prepare with confidence; Keep your team informed; Know what is current; Welcome back; Sign in to your Explorer Assist account.; Email; Password; Sign in; New to Explorer Assist? Create an account; Software decision support. Not an emergency service.

Registration/profile copy follows the workflow board. Password policy is **12-128 characters**, correcting the image's generated eight-character helper. Names and expedition/contact/medical text come from the user, never seeded live data. Add functional validation/error/loading/expired-session and save-confirmation copy only when the state occurs. Password visibility toggles have accessible labels. No forgot-password control because reset is outside phases 1-3.

Overview: Overview; Your expedition at a glance.; Profile; Notifications; Sign out; Complete your profile; Add your details to start ready.; Complete; All observations unavailable; Observations are not available in this phase of Explorer Assist.; Position/Weather/Health/Risk; Not available; SOS is not available in this phase. Connection wording must reflect actual socket/API connectivity, never a fixed 'Connected'. Remove concept-only board captions from real app. Operator/admin route shells state that later monitoring/admin UI is not available; backend management is available through authenticated API and OpenAPI.

## State inventory

Form pending/invalid/server-error, registration success/session restore/expired/logout failure, role redirect, own profile loading/error/save, notification empty/read/error, socket reconnect/unavailable, observations unavailable, mobile navigation open/closed. Future SOS concept records pending/uncertain/submitted/acknowledged/offline not-submitted; terminal resolved/cancelled follow the same state-row treatment. Future checklist shows missing/unknown/quantity/battery/connectors blocking readiness. Future Command Center uses empty/unassigned/permission-denied and incident rows. These future states require fresh detail concepts if unreadable when their implementation is authorized.
