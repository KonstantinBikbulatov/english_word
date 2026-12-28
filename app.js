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

const state = loadState();
state.roundSize ??= matchMedia("(max-width: 750px)").matches ? 5 : 10;
state.mode ??= state.triple ? "chain" : "pair";
delete state.triple;
state.learned ??= [];
state.learnedPhrases ??= [];
const lessonWords = lessons.map(lesson => lesson.words);
const modes = {
  pair: "Перевод", chain: "Синонимы", sentence: "Предложения",
  description: "По описанию", combination: "Словосочетания",
};
const stages = {...modes, story: "История", dialogue: "Диалог", exam: "Испытание"};
const search = document.querySelector(".search input");
state.lessons ??= {};
// Only the train lesson still has the original vocabulary and word IDs.
state.learnedLessons ??= state.learned.filter(index => index === 0);
if (state.lastLesson == null && state.block === 0 && state.games[state.mode + "-0"]) {
  state.lastLesson = 0;
  state.lessons[0] = {stage: state.mode, mode: state.mode};
}
let blocks = lessonWords;
let phrases = false;
let blockOrder = blocks.map((_, index) => index);

function categoryName(index) {
  return phraseSections[phraseGroups.findIndex(group => group.includes(index))];
}

function blockNumber(index) {
  return blockOrder.indexOf(index) + 1;
}
let learnedIds = state.learnedLessons;
const coreModes = ["pair", "chain", "sentence"];
let filter = "all";
let catalogScroll = 0;
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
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
  return (phrases ? "phrase-" : index === 0 ? "" : "lesson-") + mode + "-" + index;
}

function passed(index, mode, id) {
  const attempt = state.games[gameKey(index, mode)];
  return attempt?.done.includes(id) || attempt?.previous?.includes(id);
}

function mastered(index) {
  return blocks[index].filter((_, id) => coreModes.every(mode => passed(index, mode, id))).length;
}

function vocabulary(index, intro = false) {
  const scores = Object.entries(modes).map(([mode, name]) => {
    const count = state.games[gameKey(index, mode)]?.done.length ?? 0;
    return `<li>${name}<b>${count}/10</b></li>`;
  }).join("");
  const rows = blocks[index].map(([word, synonym, translation], id) => {
    const marks = [...coreModes, "description", "combination"].map(mode => passed(index, mode, id)
      ? '<td class="passed" aria-label="Пройдено">✓</td>'
      : '<td aria-label="Осталось пройти">—</td>');
    return `<tr><th scope="row" lang="en">${word}<small lang="ru" class="sound">${blocks[index][id][5].sound}</small></th><td>${translation}</td>
      <td lang="en">${synonym}</td>${marks.join("")}</tr>`;
  });
  showDialog(`${phrases ? "Блок" : "Урок"} ${blockNumber(index)} · ${phrases ? "Выражения" : lessons[index].title}`, `
    <p>Закреплено ${mastered(index)} из 10. Для закрепления собери галочки П, С и Ф. О и К — дополнительные тренировки. Под словом дано примерное произношение кириллицей.</p>
    <details class="mode-scores">
      <summary>Прогресс по режимам</summary>
      <ul>${scores}</ul>
    </details>
    <table><thead><tr><th>Слово</th><th>Перевод</th><th>Синоним</th>
    <th>П</th><th>С</th><th>Ф</th><th>О</th><th>К</th></tr></thead><tbody>${rows.join("")}</tbody></table>
    <p>П — перевод · С — синонимы · Ф — предложения · О — по описанию · К — словосочетания</p>
    <p>Повторение сохраняет галочки. ${phrases ? "Отметку «Выучено» можно поставить и снять вручную." : "После пяти упражнений прочитай историю, разыграй диалог и пройди испытание по памяти."}</p>
    ${intro && !state.formatSeen ? `
      <div class="format-intro">
        <b>Сколько слов показывать за раз?</b>
        <div id="introSize"></div>
        <small>В уроке 10 слов. Их можно пройти за два раунда или за один.</small>
      </div>` : ""}
    <button class="primary" id="backToGame">${intro ? "Начать · Перевод" : "Закрыть"}</button>`);
  if (byId("introSize")) {
    sizePicker(byId("introSize"));
    state.formatSeen = true;
    save();
  }
  byId("backToGame").onclick = () => dialog.close();
}

function newGame(old) {
  const ids = blocks[state.block].map((_, i) => i);
  return {
    order: [shuffle(ids), shuffle(ids), shuffle(ids)],
    previous: [...new Set([...(old?.previous ?? []), ...(old?.done ?? [])])],
    done: [],
    partial: [],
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
  if (!state.sound || !window.AudioContext) return;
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
  byId("sound").setAttribute("aria-pressed", state.sound);
  byId("sound").title = state.sound ? "Выключить звук" : "Включить звук";
}

// Keep each column's own shuffle, but show the same five IDs in every column.
// Completed words fill the first round first, even after a switch from ten.
// Half-finished chains take priority over words the learner hasn't touched.
function roundIds() {
  if (state.roundSize === 10) return game.order[0];
  const ids = [...new Set([...game.done, ...game.partial.slice().reverse(), ...game.order[0]])];
  return game.done.length < 5 ? ids.slice(0, 5) : ids.slice(5);
}

function sizePicker(container) {
  const unit = phrases ? "фраз" : "слов";
  container.className = "size-picker";
  container.setAttribute("role", "group");
  container.setAttribute("aria-label", "Количество " + unit + " за раунд");
  container.replaceChildren();
  for (const size of [5, 10]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `По ${size} ${unit}`;
    button.dataset.size = size;
    button.setAttribute("aria-pressed", size === state.roundSize);
    button.onclick = () => {
      if (state.roundSize === size) return;
      state.roundSize = size;
      state.formatSeen = true;
      save();
      document.querySelectorAll(".size-picker button").forEach(option => {
        option.setAttribute("aria-pressed", Number(option.dataset.size) === size);
      });
      renderRound();
    };
    container.append(button);
  }
}

function showTranslations() {
  const sentenceMode = state.mode === "sentence";
  const rows = game.order[1].filter(id => visibleIds.includes(id)).map(id => {
    const [word, , , sentence, description, info] = blocks[state.block][id];
    if (state.mode === "combination") {
      const combination = info.combination.replace("___", word);
      return `<li><b lang="en">${combination}</b><br>${info.meaning}</li>`;
    }
    const example = sentenceMode ? sentence.replace("___", word) : description;
    const translation = sentenceMode ? info.sentenceRu : info.descriptionRu;
    return `<li><b lang="en">${example[0].toUpperCase() + example.slice(1)}</b><br>${translation}</li>`;
  });
  showDialog("Переводы", `<ol class="examples">${rows.join("")}</ol>`);
  dialog.scrollTop = 0;
}

function createColumn(field, index) {
  const column = document.createElement("div");
  column.className = field === 1 ? "column middle" : "column";
  const lang = field === 2 ? "ru" : "en";
  const title = state.mode === "combination" ? (field === 5 ? "Сочетание" : "Слово")
    : state.mode === "description" ? (field === 4 ? "Описание" : "Слово")
    : state.mode === "sentence" ? (field === 3 ? "Предложение" : "Слово")
    : state.mode === "chain" ? ["Слово", "Синоним", "Перевод"][field]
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
    const row = blocks[state.block][id];
    const word = field === 5 ? row[5].combination : row[field];
    const label = document.createElement("span");
    const split = breakPoints.get(word);
    if (split) {
      label.append(word.slice(0, split), document.createElement("wbr"), word.slice(split));
    } else {
      label.textContent = word;
    }
    if (field === 3 || field === 5) {
      const [before, after] = word.split("___");
      const blank = document.createElement("strong");
      blank.textContent = "___";
      label.replaceChildren(before, blank, after);
    }
    card.append(label);
    card.classList.toggle("long", word.length > 10);
    if (index > 0) card.insertAdjacentHTML("beforeend", '<i class="pin left"></i>');
    if (index < (state.mode === "chain" ? 2 : 1)) card.insertAdjacentHTML("beforeend", '<i class="pin right"></i>');
    column.append(card);
    cards[id] = card;
  }
  board.append(column);
  return cards;
}

function openGame(restart = false) {
  dialog.close();
  document.body.classList.remove("home");
  byId("catalog").hidden = true;
  document.querySelector(".game").hidden = false;
  byId("heading").textContent = phrases ? categoryName(state.block) : lessons[state.block].title;
  updateMark(byId("learned"), state.block);
  byId("allBlocks").querySelector("span").textContent = phrases ? "Все блоки" : "Все уроки";
  byId("current").title = phrases ? "Выбрать блок" : "Выбрать урок";
  byId("prev").setAttribute("aria-label", phrases ? "Предыдущий блок" : "Предыдущий урок");
  byId("next").setAttribute("aria-label", phrases ? "Следующий блок" : "Следующий урок");
  if (phrases) state.phraseMode = state.mode;
  else {
    state.lastLesson = state.block;
    progress().mode = state.mode;
    progress().stage = state.mode;
    refreshSteps();
  }
  const key = gameKey(state.block);
  if (restart || !state.games[key]) state.games[key] = newGame(state.games[key]);
  game = state.games[key];
  save();
  byId("translations").hidden = !["sentence", "description", "combination"].includes(state.mode);
  byId("translations").textContent = state.mode === "combination" ? "Показать перевод" : "Показать переводы";
  byId("instruction").textContent = state.mode === "combination"
    ? "Соедини слово с подходящим словосочетанием."
    : state.mode === "description"
    ? "Подбери к каждому описанию слово или выражение."
    : state.mode === "sentence"
    ? "Соедини слово с предложением, где оно пропущено."
    : state.mode === "chain"
    ? "Соедини слово с синонимом, а затем с переводом."
    : "Соедини русские слова с их переводом на английский.";
  byId("pairs").setAttribute("aria-pressed", state.mode === "pair");
  byId("sentences").setAttribute("aria-pressed", state.mode === "sentence");
  byId("descriptions").setAttribute("aria-pressed", state.mode === "description");
  byId("combinations").setAttribute("aria-pressed", state.mode === "combination");
  board.classList.toggle("combination", state.mode === "combination");
  board.classList.toggle("description", state.mode === "description" || state.mode === "combination");
  board.classList.toggle("sentence", ["sentence", "description", "combination"].includes(state.mode));
  byId("triples").setAttribute("aria-pressed", state.mode === "chain");
  byId("current").innerHTML = `${phrases ? "Блок" : "Урок"} ${blockNumber(state.block)} <span>из ${blocks.length}</span>`;
  byId("prev").disabled = state.block === 0;
  byId("next").disabled = state.block === blockOrder.at(-1);
  board.classList.toggle("triple", state.mode === "chain");
  sizePicker(byId("roundSize"));
  renderRound();
}

function renderRound() {
  selected = null;
  drag = null;
  clearFeedback();
  visibleIds = roundIds();
  board.classList.toggle("five", state.roundSize === 5);
  byId("roundLabel").textContent = state.roundSize === 5
    ? `Раунд ${game.done.length < 5 ? 1 : 2} из 2`
    : "Один раунд";
  board.replaceChildren(lines);
  const fields = {pair: [2, 0], chain: [0, 1, 2], sentence: [0, 3], description: [0, 4], combination: [0, 5]};
  columns = fields[state.mode].map(createColumn);
  const pending = game.partial.filter(id => visibleIds.includes(id));
  if (pending.length) selected = columns[1][pending.at(-1)];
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
  for (const id of [...game.done, ...game.partial]) {
    if (!visibleIds.includes(id)) continue;
    const partial = game.partial.includes(id);
    const end = partial ? 1 : columns.length - 1;
    for (let i = 0; i < end; i++) {
      const startPoint = point(columns[i][id], "right", rect);
      const endPoint = point(columns[i + 1][id], "left", rect);
      curve(startPoint, endPoint, partial ? "pending" : "", id);
    }
  }
}

function update() {
  byId("mastery").textContent = `Закреплено ${mastered(state.block)}/10`;
  if (state.mode === "combination" || state.mode === "sentence") {
    for (const id of visibleIds) {
      if (!game.done.includes(id)) continue;
      const [word, , , sentence] = blocks[state.block][id];
      const capitalize = state.mode === "sentence" && /(^|[.!?] )___/.test(sentence);
      columns[1][id].querySelector("strong").textContent = capitalize
        ? word[0].toUpperCase() + word.slice(1) : word;
    }
  }
  const count = game.done.length;
  byId("count").innerHTML = `${count} <span>/ 10</span>`;
  [...meter.children].forEach((bar, i) => bar.classList.toggle("filled", i < count));
  columns.forEach((cards, index) => {
    cards.forEach((card, id) => {
      card.classList.toggle("done", game.done.includes(id));
      card.classList.toggle("connected", index < 2 && game.partial.includes(id));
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
  if (!phrases) {
    progress().stage = state.mode;
    progress().mode = state.mode;
  }
  const id = Number(selected.dataset.id);
  if (Number(target.dataset.id) !== id) {
    game.mistakes++;
    save();
    notify(target, "Попробуй ещё раз", true);
    playTone(false);
    return;
  }
  playTone(true);
  const partial = state.mode === "chain" && target.dataset.column === "1";
  if (partial) {
    game.partial.push(id);
    selected = target;
  } else {
    game.partial = game.partial.filter(item => item !== id);
    game.done.push(id);
    selected = null;
  }
  save();
  if (!partial && state.roundSize === 5 && game.done.length === 5) {
    const keyboard = target.matches(":focus-visible");
    renderRound();
    if (keyboard) board.querySelector(".card").focus({preventScroll: true});
    document.querySelector(".study").scrollIntoView({block: "nearest"});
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
  const column = Number(card.dataset.column);
  if (card.classList.contains("done")) return;
  if (card.classList.contains("connected")) {
    selected = columns[1][card.dataset.id];
  } else if (card === selected) {
    selected = null;
  } else if (state.mode !== "chain") {
    if (selected && selected.dataset.column !== card.dataset.column) return match(card);
    selected = card;
  } else if (column === 0) {
    selected = card;
  } else if (selected && column === Number(selected.dataset.column) + 1) {
    return match(card);
  } else {
    notify(card, selected?.dataset.column === "0" ? "Сначала выбери синоним" : "Начни со слова слева");
    return;
  }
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
  if (state.mode === "chain" && card.dataset.column !== "0" && !card.classList.contains("connected")) return;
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
  const side = state.mode !== "chain" && selected.dataset.column === "1" ? "left" : "right";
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
  if (event.key === "Escape" && !document.querySelector("dialog[open]") && byId("catalog").hidden) {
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
  location.hash = (phrases ? "phrases-" : "block-") + (index + 1);
}

function updateMark(button, index) {
  const learned = learnedIds.includes(index);
  button.setAttribute("aria-pressed", learned);
  button.title = learned ? "Вернуть в изучение" : "Отметить как выученный";
  button.setAttribute("aria-label", button.title + (phrases ? " — блок " : " — урок ") + blockNumber(index));
  button.innerHTML = '<i aria-hidden="true">✓</i><span>Выучено</span>';
  button.onclick = () => {
    if (learned) learnedIds.splice(learnedIds.indexOf(index), 1);
    else learnedIds.push(index);
    save();
    if (byId("catalog").hidden) {
      updateMark(button, index);
    } else {
      renderCatalog();
      byId("tiles").querySelector(`[data-index="${index}"] .mark`)?.focus({preventScroll: true});
    }
  };
}

function progress() {
  return state.lessons[state.block] ??= {};
}

function refreshSteps() {
  const current = progress();
  byId("read").textContent = "История" + (current.read ? " ✓" : "");
  byId("talk").textContent = "Диалог" + (current.dialogueDone ? " ✓" : "");
  byId("test").textContent = "Испытание" + (current.examPassed ? " ✓" : "");
}

function summary(index) {
  const record = state.lessons[index] ?? {};
  const stage = record.stage ?? "pair";
  const total = stage === "dialogue" ? lessons[index].dialogue.length : 10;
  let count = state.games[gameKey(index, stage)]?.done.length ?? 0;
  if (stage === "dialogue") count = record.turn ?? 0;
  if (stage === "exam") count = record.exam?.done.length ?? 0;
  const label = stages[stage] + (stage === "story" ? "" : ` · ${count} из ${total}`);
  // Reading and conversation have no individual word score.
  if (stage === "story" || stage === "dialogue") count = mastered(index);
  return {label, count: learnedIds.includes(index) ? 10 : count};
}

function illustrate(element, index) {
  element.style.setProperty("--x", (index % 4) * 100 / 3 + "%");
  element.style.setProperty("--y", index >= 4 ? "100%" : "0%");
}

function renderResume() {
  const index = state.lastLesson ?? 0;
  const resume = byId("resume");
  const returning = state.lastLesson != null;
  resume.querySelector("b").textContent = returning ? "С возвращением!" : "Начнём знакомство?";
  resume.querySelector("strong").textContent = lessons[index].title;
  resume.querySelector(".welcome span").textContent = returning ? summary(index).label : "Урок 01 · 10 слов";
  resume.querySelector(".cta").textContent = returning ? "Продолжить" : "Начать";
  resume.onclick = () => switchBlock(index);
}

function lessonTile(index, tile) {
  const {quote, title} = lessons[index];
  const {count} = summary(index);
  tile.innerHTML = `
    <button class="openBlock" data-block="${index}">
      <span class="art"></span>
      <span class="caption">
        <strong lang="en">${quote}</strong>
        <span>${String(index + 1).padStart(2, "0")} · ${title}</span>
        <span class="tile-progress" title="Слова на текущем этапе">
          <span class="track"><span style="width:${count * 10}%"></span></span>${count}/10
        </span>
      </span>
      <svg class="icon" aria-hidden="true"><use href="#chevron"/></svg>
    </button>
    <button class="mark"></button>`;
  illustrate(tile.querySelector(".art"), index);
}

function renderCatalog() {
  const total = blocks.length;
  const learned = learnedIds.length;
  if (phrases) {
    byId("instruction").textContent = `${total} блоков по 10 выражений · Выучено ${learned} из ${total}`;
  } else {
    byId("instruction").textContent = `Пройдено ${learned} из ${total}`;
    renderResume();
  }
  const query = search.value.trim().toLowerCase().replaceAll("ё", "е");
  document.querySelectorAll("[data-filter]").forEach(button => {
    const key = button.dataset.filter;
    button.setAttribute("aria-pressed", filter === key);
  });
  const tiles = byId("tiles");
  tiles.replaceChildren();
  let section;
  blockOrder.forEach(index => {
    const block = blocks[index];
    const done = learnedIds.includes(index);
    if (filter !== "all" && (filter === "learned") !== done) return;
    if (query && !block.some(row => row.slice(0, 3).some(value =>
      value.toLowerCase().replaceAll("ё", "е").includes(query)))) return;
    const category = phrases ? categoryName(index) : null;
    if (phrases && category !== section) {
      section = category;
      const heading = document.createElement("h2");
      heading.textContent = category;
      tiles.append(heading);
    }
    const count = phrases ? mastered(index) : 0;
    const tile = document.createElement("article");
    tile.className = "tile";
    tile.dataset.index = index;
    if (!phrases) lessonTile(index, tile);
    else tile.innerHTML = `
      <button class="openBlock" data-block="${index}">
        <strong>Блок ${blockNumber(index)}<svg class="icon" aria-hidden="true"><use href="#chevron"/></svg></strong>
        <span class="sample" lang="en">${block.slice(0, 3).map(row => row[0]).join(" · ")}</span>
        <span class="tile-progress">
          <span class="track${count === 10 ? " complete" : ""}" aria-hidden="true"><span style="width:${count * 10}%"></span></span>
          Закреплено ${count}/10
        </span>
      </button>
      <div class="tile-actions">
        <button class="lookup"><svg class="icon" aria-hidden="true"><use href="#book"/></svg>Таблица слов</button>
      </div>
      <button class="mark"></button>`;
    tile.querySelector(".openBlock").onclick = () => switchBlock(index);
    if (phrases) tile.querySelector(".lookup").onclick = () => vocabulary(index);
    updateMark(tile.querySelector(".mark"), index);
    tiles.append(tile);
  });
  byId("empty").hidden = tiles.childElementCount > 0;
  byId("empty").textContent = query ? "Совпадений нет. Измени запрос или фильтр." :
    !phrases ? (filter === "learned" ? "Нажми на кружок в карточке, чтобы отметить урок выученным." : "Все уроки выучены!") :
    filter === "learned"
    ? "Чтобы добавить сюда блок, нажми «Выучено» на его карточке."
    : "Все блоки выучены! Сними отметку, чтобы вернуть блок в изучение.";
}

function listBlocks() {
  location.hash = phrases ? "phrases" : "";
}

search.oninput = renderCatalog;
byId("find").onclick = () => {
  const open = document.body.classList.toggle("searching");
  byId("find").setAttribute("aria-expanded", open);
  if (open) search.focus();
  else {
    search.value = "";
    renderCatalog();
  }
};
byId("menu").onclick = () => {
  const open = document.body.classList.toggle("menu-open");
  byId("menu").setAttribute("aria-expanded", open);
};
document.addEventListener("click", event => {
  if (!event.target.closest("#menu") && document.body.classList.contains("menu-open")) byId("menu").click();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && document.body.classList.contains("menu-open")) byId("menu").click();
});

function showPage() {
  dialog.close();
  byId("story").close();
  const nextPhrases = /^#phrases(-[0-9]+)?$/.test(location.hash);
  if (nextPhrases !== phrases) {
    search.value = "";
    catalogScroll = 0;
    filter = "all";
  }
  phrases = nextPhrases;
  blocks = phrases ? phraseBlocks : lessonWords;
  blockOrder = phrases ? phraseGroups.flat() : blocks.map((_, index) => index);
  learnedIds = phrases ? state.learnedPhrases : state.learnedLessons;
  document.body.classList.toggle("phrases", phrases);
  byId("wordsPage").setAttribute("aria-current", phrases ? "false" : "page");
  byId("phrasesPage").setAttribute("aria-current", phrases ? "page" : "false");
  const match = location.hash.match(/^#(?:block|phrases)-([0-9]+)$/);
  const index = match ? Number(match[1]) - 1 : -1;
  if (blocks[index]) {
    state.block = index;
    const record = state.lessons[index];
    const resume = record?.stage;
    state.mode = phrases ? state.phraseMode ?? "pair" : record?.mode ?? "pair";
    openGame();
    if (!phrases) {
      if (resume === "story" || resume === "dialogue") openStory(resume === "dialogue");
      else if (resume === "exam") openExam();
      else if (!record && !game.done.length) vocabulary(index, true);
    }
    window.scrollTo(0, 0);
  } else {
    document.body.classList.add("home");
    byId("heading").textContent = phrases ? "Связки и фразы" : "Мои уроки";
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
    renderCatalog();
  };
});

function retry() {
  openGame(true);
  window.scrollTo(0, 0);
}

function finish() {
  if (!phrases) {
    const order = Object.keys(stages);
    const next = order[order.indexOf(state.mode) + 1];
    progress().stage = next;
    if (next in modes) progress().mode = next;
    save();
    showDialog("Упражнение пройдено!", `
      <p>${modes[state.mode]} · 10 из 10. Ошибок — ${game.mistakes}.</p>
      <button class="primary" id="advance">Дальше · ${stages[next]}</button>
      <button class="secondary" id="retry">Повторить упражнение</button>`);
    byId("retry").onclick = retry;
    byId("advance").onclick = () => {
      dialog.close();
      if (next === "story") openStory();
      else changeMode(next);
      window.scrollTo(0, 0);
    };
    return;
  }
  const last = state.block === blockOrder.at(-1);
  showDialog("Упражнение пройдено!", `
    <p>Все 10 ${state.mode === "chain" ? "цепочек" : "пар"} собраны. Ошибок — ${game.mistakes}.</p>
    <p>Закреплено слов — ${mastered(state.block)} из 10. Для закрепления пройди перевод, синонимы и предложения.</p>
    <button class="secondary" id="review">Таблица слов</button>
    <button class="primary" id="advance">${last ? "Все блоки" : "Следующий блок"}</button>
    <button class="secondary" id="retry">Повторить блок</button>`);
  byId("review").onclick = () => vocabulary(state.block);
  byId("advance").onclick = last ? listBlocks : () => switchBlock(blockOrder[blockNumber(state.block)]);
  byId("retry").onclick = retry;
}

function changeMode(mode) {
  if (state.mode === mode && (phrases || (game.done.length < 10 && progress().stage === mode))) return;
  state.mode = mode;
  openGame();
  if (!phrases && game.done.length === 10) finish();
}

byId("translations").onclick = showTranslations;
byId("combinations").onclick = () => changeMode("combination");
byId("descriptions").onclick = () => changeMode("description");
byId("sentences").onclick = () => changeMode("sentence");
byId("vocabulary").onclick = () => vocabulary(state.block);
byId("pairs").onclick = () => changeMode("pair");
byId("triples").onclick = () => changeMode("chain");
byId("current").onclick = byId("allBlocks").onclick = listBlocks;
byId("prev").onclick = () => switchBlock(blockOrder[blockNumber(state.block) - 2]);
byId("next").onclick = () => switchBlock(blockOrder[blockNumber(state.block)]);
byId("repeat").onclick = () => {
  if ((!game.done.length && !game.partial.length) || game.done.length === 10) return retry();
  showDialog("Начать заново?", `
    <p>Слова перемешаются, а прогресс в текущем режиме сбросится.</p>
    <button class="primary" id="retry">Начать заново</button>
    <button class="secondary" id="cancel">Отмена</button>`);
  byId("retry").onclick = retry;
  byId("cancel").onclick = () => dialog.close();
};
byId("sound").onclick = () => {
  state.sound = !state.sound;
  showSound();
  save();
  if (state.sound) playTone(true);
};
byId("dismiss").onclick = () => dialog.close();
byId("helpButton").onclick = () => showDialog("Как играть", `
  <p>Открой урок, изучи таблицу и пройди пять упражнений. Затем прочитай историю, разыграй диалог и напиши слова по памяти. Переключаться между этапами можно в любой момент.</p>
  <p>Полоса урока показывает результат текущего упражнения, а во время истории и диалога — число закреплённых слов. Кружок на карточке меняет отметку «Выучено». Испытание ставит её автоматически, когда ты напишешь все 10 слов.</p>
  <p><b>По 5 или по 10 слов.</b> Выбери над карточками два раунда по пять слов или один раунд из десяти. После первой пятёрки автоматически появится вторая. При смене формата готовые пары и начатые цепочки сохранятся.</p>
  <p><b>Перевод.</b> Нажми на русское слово и на его английский перевод. Можно и наоборот.</p>
  <p><b>Синонимы.</b> Выбирай слева направо. Найди синоним английского слова, затем выбери русский перевод. Чтобы вернуться к начатой цепочке, нажми на её синоним.</p>
  <p><b>Предложения.</b> Подбери слово для пропуска. При верном ответе оно появится в предложении.</p>
  <p><b>По описанию.</b> Прочитай подсказку справа и соедини её со словом слева. Для связок определи, в какой ситуации используют выражение. Это дополнительный режим.</p>
  <p><b>Словосочетания.</b> Подбери пропущенное слово. Кнопка «Показать перевод» откроет сочетания текущего раунда с переводами.</p>
  <p><b>Закрепление.</b> Ответь верно в переводе, синонимах и предложениях для каждого слова. Галочки в таблице сохраняются при повторении. Счётчики упражнений показывают текущую попытку.</p>
  <p>Можно перетаскивать линии между словами. На телефоне тяни за кружок. Для игры с клавиатуры используй Tab и Enter.</p>
  <p>Верные связи станут зелёными. Нажми на готовую пару, чтобы увидеть её линию.</p>
  <p>В каждом уроке 10 слов. Прогресс сохраняется в этом браузере отдельно для каждого режима.</p>`);

showSound();
history.scrollRestoration = "manual";
window.addEventListener("hashchange", showPage);
showPage();
new ResizeObserver(() => {
  if (byId("catalog").hidden) drawLines();
}).observe(board);

byId("read").onclick = () => openStory();
byId("talk").onclick = () => openStory(true);
byId("test").onclick = () => openExam();

function openExam(restart = false) {
  const record = progress();
  const rows = blocks[state.block];
  record.stage = "exam";
  if (restart || !record.exam) {
    record.exam = { queue: shuffle(rows.map((_, id) => id)), done: [], missed: [] };
  }
  const {queue, done, missed} = record.exam;

  function question() {
    save();
    const id = queue[0];
    const [word, , translation, sentence] = rows[id];
    showDialog("Итоговое испытание", `
      <p class="story-step">Вспомни слово · ${done.length} из 10</p>
      <form id="recall" autocomplete="off">
        <label for="answer">${translation}</label>
        <p lang="en">${sentence}</p>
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
        if (!learnedIds.includes(state.block)) learnedIds.push(state.block);
        updateMark(byId("learned"), state.block);
        refreshSteps();
        save();
        return result();
      }
      save();
      showDialog(correct ? "Верно!" : "Попробуем ещё раз", `
        <p><b lang="en">${word}</b> — ${translation}</p>
        <p lang="en">${sentence.replace("___", word)}</p>
        <p>${correct ? `Готово · ${done.length} из 10` : "Это слово встретится ещё раз."}</p>
        <button class="primary" id="continueExam">Дальше</button>`);
      byId("continueExam").onclick = question;
      byId("continueExam").focus();
    }
    byId("recall").onsubmit = event => {
      event.preventDefault();
      if (input.value.trim()) answer(input.value.trim().toLowerCase() === word);
    };
    byId("recall").querySelector(".secondary").onclick = () => answer(false);
  }

  function result() {
    const last = state.block === lessons.length - 1;
    showDialog("Испытание пройдено!", `
      <p>Все 10 слов написаны верно. С первой попытки — ${10 - missed.length} из 10.</p>
      ${missed.length ? `<p>Стоит повторить · ${missed.map(id => rows[id][0]).join(", ")}</p>` : ""}
      <button class="primary" id="continueExam">${last ? "Мои уроки" : "Следующий урок"}</button>
      <button class="secondary" id="retry">Пройти ещё раз</button>`);
    byId("continueExam").onclick = last ? listBlocks : () => switchBlock(state.block + 1);
    byId("retry").onclick = () => openExam(true);
  }

  if (queue.length) question();
  else result();
}
