# December 28 cleanup

The live Personal and Robotics entrypoints and the production package builder are
the source of truth. Removed unreferenced desktop/mobile UI modules, the old
Robotics dark-theme copy and landing controller, 10 unused service SVGs, the old
SquareUp logo, and 20 uncalled named helpers. The third-party artwork notices
remain. Historic versions remain accessible in Git history.

The release manifest now includes the existing payment preview page and mobile
chat theme. The actual Personal HTML loads the existing backdrop converter.
Split Bill retains canonical ledger keys while displaying friendly profile
labels. Legal routes are packaged from canonical index pages; existing aliases
and image paths remain available. No API, database, auth, or security policy
changes are made.

The production adapter excludes only complete legacy media rules that it would
otherwise emit with contradictory min/max-width conditions. Raw source styles
remain for compatibility with historical test/checkouts. Dedicated responsive
and authentication styles, public landing queries, mixed media queries, and
rules containing layer declarations are not pruned.

The package verifier follows actual public entrypoints, local static and lazy
modules, literal asset URLs, CSS assets, and manifest icons. Current exact-package
desktop/mobile browser tests replace retired visual fixture tests which injected
unused scripts; canonical Split Bill and backdrop tests use the actual app.
The cleanup branch runs the existing production gates without publishing.

Old branch-specific verification workflows and original compatibility asset
URLs are retained pending review of external consumers and branch requirements.
