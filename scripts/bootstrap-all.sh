
#!/usr/bin/env zsh
set -e; set -u; set -o pipefail
REMOTE_URL="${1:-}"; DEFAULT_BRANCH="main"
git init -b "$DEFAULT_BRANCH"; git add .; git commit -m "feat: baseline Express+TypeScript scaffold"
if [ -n "$REMOTE_URL" ]; then git remote add origin "$REMOTE_URL" || true; fi
if command -v jq >/dev/null; then SLUGS=$(jq -r '.[]' scaffold/branches.json); else SLUGS=$(node --input-type=module -e "import fs from 'fs'; console.log(JSON.parse(fs.readFileSync('scaffold/branches.json','utf8')).join('\n'))"); fi
print -r -- $SLUGS | while IFS= read -r SLUG; do git checkout -b "$SLUG"; node scripts/scaffold.mjs "$SLUG"; git add -A; git commit -m "feat(${SLUG}): scaffold module (Express)"; if [ -n "$REMOTE_URL" ]; then git push -u origin "$SLUG"; fi; git checkout "$DEFAULT_BRANCH"; done
if [ -n "$REMOTE_URL" ]; then git push -u origin "$DEFAULT_BRANCH"; fi
echo "Done."
