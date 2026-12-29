# Reviewed example copy count and re-entry · 1719

The existing example copy action now states the exact eligible count and includes the public dish name in its accessible label. The visible action remains inside the existing disclosure; it does not create a new screen. A delayed clipboard error could formerly become visible after closing and reopening the same disclosure; the focused synthetic test reproduces this before the fix. Closing now invalidates the copy attempt and clears fallback text, while the exact same source selection remains available for a new explicit copy. No change to the catalog or copy contents.

Shared wrapping 44px text-button and read-only fallback styling remains in place. The new count/re-entry and prior exact-example-copy, jump, and profile return tests passed in both time zones; physical iPhone remains unverified.
