# Recovery archive and deterministic navigation regression

**Finding:** Full local 635 suite 1051/1052, both CI 1052/1052. Inherited combo test sends another interaction after a fixed 20ms wait while asynchronous profile history navigation may still be pending. Delaying real jsdom history.go by100ms reproduced the same assertion; origin route/second dish/price restored later, then choosing burger correctly hides combo. No evidence of runtime defect.
**Fix:** Force delayed real history in existing test, wait for exact restored URL, hidden profile layer, restored second dish and assert unchanged combination and count before testing incompatible and ordinary pairings. No weakened assertion or production behavior change.
**Maintenance:** Snapshot five actual verified635 main docs by SHA256 into independently pinned archives, keep all prior docs and manifest links; concise actual verified metrics and next steps. Update runtime revision marker only.
