# RescueGrid · Build plan

## Demo goal

Show two browser windows following the same fictional Chennai crash. A witness reports “Two riders near Saidapet bridge. One isn't responding. I can't see which side.” The operator confirms the carriageway, reviews a draft, assigns a unit and receives hospital acknowledgement. A second report at the same crossing prompts a duplicate check. A busy hospital declines and the operator changes destination without losing the original timeline.

Measure elapsed time from report to operator approval and from approval to hospital acknowledgement. Count corrections to AI drafts and duplicate dispatches. Compare identical scripted scenarios with AI enabled and disabled. No survival claims.

## Frontend directions

Applying [Impeccable's critique, clarify and distill guidance](https://impeccable.style/docs), remove the slogan, decorative numbers and unrelated corridor chart from the working screen. Put the unresolved decision first.

### A · Dispatch desk — recommended for desktop

    RescueGrid    Simulation    3 open                       + Report
    ─────────────────────────────────────────────────────────────────
    QUEUE             SAIDAPET BRIDGE                 RESPONSE
    02:14 Saidapet    Which carriageway?              A-09   6 min
    03:05 Guindy      [Confirm location]              A-17   Busy
    06:50 Adyar       ┌───────────────────────┐       Centre B
                      │ route and pickup pin  │       Awaiting reply
                      └───────────────────────┘       [Review dispatch]
                      Witness · Original | AI draft

Use a 280px queue, fluid map and 340px action pane. White canvas, dark navy type, teal selection, amber unanswered questions, red for blocking alerts with text and icon. Use 16px readable labels, tabular timers and visible keyboard focus. Selection updates all panes. Show route age and source. Preserve the last known state during disconnects and disable approval until refreshed.

### B · Incident notebook — best for a small laptop

A single vertical record pairs each witness quote with proposed fields and an edit action. Pin a compact map alongside it. Keep one sticky next action. Excellent for explaining AI decisions during judging, slower for switching incidents.

### C · Field mode — companion for phones

One task per screen. Start with landmark and editable map pin, then reported observations with an explicit Unknown choice. Show a receipt only after server acknowledgement. Offer large labelled controls, no map-only steps, and a text-only low-bandwidth view. A crew sees their assigned case and the next milestone.

## Build sequence and acceptance tests

1. **Make one record authoritative.** Keep Node, add SQLite with incidents, observations, events, units and hospital capacity snapshots. Use unique request IDs and transactions. Replace static dashboard data and countdown with server events and timestamps. Restart the server and verify both tabs show the same case.
2. **Implement the handoff.** Validate reported → verified → assigned → at scene → transporting → handed over. Track hospital requests separately as pending, accepted or declined. Record operator and time for every change. Two operators competing for one unit must produce one assignment and one visible conflict. Support cancellation with reason and unit release.
3. **Add map and routing.** Use MapLibre with a licensed tile provider and OSRM travel estimates. Rank available units by route time and show destination capability and capacity freshness separately. Test an unavailable route, stale capacity and hospital refusal. Keep manual selection and label simulated data.
4. **Extend the LLM.** Current adapter drafts a briefing from structured fields. Next, extract witness observations with exact supporting quotes, unknowns and one follow-up question. Validate JSON and check quote spans against the report. Require operator confirmation. Run in parallel with manual entry. Test negation, conflicting callers, Tamil-English reports, timeout and invented facts. Keep raw narratives local by default.
5. **Rehearse and evaluate.** Seed fictional scenarios and run both the ordinary and refusal paths. Test narrow screens, keyboard navigation, duplicate submissions and reconnection. Keep real dispatch disabled. Before any live pilot, arrange clinical review, agency integration, access controls, audit and data retention policies.

## Current boundary

The dashboard remains illustrative. The API stores cases in memory and uses fixed example resources. Local Qwen and hosted model adapters support draft explanations. Neither assesses clinical severity independently. The current priority rules are unvalidated examples.
