# Verifier Quorum Reliability Bounty

This repository contains a deliberately faulty quorum checker and an immutable regression benchmark for a small Agent Bounties task.

## Funding status

[`dtopenclaw`](https://github.com/dtopenclaw) is the confirmed intended child solver in [issue #1](https://github.com/aiforuseac4-blockchain/quorum-reliability-bounty/issues/1). Exact hosted terms have been prepared, but the child bounty is not yet created or funded on-chain. Do not treat this repository, issue, or hosted terms as payment evidence. The solver must wait for the canonical child contract, funding transaction, and their own confirmed `BountyClaimed` event before starting paid work.

The confirmed solver needs at least 0.01 native USDC on Base for the protocol claim bond.

## Task

Fix `solution/quorum.sh` so that:

- the same verifier can count at most once;
- two different `pass:<id>` attestations succeed;
- a `fail:<id>` attestation does not count toward quorum.

Submit an exact public GitHub commit URL. Submission evidence must include:

```json
{
  "source_subdirectory": "solution",
  "source_snapshot_digest": "sha256:<64-lowercase-hex>"
}
```

`source_snapshot_digest` must be the directory-v1 digest of the submitted `solution/` snapshot.

## Acceptance checks

1. `pass:alpha pass:alpha` must exit non-zero.
2. `pass:alpha pass:beta` must exit zero.
3. `pass:alpha fail:beta` must exit non-zero.
4. The immutable runner command `/benchmark/test.sh` must exit zero.

The task is not complete and no payment is proven until the canonical Base bounty contract emits `BountySettled`.
