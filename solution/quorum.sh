#!/bin/sh
passes=0
for attestation in "$@"; do
  case "$attestation" in
    pass:*) passes=$((passes + 1)) ;;
  esac
done
[ "$passes" -ge 2 ]

