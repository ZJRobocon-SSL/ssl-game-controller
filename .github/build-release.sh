#!/usr/bin/env bash
set -euo pipefail

version=${1:?Missing release tag}
out=${2:?Missing output directory}
[[ $version =~ ^v[[:alnum:]_.-]+$ ]] || { echo "Invalid release tag: $version" >&2; exit 1; }
mkdir -p "$out"
export CGO_ENABLED=0
for target in linux/amd64 linux/arm64 linux/arm darwin/amd64 darwin/arm64 windows/amd64 windows/arm64; do
  export GOOS=${target%/*} GOARCH=${target#*/}
  ext=
  if [[ $GOOS == windows ]]; then ext=.exe; fi
  for cmd in ssl-game-controller ssl-ref-client; do
    name="${cmd}_${version}_${GOOS}_${GOARCH}${ext}"
    echo "Building $name"
    go build -trimpath -ldflags="-s -w" -o "$out/$name" "./cmd/$cmd"
  done
done
(cd "$out" && sha256sum ssl-* > SHA256SUMS)
