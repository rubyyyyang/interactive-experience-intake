# Phase 5: Placement Registry Integration (Deferred)

## Context

Rohan maintains a new **Placement_Registry** sheet for tracking Interactive Experience placements across Red Hat properties.

This registry is **not part of Phase 2 YouTube integration scope**.

## Deferred Requirements

When Phase 5 begins:

1. **Understand the Placement_Registry schema and ownership**
   - Which fields are managed by the Hub vs. external systems
   - How placement records relate to Request_Master and YouTube_Responses
   - What triggers placement record creation

2. **Define Hub integration points**
   - Does the Hub read placement data for reporting?
   - Does the Hub write placement records for published Interactive Experiences?
   - Are placements tracked separately from publication status?

3. **Coordinate with Rohan**
   - Do not modify Placement_Registry schema without coordination
   - Understand existing placement workflows before proposing changes
   - Clarify whether YouTube submissions require placement tracking

## Non-Scope for Phase 2

- Do not implement placement logic in YouTube submission workflow
- Do not modify Placement_Registry schema
- Do not create placement records from Intake app
- Do not add placement-related fields to YouTube_Responses

## Reference

This requirement was noted during Milestone 2C final acceptance gap closure (2026-12-02).

The Intake app and Hub currently do not interact with Placement_Registry.

Any future integration should be scoped as a separate phase with clear requirements from Rohan.
