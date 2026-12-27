(function () {
  "use strict";
  const KEY = "cartes-revision";
  const $ = (id) => document.getElementById(id);
  const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;
  const SAMPLES = [
    ["Que signifie TCP ?", "Transmission Control Protocol : un protocole de transport fiable, orienté connexion."],
    ["Quelle est la complexité de la recherche dichotomique ?", "O(log n), à condition que le tableau soit trié."],
    ["Qu'est-ce que le surapprentissage ?", "Le modèle colle aux données d'entraînement et généralise mal aux nouvelles données."],
  ];

  let cards = load();
  let current = null;

  function load() {
    try {
      const saved = localStorage.getItem(KEY);
      return saved ? Leitner.parseImport(saved, newId, new Date()) : [];
    } catch {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ cards }));
      return true;
    } catch {
      return false;
    }
  }

  function commit(message) {
    $("status").textContent = save() ? message : "Le navigateur n'a pas pu enregistrer. Exporte tes cartes pour ne pas les perdre.";
    render();
  }

  function reveal(shown) {
    $("answer").hidden = !shown;
    $("show").hidden = shown || !current;
    $("again").hidden = $("known").hidden = !shown;
  }

  function render() {
    const due = Leitner.dueCards(cards, new Date());
    current = due[0] || null;
    $("review-title").textContent = due.length ? `${plural(due.length, "carte")} à revoir aujourd'hui` : "Rien à revoir aujourd'hui";
    if (current) {
      $("question").textContent = current.question;
      $("answer").textContent = current.answer;
    } else if (cards.length) {
      const next = cards.map((c) => c.due).sort()[0];
      const date = new Date(`${next}T00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      $("question").textContent = `Prochaine révision : ${date}.`;
    } else {
      $("question").textContent = "Ajoute ta première carte plus bas, ou charge des exemples pour essayer.";
    }
    $("samples").hidden = cards.length > 0;
    reveal(false);
    renderBoxes();
    renderList();
  }

  function renderBoxes() {
    const counts = Leitner.countByBox(cards);
    $("boxes").replaceChildren(...counts.map((n, i) => {
      const li = document.createElement("li");
      const slot = document.createElement("div");
      const stack = document.createElement("div");
      const total = document.createElement("strong");
      slot.className = "slot";
      stack.className = "stack";
      stack.style.height = `${Math.min(n * 6, 90)}px`;
      slot.append(stack);
      total.textContent = plural(n, "carte");
      const days = Leitner.INTERVALS[i];
      li.append(slot, total, i === 0 ? "à apprendre" : `tous les ${days} jours`);
      return li;
    }));
  }

  function renderList() {
    $("list").replaceChildren(...cards.map((c) => {
      const li = document.createElement("li");
      const text = document.createElement("span");
      const box = document.createElement("small");
      const del = document.createElement("button");
      text.dir = "auto";
      text.textContent = c.question;
      box.textContent = `Boîte ${c.box}`;
      text.append(box);
      del.textContent = "Supprimer";
      del.setAttribute("aria-label", `Supprimer : ${c.question}`);
      del.onclick = () => {
        if (!confirm(`Supprimer cette carte ?\n\n${c.question}`)) return;
        cards = cards.filter((x) => x.id !== c.id);
        commit("Carte supprimée.");
      };
      li.append(text, del);
      return li;
    }));
    $("list-title").textContent = cards.length ? `Toutes les cartes (${cards.length})` : "Aucune carte pour l'instant";
  }

  function answer(known) {
    if (!current) return;
    const updated = Leitner.grade(current, known, new Date());
    // La carte passe en fin de liste : une carte ratée revient après les autres.
    cards = cards.filter((c) => c.id !== updated.id).concat(updated);
    commit("");
    if (current) $("show").focus({ preventScroll: true });
  }

  $("show").onclick = () => {
    reveal(true);
    $("known").focus({ preventScroll: true });
  };
  $("again").onclick = () => answer(false);
  $("known").onclick = () => answer(true);
  $("samples").onclick = () => {
    cards = SAMPLES.map(([q, a]) => Leitner.createCard(newId(), q, a, new Date()));
    commit("Exemples chargés.");
  };

  $("form").onsubmit = (e) => {
    e.preventDefault();
    const q = $("new-question");
    const a = $("new-answer");
    if (!q.value.trim() || !a.value.trim()) {
      $("status").textContent = "Remplis la question et la réponse.";
      return;
    }
    cards.push(Leitner.createCard(newId(), q.value, a.value, new Date()));
    e.target.reset();
    q.focus();
    commit("Carte ajoutée.");
  };

  $("export").onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ cards }, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cartes-revision.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $("import").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const added = Leitner.parseImport(await file.text(), newId, new Date());
      cards = cards.concat(added);
      commit(`Import terminé : ${plural(added.length, "carte")}.`);
    } catch {
      $("status").textContent = "Import impossible : choisis un fichier exporté depuis cette application.";
    }
  };

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("textarea") || e.ctrlKey || e.metaKey || e.altKey || $("answer").hidden) return;
    if (e.key === "1") answer(false);
    if (e.key === "2") answer(true);
  });

  render();
})();
