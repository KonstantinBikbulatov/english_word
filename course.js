// One sequence drives the sidebar, phone menu, progress and next actions.
const stageGroups = [
  ["Знакомство", ["words", "pair", "story"]],
  ["Тренировка", ["combination", "description", "sentence", "assemble"]],
  ["Практика", ["dialogue", "exam"]],
];
const sequence = stageGroups.flatMap(([, keys]) => keys);
const stages = {
  words: "Слова", pair: "Перевод", story: "История", combination: "Словосочетания",
  sentence: "Предложения", description: "По описанию", assemble: "Собери фразу",
  dialogue: "Диалог", exam: "Испытание",
};
function lessonComposition(index) {
  const rows = lessonWords[index];
  const count = rows.filter(row => row[5].expressionType).length;
  if (!count) return `${rows.length} слов`;
  return `${rows.length - count} слов и ${count} ${count === 1 ? "выражение" : "выражения"}`;
}

const hints = {
  words: "Нажми на запись в таблице, чтобы увидеть пример.",
  pair: "Соедини русские и английские варианты.",
  story: "Нажимай на выделенные слова для перевода. В конце — три вопроса.",
  combination: "Соедини слово с подходящим пропуском.",
  sentence: "Найди предложение для каждого слова.",
  description: "Подбери слово к каждому описанию.",
  assemble: "Составь фразу на английском. Нажми на выбранную часть, чтобы вернуть её.",
  dialogue: "Выбери подходящую реплику в ответ.",
  exam: "Переведи пять примеров и заполни пять пропусков по памяти.",
};

function nextStage(stage) {
  return sequence[sequence.indexOf(stage) + 1];
}

function stageScores(index) {
  const record = state.lessons[index] ?? {};
  const turns = lessons[index].dialogue.length;
  const scores = {
    words: record.studied ? 1 : 0,
    story: record.read ? 1 : (record.quizStep ?? 0) / 3,
    dialogue: record.dialogueDone ? 1 : (record.turn ?? 0) / turns,
    exam: record.examPassed ? 1 : (record.exam?.done.length ?? 0) / 10,
  };
  for (const mode of practiceModes) {
    scores[mode] = lessonWords[index].filter((_, id) => passed(index, mode, id)).length / 10;
  }
  return scores;
}

function lessonComplete(scores) {
  return sequence.every(key => scores[key] === 1);
}

function lessonPercent(scores) {
  const total = sequence.reduce((sum, key) => sum + scores[key], 0);
  return Math.round(total / sequence.length * 100);
}

// Before this revision saves used only row numbers. The replacements stay
// in the same slots, so shuffles and answers for retained words still apply.
function migrateVocabulary() {
  const oldLists = state.wordLists ?? [
    wordBlocks[0].map(row => row[0]),
    "collect similar notice label belong owner anxious check swap relief".split(" "),
    "order regular instead recommend mild extra share slice local surprise".split(" "),
    "forecast suddenly shelter borrow spare promise avoid narrow soaked grateful".split(" "),
    "return receipt tight fit exchange refund available plain suit decision".split(" "),
    "cancel reservation single rate include request quiet lift departure arrange".split(" "),
  ];
  state.wordLists = lessonWords.map(rows => rows.map(row => row[0]));
  state.wordLists.forEach((words, index) => {
    const same = id => oldLists[index]?.[id] === words[id];
    if (words.every((_, id) => same(id))) return;
    for (const mode of practiceModes) {
      const attempt = state.games[gameKey(index, mode)];
      if (!attempt) continue;
      if (mode === "assemble") delete attempt.draft;
      attempt.done = attempt.done.filter(same);
      attempt.previous = attempt.previous?.filter(same);
      if (attempt.missed.some(id => !same(id))) attempt.unknownMisses = true;
      attempt.missed = attempt.missed.filter(same);
    }
    const record = state.lessons[index];
    if (!record) return;
    const exam = record.exam;
    if (exam) {
      exam.queue.push(...exam.done.filter(id => !same(id)));
      exam.done = exam.done.filter(same);
      exam.missed = exam.missed.filter(same);
    }
    record.examPassed = false;
  });
}

function migrateCourse() {
  if (state.mode === "chain") state.mode = "assemble";
  for (const game of Object.values(state.games)) {
    // Older attempts only tracked the total number of mistakes.
    if (!game.missed && game.mistakes) game.unknownMisses = true;
    game.missed ??= [];
  }
  migrateVocabulary();
  for (const [key, record] of Object.entries(state.lessons)) {
    // Keep access to the furthest stage reached before the training reorder.
    if (record.stage === "chain") record.stage = "assemble";
    if (record.mode === "chain") record.mode = "assemble";
    if (!state.assemblyIntroduced && record.unlocked != null) {
      record.unlocked = [0, 1, 2, 3, 5, 6, 6, 7, 8][record.unlocked];
    }
    // Very old saves allowed leaving the story without answering questions.
    if (record.quizStep == null && record.read) record.read = false;
    if (record.unlocked != null) continue;
    const index = Number(key);
    if (!lessons[index]) continue;
    const scores = stageScores(index);
    const reached = sequence.map((stage, i) =>
      scores[stage] || state.games[gameKey(index, stage)] ? i : 0);
    record.unlocked = Math.max(sequence.indexOf(record.stage), ...reached);
    unlockCompleted(record, scores);
  }
  state.assemblyIntroduced = true;
  save();
}

// A retry never takes away a previously available stage.
function unlockCompleted(record, scores) {
  const before = record.unlocked;
  while (record.unlocked < sequence.length - 1 && scores[sequence[record.unlocked]] === 1) {
    record.unlocked++;
  }
  if (record.unlocked !== before) save();
}

function unlocked(stage) {
  return profile.freeMode || sequence.indexOf(stage) <= progress().unlocked;
}

function lockMessage(stage) {
  const previous = sequence[sequence.indexOf(stage) - 1];
  return `Сначала заверши этап «${stages[previous]}».`;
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
        if (!unlocked(key)) {
          byId("lockHint").textContent = lockMessage(key);
          byId("lockHint").scrollIntoView({block: "nearest"});
          return;
        }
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
  byId("lockHint").textContent = "";
  const stage = progress().stage;
  const scores = stageScores(state.block);
  unlockCompleted(progress(), scores);
  const percent = lessonPercent(scores);
  byId("learned").hidden = !lessonComplete(scores);
  byId("overall").value = percent;
  byId("percentage").textContent = percent + "%";
  byId("stepLabel").textContent = `Шаг ${sequence.indexOf(stage) + 1} из ${sequence.length} · ${percent}%`;
  byId("stageList").querySelectorAll("button").forEach((button, i) => {
    const key = button.dataset.stage;
    const done = scores[key] === 1;
    const locked = !unlocked(key);
    const opened = button.classList.contains("locked") && !locked;
    button.classList.toggle("locked", locked);
    button.classList.toggle("opened", opened);
    button.title = locked ? lockMessage(key) : "";
    button.setAttribute("aria-disabled", locked);
    button.setAttribute("aria-current", stage === key ? "step" : "false");
    button.setAttribute("aria-label", `${i + 1}. ${stages[key]}${locked ? ", закрыто" : done ? ", пройдено" : ""}`);
    button.classList.toggle("complete", done);
    button.querySelector("i").innerHTML = locked
      ? '<svg class="icon" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'
      : done ? "✓" : i + 1;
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
  byId("lockHint").textContent = "";
  byId("sheet").close();
  byId("rail").append(byId("stagePanel"));
}

function setupCourse() {
  buildSteps();
  setCollapsed(!!profile.collapsed);
  byId("fold").onclick = () => {
    profile.collapsed = !profile.collapsed;
    setCollapsed(profile.collapsed);
    save();
  };
  byId("openSheet").onclick = () => {
    byId("sheetBody").append(byId("stagePanel"));
    byId("sheet").showModal();
    byId("sheet").scrollTop = 0;
  };
  byId("sheet").oncancel = closeSheet;
  byId("closeSheet").onclick = byId("resumeStage").onclick = closeSheet;

  const compact = matchMedia("(max-width: 900px)");
  function positionLessonNav() {
    const nav = byId("lessonNav");
    if (compact.matches) document.querySelector(".intro").append(nav);
    else document.querySelector("header .separator").before(nav);
  }
  positionLessonNav();
  compact.onchange = () => {
    closeSheet();
    positionLessonNav();
  };
}

function goToStage(stage) {
  const record = progress();
  unlockCompleted(record, stageScores(state.block));
  if (!unlocked(stage)) stage = sequence[record.unlocked];
  record.stage = stage;
  byId("activityTitle").textContent = stages[stage];
  byId("taskHint").hidden = false;
  byId("translateStory").hidden = stage !== "story";
  const intro = stage === "words" ? lessonComposition(state.block) + ". " : "";
  byId("taskHint").textContent = intro + hints[stage];
  updateReadingHelp(stage);
  const matching = practiceModes.includes(stage) && stage !== "assemble";
  document.querySelector(".score").hidden = !practiceModes.includes(stage);
  byId("matching").hidden = !matching;
  byId("nextStage").hidden = true;
  for (const id of ["wordList", "story", "assemble", "conversation", "exam"]) {
    byId(id).hidden = true;
    if (id !== "story") byId(id).replaceChildren();
  }
  clearFeedback();
  drag = null;
  selected = null;
  if (practiceModes.includes(stage)) {
    state.mode = record.mode = stage;
    if (matching) openGame();
    else openAssembly();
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
  const rows = lessonWords[state.block];
  panel.innerHTML = `<table><thead><tr><th>Слово</th><th>Перевод</th></tr></thead>
    <tbody>${rows.map(([word, , ru, , , info]) => `<tr>
      <th scope="row"><button lang="en" aria-expanded="false">${wordLabel(word)}</button>${soundLabel(info.sound)}${expressionBadge(info)}</th>
      <td>${wordLabel(ru)}</td></tr>`).join("")}</tbody></table>
    ${!profile.formatSeen ? '<div class="format-intro"><b>Сколько слов показывать за раз?</b><div id="introSize"></div><small>Все десять пар за один или два раунда</small></div>' : ""}
    <button class="secondary" id="wordScores">Прогресс по словам</button>
    <button class="primary" id="backToGame">Продолжить · Перевод</button>`;
  byId("wordScores").onclick = () => vocabulary(state.block);
  if (byId("introSize")) sizePicker(byId("introSize"));
  panel.querySelectorAll("th button").forEach((button, id) => {
    // A visual word break must not split a word in the accessibility tree.
    button.setAttribute("aria-label", rows[id][0]);
    button.onclick = () => {
      const row = button.closest("tr");
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", !open);
      if (open) return row.nextElementSibling.remove();
      const [word, synonym, , sentence, , info] = rows[id];
      const example = sentence.replace("___", sentenceAnswer(sentence, word));
      row.insertAdjacentHTML("afterend", `<tr class="sample-row"><td colspan="2">
        <b lang="en">${example}</b><br>${info.sentenceRu}
        <div class="related">По смыслу близко · <b lang="en">${wordLabel(synonym)}</b> ${soundLabel(info.synonymSound)}</div></td></tr>`);
    };
  });
  byId("backToGame").onclick = () => {
    progress().studied = true;
    profile.formatSeen = true;
    goToStage("pair");
  };
}
