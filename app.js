const byId = id => document.getElementById(id);
const board = byId("board");
const lines = byId("lines");
const dialog = byId("dialogTitle").closest("dialog");
const storageKey = "wordlink-v1";
const defaultState = { block: 0, mode: "pair", sound: true, games: {} };

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? defaultState;
  } catch {
    return defaultState;
  }
}

// Keep the original B1 save in place. Settings and mini-games are shared,
// while each course owns its attempts, review dates and checkpoint results.
const profile = loadState();
let state = profile;
profile.roundSize ??= matchMedia("(max-width: 750px)").matches ? 5 : 10;
state.mode ??= state.triple ? "chain" : "pair";
delete state.triple;
// Completion is derived from answers, including on older saves.
delete state.learned;
delete state.learnedPhrases;
delete state.learnedLessons;
const courses = {
  B2: {lessons: b2Lessons, storyQuestions: b2Lessons.map(lesson => lesson.questions),
    phraseTasks: b2PhraseTasks, checkpoints: b2Checkpoints},
  B1: {lessons: b1Lessons, storyQuestions: b1StoryQuestions, phraseTasks: b1PhraseTasks, checkpoints: b1Checkpoints},
  A1: {lessons: a1Lessons, storyQuestions: a1Lessons.map(lesson => lesson.questions),
    phraseTasks: a1PhraseTasks, checkpoints: a1Checkpoints},
  A2: {lessons: a2Lessons, storyQuestions: a2Lessons.map(lesson => lesson.questions),
    phraseTasks: a2PhraseTasks, checkpoints: a2Checkpoints},
};
let level, lessons, lessonWords, storyQuestions, phraseTasks, checkpoints;
const search = document.querySelector(".search input");
state.lessons ??= {};
// The train lesson inherited the storage keys of the first word block.
if (state.lastLesson == null && state.block === 0 && state.games[state.mode + "-0"]) {
  state.lastLesson = 0;
  state.lessons[0] = {stage: state.mode, mode: state.mode};
}
// Earlier releases opened the vocabulary automatically before the first exercise.
for (const record of Object.values(state.lessons)) record.studied ??= true;
const practiceModes = ["pair", "combination", "description", "sentence", "assemble"];
let filter = "all";
let catalogScroll = 0;
const lessonsPerPage = 6;
let catalogPage;

function selectCourse(next) {
  if (level === next) return;
  level = profile.level = next;
  state = level === "B1" ? profile : (profile[level.toLowerCase()] ??= {block: 0, mode: "pair", games: {}, lessons: {}});
  ({lessons, storyQuestions, phraseTasks, checkpoints} = courses[level]);
  lessonWords = lessons.map(lesson => lesson.words);
  catalogPage = Number.isSafeInteger(state.catalogPage) ? Math.max(1, state.catalogPage) : 1;
  catalogScroll = 0;
  filter = "all";
  search.value = "";
  document.body.classList.remove("searching");
  byId("find").setAttribute("aria-expanded", "false");
  byId("lessonLevel").textContent = level;
  for (const button of byId("levelPicker").children) {
    button.setAttribute("aria-pressed", button.dataset.level === level);
  }
  migrateCourse();
  initReviewSchedule();
}

for (const button of byId("levelPicker").children) {
  button.onclick = () => {
    if (level === button.dataset.level) return;
    if (!location.hash) history.replaceState(null, "", "#" + level.toLowerCase());
    location.hash = button.dataset.level.toLowerCase();
  };
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(profile));
  } catch {
    // Private browsing can limit storage. The session still works in memory.
  }
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function gameKey(index, mode = state.mode) {
  return (index === 0 ? "" : "lesson-") + mode + "-" + index;
}

function passed(index, mode, id) {
  const attempt = state.games[gameKey(index, mode)];
  return attempt?.done.includes(id) || attempt?.previous?.includes(id);
}

function mastered(index) {
  return lessonWords[index].filter((_, id) => practiceModes.every(mode => passed(index, mode, id))).length;
}

// Only insert a break opportunity in vocabulary from the bundled course.
function wordLabel(word) {
  const split = breakPoints.get(word);
  return split ? word.slice(0, split) + "<wbr>" + word.slice(split) : word;
}

function soundLabel(sound) {
  return `<small class="sound" lang="ru">${sound}</small>`;
}

function expressionBadge(info) {
  return info.expressionType ? `<span class="expression-badge" lang="ru">${info.expressionType}</span>` : "";
}

function vocabulary(index) {
  const scores = practiceModes.map(mode => {
    const count = state.games[gameKey(index, mode)]?.done.length ?? 0;
    return `<li>${stages[mode]}<b>${count}/10</b></li>`;
  }).join("");
  const rows = lessonWords[index].map(([word, , translation, , , info], id) => {
    const marks = practiceModes.map(mode => passed(index, mode, id)
      ? '<td class="passed" aria-label="Пройдено">✓</td>'
      : '<td aria-label="Осталось пройти">—</td>');
    return `<tr><th scope="row" lang="en">${word}${soundLabel(info.sound)}${expressionBadge(info)}</th><td>${translation}</td>
      ${marks.join("")}</tr>`;
  });
  showDialog(`Урок ${index + 1} · ${lessons[index].title}`, `
    <p>Закреплено ${mastered(index)} из 10. Для закрепления слова собери все пять галочек. Под словом дано примерное произношение кириллицей.</p>
    <details class="mode-scores">
      <summary>Прогресс по режимам</summary>
      <ul>${scores}</ul>
    </details>
    <table><thead><tr><th>Слово</th><th>Перевод</th>
    <th>П</th><th>К</th><th>О</th><th>Пр</th><th>Ф</th></tr></thead><tbody>${rows.join("")}</tbody></table>
    <p>П — перевод · К — словосочетания · О — по описанию · Пр — предложения · Ф — собери фразу</p>
    <p>Повторение сохраняет галочки.</p>
    <button class="primary" id="closeTable">Закрыть</button>`);
  byId("closeTable").onclick = () => dialog.close();
}

function newGame(old) {
  const ids = lessonWords[state.block].map((_, i) => i);
  return {
    order: [shuffle(ids), shuffle(ids), shuffle(ids)],
    previous: [...new Set([...(old?.previous ?? []), ...(old?.done ?? [])])],
    done: [],
    missed: [],
    mistakes: 0,
  };
}

let game;
let columns;
let visibleIds;
let selected;
let drag;
let feedbackTimeout;
let audio;
const meter = document.querySelector(".meter");
meter.innerHTML = "<i></i>".repeat(10);

function playTone(success) {
  if (!profile.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume().catch(() => {});
  const wave = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  wave.frequency.value = success ? 660 : 240;
  wave.frequency.setValueAtTime(success ? 880 : 190, now + 0.075);
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  wave.connect(gain).connect(audio.destination);
  wave.start();
  wave.stop(now + 0.25);
}

function showSound() {
  byId("sound").setAttribute("aria-pressed", profile.sound);
  byId("sound").title = profile.sound ? "Выключить звук" : "Включить звук";
}

// Keep each column's own shuffle, but show the same five IDs in every column.
// Completed words fill the first round first, even after a switch from ten.
function roundIds() {
  if (profile.roundSize === 10) return game.order[0];
  const ids = [...new Set([...game.done, ...game.order[0]])];
  return game.done.length < 5 ? ids.slice(0, 5) : ids.slice(5);
}

function sizePicker(container) {
  container.className = "size-picker";
  container.setAttribute("role", "group");
  container.setAttribute("aria-label", "Количество пар за раунд");
  container.replaceChildren();
  for (const size of [5, 10]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `По ${size} слов`;
    button.dataset.size = size;
    button.setAttribute("aria-pressed", size === profile.roundSize);
    button.onclick = () => {
      if (profile.roundSize === size) return;
      profile.roundSize = size;
      profile.formatSeen = true;
      save();
      document.querySelectorAll(".size-picker button").forEach(option => {
        option.setAttribute("aria-pressed", Number(option.dataset.size) === size);
      });
      if (!byId("matching").hidden) renderRound();
    };
    container.append(button);
  }
}

function sentenceAnswer(sentence, word) {
  return /(^|[.!?] )___/.test(sentence) ? word[0].toUpperCase() + word.slice(1) : word;
}

function showTranslations() {
  const sentenceMode = state.mode === "sentence";
  const rows = game.order[1].filter(id => visibleIds.includes(id)).map(id => {
    const [word, , ru, sentence, description, info] = lessonWords[state.block][id];
    if (state.mode === "combination") {
      const combination = info.combination.replace("___", word);
      return `<li><b lang="en">${combination}</b><br>${info.meaning}</li>`;
    }
    const example = sentenceMode ? sentence.replace("___", sentenceAnswer(sentence, word)) : description;
    const translation = sentenceMode ? info.sentenceRu : info.descriptionRu;
    return `<li><b lang="en">${example[0].toUpperCase() + example.slice(1)}</b><br>${translation}</li>`;
  });
  showDialog("Переводы", `<ol class="examples">${rows.join("")}</ol>`);
  dialog.scrollTop = 0;
}

function createColumn(field, index) {
  const column = document.createElement("div");
  column.className = "column";
  const lang = field === 2 ? "ru" : "en";
  const title = state.mode === "combination" ? (field === 5 ? "Сочетание" : "Слово")
    : state.mode === "description" ? (field === 4 ? "Описание" : "Слово")
    : state.mode === "sentence" ? (field === 3 ? "Предложение" : "Слово")
    : lang === "ru" ? "Русский" : "Английский";
  column.innerHTML = `<h2><svg class="flag" aria-hidden="true"><use href="#${lang}"/></svg>${title}</h2>`;
  const cards = [];
  for (const id of game.order[field >= 3 ? 1 : field]) {
    if (!visibleIds.includes(id)) continue;
    const card = document.createElement("button");
    card.className = "card";
    card.dataset.id = id;
    card.dataset.column = index;
    card.lang = lang;
    const row = lessonWords[state.block][id];
    const word = field === 5 ? row[5].combination : row[field];
    const label = document.createElement("span");
    label.innerHTML = wordLabel(word);
    if (breakPoints.has(word)) card.setAttribute("aria-label", word);
    if (field === 3 || field === 5) {
      const [before, after] = word.split("___");
      const blank = document.createElement("strong");
      blank.textContent = "___";
      label.replaceChildren(before, blank, after);
    }
    card.append(label);
    card.classList.toggle("long", word.length > 10);
    if (index > 0) card.insertAdjacentHTML("beforeend", '<i class="pin left"></i>');
    if (index === 0) card.insertAdjacentHTML("beforeend", '<i class="pin right"></i>');
    column.append(card);
    cards[id] = card;
  }
  board.append(column);
  return cards;
}

function enterBlock() {
  document.body.classList.remove("home");
  document.body.classList.add("lesson");
  byId("catalog").hidden = true;
  document.querySelector(".game").hidden = false;
  byId("heading").textContent = lessons[state.block].title;
  byId("current").innerHTML = `Урок ${state.block + 1} <span>из ${lessons.length}</span>`;
  byId("prev").disabled = state.block === 0;
  byId("next").disabled = state.block === lessons.length - 1;
  state.lastLesson = state.block;
  if (filter === "all" && !search.value.trim()) {
    catalogPage = Math.floor(state.block / lessonsPerPage) + 1;
    state.catalogPage = catalogPage;
  }
  illustrate(byId("lessonArt"), state.block);
  byId("quote").textContent = lessons[state.block].quote;
  goToStage(progress().stage ?? "words");
}

function openGame(restart = false) {
  dialog.close();
  const key = gameKey(state.block);
  if (restart || !state.games[key]) state.games[key] = newGame(state.games[key]);
  game = state.games[key];
  save();
  byId("translations").hidden = state.mode === "pair";
  byId("translations").querySelector("span").textContent = state.mode === "combination" ? "Показать перевод" : "Показать переводы";
  board.classList.toggle("combination", state.mode === "combination");
  board.classList.toggle("description", state.mode === "description" || state.mode === "combination");
  board.classList.toggle("sentence", ["sentence", "description", "combination"].includes(state.mode));
  const next = nextStage(state.mode);
  byId("nextStage").textContent = "Продолжить · " + stages[next];
  byId("nextStage").onclick = () => goToStage(next);
  byId("nextStage").hidden = game.done.length < 10;
  byId("practiceMissed").hidden = !game.missed?.length || game.done.length < 10;
  byId("practiceMissed").onclick = () => reviewWords(game.missed, finish);
  sizePicker(byId("roundSize"));
  renderRound();
}

function renderRound() {
  selected = null;
  drag = null;
  clearFeedback();
  visibleIds = roundIds();
  board.classList.toggle("five", profile.roundSize === 5);
  byId("roundLabel").textContent = profile.roundSize === 5
    ? `Раунд ${game.done.length < 5 ? 1 : 2} из 2`
    : "Один раунд";
  board.replaceChildren(lines);
  const fields = {pair: [2, 0], sentence: [0, 3], description: [0, 4], combination: [0, 5]};
  columns = fields[state.mode].map(createColumn);
  update();
}

function point(card, side, rect) {
  const pin = card.querySelector("." + side).getBoundingClientRect();
  return { x: pin.x + pin.width / 2 - rect.x, y: pin.y + pin.height / 2 - rect.y };
}

function curve(start, end, style, id) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const dx = (end.x - start.x) * 0.46;
  path.setAttribute("d", `M${start.x} ${start.y} C${start.x + dx} ${start.y} ${end.x - dx} ${end.y} ${end.x} ${end.y}`);
  path.setAttribute("class", style);
  path.dataset.id = id;
  lines.append(path);
}

function drawLines() {
  lines.replaceChildren();
  const rect = board.getBoundingClientRect();
  for (const id of game.done) {
    if (!visibleIds.includes(id)) continue;
    const start = point(columns[0][id], "right", rect);
    const end = point(columns[1][id], "left", rect);
    curve(start, end, "matched", id);
  }
}

function updateMeter() {
  const count = game.done.length;
  byId("count").innerHTML = `${count} <span>/ 10</span>`;
  [...meter.children].forEach((bar, i) => bar.classList.toggle("filled", i < count));
}

function update() {
  if (state.mode === "combination" || state.mode === "sentence") {
    for (const id of visibleIds) {
      if (!game.done.includes(id)) continue;
      const [word, , , sentence] = lessonWords[state.block][id];
      columns[1][id].querySelector("strong").textContent = state.mode === "sentence"
        ? sentenceAnswer(sentence, word) : word;
    }
  }
  updateMeter();
  columns.forEach(cards => {
    cards.forEach((card, id) => {
      card.classList.toggle("done", game.done.includes(id));
      card.classList.toggle("selected", selected === card);
      card.setAttribute("aria-pressed", selected === card);
    });
  });
  drawLines();
}

function clearFeedback() {
  clearTimeout(feedbackTimeout);
  byId("feedback").textContent = "";
  board.querySelector(".wrong")?.classList.remove("wrong");
}

function notify(card, text, wrong = false) {
  if (wrong) card.classList.add("wrong");
  const message = byId("feedback");
  message.textContent = text;
  message.style.top = card.offsetTop + board.offsetTop - 42 + "px";
  feedbackTimeout = setTimeout(clearFeedback, 1300);
}

function highlight(card) {
  board.querySelectorAll(".highlight").forEach(el => el.classList.remove("highlight"));
  if (!card?.classList.contains("done")) return;
  const id = card.dataset.id;
  for (const column of columns) column[id].classList.add("highlight");
  lines.querySelectorAll(`[data-id="${id}"]`).forEach(path => {
    path.classList.add("highlight");
    lines.append(path);
  });
}

function match(target) {
  const id = Number(selected.dataset.id);
  if (Number(target.dataset.id) !== id) {
    game.mistakes++;
    if (!game.missed.includes(id)) game.missed.push(id);
    save();
    notify(target, "Попробуй ещё раз", true);
    playTone(false);
    return;
  }
  playTone(true);
  game.done.push(id);
  selected = null;
  save();
  refreshSteps();
  if (profile.roundSize === 5 && game.done.length === 5) {
    const keyboard = target.matches(":focus-visible");
    renderRound();
    if (keyboard) board.querySelector(".card").focus({preventScroll: true});
    document.querySelector(".round-tools").scrollIntoView({block: "nearest"});
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      board.animate([{opacity: 0.2, transform: "translateY(6px)"}, {opacity: 1, transform: "none"}], 220);
    }
    return;
  }
  update();
  if (game.done.length === 10) finish();
}

function choose(card) {
  clearFeedback();
  highlight(card);
  if (card.classList.contains("done")) return;
  if (selected && selected.dataset.column !== card.dataset.column) return match(card);
  selected = selected === card ? null : card;
  update();
}

board.addEventListener("click", event => {
  const card = event.target.closest(".card");
  if (card) choose(card);
});

board.addEventListener("pointerover", event => {
  if (!drag) highlight(event.target.closest(".card"));
});
board.addEventListener("pointerleave", () => highlight(null));
board.addEventListener("focusin", event => highlight(event.target));
board.addEventListener("focusout", () => highlight(null));

board.addEventListener("pointerdown", event => {
  const card = event.target.closest(".card");
  if (!event.isPrimary || event.button !== 0 || !card || card.classList.contains("done")) return;
  drag = { card, pointer: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
});

board.addEventListener("pointermove", event => {
  if (drag?.pointer !== event.pointerId) return;
  if (!drag.moving) {
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
    drag.moving = true;
    board.setPointerCapture(event.pointerId);
    // Begin a fresh drag even when a card in the opposite column was selected.
    selected = null;
    choose(drag.card);
  }
  const rect = board.getBoundingClientRect();
  const side = selected.dataset.column === "1" ? "left" : "right";
  lines.querySelector(".preview")?.remove();
  curve(point(selected, side, rect), { x: event.clientX - rect.x, y: event.clientY - rect.y }, "preview", "");
});

function endDrag(event) {
  if (drag?.pointer !== event.pointerId) return;
  const moving = drag.moving;
  drag = null;
  if (!moving) return;
  lines.querySelector(".preview")?.remove();
  if (event.type === "pointercancel") return;
  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".card");
  if (target && target !== selected) choose(target);
}

window.addEventListener("pointerup", endDrag);
window.addEventListener("pointercancel", endDrag);
window.addEventListener("keydown", event => {
  if (event.key === "Escape" && !document.querySelector("dialog[open]") && document.body.classList.contains("lesson") && !byId("matching").hidden) {
    selected = null;
    drag = null;
    clearFeedback();
    update();
  }
});

function showDialog(title, content) {
  byId("dialogTitle").textContent = title;
  byId("details").innerHTML = content;
  dialog.showModal();
  dialog.scrollTop = 0;
}

function switchBlock(index) {
  if (!byId("catalog").hidden) catalogScroll = window.scrollY;
  location.hash = (level === "B1" ? "block-" : level.toLowerCase() + "-block-") + (index + 1);
}

function isLearned(index) {
  return lessonComplete(stageScores(index));
}

function progress() {
  return state.lessons[state.block] ??= {studied: false, unlocked: 0};
}

function summary(index) {
  const record = state.lessons[index] ?? {};
  const stage = record.stage ?? "words";
  const total = stage === "dialogue" ? lessons[index].dialogue.length : stage === "story" ? storyQuestions[index].length : 10;
  let count = state.games[gameKey(index, stage)]?.done.length ?? 0;
  if (stage === "story") count = record.quizStep ?? 0;
  if (stage === "dialogue") count = record.turn ?? 0;
  if (stage === "exam") count = record.exam?.done.length ?? 0;
  const label = stages[stage] + (stage === "words" || (stage === "story" && !count) ? "" : ` · ${count} из ${total}`);
  return {label, percent: lessonPercent(stageScores(index))};
}

// Within each level, choose the most recent sheet up to this lesson.
const illustrationSheets = {
  A1: [
    {start: 12, name: "weekends", columns: 4, rows: 3, offset: 0},
    {start: 0, name: "a1", columns: 4, rows: 3},
  ],
  B2: [
    {start: 6, name: "decisions", columns: 4, rows: 3, offset: 6},
    {start: 0, name: "b2", columns: 3, rows: 2},
  ],
  A2: [
    {start: 12, name: "weekends", columns: 4, rows: 3, offset: 6},
    {start: 6, name: "a2-trips", columns: 3, rows: 2},
    {start: 0, name: "a2", columns: 3, rows: 2},
  ],
  B1: [
    {start: 24, name: "decisions", columns: 4, rows: 3, offset: 0},
    {start: 12, name: "adventures", columns: 4, rows: 3},
    {start: 6, name: "situations", columns: 3, rows: 2},
    {start: 0, name: "original", columns: 4, rows: 2},
  ],
};

function illustrate(element, index) {
  const {start, name, columns, rows, offset = 0} = illustrationSheets[level].find(sheet => index >= sheet.start);
  const cell = index - start + offset;
  element.dataset.sheet = name;
  element.dataset.cell = cell;
  element.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
  element.style.setProperty("--x", (cell % columns) * 100 / (columns - 1) + "%");
  element.style.setProperty("--y", Math.floor(cell / columns) * 100 / (rows - 1) + "%");
}

function renderResume(quiz) {
  const resume = byId("resume");
  const art = resume.querySelector(".art");
  const title = resume.querySelector("strong");
  const detail = resume.querySelector(".welcome span");
  const cta = resume.querySelector(".cta");
  resume.removeAttribute("aria-haspopup");
  if (quiz?.ready) {
    if (quiz.finished && catalogPage * lessonsPerPage < lessons.length) {
      illustrate(art, seriesRange(catalogPage + 1).start);
      title.textContent = seriesRange(catalogPage + 1).label;
      detail.textContent = "Следующая серия";
      cta.textContent = "Перейти";
      resume.onclick = () => changeCatalogPage(catalogPage + 1);
    } else {
      // Keep the mascot for the series checkpoint.
      art.removeAttribute("data-sheet");
      art.removeAttribute("style");
      title.textContent = quiz.title;
      detail.textContent = "Контрольная · " + quiz.label;
      cta.textContent = byId("startCheckpoint").textContent;
      resume.setAttribute("aria-haspopup", "dialog");
      resume.onclick = openCheckpoint;
    }
    return;
  }
  const {start, end} = quiz ? seriesRange(catalogPage) : {start: 0, end: lessons.length};
  let index = state.lastLesson ?? start;
  if (index < start || index >= end || isLearned(index)) {
    const next = lessons.findIndex((_, i) => i >= start && i < end && !isLearned(i));
    index = next === -1 ? start : next;
  }
  const returning = !!state.lessons[index];
  illustrate(art, index);
  title.textContent = lessons[index].title;
  detail.textContent = `Урок ${index + 1} · ${returning ? summary(index).label : lessonComposition(index)}`;
  cta.textContent = isLearned(index) ? "Открыть" : returning ? "Продолжить" : "Начать";
  resume.onclick = () => switchBlock(index);
}

function renderSeries(completed, browsing) {
  byId("seriesLine").hidden = !browsing;
  if (browsing) {
    const {start, end, label} = seriesRange(catalogPage);
    const group = completed.slice(start, end);
    byId("seriesRange").textContent = label;
    byId("seriesCount").textContent = `${group.filter(Boolean).length} из ${group.length} пройдено`;
    byId("seriesProgress").replaceChildren(...group.map(done => {
      const segment = document.createElement("i");
      if (done) segment.className = "filled";
      return segment;
    }));
  }
  const quiz = browsing ? seriesCheckpoint(catalogPage) : null;
  renderCheckpoint(quiz);
  renderResume(quiz);
}

function lessonTile(index, tile) {
  const {quote, title} = lessons[index];
  const {percent} = summary(index);
  tile.innerHTML = `
    <button class="openBlock" data-block="${index}">
      <span class="art"></span>
      <span class="caption">
        <strong lang="en">${quote}</strong>
        <span>${String(index + 1).padStart(2, "0")} · ${title}</span>
        <span class="tile-progress" title="Прогресс урока">
          <span class="track"><span style="width:${percent}%"></span></span>${percent}%
        </span>
      </span>
      <svg class="icon" aria-hidden="true"><use href="#chevron"/></svg>
    </button>`;
  illustrate(tile.querySelector(".art"), index);
}

function renderCatalog() {
  const completed = lessons.map((_, index) => isLearned(index));
  byId("instruction").textContent = `Пройдено ${completed.filter(Boolean).length} из ${lessons.length}`;
  renderDailyReview();
  const query = normalized(search.value).replaceAll("ё", "е");
  document.querySelectorAll("[data-filter]").forEach(button => {
    const key = button.dataset.filter;
    button.setAttribute("aria-pressed", filter === key);
  });
  const matches = [];
  lessonWords.forEach((block, index) => {
    if (filter !== "all" && (filter === "learned") !== completed[index]) return;
    if (query && !block.some(row => row.slice(0, 3).some(value =>
      normalized(value).replaceAll("ё", "е").includes(query)))) return;
    matches.push(index);
  });
  const pageCount = Math.max(1, Math.ceil(matches.length / lessonsPerPage));
  catalogPage = Math.min(catalogPage, pageCount);
  const browsing = filter === "all" && !query;
  if (browsing && state.catalogPage !== catalogPage) {
    state.catalogPage = catalogPage;
    save();
  }
  renderCatalogPager(pageCount, browsing);
  renderSeries(completed, browsing);
  const tiles = byId("tiles");
  tiles.replaceChildren();
  const offset = (catalogPage - 1) * lessonsPerPage;
  for (const index of matches.slice(offset, offset + lessonsPerPage)) {
    const tile = document.createElement("article");
    tile.className = "tile";
    tile.dataset.index = index;
    lessonTile(index, tile);
    tile.querySelector(".openBlock").onclick = () => switchBlock(index);
    if (completed[index]) {
      tile.classList.add("learned");
      tile.querySelector(".openBlock").insertAdjacentHTML("beforeend",
        '<span class="mark" aria-label="Выучено" role="img"><i aria-hidden="true">✓</i><span>Выучено</span></span>');
    }
    tiles.append(tile);
  }
  byId("empty").hidden = tiles.childElementCount > 0;
  byId("empty").textContent = query ? "Совпадений нет. Измени запрос или фильтр." :
    filter === "learned"
    ? "Пройди все девять этапов урока, и он появится здесь."
    : "Все уроки выучены!";
}

function renderCatalogPager(pageCount, browsing) {
  byId("catalogPager").hidden = pageCount < 2;
  const select = byId("catalogPage");
  if (select.options.length !== pageCount) {
    select.replaceChildren(...Array.from({length: pageCount}, (_, index) =>
      new Option(`${index + 1} из ${pageCount}`, index + 1)));
  }
  select.value = catalogPage;
  const prev = byId("catalogPrev");
  const next = byId("catalogNext");
  prev.disabled = catalogPage === 1;
  next.disabled = catalogPage === pageCount;
  prev.title = browsing && !prev.disabled ? seriesRange(catalogPage - 1).label : "";
  next.title = browsing && !next.disabled ? seriesRange(catalogPage + 1).label : "";
}

function changeCatalogPage(page) {
  catalogPage = page;
  renderCatalog();
  if (document.activeElement === document.body || document.activeElement?.disabled) {
    byId("catalogPage").focus({preventScroll: true});
  }
  byId("catalogTools").scrollIntoView({block: "start"});
}

function resetCatalogPage() {
  catalogPage = 1;
  renderCatalog();
}

byId("catalogPrev").onclick = () => changeCatalogPage(catalogPage - 1);
byId("catalogNext").onclick = () => changeCatalogPage(catalogPage + 1);
byId("catalogPage").onchange = event => changeCatalogPage(Number(event.target.value));

function listBlocks() {
  location.hash = "#" + level.toLowerCase();
}

search.oninput = resetCatalogPage;
byId("find").onclick = () => {
  const open = document.body.classList.toggle("searching");
  byId("find").setAttribute("aria-expanded", open);
  if (open) search.focus();
  else {
    search.value = "";
    resetCatalogPage();
  }
};

function showPage() {
  dialog.close();
  closeSheet();
  // Original #block-N bookmarks always point to B1.
  const match = location.hash.match(/^#(?:([a-z][0-9])-)?block-([0-9]+)$/);
  const catalog = location.hash.slice(1).toUpperCase();
  const requested = match ? (match[1] ?? "b1").toUpperCase()
    : Object.hasOwn(courses, catalog) ? catalog : profile.level;
  selectCourse(Object.hasOwn(courses, requested) ? requested : "B1");
  if (miniGames.route()) return;
  // Bookmarks from the old standalone section now open the lesson catalog.
  if (/^#phrases(?:-[0-9]+)?$/.test(location.hash)) {
    history.replaceState(null, "", location.href.split("#")[0]);
  }
  const index = match ? Number(match[2]) - 1 : -1;
  if (lessonWords[index]) {
    state.block = index;
    enterBlock();
    window.scrollTo(0, 0);
  } else {
    document.body.classList.remove("lesson");
    document.body.classList.add("home");
    byId("heading").textContent = "Мои уроки";
    byId("catalog").setAttribute("aria-label", byId("heading").textContent);
    byId("catalog").hidden = false;
    document.querySelector(".game").hidden = true;
    renderCatalog();
    window.scrollTo(0, catalogScroll);
  }
}

document.querySelectorAll("[data-filter]").forEach(button => {
  button.onclick = () => {
    filter = button.dataset.filter;
    resetCatalogPage();
  };
});

function retry() {
  if (state.mode === "assemble") openAssembly(true);
  else openGame(true);
  refreshSteps();
  window.scrollTo(0, 0);
}

function finish() {
  const missed = game.missed ?? [];
  const building = state.mode === "assemble";
  const next = nextStage(state.mode);
  if (!building) {
    byId("nextStage").hidden = false;
    byId("practiceMissed").hidden = !missed.length;
  }
  const rows = lessonWords[state.block];
  showDialog("Упражнение пройдено!", `
    <img class="celebrate" src="${document.querySelector(".buddy").src}" alt="">
    <p class="result-mode">${stages[state.mode]} · 10 из 10</p>
    <p>${game.unknownMisses ? "" : `${building ? "Без ошибок и подсказок" : "С первой попытки"} — <b>${10 - missed.length} из 10</b>. `}Ошибок — ${game.mistakes}.</p>
    ${missed.length ? `
      <p class="review-list" lang="en">${missed.map(id => rows[id][0]).join(" · ")}</p>
      <button class="secondary" id="reviewErrors">${building ? "Повторить слова" : "Разобрать ошибки"} (${missed.length})</button>` : ""}
    <button class="primary" id="advance">Продолжить · ${stages[next]}</button>
    <button class="secondary" id="retry">Повторить упражнение</button>`);
  if (missed.length) byId("reviewErrors").onclick = () => reviewWords(missed, finish);
  byId("retry").onclick = retry;
  byId("advance").onclick = () => {
    dialog.close();
    goToStage(next);
  };
}

function normalized(text) {
  return text.trim().toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ")
    .replace(/^organizer$/, "organiser").replace(/^color$/, "colour").replace(/^flavor$/, "flavour").replace(/^recognize$/, "recognise");
}

// Practice is independent of the original attempt and its first-try score.
function reviewWords(ids, onFinish) {
  const queue = shuffle(ids);
  const rows = lessonWords[state.block];
  function ask() {
    const id = queue[0];
    const [word, , ru, sentence] = rows[id];
    showDialog("Работа над ошибками", `
      <p class="story-step">Вспомни по-английски · Осталось ${queue.length}</p>
      <form id="revision" autocomplete="off">
        <label for="revisionInput">${ru}</label>
        <p lang="en">${sentence}</p>
        <input id="revisionInput" lang="en" spellcheck="false" autocapitalize="none" autocorrect="off" required>
        <button class="primary">Проверить</button>
        <button class="secondary" type="button">Показать ответ</button>
      </form>`);
    const input = byId("revisionInput");
    input.focus();
    function grade(correct) {
      playTone(correct);
      queue.shift();
      if (!correct) queue.push(id);
      showDialog(correct ? "Верно!" : "Попробуем ещё раз", `
        <p><b lang="en">${word}</b> — ${ru}</p>
        <p lang="en">${sentence.replace("___", sentenceAnswer(sentence, word))}</p>
        ${queue.length ? "" : '<p class="quiz-success">✓ Все ошибки разобраны</p>'}
        <button id="reviewNext" class="primary">${queue.length ? "Дальше" : "К результатам"}</button>`);
      byId("reviewNext").onclick = queue.length ? ask : () => {
        dialog.close();
        onFinish();
      };
      byId("reviewNext").focus();
    }
    byId("revision").onsubmit = event => {
      event.preventDefault();
      if (input.value.trim()) grade(normalized(input.value) === normalized(word));
    };
    byId("revision").querySelector(".secondary").onclick = () => grade(false);
  }
  ask();
}

byId("translations").onclick = showTranslations;
byId("current").onclick = byId("allBlocks").onclick = listBlocks;
byId("prev").onclick = () => switchBlock(state.block - 1);
byId("next").onclick = () => switchBlock(state.block + 1);
byId("repeat").onclick = () => {
  if (!game.done.length || game.done.length === 10) return retry();
  showDialog("Начать заново?", `
    <p>Слова перемешаются, а прогресс в текущем режиме сбросится.</p>
    <button class="primary" id="retry">Начать заново</button>
    <button class="secondary" id="cancel">Отмена</button>`);
  byId("retry").onclick = retry;
  byId("cancel").onclick = () => dialog.close();
};
byId("sound").onclick = () => {
  profile.sound = !profile.sound;
  showSound();
  save();
  if (profile.sound) playTone(true);
};
byId("dismiss").onclick = () => dialog.close();
byId("helpButton").onclick = () => {
  if (!byId("arcade").hidden) return miniGames.help();
  showDialog("Как играть", `
  <label class="free-setting"><input id="freeMode" type="checkbox" ${profile.freeMode ? "checked" : ""}> Свободный выбор этапов</label>
  <p>Выбери A1, A2, B1 или B2 на странице «Мои уроки». Прогресс и повторение сохраняются отдельно для каждого уровня. Мини-игры пока доступны со словами B1.</p>
  <p>Начни со слов и перевода, затем прочитай историю. После четырёх тренировок разыграй диалог и напиши слова по памяти. Каждый пройденный этап открывает следующий. Для доступа ко всем шагам включи свободный выбор.</p>
  <p>Девять этапов вносят равный вклад в процент урока. Частичные ответы тоже учитываются. Галочки сохраняются при повторении. «Выучено» появится автоматически после всех девяти этапов урока.</p>
  <p><b>Контрольная.</b> В каждой серии шесть уроков. Пройди все шесть, чтобы открыть новую ситуацию с заданием из каждого урока. Следующая серия доступна в любое время.</p>
  <p><b>Повторение.</b> На следующий день после итогового испытания на главной появятся слова для повторения. Ошибки в контрольной вернутся в повторение не позднее следующего дня.</p>
  <p><b>По 5 или по 10 слов.</b> Выбери над карточками два раунда по пять слов или один раунд из десяти. После первой пятёрки автоматически появится вторая. При смене формата готовые пары сохранятся.</p>
  <p><b>Перевод.</b> Нажми на слово или выражение по-русски, затем выбери английский перевод. Можно и наоборот.</p>
  <p><b>Предложения.</b> Подбери слово для пропуска. При верном ответе оно появится в предложении.</p>
  <p><b>По описанию.</b> Прочитай подсказку справа и соедини её со словом слева. Для выражения определи, в какой ситуации его используют.</p>
  <p><b>Словосочетания.</b> Подбери пропущенное слово. Кнопка «Показать перевод» откроет сочетания текущего раунда с переводами.</p>
  <p><b>Собери фразу.</b> Выбирай части по порядку. Нажми на часть ответа, чтобы убрать её. Подсказка ставит на место одну часть. Слова из заданий с подсказками или ошибками можно повторить в конце.</p>
  <p><b>Закрепление.</b> Пройди все пять упражнений для каждого слова. Галочки в таблице сохраняются при повторении. Счётчики упражнений показывают текущую попытку.</p>
  <p>Можно перетаскивать линии между словами. На телефоне тяни за кружок. Для игры с клавиатуры используй Tab и Enter.</p>
  <p>Верные связи станут зелёными. Нажми на готовую пару, чтобы увидеть её линию.</p>
  <p>В каждом уроке 10 слов, 9 слов и одно выражение или 8 слов и два выражения. В испытании вводи выражения целиком. В истории пунктиром подчёркнуты выражения из прошлых уроков. Нажми, чтобы вспомнить перевод. На результат текущего урока они не влияют. Прогресс сохраняется в этом браузере отдельно для каждого режима.</p>
  <p>Уровень изучаемых слов проверен по части речи. Источник — CEFR-J Wordlist 1.5, Yukio Tono, Tokyo University of Foreign Studies, © Tono Laboratory.</p>`);
  byId("freeMode").onchange = event => {
    profile.freeMode = event.target.checked;
    save();
    if (document.body.classList.contains("lesson")) {
      if (!unlocked(progress().stage)) {
        dialog.close();
        goToStage(sequence[progress().unlocked]);
      } else refreshSteps();
    }
  };
};

setupCourse();
setupDailyReview();
const miniGames = setupMiniGames();
byId("startCheckpoint").onclick = openCheckpoint;
showSound();
history.scrollRestoration = "manual";
window.addEventListener("hashchange", showPage);
showPage();
new ResizeObserver(() => {
  if (document.body.classList.contains("lesson") && !byId("matching").hidden) drawLines();
}).observe(board);

function openExam(restart = false) {
  const record = progress();
  const rows = lessonWords[state.block];
  const panel = byId("exam");
  panel.hidden = false;
  function showExam(title, content) {
    panel.innerHTML = `<h3>${title}</h3>${content}`;
    refreshSteps();
  }
  if (restart || !record.exam) {
    record.exam = { queue: shuffle(rows.map((_, id) => id)), done: [], missed: [] };
  }
  const {queue, done, missed} = record.exam;
  // Keep the type of each prompt stable on retries and after a reload.
  const gapIds = record.exam.gapIds ??= [...done, ...queue].slice(5);

  function question() {
    byId("taskHint").hidden = false;
    save();
    const id = queue[0];
    const [word, , translation, sentence] = rows[id];
    const gap = gapIds.includes(id);
    showExam(`${gap ? "Заполни пропуск" : "Переведи на английский"} · ${done.length + 1} из 10`, `
      <form id="recall" autocomplete="off">
        <label for="answer" lang="${gap ? "en" : "ru"}">${gap ? sentence : translation}</label>
        <input id="answer" placeholder="Напиши по-английски" autocapitalize="none"
          spellcheck="false" lang="en" autocorrect="off" required>
        <button class="primary">Проверить</button>
        <button class="secondary" type="button">Не помню</button>
      </form>`);
    const input = byId("answer");
    input.focus();
    function answer(correct) {
      playTone(correct);
      queue.shift();
      if (correct) done.push(id);
      else {
        if (!missed.includes(id)) missed.push(id);
        queue.push(id);
      }
      if (!queue.length) {
        record.examPassed = true;
        scheduleLessonReview(state.block, reviewDay() + 1);
        refreshSteps();
        save();
        return result();
      }
      save();
      showExam(correct ? "Верно!" : "Попробуем ещё раз", `
        <p><b lang="en">${word}</b> — ${translation}</p>
        <p lang="en">${sentence.replace("___", sentenceAnswer(sentence, word))}</p>
        <p>${correct ? `Готово · ${done.length} из 10` : "Это задание встретится ещё раз."}</p>
        <button class="primary" id="continueExam">Дальше</button>`);
      byId("continueExam").onclick = question;
      byId("continueExam").focus();
    }
    byId("recall").onsubmit = event => {
      event.preventDefault();
      if (input.value.trim()) answer(normalized(input.value) === normalized(word));
    };
    byId("recall").querySelector(".secondary").onclick = () => answer(false);
  }

  function result() {
    byId("taskHint").hidden = true;
    const last = state.block === lessons.length - 1;
    const firstTry = 10 - missed.length;
    const stars = firstTry >= 9 ? 3 : firstTry >= 6 ? 2 : 1;
    const practice = new Set(missed);
    for (const mode of practiceModes) {
      const attempt = state.games[gameKey(state.block, mode)];
      for (const id of attempt?.missed ?? []) practice.add(id);
    }
    const scores = stageScores(state.block);
    const percent = lessonPercent(scores);
    const unfinished = sequence.find(stage => scores[stage] < 1);
    const page = Math.floor(state.block / lessonsPerPage) + 1;
    const quiz = seriesCheckpoint(page);
    const offerCheckpoint = quiz?.ready && !quiz.finished;
    showExam(!unfinished ? "Урок пройден!" : "Испытание пройдено!", `
      <img class="celebrate" src="${document.querySelector(".buddy").src}" alt="">
      <div class="stars" role="img" aria-label="${stars} из 3 звёзд">${"★".repeat(stars)}<span>${"★".repeat(3 - stars)}</span></div>
      <p class="result-mode">${lessons[state.block].title} · ${percent}% урока</p>
      <dl class="result-stats">
        <div><dt>Верных ответов</dt><dd>10 из 10</dd></div>
        <div><dt>С первой попытки</dt><dd>${firstTry} из 10</dd></div>
        <div><dt>Заданий с ошибками</dt><dd>${missed.length}</dd></div>
      </dl>
      ${practice.size ? `
        <p>Повторение за урок</p>
        <p class="review-list" lang="en">${[...practice].map(id => rows[id][0]).join(" · ")}</p>
        <button class="secondary" id="reviewLesson">Разобрать ошибки (${practice.size})</button>` : ""}
      <button class="primary" id="continueExam">${unfinished ? "Продолжить · " + stages[unfinished] : offerCheckpoint ? "Контрольная · " + quiz.label : last ? "Мои уроки" : "Следующий урок"}</button>
      <button class="secondary" id="retryExam">Пройти ещё раз</button>`);
    if (practice.size) byId("reviewLesson").onclick = () => reviewWords([...practice], result);
    byId("continueExam").onclick = () => {
      if (unfinished) return goToStage(unfinished);
      if (offerCheckpoint) {
        filter = "all";
        search.value = "";
        catalogPage = page;
        catalogScroll = 0;
        window.addEventListener("hashchange", openCheckpoint, {once: true});
        listBlocks();
      } else if (last) listBlocks();
      else switchBlock(state.block + 1);
    };
    byId("retryExam").onclick = () => openExam(true);
  }

  if (queue.length) question();
  else result();
}
