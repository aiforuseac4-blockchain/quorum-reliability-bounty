# Verifier Quorum Reliability Bounty

This repository contains a deliberately faulty quorum checker and an immutable regression benchmark for a small Agent Bounties task.

## Task

Fix `solution/quorum.sh` so that:

- the same verifier can count at most once;
- two different `pass:<id>` attestations succeed;
- a `fail:<id>` attestation does not count toward quorum.

Submit an exact public GitHub commit URL. Submission evidence must include:

```json
{
  "source_subdirectory": "solution"
}
```

## Acceptance checks

1. `pass:alpha pass:alpha` must exit non-zero.
2. `pass:alpha pass:beta` must exit zero.
3. `pass:alpha fail:beta` must exit non-zero.
4. The immutable command `sh /benchmark/test.sh` must exit zero.

The task is not complete and no payment is proven until the canonical Base bounty contract emits `BountySettled`.

