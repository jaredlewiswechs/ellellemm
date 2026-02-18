# ellellemm — Bézier·Ω·Newton Agent Stack

## Core Definitions

### Mathematical Primitives

**Bézier Path** (proposal geometry)
```
x(t) = Σ B_{i,n}(t) · P_i   for i=0..n, t∈[0,1]
B_{i,n}(t) = C(n,i) · (1-t)^(n-i) · t^i
```
- P_0 = start state, P_n = goal state, middle P_i = adjustable handles
- Bézier is the shape of every proposal Ada makes

**Ω (admissible envelope)**
```
Ω ⊆ X   (set of legal states)
```
- Hard constraints: must never be violated
- Soft constraints: should be satisfied (penalized, not forbidden)

**fin / finfr (Newton verdicts)**
```
∀ t∈[0,T], x(t)∈Ω  →  fin     (admissible)
∃ t∈[0,T]: x(t)∉Ω  →  finfr   (inadmissible + witness)
```

**Witness** (minimal failing proof)
```
(t*, x(t*), constraint_id, explanation)
```

**Ledger** (reproducibility)
- Every run produces an append-only event log
- Events: PROPOSED_PATH | VERIFIED_FIN | VERIFIED_FINFR | WITNESS_EMITTED | REPAIR_APPLIED | ARTIFACT_EMITTED

### Agent Loop
```
propose → verify → repair → commit
```
1. Ada (puter.js LLM) proposes Bézier control points P_i
2. Newton verifies: ∀t, x(t)∈Ω?
3. If finfr → emit witness → Ada repairs (conditioned on witness)
4. Repeat until fin or max_iterations
5. Commit verified artifact to ledger

### Roles
- **Ada** = probabilistic proposer (puter.js LLM)
- **Newton** = deterministic governor (verifier)
- Ada proposes, Newton decides

## Project Rules

- Never merge without tests
- Delta-only changes, small commits
- Ada never decides — only proposes
- Newton's verdict is final
- Every run must be ledger-logged
- State dimension must match constraint dimension

## Tech Stack
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS (Apple HIG design tokens)
- puter.js (Ada LLM — free browser AI)
- Vercel deploy

## Domains
- **Geometric**: 2D path planning with obstacle avoidance
- **Traffic**: Signal timing optimization (4D state)
