# Mission cockpit concept

The [mission design board](mission-cockpit.png) is the working layout. Keep the 220px existing sidebar, dark navy surfaces, Inter typography, shadcn controls and text severity badges. The Overview has an SOS action, active mission and destination, a full-width route, and task/alert panels below. On phones stack the route, reminders, tasks and equipment. Device management is a separate screen.

Above the fold use Overview, SOS, Mission, Destination, Mission route, and Load map. Primary mission controls are Start mission, End mission, Quick add, Complete, and Drank water. Equipment uses Register device, Enable and Disable. The board's examples illustrate hierarchy only. Real renders use saved data, mark simulation origin, omit unverified ETA/safe route cues, and show map tiles only after explicit consent. A green trace shows recorded points only. Existing observation panels remain available beneath the mission workspace.

## Rendered checks

The in-app browser rendered both a 390 px mobile viewport and a 1440 px desktop viewport. At 390 px the document measured 375 px with a 303 px map, and at 1440 px the document measured 1425 px with a 1093 px map. Neither layout overflowed its viewport.

- The dark Inter shell and persistent SOS action matched the board. Standard shadcn controls use the existing app palette.
- The desktop sidebar remained visible. The phone view used the existing navigation sheet and stacked the mission cards.
- The destination stayed visible above the route, and the map rendered the named marker with OpenStreetMap attribution when loaded. The initial view offers a location-sharing disclosure.
- The water-break panel appeared before the map on both widths. One tap saved a visible timestamp even before the first steps arrived.
- The quick-add form fit the phone width. Adding a QA task and completing it changed the count to one done.
- Equipment loaded the unassigned-device view and provided links to the inventory and virtual robots. The real-broker test separately verified populated readings, keyed alerts and timestamped route points.
