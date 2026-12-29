# Exact detail question: make separate prior evidence visible · 1729

An exact dish detail answer now adds a short “Prior menu evidence available separately · not current” cue only when the selected dish actually has a reviewed historical context. The existing route stays explicit: open exact menu lookup, then select the named dish to inspect its separate current and prior notes. This neither interprets old ingredients as current nor changes the current ingredients, dish selection, or pairing data.

Regression reproduced before the change; 8 related tests passed independently in America/New_York and UTC after the change. Tests use synthetic DOM, not a physical phone.
