# Run with PowerShell 7. No wasm-pack profile overrides in the crate.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
node "$PSScriptRoot/check-embedded-lf.mjs"
Push-Location "$PSScriptRoot/../crates/forge3d-web"
try {
    $target = if ($env:CARGO_TARGET_DIR) { $env:CARGO_TARGET_DIR } else { '../../target' }
    $bindgen = "$env:LOCALAPPDATA/.wasm-pack/wasm-bindgen-275711ccfa560915/wasm-bindgen.exe"
    $opt = "$env:LOCALAPPDATA/.wasm-pack/wasm-opt-cdcb9e877b68d02e/bin/wasm-opt.exe"
    & $bindgen --version
    & $opt --version
    cargo build --release --target wasm32-unknown-unknown --frozen
    & $bindgen "$target/wasm32-unknown-unknown/release/forge3d_web.wasm" --target web --out-dir pkg --out-name forge3d_web
    & $opt pkg/forge3d_web_bg.wasm -O -o pkg/forge3d_web_bg.wasm
    npm run build:ts
    npm run prepare-dist
} finally {
    Pop-Location
}
