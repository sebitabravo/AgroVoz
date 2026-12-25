import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync(new URL("../src/styles/global.css", import.meta.url), "utf8");

function luminance(token: string) {
  const hex = css.match(new RegExp(`--color-${token}:\\s*#([0-9a-f]{6});`, "i"))?.[1];
  if (!hex) throw new Error(`Falta el color ${token}`);
  const [r, g, b] = [0, 2, 4].map((offset) => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test.each([
  ["muted", "bg"],
  ["muted", "surface"],
  ["chat-divider-text", "chat-divider-bg"],
  ["chat-time", "surface"],
  ["chat-time", "bubble-sent"],
  ["placeholder", "surface"],
])("el texto %s sobre %s cumple WCAG AA", (text, background) => {
  const a = luminance(text);
  const b = luminance(background);
  expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
});

// Evita que un color fijo en la página deje sin efecto los valores verificados.
test.each([
  [".chat-date-divider span", "chat-divider-text"],
  [".chat-bubble__time", "chat-time"],
  [".chat-input::placeholder", "placeholder"],
])("la demo aplica el color de %s", (selector, token) => {
  const demo = readFileSync(new URL("../src/pages/demo.astro", import.meta.url), "utf8");
  const rule = demo.split(selector + " {")[1]?.split("}")[0];
  expect(rule).toContain(`color: var(--color-${token})`);
});
