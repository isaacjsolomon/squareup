# DoWeo interface standards
Applies to Personal and Robotics on desktop and mobile, including both themes.
Reference: https://github.com/emilkowalski/skills/tree/main/skills/apple-design (Emil Kowalski's interpretation of Apple design talks). This is DoWeo-specific guidance, not an Apple endorsement.

- Start with the user's goal. Prefer fewer steps, direct labels and one clear primary action.
- Keep the existing navy/mint identity, official logos, custom backgrounds and accessible contrast. Do not replace the interface with generic glass cards.
- Press feedback starts immediately; commit on release. Never block input merely to complete decorative motion.
- For new gesture-driven components, use Pointer Events, preserve the grab offset, track velocity, and retarget the shared dwInteraction.spring from its live value. Use critically damped motion by default; reserve overshoot for actual momentum. Respect vertical scrolling and cancellation. Do not change existing drag implementations without regression tests.
- Keep menus anchored to their source and entry/exit directions consistent. Avoid animating every section or keyboard action.
- Restrict translucency to functional chrome; provide opaque alternatives for contrast and reduced-transparency preferences. Respect reduced-motion settings.
- Keep typography compact and readable, align monetary figures with tabular numerals, and support larger text. Retain brand fonts unless a deliberate review approves a replacement.
- Success feedback must follow confirmed operations, never merely a click. Keep error text and keyboard alternatives.
- Before release, test Personal and Robotics at desktop and mobile widths, both themes, keyboard navigation, accessibility preferences, swipe cancellation, existing permissions and saved records. Keep the Cloudflare project doweo and all production safety checks.
