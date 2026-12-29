import { APP_SHELL_REVISION, APP_VERSION, hashBytes, validateReleaseManifest } from "./src/release-manager.js?build=bbf26a898e5935f16f0cbc75e9eec2891bffaba5f9dc614b5899018460b3e765";
import { SPRITE_VARIANT_IDS } from "./src/sprites.js";

export const SHELL_CACHE = `pogo-shell-v${APP_VERSION}-${APP_SHELL_REVISION}`;
export const RELEASE_CACHE_PREFIX = "pogo-release-";
export const METADATA_CACHE = "pogo-release-metadata";
// Sprites are also precached into SHELL_CACHE via SHELL_FILES (install-time),
// but that path is network-first like every other shell asset — fine for
// code/CSS freshness, wrong for 1135 immutable images where one flaky mobile
// packet shouldn't ever beat a perfectly good local copy. This dedicated
// cache-first cache is sprite-only and versioned separately from the shell
// so a shell upgrade doesn't force a full 1135-image refetch.
const SPRITE_CACHE_PREFIX = "pogo-sprites-";
// Bump only when sprite artwork itself changes (fetch-sprites.mjs re-run with
// different source images) — never on a shell release. Tying this to
// APP_SHELL_REVISION defeated the whole point of the comment above: every
// shell bump wiped a warm 1135-image cache via cleanupObsoleteSpriteCaches.
const SPRITE_CACHE_VERSION = "v1";
export const SPRITE_CACHE = `${SPRITE_CACHE_PREFIX}${SPRITE_CACHE_VERSION}`;

// Same shape as sprites, own category: the vendored Tesseract OCR engine
// (worker + wasm + traineddata) is large (~7MB) and immutable per pin, and
// only the minority of users who open bulk intake ever need it. It's cached
// cache-first, on-demand, in its own cache versioned independently of both
// SHELL_CACHE and SPRITE_CACHE.
const OCR_CACHE_PREFIX = "pogo-ocr-";
const OCR_CACHE_VERSION = "v1";
export const OCR_CACHE = `${OCR_CACHE_PREFIX}${OCR_CACHE_VERSION}`;

const METADATA_PATH = "__field-guide-release-metadata__.json";
const COMPLETE_PATH = "__verified-release__.json";
const MANIFEST_PATH = "release-manifest.json";
// Sprites are dex/variant-keyed static assets fetched once at build time by
// scripts/fetch-sprites.mjs (web/sprites/1.png .. 1025.png, plus one file per
// SPRITE_VARIANT_IDS entry) — they belong in the app shell like the other
// icons, not the versioned data-release cache.
const SPRITE_DEX_COUNT = 1025;
const SHELL_CODE_FILES = Object.freeze([
  "./",
  "./assets/canopy.webp",
  "./assets/ember.webp",
  "./assets/fonts/7cHqv4kjgoGqM7E30-8c4A.ttf",
  "./assets/fonts/7cHqv4kjgoGqM7E3_-gc4A.ttf",
  "./assets/fonts/7cHqv4kjgoGqM7E3q-0c4A.ttf",
  "./assets/fonts/7cHqv4kjgoGqM7E3t-4c4A.ttf",
  "./assets/fonts/7cHsv4kjgoGqM7E_CfO451op.ttf",
  "./assets/fonts/7cHsv4kjgoGqM7E_CfOc5lop.ttf",
  "./assets/fonts/HTxyL3I-JCGChYJ8VI-L6OO_au7B6xTrW3bWvA.ttf",
  "./assets/fonts/HTxyL3I-JCGChYJ8VI-L6OO_au7B6xTrf3fWvA.ttf",
  "./assets/fonts/barlow-OFL.txt",
  "./assets/fonts/barlowcondensed-OFL.txt",
  "./assets/icons/bug.svg",
  "./assets/icons/dark.svg",
  "./assets/icons/dragon.svg",
  "./assets/icons/electric.svg",
  "./assets/icons/fairy.svg",
  "./assets/icons/fighting.svg",
  "./assets/icons/fire.svg",
  "./assets/icons/flying.svg",
  "./assets/icons/ghost.svg",
  "./assets/icons/grass.svg",
  "./assets/icons/ground.svg",
  "./assets/icons/ice.svg",
  "./assets/icons/normal.svg",
  "./assets/icons/poison.svg",
  "./assets/icons/psychic.svg",
  "./assets/icons/rock.svg",
  "./assets/icons/steel.svg",
  "./assets/icons/water.svg",
  "./assets/tide.webp",
  "./icons/apple-touch-icon.png",
  "./icons/field-guide.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/share-qr.svg",
  "./index.html",
  "./manifest.webmanifest",
  "./src/app.bundle.js",
  "./src/boot-watchdog.js",
  "./src/html.js",
  "./src/release-manager.js",
  "./src/sprites.js",
  "./styles/app.css",
  "./styles/field-tool.css",
  "./styles/field.css",
]);

// Sprites live in their OWN cache, versioned independently of the shell.
// They used to sit in the install-time addAll alongside the app code: 1,135
// images in a 1,217-entry atomic addAll, re-fetched in full on EVERY shell
// revision. addAll rejects if a single entry fails, so one flaky image on a
// phone failed the whole install and the new worker never activated — the
// app then boots into the static pre-JS shell, where the nav bar only
// highlights sections and the cards do nothing (reported 2026-07-29 after
// five shell bumps in one day).
const SPRITE_FILES = Object.freeze([
  ...Array.from({ length: SPRITE_DEX_COUNT }, (_, index) => `./sprites/${index + 1}.png`),
  ...Object.values(SPRITE_VARIANT_IDS).map((id) => `./sprites/${id}.png`),
  // Shiny variants (2026-08-14): same id set under sprites/shiny/. The
  // sprites/ prefix match in fetchWithinWorker already covers them
  // (cache-first, no install cost); no SPRITE_CACHE_VERSION bump — existing
  // artwork is unchanged, these are additive paths that populate on demand.
  ...Array.from({ length: SPRITE_DEX_COUNT }, (_, index) => `./sprites/shiny/${index + 1}.png`),
  ...Object.values(SPRITE_VARIANT_IDS).map((id) => `./sprites/shiny/${id}.png`),
]);

// Vendored Tesseract OCR engine (scripts/fetch-ocr-engine.mjs), same
// shell-adjacent-but-separately-cached shape as SPRITE_FILES above: it must
// ship in the PWA bundle (build.py / publish script parity) but is served
// cache-first from its own OCR_CACHE, not the network-first SHELL_CACHE.
const OCR_ENGINE_FILES = Object.freeze([
  "./vendor/tesseract/worker.min.js",
  "./vendor/tesseract/worker.min.js.LICENSE.txt",
  "./vendor/tesseract/tesseract-core-simd-lstm.js",
  "./vendor/tesseract/tesseract-core-simd-lstm.wasm",
  "./vendor/tesseract/tesseract-core-lstm.js",
  "./vendor/tesseract/tesseract-core-lstm.wasm",
  "./vendor/tesseract/eng.traineddata.gz",
]);

// The three-way allowlist contract (sw.js / build.py / publish script) is
// about what gets PUBLISHED, not which cache holds it — so parity compares
// the union.
export const SHELL_FILES = Object.freeze([...SHELL_CODE_FILES, ...SPRITE_FILES, ...OCR_ENGINE_FILES]);


function runtime(env = {}) {
  const scope = env.scope ?? globalThis.registration?.scope;
  if (!scope) throw new Error("Service worker scope is unavailable.");
  return {
    appVersion: env.appVersion ?? APP_VERSION,
    caches: env.caches ?? globalThis.caches,
    crypto: env.crypto ?? globalThis.crypto,
    fetch: env.fetch ?? globalThis.fetch.bind(globalThis),
    scope: new URL(scope).href,
  };
}


function scopedUrl(scope, path) {
  const base = new URL(scope);
  const url = new URL(path, base);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
    throw new TypeError("Release path must stay inside the same-origin service-worker scope.");
  }
  return url.href;
}


function releaseUrl(env, releaseId, path) {
  return scopedUrl(env.scope, `releases/${releaseId}/${path}`);
}


function metadataUrl(env) {
  return scopedUrl(env.scope, METADATA_PATH);
}


function emptyMetadata() {
  return {
    schemaVersion: 1,
    generation: 0,
    currentReleaseId: null,
    previousReleaseId: null,
    stagedReleaseId: null,
    currentManifest: null,
    previousManifest: null,
    stagedManifest: null,
  };
}


async function readMetadata(env) {
  const cache = await env.caches.open(METADATA_CACHE);
  const response = await cache.match(metadataUrl(env));
  if (!response) return emptyMetadata();
  try {
    const value = await response.json();
    if (!value || value.schemaVersion !== 1) return emptyMetadata();
    const metadata = { ...emptyMetadata(), ...value };
    metadata.generation = Number.isInteger(value.generation) && value.generation >= 0
      ? value.generation
      : 0;
    return metadata;
  } catch {
    return emptyMetadata();
  }
}


async function writeMetadata(env, metadata) {
  const cache = await env.caches.open(METADATA_CACHE);
  const response = new Response(JSON.stringify(metadata), {
    headers: { "content-type": "application/json" },
  });
  await cache.put(metadataUrl(env), response);
}


async function retireReleaseCaches(env, keepReleaseIds) {
  const keep = new Set(
    [...keepReleaseIds]
      .filter(Boolean)
      .map((releaseId) => `${RELEASE_CACHE_PREFIX}${releaseId}`),
  );
  let cacheNames;
  try {
    cacheNames = await env.caches.keys();
  } catch {
    return;
  }
  for (const cacheName of cacheNames) {
    const releaseId = cacheName.startsWith(RELEASE_CACHE_PREFIX)
      ? cacheName.slice(RELEASE_CACHE_PREFIX.length)
      : "";
    if (/^\d{4}-\d{2}-\d{2}-[0-9a-f]{12}$/.test(releaseId) && !keep.has(cacheName)) {
      try {
        await env.caches.delete(cacheName);
      } catch {
        // Cache retirement is best-effort after the durable pointer is promoted.
      }
    }
  }
}


async function cacheIsComplete(env, releaseId, manifest) {
  if (!releaseId || !manifest) return false;
  let validated;
  try {
    validated = validateReleaseManifest(manifest, { appVersion: env.appVersion });
  } catch {
    return false;
  }
  const cache = await env.caches.open(`${RELEASE_CACHE_PREFIX}${releaseId}`);
  const marker = await cache.match(releaseUrl(env, releaseId, COMPLETE_PATH));
  if (!marker) return false;
  const cachedManifestResponse = await cache.match(releaseUrl(env, releaseId, MANIFEST_PATH));
  if (!cachedManifestResponse) return false;
  try {
    const cachedManifest = validateReleaseManifest(await cachedManifestResponse.json(), {
      appVersion: env.appVersion,
    });
    if (JSON.stringify(cachedManifest) !== JSON.stringify(validated)) return false;
  } catch {
    return false;
  }
  for (const file of validated.files) {
    if (!await cache.match(releaseUrl(env, releaseId, file.path))) return false;
  }
  return true;
}


// Most of a release does not change between releases: measured over the one
// real inter-release delta (e9292a2), 4,730,951 of 4,758,814 B were
// byte-identical to the installed release, so refetching everything spent
// 4.7MB of a phone's data to land 27,863 B of new content. The manifest sha256
// is the authority on which bytes belong to this release, so a local copy that
// hashes to it IS this release's file. Re-hash it — the x-content-sha256 header
// we wrote earlier is our own claim, not evidence, and a corrupted cache entry
// must not ride into a new release on the strength of it.
async function reusableBytes(env, metadata, file) {
  for (const releaseId of [metadata.currentReleaseId, metadata.previousReleaseId]) {
    if (!releaseId) continue;
    const cache = await env.caches.open(`${RELEASE_CACHE_PREFIX}${releaseId}`);
    const hit = await cache.match(releaseUrl(env, releaseId, file.path));
    if (!hit) continue;
    const bytes = await hit.arrayBuffer();
    if (bytes.byteLength !== file.bytes) continue;
    if (await hashBytes(bytes, env.crypto) === file.sha256) return bytes;
  }
  return null;
}


// Reuse saves the bytes but would also stop staging from proving the SERVER has
// the file — and "a broken publish never moves the active pointer" is the
// guarantee release-manager.test.mjs has encoded since the 2026-07-29 outages.
// A HEAD per reused file costs ~12 round trips against the 4.7MB reuse saves,
// so we keep both. Operator decision, 2026-08-11.
//
// This restores detection for a file the publish dropped and for a network
// failure. It cannot detect a server serving DIFFERENT bytes under an unchanged
// path unless content-length disagrees — and in that case this client is fine
// regardless, because the bytes it reuses are the ones the manifest sha256
// names. A client that does NOT already hold the file still fetches and
// hash-checks it, so a corrupt publish is caught there.
async function assertServerStillHas(env, url, file) {
  let response;
  try {
    response = await env.fetch(url, { method: "HEAD", cache: "no-store", credentials: "same-origin" });
  } catch (error) {
    throw new Error(`Network fetch failed for ${file.path}: ${error?.message ?? error}`);
  }
  if (!response?.ok) throw new Error(`Missing release file ${file.path} (${response?.status ?? "unknown"}).`);
  // Deliberately NO content-length comparison: with gzip/br the header is the
  // ENCODED size (core.json: 963,166 raw vs 104,000 compressed on the live
  // CDN), so comparing it to the manifest's raw bytes failed EVERY reused
  // file, which failed every UPDATE from an existing install permanently —
  // an operator-reported infinite update-failed/retry loop on 2026-08-12.
  // Fresh installs skip reuse and worked, which is why the publish boot
  // check never saw it, and the e2e server serves identity encoding, which
  // is why tests never saw it. The HEAD ok-status alone carries the
  // guarantee the reuse decision needs: the server still HAS the file. The
  // bytes being served correct is the fetch path's hash check's job.
}


function assertStageExpectations(metadata, expectations) {
  for (const [field, actual] of [
    ["expectedCurrentReleaseId", metadata.currentReleaseId],
    ["expectedGeneration", metadata.generation],
  ]) {
    if (Object.hasOwn(expectations, field) && expectations[field] !== actual) {
      throw new Error(`Stage expectation failed for ${field}.`);
    }
  }
}


// P2 (wave-s-speed): how many release files stageRelease fetches/hashes/puts
// at once. 3-4 matches the measured win (load-time-profile.md §5 lever 2)
// without opening every file's socket at the same instant.
const STAGE_CONCURRENCY = 4;

export async function stageRelease(manifest, environment = {}, expectations = {}) {
  const env = runtime(environment);
  const validated = validateReleaseManifest(manifest, { appVersion: env.appVersion });
  let metadata = await readMetadata(env);
  if (validated.releaseId === metadata.currentReleaseId) {
    if (!await cacheIsComplete(env, validated.releaseId, validated)) {
      throw new Error("Active release cache is incomplete; refusing destructive restage.");
    }
    return { ...metadata, offlineReady: true };
  }
  assertStageExpectations(metadata, expectations);
  metadata = await readMetadata(env);
  if (validated.releaseId === metadata.currentReleaseId) {
    if (!await cacheIsComplete(env, validated.releaseId, validated)) {
      throw new Error("Active release cache is incomplete; refusing destructive restage.");
    }
    return { ...metadata, offlineReady: true };
  }
  assertStageExpectations(metadata, expectations);
  if (validated.releaseId === metadata.previousReleaseId) {
    if (!await cacheIsComplete(env, validated.releaseId, validated)) {
      throw new Error("Previous release manifest differs; refusing destructive restage.");
    }
    const latest = await readMetadata(env);
    if (validated.releaseId === latest.currentReleaseId) {
      if (!await cacheIsComplete(env, validated.releaseId, validated)) {
        throw new Error("Active release cache is incomplete; refusing previous-cache reuse.");
      }
      return { ...latest, offlineReady: true };
    }
    assertStageExpectations(latest, expectations);
    if (validated.releaseId === latest.previousReleaseId
      && await cacheIsComplete(env, validated.releaseId, validated)) {
      const staged = {
        ...latest,
        generation: latest.generation + (
          latest.stagedReleaseId === validated.releaseId ? 0 : 1
        ),
        stagedReleaseId: validated.releaseId,
        stagedManifest: validated,
      };
      await writeMetadata(env, staged);
      return { ...staged, offlineReady: Boolean(latest.currentReleaseId) };
    }
  }
  const cacheName = `${RELEASE_CACHE_PREFIX}${validated.releaseId}`;
  await env.caches.delete(cacheName);
  const cache = await env.caches.open(cacheName);
  // Read once, before the fetch loop: reuse must be judged against the pointer
  // state staging started from, not one a concurrent activation moved.
  const reuseFrom = await readMetadata(env);
  try {
    const manifestBytes = new TextEncoder().encode(JSON.stringify(validated));
    const manifestSha256 = await hashBytes(manifestBytes, env.crypto);
    await cache.put(
      releaseUrl(env, validated.releaseId, MANIFEST_PATH),
      new Response(manifestBytes, {
        headers: { "content-type": "application/json", "x-content-sha256": manifestSha256 },
      }),
    );
    // P2 (wave-s-speed, concurrent release staging): these files used to be
    // fetched one at a time (12 files × ~1 RTT + hash + cache.put each, fully
    // serialized) — on a cold install that's ~1.4s that could have mostly
    // overlapped. Batched the same way warmSpriteCache below batches sprite
    // warming: a few requests in flight at once, not one giant Promise.all
    // (which would open every socket simultaneously and contend with the
    // concurrent sprite warm). Atomicity is unaffected — each file is still
    // verified and cache.put individually; nothing here changes what counts
    // as a complete, verified release.
    for (let index = 0; index < validated.files.length; index += STAGE_CONCURRENCY) {
      const batch = validated.files.slice(index, index + STAGE_CONCURRENCY);
      await Promise.all(batch.map(async (file) => {
        const url = releaseUrl(env, validated.releaseId, file.path);
        let bytes = await reusableBytes(env, reuseFrom, file);
        if (bytes) await assertServerStillHas(env, url, file);
        if (!bytes) {
          let response;
          try {
            response = await env.fetch(url, { cache: "no-store", credentials: "same-origin" });
          } catch (error) {
            throw new Error(`Network fetch failed for ${file.path}: ${error?.message ?? error}`);
          }
          if (!response?.ok) throw new Error(`Missing release file ${file.path} (${response?.status ?? "unknown"}).`);
          bytes = await response.arrayBuffer();
          if (bytes.byteLength !== file.bytes) throw new Error(`Byte count mismatch for ${file.path}.`);
          const actualHash = await hashBytes(bytes, env.crypto);
          if (actualHash !== file.sha256) throw new Error(`SHA-256 hash mismatch for ${file.path}.`);
        }
        await cache.put(url, new Response(bytes, {
          headers: { "content-type": "application/json", "x-content-sha256": file.sha256 },
        }));
      }));
    }
    const marker = { releaseId: validated.releaseId, fileCount: validated.files.length, manifestSha256 };
    await cache.put(
      releaseUrl(env, validated.releaseId, COMPLETE_PATH),
      new Response(JSON.stringify(marker), { headers: { "content-type": "application/json" } }),
    );
    const latest = await readMetadata(env);
    if (validated.releaseId === latest.currentReleaseId) {
      if (!await cacheIsComplete(env, validated.releaseId, validated)) {
        throw new Error("Active release cache is incomplete after staging.");
      }
      return { ...latest, offlineReady: true };
    }
    assertStageExpectations(latest, expectations);
    const staged = {
      ...latest,
      generation: latest.generation + (
        latest.stagedReleaseId === validated.releaseId ? 0 : 1
      ),
      stagedReleaseId: validated.releaseId,
      stagedManifest: validated,
    };
    await writeMetadata(env, staged);
    return { ...staged, offlineReady: Boolean(latest.currentReleaseId) };
  } catch (error) {
    const latest = await readMetadata(env);
    if (latest.currentReleaseId !== validated.releaseId) {
      await env.caches.delete(cacheName);
    }
    throw error;
  }
}


export async function activateRelease(releaseId, environment = {}) {
  const env = runtime(environment);
  const metadata = await readMetadata(env);
  if (metadata.currentReleaseId === releaseId) {
    if (!metadata.currentManifest
      || !await cacheIsComplete(env, releaseId, metadata.currentManifest)) {
      throw new Error("Active release cache is incomplete; refusing idempotent activation.");
    }
    return { ...await releaseStatus(env), activationChanged: false };
  }
  if (metadata.stagedReleaseId !== releaseId || !metadata.stagedManifest) {
    throw new Error("Release is not fully staged and cannot be activated.");
  }
  if (!await cacheIsComplete(env, releaseId, metadata.stagedManifest)) {
    throw new Error("Staged release cache is incomplete and cannot be activated.");
  }
  const promoted = {
    ...metadata,
    generation: metadata.generation + 1,
    currentReleaseId: releaseId,
    currentManifest: metadata.stagedManifest,
    previousReleaseId: metadata.currentReleaseId,
    previousManifest: metadata.currentManifest,
    stagedReleaseId: null,
    stagedManifest: null,
  };
  await writeMetadata(env, promoted);
  await retireReleaseCaches(env, [promoted.currentReleaseId, promoted.previousReleaseId]);
  // P2 (wave-s-speed, cold install): used to start at shell install time,
  // running concurrently with the first release's own staging and
  // contending for the same bandwidth on a cold boot (load-time-profile.md
  // §1: 60 sprite requests start mid-way through the 12 sequential release
  // fetches). Starting it here instead — right after a release actually
  // activates — means it only ever competes with the NEXT boot's revalidation
  // traffic, never with the release that's still gating first render. Not
  // awaited for the same reason installShell never awaited it: it's a
  // best-effort background warm, not part of what "activated" means.
  void warmSpriteCache(env).catch(function () {});
  return { ...await releaseStatus(env), activationChanged: true };
}


export async function rollbackRelease(environment = {}, expectations = {}) {
  const env = runtime(environment);
  const metadata = await readMetadata(env);
  for (const [field, actual] of [
    ["expectedCurrentReleaseId", metadata.currentReleaseId],
    ["expectedPreviousReleaseId", metadata.previousReleaseId],
    ["expectedGeneration", metadata.generation],
  ]) {
    if (Object.hasOwn(expectations, field) && expectations[field] !== actual) {
      throw new Error(`Rollback expectation failed for ${field}.`);
    }
  }
  if (!metadata.previousReleaseId || !metadata.previousManifest) {
    throw new Error("No previous validated release is available for rollback.");
  }
  if (!await cacheIsComplete(env, metadata.previousReleaseId, metadata.previousManifest)) {
    throw new Error("Previous release cache is incomplete; rollback was not applied.");
  }
  const rolledBack = {
    ...metadata,
    generation: metadata.generation + 1,
    currentReleaseId: metadata.previousReleaseId,
    currentManifest: metadata.previousManifest,
    previousReleaseId: metadata.currentReleaseId,
    previousManifest: metadata.currentManifest,
    stagedReleaseId: null,
    stagedManifest: null,
  };
  await writeMetadata(env, rolledBack);
  return releaseStatus(env);
}


export async function releaseStatus(environment = {}) {
  const env = runtime(environment);
  const metadata = await readMetadata(env);
  const offlineReady = await cacheIsComplete(
    env, metadata.currentReleaseId, metadata.currentManifest,
  );
  return {
    currentReleaseId: metadata.currentReleaseId,
    previousReleaseId: metadata.previousReleaseId,
    stagedReleaseId: metadata.stagedReleaseId,
    manifest: metadata.currentManifest,
    offlineReady,
    generation: metadata.generation,
  };
}


export async function dispatchReleaseCommand(message, environment = {}) {
  if (!message || typeof message.type !== "string") throw new TypeError("Invalid service-worker command.");
  if (message.type === "STAGE_RELEASE") return stageRelease(message.manifest, environment, message);
  if (message.type === "ACTIVATE_RELEASE") return activateRelease(message.releaseId, environment);
  if (message.type === "ROLLBACK_RELEASE") return rollbackRelease(environment, message);
  if (message.type === "RELEASE_STATUS") return releaseStatus(environment);
  throw new TypeError(`Unsupported service-worker command ${message.type}.`);
}


export function createQueuedReleaseDispatcher(dispatch = dispatchReleaseCommand) {
  let pending = Promise.resolve();
  return (message, environment = {}) => {
    const result = pending.then(() => dispatch(message, environment));
    pending = result.catch(() => undefined);
    return result;
  };
}


// Exported for tests/web/sw-precache-split.test.mjs, which guards that install
// finishes without waiting on the sprite warm.
export function installShellForTest(environment) {
  return installShell(environment);
}


async function installShell(environment = {}) {
  const env = runtime(environment);
  const cache = await env.caches.open(SHELL_CACHE);
  // Atomic on purpose: the SHELL_CODE_FILES the build writes ARE the app, and a partial shell is a
  // broken boot. Small enough that all-or-nothing is affordable.
  // A warm browser may still have the previous bundle at the same URL.
  // Refresh only this new install. Normal launches stay cache-first.
  await cache.addAll(SHELL_CODE_FILES.map(path =>
    new Request(scopedUrl(env.scope, path), { cache: "reload" })
  ));
  // P2 (wave-s-speed, cold install): the sprite warm used to start here,
  // racing the bandwidth of the first release's own staging. It now starts
  // in activateRelease once a release has actually activated — see the
  // comment there.
}


// Batched rather than sequential: keeps the bounded warm below off the
// critical path without opening a pile of sockets at once.
const SPRITE_WARM_BATCH = 12;

// Warming all 1,135 sprites (7.1MB) on every install cost background network
// and device storage most installs never redeemed — most users only ever
// look at a handful of Pokémon. fetchSpriteCacheFirst (below) already caches
// any sprite the instant it's actually requested, so every sprite a user
// browses to is offline-ready from then on with no extra warming at all.
// This eager pass just pre-seeds a small, bounded starter set so a
// brand-new install has something available before the user has browsed
// anywhere. Raise only if product wants a bigger guaranteed-offline set;
// this is not meant to approach the full sprite count again.
const SPRITE_EAGER_WARM_COUNT = 60;

export async function warmSpriteCache(environment = {}) {
  const env = runtime(environment);
  const cache = await env.caches.open(SPRITE_CACHE);
  const targets = SPRITE_FILES.slice(0, SPRITE_EAGER_WARM_COUNT);
  let added = 0;
  for (let index = 0; index < targets.length; index += SPRITE_WARM_BATCH) {
    const batch = targets.slice(index, index + SPRITE_WARM_BATCH);
    const results = await Promise.all(batch.map(async (path) => {
      try {
        if (await cache.match(path)) return 0; // survives shell bumps
        await cache.add(path);
        return 1;
      } catch {
        return 0; // best effort by design — see SPRITE_FILES
      }
    }));
    added += results.reduce((sum, value) => sum + value, 0);
  }
  return added;
}


export async function cleanupObsoleteShellCaches(environment = {}) {
  const env = runtime(environment);
  let cacheNames;
  try {
    cacheNames = await env.caches.keys();
  } catch {
    return [];
  }
  const removed = [];
  for (const cacheName of cacheNames) {
    if (cacheName.startsWith("pogo-shell-") && cacheName !== SHELL_CACHE) {
      try {
        if (await env.caches.delete(cacheName)) removed.push(cacheName);
      } catch {
        // Best-effort cleanup must not strand the newly installed worker.
      }
    }
  }
  return removed;
}


async function fetchSpriteCacheFirst(request, env) {
  const cache = await env.caches.open(SPRITE_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await env.fetch(request);
    if (response?.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    // Network unreachable and SPRITE_CACHE has not warmed this URL yet.
    // SHELL_CACHE no longer carries sprites (they moved to their own
    // version-independent cache), so this only hits for clients still on a
    // pre-r57 shell. Harmless to keep; it costs one miss.
    const shell = await env.caches.open(SHELL_CACHE);
    const shellHit = await shell.match(request);
    if (shellHit) return shellHit;
    // Genuinely unreachable with nothing cached anywhere — the client-side
    // sprite-fallback circle (sprites.js handleSpriteError) takes over.
    return new Response("Sprite unavailable.", { status: 503 });
  }
}


export async function cleanupObsoleteSpriteCaches(environment = {}) {
  const env = runtime(environment);
  let cacheNames;
  try {
    cacheNames = await env.caches.keys();
  } catch {
    return [];
  }
  const removed = [];
  for (const cacheName of cacheNames) {
    if (cacheName.startsWith(SPRITE_CACHE_PREFIX) && cacheName !== SPRITE_CACHE) {
      try {
        if (await env.caches.delete(cacheName)) removed.push(cacheName);
      } catch {
        // Best-effort cleanup must not strand the newly installed worker.
      }
    }
  }
  return removed;
}


// Mirrors fetchSpriteCacheFirst above. No eager warm on install: OCR intake
// is a minority workflow (bulk scan), and the engine is ~7MB — most installs
// would never redeem that download. It's fetched and cached the first time a
// user actually opens OCR intake, offline-ready for them from then on.
async function fetchOcrEngineCacheFirst(request, env) {
  const cache = await env.caches.open(OCR_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await env.fetch(request);
    if (response?.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return new Response("OCR engine unavailable.", { status: 503 });
  }
}


export async function cleanupObsoleteOcrCaches(environment = {}) {
  const env = runtime(environment);
  let cacheNames;
  try {
    cacheNames = await env.caches.keys();
  } catch {
    return [];
  }
  const removed = [];
  for (const cacheName of cacheNames) {
    if (cacheName.startsWith(OCR_CACHE_PREFIX) && cacheName !== OCR_CACHE) {
      try {
        if (await env.caches.delete(cacheName)) removed.push(cacheName);
      } catch {
        // Best-effort cleanup must not strand the newly installed worker.
      }
    }
  }
  return removed;
}


export async function fetchWithinWorker(request, environment = {}) {
  const env = runtime(environment);
  const url = new URL(request.url);
  const scope = new URL(env.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return env.fetch(request);
  if (url.pathname === `${scope.pathname}releases/current.json`) {
    return env.fetch(request, { cache: "no-store" });
  }
  if (url.pathname.startsWith(`${scope.pathname}sprites/`) && url.pathname.endsWith(".png")) {
    return fetchSpriteCacheFirst(request, env);
  }
  // The illustrated Dex is large. Cache viewed assets only, and let the
  // browser handle range requests for audio rather than caching partial bytes.
  if (["art", "shiny", "cries"].some(dir => url.pathname.startsWith(`${scope.pathname}assets/${dir}/`)) && !request.headers?.has?.("Range")) {
    return fetchSpriteCacheFirst(request, env);
  }
  if (url.pathname.startsWith(`${scope.pathname}vendor/tesseract/`)) {
    return fetchOcrEngineCacheFirst(request, env);
  }
  if (request.mode === "navigate") {
    const shell = await env.caches.open(SHELL_CACHE);
    // P4 (wave-s-speed, shell cache-first): this used to be network-first
    // (no-cache: still a real request, just a conditional GET that mostly
    // comes back 304) — 3 serialized shell RTT waves on every warm launch
    // (load-time-profile.md §3: +230ms 4G / +540ms Fast 3G, unbounded on a
    // stalled connection). Cache-first is actually STRICTER against mixing
    // revisions than that was: SHELL_CACHE is per-revision
    // (pogo-shell-v1-${APP_SHELL_REVISION}), filled atomically by
    // cache.addAll at install, and this worker never skipWaiting — so by the
    // time its fetch handler ever runs, SHELL_CACHE holds exactly one
    // revision's files and nothing here can serve index.html from one
    // revision and app.bundle.js from another. New revisions still land:
    // the browser's own SW-update algorithm re-fetches sw.js and installs a
    // new worker (with a new, atomically-filled SHELL_CACHE) independently
    // of this handler. Because this worker never skipWaiting()s, a new one
    // stays "waiting" until every page still controlled by THIS worker
    // closes or navigates away (standard SW lifecycle) — so the in-flight
    // page keeps serving this exact shell for the rest of its life, and the
    // new revision takes over the next time the app is opened with no
    // surviving old-worker client. Honest note: this is a SHELL (code)
    // revision swap, a different mechanism from release-manager.js's data
    // update banner (new raid/PvP data within the SAME shell revision) —
    // nothing here shows the reader a shell-update banner; the swap is
    // silent and only visible as "the next launch is on new code."
    const cached = await shell.match(scopedUrl(env.scope, "index.html"));
    if (cached) return cached;
    try {
      const response = await env.fetch(request, { cache: "no-cache" });
      if (response?.ok) return response;
    } catch {
      // Nothing cached yet (shell not installed) and offline: honest failure.
    }
    return new Response("Offline shell unavailable.", { status: 503 });
  }
  const status = await releaseStatus(env);
  if (status.currentReleaseId) {
    const prefix = `${scope.pathname}releases/${status.currentReleaseId}/`;
    if (url.pathname.startsWith(prefix)) {
      const release = await env.caches.open(`${RELEASE_CACHE_PREFIX}${status.currentReleaseId}`);
      return await release.match(request) ?? new Response("Active release file unavailable.", { status: 503 });
    }
  }
  const shell = await env.caches.open(SHELL_CACHE);
  const shellUrls = new Set(SHELL_FILES.map((path) => scopedUrl(env.scope, path)));
  if (!shellUrls.has(url.href)) return env.fetch(request);
  // P4: same cache-first-within-this-revision reasoning as the navigation
  // branch above.
  const cached = await shell.match(request);
  if (cached) return cached;
  try {
    const response = await env.fetch(request, { cache: "no-cache" });
    if (response?.ok) return response;
  } catch {
    // Nothing cached yet and offline: honest failure.
  }
  return new Response("Offline shell asset unavailable.", { status: 503 });
}


export async function refreshWindowClients(environment = {}) {
  const scope = new URL(environment.scope ?? globalThis.registration?.scope).href;
  const clients = environment.clients ?? globalThis.clients;
  const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const client of windows) {
    if (typeof client?.url !== "string" || !client.url.startsWith(scope)) continue;
    if (typeof client.navigate === "function") await client.navigate(client.url);
  }
}


export async function activateShell(environment = {}) {
  const clients = environment.clients ?? globalThis.clients;
  const removed = await cleanupObsoleteShellCaches(environment);
  await cleanupObsoleteSpriteCaches(environment);
  await cleanupObsoleteOcrCaches(environment);
  await clients.claim();
  if (removed.length) await refreshWindowClients({ ...environment, clients });
  return removed;
}


// Push groundwork (see docs/push-notifications-spike.md). No relay exists
// and the client only ever subscribes behind the dev flag in src/app.js,
// so in practice a "push" event can't fire yet — these handlers are the
// safe no-op they need to be simply because nothing calls
// pushManager.subscribe() today, not because they check a flag themselves
// (a service worker has no synchronous localStorage access to check).
export async function handlePush(event, environment = {}) {
  const registration = environment.registration ?? globalThis.registration;
  if (!event?.data || !registration?.showNotification) return;
  let payload;
  try {
    payload = event.data.json();
  } catch {
    return;
  }
  if (!payload?.title) return;
  await registration.showNotification(payload.title, {
    body: payload.body ?? "",
    data: payload.data ?? {},
  });
}

// Pure mapping from a (future) push payload's notification data to the
// in-app route it should focus/open. Unknown/missing type falls back to
// Home rather than guessing.
export function notificationClickRoute(data) {
  const type = data?.type;
  if (type === "raid-hour" && data.formId) return `./?boss=${encodeURIComponent(data.formId)}#raids`;
  if (type === "event-start") return "./#home";
  // log=1 routes into the existing quick-log consumer (app.js's leaderboard
  // renderer) — there's no separate read-only "focus this gym" view, so
  // landing without it would leave the gym param unconsumed.
  if (type === "defender-out" && data.gymName) return `./?gym=${encodeURIComponent(data.gymName)}&log=1#leaderboard`;
  if (type === "staleness") return "./#more";
  return "./#home";
}

export async function handleNotificationClick(event, environment = {}) {
  const clients = environment.clients ?? globalThis.clients;
  event.notification?.close?.();
  const scope = environment.scope ?? globalThis.registration?.scope;
  const url = new URL(notificationClickRoute(event?.notification?.data), scope).href;
  const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
  const existing = windows.find((client) => typeof client.focus === "function");
  if (existing) {
    if (typeof existing.navigate === "function") await existing.navigate(url);
    return existing.focus();
  }
  return clients.openWindow?.(url);
}

const worker = typeof self !== "undefined" && "registration" in self ? self : null;
if (worker) {
  const queuedReleaseCommand = createQueuedReleaseDispatcher();
  worker.addEventListener("install", (event) => {
    // No skipWaiting: an auto-activated worker purges the previous shell
    // caches out from under still-open pages (2026-07-22 stranded-client
    // incident). The new worker waits until the last old-shell page closes.
    event.waitUntil(installShell());
  });
  worker.addEventListener("activate", (event) => {
    event.waitUntil(activateShell());
  });
  worker.addEventListener("message", (event) => {
    const port = event.ports?.[0];
    event.waitUntil(queuedReleaseCommand(event.data).then(
      (result) => port?.postMessage({ ok: true, result }),
      (error) => port?.postMessage({ ok: false, error: String(error?.message ?? error) }),
    ));
  });
  worker.addEventListener("fetch", (event) => {
    if (event.request.method === "GET") event.respondWith(fetchWithinWorker(event.request));
  });
  worker.addEventListener("push", (event) => {
    event.waitUntil(handlePush(event));
  });
  worker.addEventListener("notificationclick", (event) => {
    event.waitUntil(handleNotificationClick(event));
  });
}
