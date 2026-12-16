#!/usr/bin/env bash
set -euo pipefail
repo="$1"
app="$2"
data="$3"
for node_dir in /opt/cpanel/ea-nodejs24/bin /opt/alt/alt-nodejs24/root/usr/bin "$HOME/nodevenv/upsd-app/24/bin"; do
  if [[ -x "$node_dir/node" ]]; then export PATH="$node_dir:$PATH"; break; fi
done
node -e 'if(Number(process.versions.node.split(".")[0])<24)process.exit(1)'
git -C "$repo" rev-parse --verify HEAD >/dev/null
test -d "$app" && test -d "$data"
stage=$(mktemp -d "$HOME/upsd-stage-XXXXXX")
trap 'rm -rf -- "$stage"' EXIT
git -C "$repo" archive HEAD | tar -x -C "$stage"
(cd "$stage" && npm ci --no-audit --no-fund && npm run build)
test -s "$stage/dist/admin/panel.js"
if [[ -f "$data/upsd.sqlite" ]]; then UPSD_DATA_DIR="$data" node "$stage/scripts/backup-cms.mjs" "$HOME/upsd-backups"; fi
git -C "$repo" archive HEAD | tar -x -C "$app"
(cd "$app" && npm ci --no-audit --no-fund)
mkdir -p "$app/tmp"
touch "$app/tmp/restart.txt"
echo 'Dosyalar güncellendi. cPanel Node.js ekranından uygulamanın çalıştığını doğrulayın.'
