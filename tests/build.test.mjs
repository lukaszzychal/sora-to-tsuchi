// Checks the static build: every page in both languages, noindex, hreflang, no inline scripts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const pages = ["", "menu/", "pochodzenie/", "rezerwacja/", "en/", "en/menu/", "en/origins/", "en/reservation/"];
const read = (path) => readFileSync(new URL(`../dist/${path}index.html`, import.meta.url), "utf8");

test("all pages exist in both languages", () => {
  for (const page of pages) assert.ok(existsSync(new URL(`../dist/${page}index.html`, import.meta.url)), page);
});

test("every page is noindex and links its other language", () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<meta name="robots" content="noindex, nofollow"/, page);
    assert.match(html, /hreflang="pl"/, page);
    assert.match(html, /hreflang="en"/, page);
  }
});

test("no inline scripts (CSP script-src 'self')", () => {
  for (const page of pages) {
    const inline = [...read(page).matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].filter((m) => m[1].trim());
    assert.equal(inline.length, 0, page);
  }
});

test("the 360° viewer is not loaded on the first view of the reservation page", () => {
  const html = read("rezerwacja/");
  const entries = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
  for (const src of entries) {
    const code = readFileSync(new URL(`../dist${src}`, import.meta.url), "utf8");
    assert.doesNotMatch(code, /gl_FragColor/, src);
  }
});

test("demo is labelled as fictional on every page", () => {
  for (const page of pages) assert.match(read(page), /Demo: (fikcyjna restauracja|fictional restaurant)/, page);
});

test("every Japanese character on the site is in the Shippori Mincho subset", () => {
  const glyphs = new Set(readFileSync(new URL("../public/fonts/shippori-mincho-glyphs.txt", import.meta.url), "utf8"));
  for (const page of pages) {
    const text = read(page).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
    const missing = [...new Set(text.match(/[\u3040-\u30ff\u3400-\u9fff]/g) ?? [])].filter((ch) => !glyphs.has(ch));
    assert.deepEqual(missing, [], page);
  }
});

test("every seat has its panorama", () => {
  for (let seat = 1; seat <= 10; seat++) {
    const name = `seat-${String(seat).padStart(2, "0")}.webp`;
    assert.ok(existsSync(new URL(`../dist/panoramas/${name}`, import.meta.url)), name);
  }
});

test("unknown URLs get a real 404 page (Pages serves dist/404.html with status 404)", () => {
  const file = new URL("../dist/404.html", import.meta.url);
  assert.ok(existsSync(file), "dist/404.html");
  const html = readFileSync(file, "utf8");
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(html, /<html lang="pl"/);
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/en\/"/);
  assert.doesNotMatch(html, /rel="canonical"/);
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].filter((m) => m[1].trim());
  assert.equal(inline.length, 0);
});
