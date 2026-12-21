import assert from "node:assert/strict";
import test from "node:test";
import { formatDemoLinks, makeDemoLinks } from "../../src/features/draws/domain/demo-links";

test("gera endereços demonstrativos distintos para nomes repetidos", () => {
  const links = makeDemoLinks([
    { id: "a", name: "Ana" },
    { id: "b", name: "Ana" },
  ]);
  assert.equal(links.length, 2);
  assert.notEqual(links[0].url, links[1].url);
  assert.ok(links.every((link) => link.url.startsWith("https://example.com/")));
});

test("formata a cópia conjunta sem incluir associações do sorteio", () => {
  const links = makeDemoLinks([
    { id: "a", name: "Ana" },
    { id: "b", name: "Bruno" },
  ]);
  assert.equal(
    formatDemoLinks(links),
    "Ana: https://example.com/s/participante-1\nBruno: https://example.com/s/participante-2",
  );
  assert.equal(formatDemoLinks([]), "");
});
