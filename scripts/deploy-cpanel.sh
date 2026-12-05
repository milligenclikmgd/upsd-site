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

document_root=
if domain_data=$(/usr/local/cpanel/bin/uapi --output=json DomainInfo single_domain_data domain="$domain" 2>/dev/null); then
  document_root=$(node -e '
    const response = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
    const root = response.result?.data?.documentroot;
    if (response.result?.status === 1 && typeof root === "string") process.stdout.write(root);
  ' <<< "$domain_data" 2>/dev/null) || document_root=
fi
if [[ -z "$document_root" ]]; then
  document_root="$HOME/public_html"
  echo "Alan adı sorgusu kullanılamıyor. Yayın klasörü: $document_root"
fi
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
