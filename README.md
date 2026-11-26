# Accessible Campus Planner

Campus timetables often offer several sections of a subject, with overlapping labs, long transfers, and immovable availability constraints. This local schedule studio finds an exact feasible plan for a small set of sections and explains which options conflict.

**Try it.** Run `python -m http.server 8000 --bind 127.0.0.1` in this directory and open http://127.0.0.1:8000 in a modern browser. Edit the sample JSON, then choose **Find a timetable**. No data is sent to a service. The interface uses native form controls, a skip link, visible keyboard focus, and announced errors and results. This is not an audited accessibility conformance claim.

CLI and automated tests (Node.js 22 or newer, no npm install):

```shell
node demo.mjs
node demo.mjs my-scenario.json
node --test
```

## What the planner decides

Each section has an ID, a course group, credits, a priority and one or more weekly meetings. The planner accepts at most one section per group, disallows overlaps and short transfers between classes, excludes sections overlapping unavailable time blocks, and enforces the total credit cap. It maximizes total priority, then credits, then uses a stable section-ID tie-break. In the sample, a five-minute transfer makes Database Systems A incompatible with the testing lab; the lower-priority B section enables the 22-point plan.

The exact solver branches over section groups; for speed it prunes only when the remaining optimistic priority cannot tie the current best. It reports potential conflicts even for courses it didn't pick. Intervals are half-open: meeting the buffer exactly is enough. Travel time is uniform and applies only between classes, not between a class and a personal unavailable block.

**Limits.** The planner is weekly and campus-local; no time zones, alternating weeks, prerequisite checking, enrollment guarantees, or live campus feeds. It validates input and caps search at 16 sections and 400,000 combinations. Use this as a teaching or planning tool, not a registrar system. The example is fictional. The CLI and browser share the same pure solver.
