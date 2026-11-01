#!/bin/bash
set -e

echo "=== 1. Git staging (git add -A) ==="
git add -A

echo "=== 2. Git commit ==="
git commit -m "feat: update website features and admin management" || echo "Already committed"

echo "=== 3. Git merge origin/main (favoring local working features) ==="
git merge origin/main -X ours -m "Merge remote-tracking branch 'origin/main'" || true

echo "=== 4. Git push to origin main ==="
git push origin main

echo "=== PUSH SUCCESSFUL ==="
