// Coordinates in nouns.webp. Use the same English keys as the course and its saved word lists.
const nounArt = {
  parcel: [22, 41, 261, 236], bakery: [298, 24, 257, 260], lightning: [562, 25, 266, 259],
  luggage: [843, 20, 239, 265], carpet: [1086, 44, 297, 240], postman: [33, 291, 257, 284],
  bandage: [298, 318, 258, 245], cotton: [560, 296, 259, 274], pipe: [834, 304, 254, 265],
  curtain: [1101, 310, 280, 254], carriage: [16, 601, 282, 212], clinic: [301, 583, 251, 225],
  rubbish: [555, 580, 263, 237], queue: [822, 576, 269, 234], signature: [1099, 574, 284, 255],
  discount: [23, 822, 222, 286], choir: [268, 833, 289, 273], librarian: [560, 835, 252, 268],
  reception: [814, 838, 289, 267], crop: [1104, 841, 287, 257],
};

const gamePacks = {
  mixed: {name: "Все вперемешку", words: Object.keys(nounArt), icon: "shuffle"},
  city: {
    name: "В городе",
    words: ["carriage", "parcel", "queue", "bakery", "discount", "postman", "librarian", "luggage", "reception", "clinic"],
    picture: "bakery",
  },
  daily: {
    name: "Повседневная жизнь",
    words: ["lightning", "bandage", "carpet", "signature", "cotton", "pipe", "rubbish", "crop", "choir", "curtain"],
    picture: "crop",
  },
};

const miniModes = {
  pictures: {name: "Найди картинку", description: "Выбери одну из девяти картинок к английскому слову."},
  spelling: {name: "Назови предмет", description: "Посмотри на картинку и напиши слово по-английски."},
};

// The first nine slots are visible at the start. A target must already be on the
// board one turn before it is asked, so a newly arrived picture is never a clue.
function pictureDeck(plan, pool) {
  const available = shuffle(pool);
  if (available.length < 10) {
    const others = gamePacks.mixed.words.filter(word => !available.includes(word));
    available.push(...shuffle(others).slice(0, 10 - available.length));
  }
  const slots = available.map((_, i) => i);
  const deck = [];
  plan.forEach((word, i) => {
    const count = slots.filter(slot => slot <= Math.max(8, i + 7)).length;
    const [slot] = slots.splice(Math.floor(Math.random() * count), 1);
    deck[slot] = word;
  });
  const fillers = available.filter(word => !plan.includes(word));
  for (const slot of slots) deck[slot] = fillers.pop();
  return {board: deck.slice(0, 9), reserve: deck.slice(9)};
}

function setupMiniGames() {
  const data = state.miniGames ??= {selection: "mixed", custom: [], records: {}};
  const packs = {...gamePacks, custom: {name: "Мой набор", icon: "edit", words: data.custom}};
  const words = new Map(lessonWords.flat().map(row => [row[0], {ru: row[2], sound: row[5].sound}]));
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const selected = () => packs[data.selection];
  const roundSize = () => Math.min(10, selected().words.length);
  let mode, record, round, timer;
  const target = () => round.plan[round.done.length];
  const finished = () => round.done.length === round.plan.length;
  const clean = () => !round.clue && !round.wrong.length;
  const score = attempt => attempt.done.filter(answer => answer.clean).length;
  byId("arcade").querySelector(".gameMascot").src = document.querySelector(".buddy").src;

  function picture(word) {
    const rect = nounArt[word];
    const [, , w, h] = rect;
    return `<svg class="pic" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <svg width="${w}" height="${h}" viewBox="${rect.join(" ")}" overflow="hidden"><use href="#nounsheet"/></svg>
    </svg>`;
  }

  function recordFor(gameMode) {
    // Switching sets, even between two custom lists, must not discard an unfinished round.
    const key = gameMode + ":" + (data.selection === "custom" ? data.custom.join(",") : data.selection);
    return data.records[key] ??= {best: 0, rounds: 0, remaining: [], weak: []};
  }

  function selectPack(id) {
    data.selection = id;
    renderMenu();
    save();
  }

  function wordCard(word) {
    const item = words.get(word);
    return `${picture(word)}<div><strong lang="en">${word}</strong><small>${item.sound}</small><span>${item.ru}</span></div>`;
  }

  function viewWords(edit) {
    const list = edit ? gamePacks.mixed.words : selected().words;
    const items = lessons.map((lesson, i) => {
      const entries = lesson.words.map(row => row[0]).filter(word => list.includes(word));
      if (!entries.length) return "";
      return `<h3>Урок ${i + 1} · ${lesson.title}</h3>
        <div class="packWords">${entries.map(word => edit ?
          `<label><input type="checkbox" value="${word}" ${data.custom.includes(word) ? "checked" : ""}>${wordCard(word)}</label>` :
          `<article>${wordCard(word)}</article>`).join("")}</div>`;
    }).join("");
    showDialog(edit ? "Мой набор" : selected().name, `
      ${edit ? "<p>Выбери от 1 до 10 слов. В игре с картинками пустые места займут другие варианты ответа.</p>" : ""}
      <div id="packList">${items}</div>
      <div class="packActions">${edit ? '<button class="secondary" id="clearPack">Очистить</button>' : ""}
        <button class="primary" id="acceptPack">Готово</button>
      </div>`);
    const accept = byId("acceptPack");
    if (!edit) {
      accept.onclick = () => dialog.close();
      return;
    }
    const boxes = [...byId("packList").querySelectorAll("input")];
    const checked = () => boxes.filter(box => box.checked);
    function update() {
      const count = checked().length;
      for (const box of boxes) box.disabled = count >= 10 && !box.checked;
      accept.disabled = count === 0;
      accept.textContent = `Выбрать · ${count} из 10`;
    }
    byId("packList").onchange = update;
    byId("clearPack").onclick = () => {
      for (const box of boxes) box.checked = false;
      update();
    };
    accept.onclick = () => {
      data.custom = checked().map(box => box.value).sort();
      packs.custom.words = data.custom;
      dialog.close();
      selectPack("custom");
      byId("viewWords").focus();
    };
    update();
  }

  function renderMenu() {
    const sets = byId("gameSets");
    sets.innerHTML = Object.entries(packs).map(([id, pack]) => `
      <button data-pack="${id}" aria-pressed="${id === data.selection}">
        <span class="packArt">${pack.icon ? icon(pack.icon) : picture(pack.picture)}</span>
        <span>${pack.name}<small>${pack.words.length ? wordCount(pack.words.length) : "Выбрать слова"}</small></span>
        ${icon("okay")}
      </button>`).join("");
    for (const button of sets.children) {
      const id = button.dataset.pack;
      button.onclick = () => {
        if (id === "custom" && (!data.custom.length || id === data.selection)) return viewWords(true);
        selectPack(id);
        sets.querySelector('[aria-pressed="true"]').focus({preventScroll: true});
      };
    }
    const edit = data.selection === "custom";
    byId("viewWords").textContent = edit ? "Изменить набор" : "Посмотреть слова";
    byId("viewWords").onclick = () => viewWords(edit);
    byId("roundInfo").textContent = wordCount(roundSize()) + " за раунд";
    byId("gameModes").innerHTML = Object.entries(miniModes).map(([id, game]) => {
      const stats = recordFor(id);
      const attempt = stats.round;
      const active = attempt && attempt.done.length < attempt.plan.length;
      const label = active ? `Продолжить · ${attempt.done.length} из ${attempt.plan.length}` : "Играть";
      const sample = selected().words;
      const example = sample.at(-1);
      const images = id === "pictures" ? `<div class="stack">${sample.slice(0, 3).map(word =>
        `<div>${picture(word)}</div>`).join("")}</div>` :
        `<div class="spellSample">${picture(example)}
          <span aria-hidden="true">${example[0]}${"<i></i>".repeat(example.length - 1)}</span></div>`;
      return `<article class="modeCard">
        <div class="modeArt">${images}</div>
        <h3>${game.name}</h3><p>${game.description}</p>
        <div class="gameFacts">Раундов · ${stats.rounds}<span>Рекорд · ${stats.best} / ${roundSize()}</span></div>
        <button data-play="${id}" class="primary">${label}</button>
        ${!active && stats.weak.length ? `<button data-review="${id}" class="reviewGame">Повторить сложные (${stats.weak.length})</button>` : ""}
      </article>`;
    }).join("");
    byId("gameModes").querySelectorAll("button").forEach(button => {
      button.onclick = () => {
        const id = button.dataset.play || button.dataset.review;
        const stats = recordFor(id);
        if (!stats.round || stats.round.done.length === stats.round.plan.length) {
          createRound(id, button.dataset.review ? stats.weak.slice(0, 10) : null);
        }
        location.hash = id + "-" + data.selection;
      };
    });
  }

  function createRound(id, subset = null, retry = !!subset) {
    const stats = recordFor(id);
    if (!subset && !stats.remaining.length) stats.remaining = shuffle(selected().words);
    const plan = subset ? shuffle(subset) : stats.remaining.splice(0, 10);
    stats.round = {
      plan, done: [], streak: 0, longest: 0, wrong: [], clue: false, retry,
      ...(id === "pictures" ? pictureDeck(plan, selected().words) : {}),
    };
    save();
    return stats.round;
  }

  function status() {
    const spelling = mode === "spelling";
    const word = target();
    byId("streakValue").textContent = round.streak;
    byId("playIndex").textContent = (round.retry ? "Повторение" : "Слово") +
      ` ${round.done.length + 1} из ${round.plan.length}`;
    byId("playTrack").innerHTML = round.plan.map((_, i) => {
      const result = round.done[i];
      const style = result ? (result.clean ? "passed" : "assist") : i === round.done.length ? "now" : "";
      return `<i class="${style}"></i>`;
    }).join("");
    byId("noun").textContent = spelling ? "Как по-английски?" : word;
    byId("noun").lang = spelling ? "ru" : "en";
    const hint = byId("showClue");
    hint.title = spelling ? "Показать первую букву и длину слова" : "Показать перевод слова";
    hint.setAttribute("aria-label", hint.title);
    hint.setAttribute("aria-pressed", String(round.clue));
    const message = byId("message");
    if (round.clue) {
      message.textContent = spelling ? word[0] + " _".repeat(word.length - 1) : words.get(word).ru;
      message.className = "hinted";
    } else {
      message.textContent = round.wrong.length ? "Попробуй ещё раз" : spelling ? "Напиши слово" : "Выбери картинку";
      message.className = round.wrong.length ? "mistake" : "";
    }
  }

  function tile(index, animated = false) {
    const button = byId("pictures").children[index];
    const word = round.board[index];
    const bad = round.wrong.includes(index);
    button.className = "picture" + (bad ? " nope" : animated ? " land" : "");
    button.setAttribute("aria-label", `${index + 1}. ${words.get(word).ru}`);
    button.setAttribute("aria-disabled", String(bad));
    button.innerHTML = `<span class="keyNo">${index + 1}</span>${picture(word)}` +
      (bad ? `<span class="tileBadge">×</span><span class="wrongName"><span lang="en">${word}</span>
        <small>${words.get(word).ru}</small></span>` : "");
  }

  function spellingTask() {
    byId("spellingPicture").innerHTML = picture(target());
    byId("spellMeaning").textContent = words.get(target()).ru;
    const input = byId("spellInput");
    input.value = "";
    input.readOnly = false;
    input.removeAttribute("aria-invalid");
    input.focus({preventScroll: true});
  }

  function show() {
    byId("gameName").textContent = miniModes[mode].name;
    byId("groupName").textContent = selected().name + " · B1";
    byId("playing").hidden = finished();
    byId("summaryGame").hidden = !finished();
    byId("restartRound").hidden = finished();
    byId("streakValue").textContent = round.streak;
    if (finished()) return summary();
    byId("pictureGame").hidden = mode !== "pictures";
    byId("spellingGame").hidden = mode !== "spelling";
    status();
    if (mode === "spelling") spellingTask();
    else for (let i = 0; i < 9; i++) tile(i);
  }

  function advance() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    const word = target();
    const correct = clean();
    const previous = round.wrong;
    round.done.push({word, clean: correct});
    record.weak = record.weak.filter(key => key !== word);
    if (!correct) record.weak.push(word);
    round.streak = correct ? round.streak + 1 : 0;
    round.longest = Math.max(round.longest, round.streak);
    round.wrong = [];
    round.clue = false;
    if (finished()) {
      if (!round.retry) {
        record.rounds++;
        record.best = Math.max(record.best, score(round));
      }
      show();
      window.scrollTo(0, 0);
    } else {
      status();
      if (mode === "pictures") {
        const slot = round.board.indexOf(word);
        round.board[slot] = round.reserve.shift();
        round.reserve.push(word);
        previous.forEach(index => tile(index));
        tile(slot, true);
      } else spellingTask();
    }
    save();
  }

  function reveal(skip = false) {
    const word = target();
    const item = words.get(word);
    if (skip) round.wrong.push("skip");
    if (mode === "spelling") {
      byId("spellInput").readOnly = true;
      byId("spellInput").value = word;
    } else {
      const button = byId("pictures").children[round.board.indexOf(word)];
      button.className = "picture yep";
      button.insertAdjacentHTML("beforeend", `<span class="tileBadge">${icon("okay")}</span>`);
    }
    byId("message").textContent = item.ru + " · " + item.sound;
    byId("message").className = skip ? "hinted" : "nice";
    byId("playTrack").children[round.done.length].className = clean() ? "passed" : "assist";
    byId("streakValue").textContent = clean() ? round.streak + 1 : 0;
    playTone(!skip);
    timer = setTimeout(advance, skip ? 2400 : 1200);
  }

  function playing() {
    return !byId("arcade").hidden && !byId("guess").hidden && !finished() && !timer && !dialog.open;
  }

  function choose(index) {
    if (!playing() || mode !== "pictures" || round.wrong.includes(index)) return;
    if (round.board[index] === target()) return reveal();
    round.wrong.push(index);
    round.streak = 0;
    playTone(false);
    tile(index);
    status();
    save();
  }

  function summary() {
    const missed = round.done.filter(answer => !answer.clean).map(answer => answer.word);
    const total = round.plan.length;
    byId("summaryGame").innerHTML = `
      <div class="gameResult">
        <div class="winArt art" style="--x:66.6667%;--y:100%"></div>
        <div><h2 tabindex="-1">${missed.length ? "Раунд завершён" : "Без ошибок!"}</h2>
          <strong>${score(round)} из ${total} с первой попытки</strong>
          <p>Лучшая серия за раунд · ${round.longest}</p>
        </div>
      </div>
      <div class="playAgain">
        ${missed.length ? `<button id="weaks" class="primary">Повторить сложные (${missed.length})</button>` : ""}
        <button id="again" class="${missed.length ? "secondary" : "primary"}">${data.selection === "mixed" ? "Ещё 10 слов" : "Играть ещё раз"}</button>
      </div>
      <div class="answerList">${round.done.map(({word, clean}) => `
        <article>${wordCard(word)}<b class="${clean ? "right" : "retry"}" aria-label="${clean ? "С первой попытки" : "Для повторения"}">${icon(clean ? "okay" : "restart")}</b></article>`).join("")}
      </div>
      <a class="toHub" href="#games">Выбрать набор или игру →</a>`;
    function again(subset) {
      round = createRound(mode, subset);
      show();
      window.scrollTo(0, 0);
    }
    if (missed.length) byId("weaks").onclick = () => again(missed);
    byId("again").onclick = () => again();
    byId("summaryGame").querySelector("h2").focus({preventScroll: true});
  }

  function help() {
    showDialog("Мини-игры", `
      <p>Выбери готовый набор или собери свой из 1–10 слов. В режиме «Все вперемешку» два раунда охватывают все 20 слов без повторов.</p>
      <p><b>Найди картинку.</b> Нажми на картинку или клавишу от 1 до 9. После верного ответа поменяется только одна картинка. Если слов меньше десяти, для заполнения поля добавятся картинки из других наборов.</p>
      <p><b>Назови предмет.</b> Введи английское слово по картинке и переводу. Лампочка подскажет первую букву и длину слова.</p>
      <p>Серия растёт за ответы с первой попытки без подсказок. Сложные слова можно повторить после раунда. Игры не меняют прогресс уроков.</p>
      <button class="primary" id="gotIt">Понятно</button>`);
    byId("gotIt").onclick = () => dialog.close();
  }

  function route() {
    advance();
    const match = location.hash.match(/^#(pictures|spelling)-(mixed|city|daily|custom)$/);
    const active = match && packs[match[2]].words.length > 0;
    const open = !!match || location.hash === "#games";
    // A custom link opened on another device has no selection yet.
    if (match && !active) history.replaceState(null, "", "#games");
    for (const link of byId("playTabs").children) {
      if ((link.hash === "#games") === open) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    byId("arcade").hidden = !open;
    document.body.classList.toggle("arcading", open);
    byId("gamesMenu").hidden = !open || !!active;
    byId("guess").hidden = !active;
    if (!open) return false;
    document.body.classList.remove("lesson");
    document.body.classList.add("home");
    byId("catalog").hidden = true;
    document.querySelector(".game").hidden = true;
    if (active) {
      mode = match[1];
      data.selection = match[2];
      record = recordFor(mode);
      round = record.round ?? createRound(mode);
      show();
      save();
    } else renderMenu();
    window.scrollTo(0, 0);
    return true;
  }

  for (let index = 0; index < 9; index++) {
    const button = document.createElement("button");
    button.type = "button";
    button.onclick = () => choose(index);
    button.setAttribute("aria-keyshortcuts", String(index + 1));
    byId("pictures").append(button);
  }
  byId("showClue").onclick = () => {
    if (!playing() || round.clue) return;
    round.clue = true;
    round.streak = 0;
    status();
    save();
  };
  byId("spellSkip").onclick = () => {
    if (playing()) reveal(true);
  };
  byId("spellingGame").onsubmit = event => {
    event.preventDefault();
    const input = byId("spellInput");
    if (!playing() || !input.value.trim()) return;
    if (normalized(input.value) === target()) return reveal();
    round.wrong = ["spelling"];
    round.streak = 0;
    playTone(false);
    input.setAttribute("aria-invalid", "true");
    input.select();
    status();
    save();
  };
  byId("restartRound").onclick = () => {
    if (!playing()) return;
    showDialog("Начать заново?", `
      <p>Те же слова появятся в другом порядке. Текущая попытка сбросится.</p>
      <button class="primary" id="startOver">Начать заново</button>
      <button class="secondary" id="keepGoing">Продолжить игру</button>`);
    byId("startOver").onclick = () => {
      dialog.close();
      round = createRound(mode, round.plan, round.retry);
      show();
    };
    byId("keepGoing").onclick = () => dialog.close();
  };
  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat || !playing()) return;
    if (/^[1-9]$/.test(event.key)) choose(Number(event.key) - 1);
    if (event.key === "Escape") location.hash = "games";
  });
  window.addEventListener("pagehide", advance);
  return {route, help};
}
