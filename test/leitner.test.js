const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../leitner.js");

const today = new Date(2026, 11, 28);
const card = () => L.createCard("a", " Q ", " R ", today);

test("une nouvelle carte est en boîte 1 et à revoir aujourd'hui", () => {
  assert.deepEqual(card(), { id: "a", question: "Q", answer: "R", box: 1, due: "2026-12-28" });
});

test("une carte sue monte d'une boîte, y compris au changement d'année", () => {
  const second = L.grade(card(), true, today);
  assert.equal(second.box, 2);
  assert.equal(second.due, "2026-12-30");
  assert.equal(L.grade(second, true, today).due, "2027-01-01");
});

test("la boîte 5 est un plafond", () => {
  const c = L.grade({ ...card(), box: 5 }, true, today);
  assert.equal(c.box, 5);
  assert.equal(c.due, "2027-01-13");
});

test("une carte ratée revient en boîte 1 le jour même", () => {
  const c = L.grade({ ...card(), box: 4 }, false, today);
  assert.equal(c.box, 1);
  assert.equal(c.due, "2026-12-28");
});

test("dueCards garde les cartes du jour et en retard", () => {
  const cards = ["2026-12-27", "2026-12-28", "2026-12-29"].map((due) => ({ ...card(), due }));
  assert.equal(L.dueCards(cards, today).length, 2);
});

test("countByBox compte les cartes par boîte", () => {
  assert.deepEqual(L.countByBox([card(), card(), { ...card(), box: 5 }]), [2, 0, 0, 0, 1]);
});

test("l'import garde la progression et refuse les fichiers invalides", () => {
  const ok = JSON.stringify({ cards: [{ question: "Q", answer: "R", box: 3, due: "2027-01-05" }] });
  assert.deepEqual(L.parseImport(ok, () => "x", today),
    [{ id: "x", question: "Q", answer: "R", box: 3, due: "2027-01-05" }]);
  assert.throws(() => L.parseImport("pas du json", () => "x", today));
  assert.throws(() => L.parseImport("{}", () => "x", today));
  assert.throws(() => L.parseImport('{"cards":[{"question":"Q"}]}', () => "x", today));
});
