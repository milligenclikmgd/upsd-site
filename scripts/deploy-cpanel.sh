#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
domain=upssd.org.tr

# cPanel deployment hooks may start with a minimal PATH.
for node_dir in /opt/cpanel/ea-nodejs24/bin /opt/alt/alt-nodejs24/root/usr/bin; do
  if [[ -x "$node_dir/node" ]]; then
    export PATH="$node_dir:$PATH"
    break
  fi
done

if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 24 ? 0 : 1)' || ! command -v npm >/dev/null; then
  echo 'cPanel dağıtımı için Node.js 24 veya üzeri ve npm gerekir.' >&2
  exit 1
fi

document_root=$(/usr/local/cpanel/bin/uapi --output=json DomainInfo single_domain_data domain="$domain" |
  node -e '
    const response = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
    const root = response.result?.data?.documentroot;
    if (response.result?.status !== 1 || !root) throw Error("Alan adının yayın klasörü alınamadı.");
    process.stdout.write(root);
  ')
document_root=$(realpath -e -- "$document_root")
account_home=$(realpath -e -- "$HOME")
if [[ "$document_root" != "$account_home/"* || ! -d "$document_root" ]]; then
  echo 'Alan adının yayın klasörü doğrulanamadı.' >&2
  exit 1
fi

release=$(mktemp -d)
trap 'rm -rf -- "$release"' EXIT
npm ci --no-audit --no-fund
UPSD_ORIGIN="https://$domain" UPSD_BUILD_DIR="$release" npm run build
test -s "$release/index.html"
shopt -s dotglob
cp -R -- "$release/"* "$document_root/"
