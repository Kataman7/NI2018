# Operations fidelity checks

Compared the [design board](phases-6-8.png) with IAB screenshots in view_image. Checked 1400 × 900 desktop, 390 × 844 phone, and 1024 × 768 tablet. The board combines several screen crops. The browser check used independent viewports for full application screens.

| Point | Browser evidence | Comparison |
| --- | --- | --- |
| Task navigation and action hierarchy | [Tasks](evidence/operations-tasks.jpg) | Dark shell, left navigation, prominent New task and compact rows. The working list uses real due states and opens per-task history. |
| Departure density and warning | [Departure](evidence/operations-departure-mobile.jpg) | A readable red blocker panel precedes equipment controls. Confirmed no horizontal overflow on phone. |
| Operator hierarchy | [Command Center](evidence/operations-command.jpg) | Assigned explorer list beside dated detail rows, with View incidents above. Missing observations remain explicit. |
| Admin account controls | [Administration](evidence/operations-admin.jpg) | Solid navy, Inter labels, active badges and outlined account actions. Assignments and audit are separate panels below the list. |
| Palette, typography and icon treatment | [Tablet cockpit](evidence/operations-cockpit-tablet.jpg) | Kept the inherited Compass brand, flat navy, green primary controls, red SOS, and Lucide outline navigation. Tablet content had no horizontal overflow. |

Visible copy matched the extracted spec for headings and core actions. The live app adds actual role navigation and data context. Longer task history and staff records appear in real lists, and the design's illustrative roles, values, filters and version caption are absent. Browser flows exercised explorer task creation and completion, readiness evaluation with blockers, consumption, virtual robot simulation, operator SOS acknowledgment and resolution, and admin sign-in with users, assignments and audit history. Keyboard Enter triggered staff sign-out.
