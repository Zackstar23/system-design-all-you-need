#!/usr/bin/env bash
# Break It: run the consistent hashing demo with 1 virtual node per server instead of 100.
# Usage: phases/06-building-blocks/06-consistent-hashing/break-it/one-virtual-node.sh [java|csharp]
set -euo pipefail
cd "$(dirname "$0")/../../../.."

case "${1:-java}" in
  java)
    ./gradlew -q :p06-06-consistent-hashing:run --args="--virtual-nodes 1"
    ;;
  csharp)
    dotnet run --project phases/06-building-blocks/06-consistent-hashing/code/csharp/src -- --virtual-nodes 1
    ;;
  *)
    echo "usage: $0 [java|csharp]" >&2
    exit 2
    ;;
esac
