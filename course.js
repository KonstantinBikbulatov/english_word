// One sequence drives the sidebar, phone menu, progress and next actions.
const stageGroups = [
  ["Знакомство", ["words", "pair", "story"]],
  ["Тренировка", ["combination", "sentence", "description", "chain"]],
  ["Практика", ["dialogue", "exam"]],
];
const sequence = stageGroups.flatMap(([, keys]) => keys);
const stages = {
  words: "Слова", pair: "Перевод", story: "История", combination: "Словосочетания",
  sentence: "Предложения", description: "По описанию", chain: "Синонимы",
  dialogue: "Диалог", exam: "Испытание",
};
const hints = {
  words: "Познакомься с 10 словами. Нажми на слово, чтобы увидеть пример.",
  pair: "Соедини слово с переводом.",
  story: "Нажми на выделенное слово, чтобы узнать его значение.",
  combination: "Соедини слово с подходящим пропуском.",
  sentence: "Найди предложение для каждого слова.",
  description: "Подбери слово к каждому описанию.",
  chain: "Соедини слово с синонимом, затем с переводом.",
  dialogue: "Выбери подходящую реплику в ответ.",
  exam: "Вспомни и напиши английское слово без подсказок.",
};

function nextStage(stage) {
  return sequence[sequence.indexOf(stage) + 1];
}

function stageScores(index) {
  const record = state.lessons[index] ?? {};
  const turns = lessons[index].dialogue.length;
  const scores = {
    words: record.studied ? 1 : 0,
    story: record.read ? 1 : 0,
    dialogue: record.dialogueDone ? 1 : (record.turn ?? 0) / turns,
    exam: record.examPassed ? 1 : (record.exam?.done.length ?? 0) / 10,
  };
  for (const mode of Object.keys(modes)) {
    const game = state.games[gameKey(index, mode)];
    const credit = lessonWords[index].reduce((sum, _, id) =>
      sum + (passed(index, mode, id) ? 1 : game?.partial.includes(id) ? 0.5 : 0), 0);
    scores[mode] = credit / 10;
  }
  return scores;
}

function lessonPercent(scores) {
  const total = sequence.reduce((sum, key) => sum + scores[key], 0);
  return Math.round(total / sequence.length * 100);
}

function buildSteps() {
  for (const [title, keys] of stageGroups) {
    const section = document.createElement("section");
    section.innerHTML = `<h3>${title}</h3>`;
    for (const key of keys) {
      const button = document.createElement("button");
      button.dataset.stage = key;
      button.innerHTML = `<i aria-hidden="true"></i>${stages[key]}`;
      button.onclick = () => {
        closeSheet();
        goToStage(key);
      };
      section.append(button);
    }
    byId("stageList").append(section);
  }
  byId("segments").innerHTML = "<i></i>".repeat(sequence.length);
}

function refreshSteps() {
  const stage = progress().stage;
  const scores = stageScores(state.block);
  const percent = lessonPercent(scores);
  byId("overall").value = percent;
  byId("percentage").textContent = percent + "%";
  byId("stepLabel").textContent = `Шаг ${sequence.indexOf(stage) + 1} из ${sequence.length} · ${percent}%`;
  byId("stageList").querySelectorAll("button").forEach((button, i) => {
    const key = button.dataset.stage;
    const done = scores[key] === 1;
    button.setAttribute("aria-current", stage === key ? "step" : "false");
    button.setAttribute("aria-label", `${i + 1}. ${stages[key]}${done ? ", пройдено" : ""}`);
    button.classList.toggle("complete", done);
    button.querySelector("i").textContent = done ? "✓" : i + 1;
    byId("segments").children[i].className = stage === key ? "active" : done ? "complete" : "";
  });
}

function setCollapsed(collapsed) {
  document.body.classList.toggle("folded", collapsed);
  const fold = byId("fold");
  fold.setAttribute("aria-expanded", !collapsed);
  fold.title = collapsed ? "Развернуть панель" : "Свернуть панель";
  fold.setAttribute("aria-label", fold.title);
}

function closeSheet() {
  if (!byId("sheet").open) return;
  byId("sheet").close();
  byId("rail").append(byId("stagePanel"));
}

function setupCourse() {
  buildSteps();
  setCollapsed(!!state.collapsed);
  byId("fold").onclick = () => {
    state.collapsed = !state.collapsed;
    setCollapsed(state.collapsed);
    save();
  };
  byId("openSheet").onclick = () => {
    byId("sheetBody").append(byId("stagePanel"));
    byId("sheet").showModal();
    byId("sheet").scrollTop = 0;
  };
  byId("sheet").oncancel = closeSheet;
  byId("closeSheet").onclick = byId("resumeStage").onclick = closeSheet;
  matchMedia("(max-width: 900px)").onchange = closeSheet;
}

function goToStage(stage) {
  const record = progress();
  record.stage = stage;
  byId("activityTitle").textContent = stages[stage];
  byId("taskHint").textContent = hints[stage];
  const matching = stage in modes;
  document.querySelector(".score").hidden = !matching;
  byId("matching").hidden = !matching;
  byId("nextStage").hidden = true;
  for (const id of ["wordList", "story", "conversation", "exam"]) {
    byId(id).hidden = true;
    if (id !== "story") byId(id).replaceChildren();
  }
  clearFeedback();
  drag = null;
  selected = null;
  if (matching) {
    state.mode = record.mode = stage;
    openGame();
  } else {
    byId("passage").replaceChildren();
    if (stage === "words") showWords();
    if (stage === "story") openStory();
    if (stage === "dialogue") openDialogue();
    if (stage === "exam") openExam();
  }
  refreshSteps();
  save();
  if (stage !== "exam") byId("activityTitle").focus({preventScroll: true});
  window.scrollTo(0, 0);
}

function showWords() {
  const panel = byId("wordList");
  panel.hidden = false;
  const rows = blocks[state.block];
  panel.innerHTML = `<table><thead><tr><th>Слово</th><th>Перевод</th><th>Синоним</th></tr></thead>
    <tbody>${rows.map(([word, synonym, ru, , , info]) => `<tr>
      <th scope="row"><button lang="en" aria-expanded="false">${word}</button><small class="sound">${info.sound}</small></th>
      <td>${ru}</td><td lang="en">${synonym}</td></tr>`).join("")}</tbody></table>
    ${!state.formatSeen ? '<div class="format-intro"><b>Сколько слов показывать за раз?</b><div id="introSize"></div><small>Все десять слов за один или два раунда</small></div>' : ""}
    <button class="secondary" id="wordScores">Прогресс по словам</button>
    <button class="primary" id="backToGame">Продолжить · Перевод</button>`;
  byId("wordScores").onclick = () => vocabulary(state.block);
  if (byId("introSize")) sizePicker(byId("introSize"));
  panel.querySelectorAll("th button").forEach((button, id) => {
    button.onclick = () => {
      const row = button.closest("tr");
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", !open);
      if (open) return row.nextElementSibling.remove();
      const [word, , , sentence, , info] = rows[id];
      let example = sentence.replace("___", word);
      example = example[0].toUpperCase() + example.slice(1);
      row.insertAdjacentHTML("afterend", `<tr class="sample-row"><td colspan="3"><b lang="en">${example}</b><br>${info.sentenceRu}</td></tr>`);
    };
  });
  byId("backToGame").onclick = () => {
    progress().studied = true;
    state.formatSeen = true;
    goToStage("pair");
  };
}
