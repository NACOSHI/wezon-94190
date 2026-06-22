# Wezon Lite

Self-contained lightweight version of Wezon for low-connectivity users.
Includes only: Properties, Car Rentals, Restaurants, Cleaning.

## Removing for publishing

To publish the platform WITHOUT the Lite version:
1. Delete this entire folder: `src/lite/`
2. Remove the Lite routes block in `src/App.tsx` (search for `// === LITE VERSION (removable) ===`)
3. Remove the "Version Lite" button in `src/pages/Index.tsx` (search for `/lite`)

No other code depends on this folder.
