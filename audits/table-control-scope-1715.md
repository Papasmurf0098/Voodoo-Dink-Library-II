# Table control lookup scope · 1715

The closed table panel was repeatedly asking the full document to find its own six static action controls on broad collection changes. Two family changes produced 12 such whole-document lookups even with no dish selected. The regression now records 0: IDs are directly resolved and nested actions are queried from their owning table panel. No new cache, no skipped reset, no change to table eligibility, option counts, checkpoint validation, recovery or focus logic. The table action remains resolved from the live panel, not a stale stored node.

47 targeted tests passed per America/New_York and UTC, including normal table matching, source counts, table focus, second-dish search, regular options, table practice, and the existing study-control replacement regression. Deterministic lookup-work reduction, not a device-speed or overall latency claim. Full CI remains a release gate.
