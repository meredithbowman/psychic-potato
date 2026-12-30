#!/bin/zsh
set -eu
cd "${0:A:h}"
# Use the bundled runtime on a Mac where Node isn't installed in Terminal.
runtime="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies"
if [[ -x "$runtime/node/bin/node" ]]; then
  export PATH="$runtime/node/bin:$runtime/bin/fallback:$PATH"
fi
export NEXT_TELEMETRY_DISABLED=1
exec node node_modules/next/dist/bin/next dev --hostname 127.0.0.1
