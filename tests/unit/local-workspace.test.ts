import assert from "node:assert/strict";
import test from "node:test";
import {
  createLocalDraw,
  emptyWorkspace,
  localDrawHref,
  parseWorkspace,
  updateLocalDraw,
} from "../../src/features/draws/domain/local-workspace";

test("cria e recupera sorteios locais", () => {
  const created = createLocalDraw(emptyWorkspace, "draw-1", " Família ");
  assert.ok(created);
  assert.equal(created.draws[0].draft.name, "Família");
  assert.deepEqual(parseWorkspace(JSON.stringify(created)), created);
  assert.equal(emptyWorkspace.draws.length, 0);
  assert.equal(createLocalDraw(created, "draw-1", "Outro"), null);
  assert.equal(createLocalDraw(created, "draw-2", " "), null);
});

test("atualiza rascunhos e preserva sorteios concluídos", () => {
  const created = createLocalDraw(emptyWorkspace, "draw-1", "Família");
  assert.ok(created);
  const completed = updateLocalDraw(created, "draw-1", {
    ...created.draws[0].draft,
    status: "completed",
  });
  assert.ok(completed);
  assert.equal(updateLocalDraw(completed, "draw-1", created.draws[0].draft), null);
  assert.equal(updateLocalDraw(created, "missing", created.draws[0].draft), null);
});

test("rejeita dados incompletos e versões desconhecidas", () => {
  assert.deepEqual(parseWorkspace(null), emptyWorkspace);
  assert.equal(parseWorkspace("{"), null);
  assert.equal(parseWorkspace('{"version":2,"draws":[]}'), null);
  assert.equal(parseWorkspace('{"version":1,"draws":[{"id":"a","draft":{}}]}'), null);
});

test("evita sobrescrever alterações locais mais recentes", () => {
  const created = createLocalDraw(emptyWorkspace, "draw-1", "Família");
  assert.ok(created);
  const original = created.draws[0].draft;
  const updated = updateLocalDraw(created, "draw-1", { ...original, name: "Novo nome" }, original);
  assert.ok(updated);
  assert.equal(
    updateLocalDraw(updated, "draw-1", { ...original, name: "Nome antigo" }, original),
    null,
  );
});

test("gera endereço de edição com identificador codificado", () => {
  assert.equal(localDrawHref("abc & def"), "/preview/espaco-local/editar?id=abc%20%26%20def");
});
