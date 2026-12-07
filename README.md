# Shift Fit · Volunteer Desk
A small offline AGENTRA 2K26 prototype for a volunteer coordinator covering two public-facing posts. The fictional example shows two posts filled rather than one under a desk-first greedy baseline, and a coordinator veto exposes the genuine remaining gap instead of assigning someone unavailable.

## Run
Open the root `index.html` in a modern browser. No API key, login, installation, model download, or roster upload. Use Tab and Enter to veto or restore; keyboard focus stays on the control. The status is announced by assistive technology. The demo supports reduced motion.

## How the proposal is built
- The planner maximizes the number of covered roles under hard training and availability requirements and at most one assignment per volunteer.
- If two plans cover the same number of roles, a small logistic model trained on twelve fictional labeled examples breaks ties. The toy model is not research evidence, a performance rating, or a validated fairness metric. It uses preferences, recent assignments, and fictional travel time; it does not use demographic data.
- The first screen and test fixture demonstrate the useful case. One frozen counterexample: if Alex cannot take the runner role, no feasible second runner is present. The planner surfaces the shortage and makes no commitment.
- No scheduling, invitations, messages, or decision about actual people is sent. No real volunteer data or adoption claim.

## Source and tests
The published standalone HTML contains the UI and full model. `planner.mjs` is the readable core; `planner.test.mjs` runs with `node --test planner.test.mjs` on Node 18+. AI assistance was used for implementation and tests; all demo examples are synthetic. This repository represents a prototype, not an official contest submission.
