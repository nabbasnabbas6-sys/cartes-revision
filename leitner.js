// Logique de la méthode Leitner, sans aucune dépendance au DOM.
(function (root) {
  "use strict";

  // Délai (en jours) avant la prochaine révision, selon la boîte 1 à 5.
  const INTERVALS = [1, 2, 4, 8, 16];

  // Date locale au format AAAA-MM-JJ (comparable comme du texte).
  function dayKey(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function createCard(id, question, answer, today) {
    return { id, question: question.trim(), answer: answer.trim(), box: 1, due: dayKey(today) };
  }

  // Su : la carte monte d'une boîte. Raté : retour en boîte 1, à revoir le jour même.
  function grade(card, known, today) {
    if (!known) return { ...card, box: 1, due: dayKey(today) };
    const box = Math.min(card.box + 1, INTERVALS.length);
    return { ...card, box, due: dayKey(addDays(today, INTERVALS[box - 1])) };
  }

  function dueCards(cards, today) {
    const key = dayKey(today);
    return cards.filter((c) => c.due <= key);
  }

  function countByBox(cards) {
    const counts = INTERVALS.map(() => 0);
    for (const c of cards) counts[c.box - 1] += 1;
    return counts;
  }

  // Vérifie un fichier importé et ne garde que les champs attendus.
  function parseImport(text, makeId, today) {
    const data = JSON.parse(text);
    if (!data || !Array.isArray(data.cards)) throw new Error("Format non reconnu");
    return data.cards.map((c) => {
      if (!c || typeof c.question !== "string" || typeof c.answer !== "string" ||
          !c.question.trim() || !c.answer.trim()) {
        throw new Error("Carte invalide");
      }
      const card = createCard(makeId(), c.question, c.answer, today);
      if (Number.isInteger(c.box) && c.box >= 1 && c.box <= INTERVALS.length) card.box = c.box;
      if (/^\d{4}-\d{2}-\d{2}$/.test(c.due)) card.due = c.due;
      return card;
    });
  }

  const api = { INTERVALS, dayKey, addDays, createCard, grade, dueCards, countByBox, parseImport };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Leitner = api;
})(typeof window !== "undefined" ? window : globalThis);
