# Mobile rebuild handoff

Personal and Robotics temporarily use the existing desktop layout on phones and tablets. Each entry HTML sets a 1440 CSS-pixel viewport without locking zoom. Desktop browser styling and application logic are unchanged. Shared CSS and scripts remain in place to avoid breaking desktop functionality; the previous dedicated mobile layout and its tests are retained for reference, including the backup branch `backup/mobile-before-desktop-fallback-20261216`.

Production browser checks now exercise the desktop workspace at desktop and mobile device sizes instead of requiring the retired mobile UI. The previous mobile-specific tests are not release gates during this fallback period. When rebuilding, replace the viewport with the intended responsive viewport in both entry files and add the new mobile layout and tests. Preserve existing authentication, storage, APIs, and desktop functionality.
