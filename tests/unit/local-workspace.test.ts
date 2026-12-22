import assert from "node:assert/strict";
import test from "node:test";
import {
  createLocalDraw,
  deleteLocalDraw,
  emptyWorkspace,
  localDrawHref,
  parseWorkspace,
  reopenLocalDraw,
  updateLocalDraw,
} from "../../src/features/draws/domain/local-workspace";

test("exclui somente o sorteio local selecionado, inclusive quando concluído", () => {
  const first = createLocalDraw(emptyWorkspace, "one", "Família");
  assert.ok(first);
  const workspace = createLocalDraw(first, "two", "Amigos");
  assert.ok(workspace);
  const result = deleteLocalDraw(workspace, "one");
  assert.ok(result);
  assert.deepEqual(
    result.draws.map((draw) => draw.id),
    ["two"],
  );
  assert.equal(workspace.draws.length, 2);
  assert.equal(deleteLocalDraw(workspace, "missing"), null);
  const completed = updateLocalDraw(workspace, "one", {
    ...workspace.draws[0].draft,
    status: "completed",
  });
  assert.ok(completed);
  const remaining = deleteLocalDraw(completed, "one");
  assert.ok(remaining);
  assert.deepEqual(
    remaining.draws.map((draw) => draw.id),
    ["two"],
  );
  assert.equal(completed.draws.length, 2);
});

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

test("reabre somente o sorteio concluído preservando participantes e regras", () => {
  const created = createLocalDraw(emptyWorkspace, "one", "Família");
  assert.ok(created);
  const draft = {
    ...created.draws[0].draft,
    participants: [
      { id: "a", name: "Ana" },
      { id: "b", name: "Bia" },
    ],
    restrictions: [{ type: "fixed" as const, participantId: "a", targetId: "b" }],
  };
  const completed = updateLocalDraw(created, "one", { ...draft, status: "completed" });
  assert.ok(completed);
  const reopened = reopenLocalDraw(completed, "one", completed.draws[0].draft);
  assert.ok(reopened);
  assert.deepEqual(reopened.draws[0].draft, draft);
  assert.equal(reopenLocalDraw(reopened, "one", draft), null);
  assert.equal(reopenLocalDraw(completed, "one", draft), null);
});
