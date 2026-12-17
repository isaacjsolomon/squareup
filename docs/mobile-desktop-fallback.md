# Desktop-only interim release

Both Personal and Robotics serve the existing desktop workspace on phones and tablets using a 1440 CSS-pixel viewport with zoom enabled. The dedicated December 16 phone redesign assets and their release tests have been removed from the active branch. The release pipeline asserts the desktop viewport in both entry points and checks desktop layouts on desktop and phone browsers before and after publication.

Shared and earlier legacy styles/scripts remain where needed by the existing web application; they are not the active phone layout. No database, auth, data or desktop styling changes are included. The immediately preceding redesign is archived at `backup/mobile-redesign-before-removal-20261216`. The original desktop fallback and old mobile source are also preserved in repository history.
