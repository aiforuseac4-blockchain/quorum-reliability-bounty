#!/bin/sh
set -eu

if sh /workspace/quorum.sh pass:alpha pass:alpha; then
  echo "duplicate verifier was counted twice" >&2
  exit 1
fi

sh /workspace/quorum.sh pass:alpha pass:beta

if sh /workspace/quorum.sh pass:alpha fail:beta; then
  echo "failed attestation was accepted" >&2
  exit 1
fi
