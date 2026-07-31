#!/bin/sh
# Count each verifier identity at most once; only pass:<id> counts toward quorum.
seen=""
passes=0
for attestation in "$@"; do
  case "$attestation" in
    pass:*)
      id="${attestation#pass:}"
      case " $seen " in
        *" $id "*) ;;
        *)
          seen="$seen $id"
          passes=$((passes + 1))
          ;;
      esac
      ;;
  esac
done
[ "$passes" -ge 2 ]
