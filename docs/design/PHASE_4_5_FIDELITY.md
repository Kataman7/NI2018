# Cockpit and SOS visual verification

Compared the [Image Gen reference](phases-4-5.png) and IAB captures with view_image. Checked the regular browser viewport, 1400 × 900 desktop, 1024 × 768 tablet, and 390 × 844 phone. The concept is a three-screen composite, so the viewport checks use its individual layouts. Tablet and phone had no page overflow in the measured views.

| Point | Browser evidence | Outcome |
| --- | --- | --- |
| Hierarchy | [Empty cockpit](evidence/phase45-cockpit.jpg) and [populated cockpit](evidence/phase45-live-cockpit.jpg) | Title and SOS sit above the full-width Position section, with Weather, Health and Risk below. |
| Colors and controls | Populated cockpit and [mobile SOS](evidence/phase45-sos-mobile.jpg) | Added a solid red shadcn button variant for SOS after the initial comparison. Kept the established flat dark palette and green field actions. |
| Navigation and spacing | Populated cockpit and [mobile location](evidence/phase45-location-mobile.jpg) | Restored the 220px desktop sidebar. The phone uses the existing Sheet and stacked forms. |
| Copy | Empty cockpit, populated cockpit and mobile SOS | Main title, subtitle, section names, missing states and confirmation copy match the spec. Added dated data, provider disclosure and Risk detail action for working features. Established brand and actual Connected status replace the illustrative ones. |
| Type and data | Mobile location and populated cockpit | Inter hierarchy, labeled controls, dated records and source labels are visible. Provider tiles load on demand. |
| Confirmation | Mobile SOS | Radix dialog has named fields, focus lands on the message, and Submit SOS and Cancel remain separate actions. Example states are replaced by actual incident status. |

Browser flows exercised synthetic registration, manual location save, map controls and attribution, manual health and activity entry, live weather refresh, backend risk display, SOS persistence after reload, and explorer cancellation. Server tests exercised operator actions and provider error cases. Device GPS grant/denial prompts and browser-level offline transport were not exercised. The screenshots contain test account data and public model output for test coordinates.
