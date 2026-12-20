const byId = id => document.getElementById(id);
const board = byId("board");
const lines = byId("lines");
const dialog = document.querySelector("dialog");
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
state.learned ??= [];
state.learnedPhrases ??= [];
let blocks = wordBlocks;
let phrases = false;
let blockOrder = wordBlocks.map((_, index) => index);

function categoryName(index) {
  return phraseSections[phraseGroups.findIndex(group => group.includes(index))];
}

function blockNumber(index) {
  return blockOrder.indexOf(index) + 1;
}
let learnedIds = state.learned;
state.mode ??= state.triple ? "chain" : "pair";
delete state.triple;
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
  return (phrases ? "phrase-" : "") + mode + "-" + index;
}

function passed(index, mode, id) {
  const attempt = state.games[gameKey(index, mode)];
  return attempt?.done.includes(id) || attempt?.previous?.includes(id);
}

function mastered(index) {
  return blocks[index].filter((_, id) => coreModes.every(mode => passed(index, mode, id))).length;
}

function vocabulary(index) {
  const rows = blocks[index].map(([word, synonym, translation], id) => {
    const marks = [...coreModes, "description", "combination"].map(mode => passed(index, mode, id)
      ? '<td class="passed" aria-label="Пройдено">✓</td>'
      : '<td aria-label="Осталось пройти">—</td>');
    return `<tr><th scope="row" lang="en">${word}<small lang="ru" class="sound">${blocks[index][id][5].sound}</small></th><td>${translation}</td>
      <td lang="en">${synonym}</td>${marks.join("")}</tr>`;
  });
  showDialog(`Блок ${blockNumber(index)} · ${phrases ? "Выражения" : "Слова"}`, `
    <p>Закреплено ${mastered(index)} из 10. Для закрепления собери галочки П, С и Ф. О и К — дополнительные тренировки. Под словом дано примерное произношение кириллицей.</p>
    <table><thead><tr><th>Слово</th><th>Перевод</th><th>Синоним</th>
    <th>П</th><th>С</th><th>Ф</th><th>О</th><th>К</th></tr></thead><tbody>${rows.join("")}</tbody></table>
    <p>П — перевод · С — синонимы · Ф — предложения · О — по описанию · К — словосочетания</p>
    <p>Повторение сохраняет галочки. Отметку «Выучено» для всего блока ты ставишь и снимаешь самостоятельно.</p>
    <button class="primary" id="backToGame">Закрыть</button>`);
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

// Keep spaces and punctuation visible. Reveal a prefix only to break ties.
function wordMask(block, answer) {
  const shape = word => word.replace(/[a-z]/gi, "•");
  const pattern = shape(answer);
  const similar = block.map(row => row[0]).filter(word => word !== answer && shape(word) === pattern);
  let prefix = 0;
  while (similar.some(word => word.startsWith(answer.slice(0, prefix)))) prefix++;
  return answer.slice(0, prefix) + pattern.slice(prefix);
}

function showTranslations() {
  const sentenceMode = state.mode === "sentence";
  const rows = game.order[1].map(id => {
    const [word, , , sentence, description, info] = blocks[state.block][id];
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
      blank.textContent = field === 5 ? wordMask(blocks[state.block], row[0]) : "___";
      label.replaceChildren(before, blank, after);
      if (field === 5) {
        const hint = document.createElement("small");
        hint.lang = "ru";
        hint.textContent = row[5].meaning;
        label.append(hint);
      }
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
  selected = null;
  drag = null;
  clearFeedback();
  document.body.classList.remove("home");
  byId("catalog").hidden = true;
  document.querySelector(".game").hidden = false;
  byId("heading").textContent = phrases ? categoryName(state.block) : "Соедини пары";
  updateMark(byId("learned"), state.block);
  const key = gameKey(state.block);
  if (restart || !state.games[key]) state.games[key] = newGame(state.games[key]);
  game = state.games[key];
  save();
  byId("translations").hidden = !["sentence", "description"].includes(state.mode);
  byId("instruction").textContent = state.mode === "combination"
    ? "Подбери слово по переводу. Каждая точка — одна буква."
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
  byId("current").innerHTML = `Блок ${blockNumber(state.block)} <span>из ${blocks.length}</span>`;
  byId("prev").disabled = state.block === 0;
  byId("next").disabled = state.block === blockOrder.at(-1);
  board.classList.toggle("triple", state.mode === "chain");
  board.replaceChildren(lines);
  const fields = {pair: [2, 0], chain: [0, 1, 2], sentence: [0, 3], description: [0, 4], combination: [0, 5]};
  columns = fields[state.mode].map(createColumn);
  if (game.partial.length) selected = columns[1][game.partial.at(-1)];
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
  if (state.mode === "combination") {
    for (const id of game.done) {
      columns[1][id].querySelector("strong").textContent = blocks[state.block][id][0];
    }
  }
  if (state.mode === "sentence") {
    for (const id of game.done) {
      const [word, , , sentence] = blocks[state.block][id];
      columns[1][id].querySelector("strong").textContent = /(^|[.!?] )___/.test(sentence)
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
  const id = Number(selected.dataset.id);
  if (Number(target.dataset.id) !== id) {
    game.mistakes++;
    save();
    notify(target, "Попробуй ещё раз", true);
    playTone(false);
    return;
  }
  playTone(true);
  if (state.mode === "chain" && target.dataset.column === "1") {
    game.partial.push(id);
    selected = target;
  } else {
    game.partial = game.partial.filter(item => item !== id);
    game.done.push(id);
    selected = null;
  }
  save();
  update();
  if (game.done.length === 10) finish();
}

function choose(card) {
  clearFeedback();
  highlight(card);
  const column = Number(card.dataset.column);
  if (card.classList.contains("done")) return;
  if (card === selected) {
    selected = null;
  } else if (state.mode !== "chain") {
    if (selected && selected.dataset.column !== card.dataset.column) return match(card);
    selected = card;
  } else if (card.classList.contains("connected")) {
    selected = columns[1][card.dataset.id];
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
    if (selected !== drag.card) choose(drag.card);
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
  if (event.key === "Escape" && !dialog.open && byId("catalog").hidden) {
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
}

function switchBlock(index) {
  if (!byId("catalog").hidden) catalogScroll = window.scrollY;
  location.hash = (phrases ? "phrases-" : "block-") + (index + 1);
}

function updateMark(button, index) {
  const learned = learnedIds.includes(index);
  button.setAttribute("aria-pressed", learned);
  button.title = learned ? "Вернуть в изучение" : "Отметить как выученный";
  button.setAttribute("aria-label", button.title + " — блок " + blockNumber(index));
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

function renderCatalog() {
  const total = blocks.length;
  const learned = learnedIds.length;
  byId("instruction").textContent = `${total} блоков по 10 ${phrases ? "выражений" : "слов"} · Выучено ${learned} из ${total}`;
  const counts = {all: total, learning: total - learned, learned};
  document.querySelectorAll("[data-filter]").forEach(button => {
    const key = button.dataset.filter;
    button.setAttribute("aria-pressed", filter === key);
    button.innerHTML = `${button.firstChild.textContent}<span>${counts[key]}</span>`;
  });
  const tiles = byId("tiles");
  tiles.replaceChildren();
  let section;
  blockOrder.forEach(index => {
    const block = blocks[index];
    const done = learnedIds.includes(index);
    if (filter !== "all" && (filter === "learned") !== done) return;
    const category = categoryName(index);
    if (phrases && category !== section) {
      section = category;
      const heading = document.createElement("h2");
      heading.textContent = category;
      tiles.append(heading);
    }
    const pairs = state.games[gameKey(index, "pair")]?.done.length ?? 0;
    const chains = state.games[gameKey(index, "chain")]?.done.length ?? 0;
    const combinations = state.games[gameKey(index, "combination")]?.done.length ?? 0;
    const descriptions = state.games[gameKey(index, "description")]?.done.length ?? 0;
    const sentences = state.games[gameKey(index, "sentence")]?.done.length ?? 0;
    const tile = document.createElement("article");
    tile.className = "tile";
    tile.dataset.index = index;
    tile.innerHTML = `
      <button class="openBlock" data-block="${index}">
        <strong>Блок ${blockNumber(index)}</strong>
        <span class="sample" lang="en">${block.slice(0, 3).map(row => row[0]).join(" · ")}</span>
        <span class="results">
          <span>Перевод <b>${pairs}/10</b></span>
          <span>Синонимы <b>${chains}/10</b></span>
          <span>Предложения <b>${sentences}/10</b></span>
          <span>По описанию <b>${descriptions}/10</b></span>
          <span>Словосочетания <b>${combinations}/10</b></span>
        </span>
      </button>
      <button class="lookup">Таблица слов</button>
      <small>Закреплено ${mastered(index)}/10</small>
      <button class="mark"></button>`;
    tile.querySelector(".openBlock").onclick = () => switchBlock(index);
    tile.querySelector(".lookup").onclick = () => vocabulary(index);
    updateMark(tile.querySelector(".mark"), index);
    tiles.append(tile);
  });
  byId("empty").hidden = tiles.childElementCount > 0;
  byId("empty").textContent = filter === "learned"
    ? "Чтобы добавить сюда блок, нажми «Выучено» на его карточке."
    : "Все блоки выучены! Сними отметку, чтобы вернуть блок в изучение.";
}

function listBlocks() {
  location.hash = phrases ? "phrases" : "";
}

function showPage() {
  dialog.close();
  const nextPhrases = /^#phrases(-[0-9]+)?$/.test(location.hash);
  if (nextPhrases !== phrases) {
    catalogScroll = 0;
    filter = "all";
  }
  phrases = nextPhrases;
  blocks = phrases ? phraseBlocks : wordBlocks;
  blockOrder = phrases ? phraseGroups.flat() : blocks.map((_, index) => index);
  learnedIds = phrases ? state.learnedPhrases : state.learned;
  document.body.classList.toggle("phrases", phrases);
  byId("wordsPage").setAttribute("aria-current", phrases ? "false" : "page");
  byId("phrasesPage").setAttribute("aria-current", phrases ? "page" : "false");
  const match = location.hash.match(/^#(?:block|phrases)-([0-9]+)$/);
  const index = match ? Number(match[1]) - 1 : -1;
  if (blocks[index]) {
    state.block = index;
    openGame();
    window.scrollTo(0, 0);
  } else {
    document.body.classList.add("home");
    byId("heading").textContent = phrases ? "Связки и фразы" : "Блоки слов";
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
  if (state.mode === mode) return;
  state.mode = mode;
  openGame();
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
    <p>Слова перемешаются, а прогресс этого блока в текущем режиме сбросится.</p>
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
  <p>Выбери блок на главном экране. Нажми «Выучено», чтобы поставить отметку, и ещё раз, чтобы вернуть блок в изучение.</p>
  <p><b>Перевод.</b> Нажми на русское слово и на его английский перевод. Можно и наоборот.</p>
  <p><b>Синонимы.</b> Выбирай слева направо. Найди синоним английского слова, затем выбери русский перевод. Чтобы вернуться к начатой цепочке, нажми на её синоним.</p>
  <p><b>Предложения.</b> Подбери слово для пропуска. При верном ответе оно появится в предложении.</p>
  <p><b>По описанию.</b> Прочитай подсказку справа и соедини её со словом слева. Для связок определи, в какой ситуации используют выражение. Это дополнительный режим.</p>
  <p><b>Словосочетания.</b> Соедини слово с пропуском, учитывая русский перевод. Точки обозначают буквы. Если подходит несколько слов одной длины, открываются первые буквы.</p>
  <p><b>Закрепление.</b> Ответь верно в переводе, синонимах и предложениях для каждого слова. Галочки в таблице сохраняются при повторении. Счётчики упражнений показывают текущую попытку.</p>
  <p>Можно перетаскивать линии между словами. На телефоне тяни за кружок. Для игры с клавиатуры используй Tab и Enter.</p>
  <p>Верные связи станут зелёными. Нажми на готовую пару, чтобы увидеть её линию.</p>
  <p>В каждом блоке 10 слов. Прогресс сохраняется в этом браузере отдельно для каждого режима.</p>`);

showSound();
history.scrollRestoration = "manual";
window.addEventListener("hashchange", showPage);
showPage();
new ResizeObserver(() => {
  if (byId("catalog").hidden) drawLines();
}).observe(board);
