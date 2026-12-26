# ── build stage ───────────────────────────────────────────────────────────────
# Standalone build — the Docker context is this repo root. All @meddleware/*
# dependencies resolve from the npm registry, so they must be published before
# this image is built.
#
#   docker build \
#     --build-arg VITE_FEE_TREASURY_TESTNET=0x... \
#     --build-arg VITE_FEE_TREASURY_MAINNET=0x... \
#     -t token-issuance-ui:<tag> .
#
# Build args (VITE_* are baked into the static bundle at build time):
#   VITE_FEE_TREASURY_TESTNET           — platform treasury for testnet (REQUIRED — build fails without it)
#   VITE_FEE_TREASURY_MAINNET           — treasury for mainnet (optional: mainnet stays closed without it)
#   VITE_FEE_MIST                       — fee in MIST (optional, default 2000000000)
#   VITE_PUBLISH_GAS_BUDGET             — gas budget of the publish transaction in MIST (optional, default 1500000000)
#   VITE_WALRUS_RELAY_TESTNET           — Meddleware relay URL for testnet (optional)
#   VITE_WALRUS_RELAY_MAINNET           — Meddleware relay URL for mainnet (optional)
#   VITE_WALRUS_RPC_TESTNET             — gRPC fullnode for Walrus testnet (optional)
#   VITE_WALRUS_RPC_MAINNET             — gRPC fullnode for Walrus mainnet (optional)
#   VITE_RPC_TESTNET / VITE_RPC_MAINNET — override gRPC fullnode URLs (optional)
#   VITE_ACCESS_GATE_ID_{NET}           — operator's Gate shared object ID (optional; the package and
#                                         PlatformConfig come from the published access_gate deployment)
#   VITE_ACCESS_GATE_SOULBOUND_{NET}    — "true" if soulbound (optional)
#   VITE_WALRUS_MAX_TIP_MIST            — max relay tip cap in MIST (optional)
#   VITE_ICON_MAX_BYTES                 — largest icon file in bytes (optional, default 102400)
#   VITE_ICON_ALLOWED_TYPES             — accepted icon MIME types, comma-separated (optional, default PNG, JPEG, WebP and SVG)
#   VITE_PUBLIC_URL                     — canonical origin for OG/JSON-LD (optional)
#
# .env.production is gitignored — treasury addresses must be supplied via build args.
# Content-Security-Policy served by static-server (verified 2026-09-30: production build loaded in
# Chromium under this policy with zero violations). script-src stays 'self' plus 'wasm-unsafe-eval' (Walrus / Move bytecode WebAssembly); connect-src allows
# any https origin because RPC, relay, aggregator and Seal key-server hosts are partly operator- or
# chain-configured; img-src allows https:/data:/blob: for on-chain images and local previews.
ARG CSP="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests"

FROM node:26-slim@sha256:0266f6c9d930c7e62881a56f737231ea23fc02b0e96703da0784a09032f71389 AS build

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ARG VITE_FEE_TREASURY_TESTNET
ARG VITE_FEE_TREASURY_MAINNET
ARG VITE_FEE_MIST
ARG VITE_PUBLISH_GAS_BUDGET
ARG VITE_WALRUS_RELAY_TESTNET
ARG VITE_WALRUS_RELAY_MAINNET
ARG VITE_WALRUS_RPC_TESTNET
ARG VITE_WALRUS_RPC_MAINNET
ARG VITE_RPC_TESTNET
ARG VITE_RPC_MAINNET
ARG VITE_ACCESS_GATE_ID_TESTNET
ARG VITE_ACCESS_GATE_SOULBOUND_TESTNET
ARG VITE_ACCESS_GATE_ID_MAINNET
ARG VITE_ACCESS_GATE_SOULBOUND_MAINNET
ARG VITE_WALRUS_MAX_TIP_MIST
ARG VITE_ICON_MAX_BYTES
ARG VITE_ICON_ALLOWED_TYPES
ARG VITE_PUBLIC_URL

ENV VITE_FEE_TREASURY_TESTNET=${VITE_FEE_TREASURY_TESTNET} \
    VITE_FEE_TREASURY_MAINNET=${VITE_FEE_TREASURY_MAINNET} \
    VITE_FEE_MIST=${VITE_FEE_MIST} \
    VITE_PUBLISH_GAS_BUDGET=${VITE_PUBLISH_GAS_BUDGET} \
    VITE_WALRUS_RELAY_TESTNET=${VITE_WALRUS_RELAY_TESTNET} \
    VITE_WALRUS_RELAY_MAINNET=${VITE_WALRUS_RELAY_MAINNET} \
    VITE_WALRUS_RPC_TESTNET=${VITE_WALRUS_RPC_TESTNET} \
    VITE_WALRUS_RPC_MAINNET=${VITE_WALRUS_RPC_MAINNET} \
    VITE_RPC_TESTNET=${VITE_RPC_TESTNET} \
    VITE_RPC_MAINNET=${VITE_RPC_MAINNET} \
    VITE_ACCESS_GATE_ID_TESTNET=${VITE_ACCESS_GATE_ID_TESTNET} \
    VITE_ACCESS_GATE_SOULBOUND_TESTNET=${VITE_ACCESS_GATE_SOULBOUND_TESTNET} \
    VITE_ACCESS_GATE_ID_MAINNET=${VITE_ACCESS_GATE_ID_MAINNET} \
    VITE_ACCESS_GATE_SOULBOUND_MAINNET=${VITE_ACCESS_GATE_SOULBOUND_MAINNET} \
    VITE_WALRUS_MAX_TIP_MIST=${VITE_WALRUS_MAX_TIP_MIST} \
    VITE_ICON_MAX_BYTES=${VITE_ICON_MAX_BYTES} \
    VITE_ICON_ALLOWED_TYPES=${VITE_ICON_ALLOWED_TYPES} \
    VITE_PUBLIC_URL=${VITE_PUBLIC_URL}

# No VITE_E2E build arg exists, and vite.config.ts refuses VITE_E2E=1 outside `--mode e2e` (so a
# stray .env file cannot enable it either); the bundle check is the last line of defence.
RUN npm run build && npm run check:bundle && npm run licenses
ARG CSP
# The CSP has no 'unsafe-inline' for scripts: the build fails if dist/ ever carries an inline <script>.
RUN npx mw-check-csp-inline "${CSP}" dist

# ── runtime stage ─────────────────────────────────────────────────────────────
# static-server is a minimal Go binary image — no shell, no package manager.
# SPA_FALLBACK serves index.html for any extensionless path (Vue Router history mode).
# CACHE_IMMUTABLE_PREFIX matches the /assets/ directory Vite emits with content hashes.
FROM quay.io/meddleware/static-server:0.1.17@sha256:0cc2f424485e4f2bf0f0e129bf85975cdc18322e45817f789164ae2d912b4ec6
ARG CSP
ENV CONTENT_SECURITY_POLICY="${CSP}"

COPY --from=build /app/dist /app/public
# The lockfile lets SBOM scanners see the npm packages the bundle was built from (the bundle itself carries no
# package metadata). It sits outside the served directory; THIRD_PARTY_LICENSES is served with the site.
COPY --from=build /app/package-lock.json /usr/share/doc/token-issuance-ui/package-lock.json

ENV SERVE_DIR=/app/public \
    SPA_FALLBACK=true \
    CACHE_IMMUTABLE_PREFIX=/assets/

# The base image already runs as nobody; say so here too so the Dockerfile is self-describing.
USER 65534:65534

EXPOSE 8080
