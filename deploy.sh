#!/usr/bin/env bash
set -euo pipefail
repo=Saikaranam-70/drkanugulasudheer
app=$HOME/plussixty-backend
root=$HOME/.plussixty-ci
cd "$app"
exec 9>"$root/lock"
flock -n 9 || exit 0
test -s .env && test -f dist-server/index.js || exit 1
git fetch --quiet --no-tags "https://github.com/$repo.git" refs/heads/main
sha=$(git rev-parse FETCH_HEAD)
[[ $(cat "$root/current" 2>/dev/null || true) != "$sha" ]] || exit 0
[[ $(cat "$root/failed" 2>/dev/null || true) != "$sha" ]] || exit 0
curl -fsS --max-time 25 "https://api.github.com/repos/$repo/actions/workflows/backend.yml/runs?branch=main&event=push&head_sha=$sha&per_page=1" |
  node -e 'let r=JSON.parse(require("fs").readFileSync(0)).workflow_runs[0];console.log(r?.head_sha===process.argv[1] && r?.status==="completed" && r?.conclusion==="success" ? "pass" : "wait")' "$sha" > "$root/check"
grep -qx pass "$root/check" || exit 0
inputs=(server package.json package-lock.json tsconfig.server.json)
tree=$(git ls-tree "$sha" -- "${inputs[@]}" | git hash-object --stdin)
if [[ $(cat "$root/tree" 2>/dev/null || true) == "$tree" ]]; then
  echo "$sha" > "$root/current"
  exit 0
fi
stage=$(mktemp -d "$root/release.XXXXXXXX")
trap 'if [[ -n "$stage" ]]; then rm -rf -- "$stage"; fi' EXIT
git archive "$sha" -- "${inputs[@]}" | tar -x -C "$stage"
(
 cd "$stage"
 npm ci --ignore-scripts --no-audit --no-fund
 ./node_modules/.bin/tsc -p tsconfig.server.json
 npm prune --omit=dev --ignore-scripts --no-audit --no-fund
 test -f dist-server/index.js
)
[[ $(git ls-remote "https://github.com/$repo.git" refs/heads/main | cut -f1) == "$sha" ]] || exit 0
healthy() {
  for i in {1..18}; do
    sleep 2
    if curl -fsS --max-time 3 http://127.0.0.1:4000/api/health | grep -q '"ok":true'; then return 0; fi
  done
  return 1
}
pm2 describe plussixty-backend >/dev/null
previous=$(realpath dist-server)
older=$(cat "$root/previous" 2>/dev/null || true)
ln -s "$stage/dist-server" "$stage/next"
if [[ ! -L dist-server ]]; then
  previous="$app/.original-dist-server"
  test ! -e "$previous"
  mv dist-server "$previous"
fi
mv -Tf "$stage/next" dist-server || { [[ -e dist-server ]] || mv "$previous" dist-server; exit 1; }
stage=''
if ! pm2 restart plussixty-backend 9>&- || ! healthy; then
  echo "$sha" > "$root/failed"
  ln -s "$previous" "$root/restore"
  mv -Tf "$root/restore" dist-server
  pm2 restart plussixty-backend 9>&-
  healthy
  echo "Rolled back $sha" >&2
  exit 1
fi
echo "$previous" > "$root/previous"
echo "$tree" > "$root/tree"
echo "$sha" > "$root/current"
echo "Deployed $sha"
if [[ "$older" =~ ^$root/release\.[[:alnum:]]{8}/dist-server$ && "$older" != "$previous" ]]; then
  rm -rf -- "$(dirname "$older")"
fi
