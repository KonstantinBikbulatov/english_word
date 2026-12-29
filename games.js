// The first twenty illustrations use vocabulary from the lessons.
// Other packs have their own translation, pronunciation and sprite rectangle.
const nounArt = {
  parcel: [22, 41, 261, 236], bakery: [298, 24, 257, 260], lightning: [562, 25, 266, 259],
  luggage: [843, 20, 239, 265], carpet: [1086, 44, 297, 240], postman: [33, 291, 257, 284],
  bandage: [298, 318, 258, 245], cotton: [560, 296, 259, 274], pipe: [834, 304, 254, 265],
  curtain: [1101, 310, 280, 254], carriage: [16, 601, 282, 212], clinic: [301, 583, 251, 225],
  rubbish: [555, 580, 263, 237], queue: [822, 576, 269, 234], signature: [1099, 574, 284, 255],
  discount: [23, 822, 222, 286], choir: [268, 833, 289, 273], librarian: [560, 835, 252, 268],
  reception: [814, 838, 289, 267], crop: [1104, 841, 287, 257],
};

const topicNames = {
  city: "В городе", daily: "Повседневная жизнь", animals: "Животные",
  food: "Еда", home: "Дом и быт", nature: "Природа",
};

function illustratedPack(picture, sheet, entries) {
  return {picture, sheet, entries, words: Object.keys(entries)};
}

const firstPacks = {
  city: {
    words: ["carriage", "parcel", "queue", "bakery", "discount", "postman", "librarian", "luggage", "reception", "clinic"],
    picture: "bakery",
  },
  daily: {
    words: ["lightning", "bandage", "carpet", "signature", "cotton", "pipe", "rubbish", "crop", "choir", "curtain"],
    picture: "crop",
  },
  animals: illustratedPack("giraffe", "wildlife", {
    beaver: ["бобр", "би́вэ", [20, 43, 268, 242]],
    giraffe: ["жираф", "джира́ф", [312, 8, 230, 279]],
    whale: ["кит", "уэйл", [562, 18, 272, 264]],
    ant: ["муравей", "энт", [844, 73, 255, 207]],
    parrot: ["попугай", "пэ́рэт", [1127, 24, 253, 263]],
    camel: ["верблюд", "кэ́мэл", [21, 302, 266, 254]],
    turtle: ["черепаха", "тё́тл", [294, 345, 263, 205]],
    gorilla: ["горилла", "гэри́лэ", [562, 298, 266, 261]],
    spider: ["паук", "спа́йдэ", [839, 347, 268, 202]],
    bull: ["бык", "бул", [1116, 299, 275, 261]],
  }),
  food: illustratedPack("pineapple", "wildlife", {
    broccoli: ["брокколи", "бро́кэли", [18, 574, 265, 253]],
    shrimp: ["креветка", "шримп", [298, 585, 241, 238]],
    pineapple: ["ананас", "па́йнэпэл", [594, 566, 200, 269]],
    raspberry: ["малина", "ра́збэри", [838, 593, 263, 236]],
    loaf: ["буханка хлеба", "лоуф", [1109, 590, 284, 237]],
    cucumber: ["огурец", "кью́камбэ", [12, 872, 274, 232]],
    bacon: ["бекон", "бэ́йкэн", [291, 859, 268, 242]],
    popcorn: ["попкорн", "по́пкон", [577, 839, 231, 262]],
    strawberry: ["клубника", "стро́бэри", [849, 842, 238, 260]],
    pie: ["пирог", "пай", [1100, 854, 290, 248]],
  }),
  home: illustratedPack("kettle", "outdoors", {
    kettle: ["чайник", "кэ́тл", [6, 12, 271, 272]],
    hammer: ["молоток", "хэ́мэ", [298, 12, 233, 265]],
    sponge: ["губка", "спандж", [547, 6, 277, 266]],
    ladder: ["лестница", "лэ́дэ", [856, 4, 212, 294]],
    wardrobe: ["шкаф для одежды", "уо́дроуб", [1110, 10, 284, 274]],
    iron: ["утюг", "а́йэн", [6, 289, 294, 255]],
    candle: ["свеча", "кэ́ндл", [319, 277, 197, 271]],
    jar: ["банка", "джа", [572, 300, 212, 245]],
    toothpaste: ["зубная паста", "ту́спэйст", [805, 298, 321, 243]],
    hairdryer: ["фен", "хэ́эдрайэ", [1138, 292, 249, 259]],
  }),
  nature: illustratedPack("volcano", "outdoors", {
    volcano: ["вулкан", "волкэ́йноу", [2, 546, 276, 277]],
    waterfall: ["водопад", "уо́тэфол", [279, 563, 282, 255]],
    tornado: ["торнадо", "тонэ́йдоу", [558, 551, 265, 273]],
    cave: ["пещера", "кэйв", [826, 581, 318, 234]],
    daisy: ["маргаритка", "дэ́йзи", [1165, 556, 196, 275]],
    pond: ["пруд", "понд", [3, 840, 287, 259]],
    cliff: ["отвесная скала", "клиф", [291, 822, 266, 284]],
    sunset: ["закат", "са́нсэт", [553, 840, 280, 265]],
    maple: ["клён", "мэ́йпл", [832, 822, 278, 282]],
    reef: ["риф", "риф", [1109, 837, 291, 268]],
  }),
};

const secondPacks = {
  city: illustratedPack("ambulance", "cityDaily", {
    ambulance: ["скорая помощь", "э́мбьюлэнс", [10, 52, 270, 218]],
    ferry: ["паром", "фэ́ри", [292, 27, 278, 250]],
    cashpoint: ["банкомат", "кэ́шпойнт", [586, 20, 237, 262]],
    crossing: ["пешеходный переход", "кро́синг", [845, 78, 265, 180]],
    fountain: ["фонтан", "фа́унтин", [1120, 14, 281, 269]],
    skyscraper: ["небоскрёб", "ска́йскрэйпэ", [15, 285, 259, 278]],
    pharmacy: ["аптека", "фа́мэси", [291, 310, 267, 245]],
    motorcycle: ["мотоцикл", "мо́утэсайкл", [562, 306, 281, 257]],
    monument: ["памятник", "мо́ньюмэнт", [868, 286, 214, 281]],
    van: ["фургон", "вэн", [1114, 341, 287, 209]],
  }),
  daily: illustratedPack("backpack", "cityDaily", {
    backpack: ["рюкзак", "бэ́кпэк", [22, 570, 245, 270]],
    helmet: ["шлем", "хэ́лмит", [298, 578, 255, 261]],
    bracelet: ["браслет", "брэ́йслэт", [568, 601, 264, 208]],
    wristwatch: ["наручные часы", "ри́стуоч", [875, 572, 206, 272]],
    purse: ["кошелёк", "пёс", [1123, 584, 270, 254]],
    tissue: ["бумажная салфетка", "ти́шу", [12, 858, 266, 252]],
    puzzle: ["пазл", "па́зл", [298, 857, 244, 261]],
    postcard: ["открытка", "по́усткад", [557, 865, 286, 237]],
    sweatshirt: ["свитшот", "свэ́тшёт", [849, 857, 261, 251]],
    necklace: ["ожерелье", "нэ́клэс", [1150, 850, 220, 265]],
  }),
  animals: illustratedPack("puppy", "faunaFood", {
    dolphin: ["дельфин", "до́лфин", [9, 35, 285, 237]],
    kitten: ["котёнок", "ки́тэн", [312, 4, 222, 271]],
    puppy: ["щенок", "па́пи", [571, 7, 246, 272]],
    lamb: ["ягнёнок", "лэм", [854, 10, 247, 267]],
    calf: ["телёнок", "каф", [1138, 10, 261, 266]],
    crow: ["ворона", "кроу", [12, 294, 264, 258]],
    mosquito: ["комар", "мэски́тоу", [296, 303, 253, 235]],
    flock: ["стая птиц", "флок", [557, 298, 276, 239]],
    herd: ["стадо", "хёд", [851, 290, 264, 260]],
    swarm: ["рой", "свом", [1133, 288, 269, 255]],
  }),
  food: illustratedPack("salmon", "faunaFood", {
    cabbage: ["капуста", "кэ́бидж", [8, 573, 267, 254]],
    ginger: ["имбирь", "джи́нджэ", [281, 577, 264, 248]],
    lettuce: ["листовой салат", "лэ́тис", [555, 570, 283, 253]],
    mustard: ["горчица", "ма́стэд", [895, 562, 207, 268]],
    peanut: ["арахис", "пи́нат", [1113, 584, 287, 237]],
    salmon: ["лосось", "сэ́мэн", [0, 878, 278, 216]],
    spinach: ["шпинат", "спи́нич", [291, 846, 260, 265]],
    tuna: ["тунец", "тью́нэ", [563, 837, 247, 278]],
    pork: ["свинина", "пок", [830, 857, 273, 250]],
    gravy: ["мясная подливка", "грэ́йви", [1116, 861, 282, 244]],
  }),
  home: illustratedPack("cushion", "homeNature", {
    cushion: ["диванная подушка", "ку́шэн", [7, 32, 277, 242]],
    dishwasher: ["посудомоечная машина", "ди́шуошэ", [303, 19, 266, 264]],
    heater: ["обогреватель", "хи́тэ", [602, 14, 213, 271]],
    razor: ["бритва", "рэ́йзэ", [890, 18, 199, 262]],
    plug: ["электрическая вилка", "плаг", [1130, 19, 263, 264]],
    saucepan: ["кастрюля с ручкой", "со́спэн", [7, 315, 279, 225]],
    jug: ["кувшин", "джаг", [315, 296, 235, 258]],
    freezer: ["морозильная камера", "фри́зэ", [574, 290, 253, 271]],
    bin: ["мусорное ведро", "бин", [877, 292, 209, 262]],
    saucer: ["блюдце", "со́сэ", [1119, 342, 282, 201]],
  }),
  nature: illustratedPack("comet", "homeNature", {
    comet: ["комета", "ко́мит", [5, 572, 282, 248]],
    stream: ["ручей", "стрим", [288, 570, 273, 261]],
    jungle: ["джунгли", "джа́нгл", [570, 568, 263, 263]],
    moss: ["мох", "мос", [839, 594, 277, 228]],
    log: ["бревно", "лог", [1120, 597, 281, 217]],
    snowstorm: ["метель", "сно́устом", [5, 845, 276, 266]],
    isle: ["остров", "айл", [282, 844, 280, 267]],
    mountaintop: ["вершина горы", "ма́унтинтоп", [562, 864, 277, 242]],
    sand: ["песок", "сэнд", [842, 900, 280, 187]],
    frost: ["иней", "фрост", [1125, 846, 277, 266]],
  }),
};

// The first set keeps the original id so old links, scores and retries still work.
const topics = {};
const gamePacks = {mixed: {name: "Все вперемешку", words: [], icon: "shuffle"}};
for (const [topic, name] of Object.entries(topicNames)) {
  const sets = [firstPacks[topic], secondPacks[topic]];
  const parts = sets.map((pack, i) => {
    const id = i === 0 ? topic : topic + (i + 1);
    gamePacks[id] = {...pack, topic, name: name + " " + (i + 1)};
    return id;
  });
  const words = sets.flatMap(pack => pack.words);
  topics[topic] = {name, picture: sets[0].picture, parts, words};
  gamePacks.mixed.words.push(...words);
}

// Custom sets draw alternatives only from the topics the player chose.
function picturePool(words) {
  return Object.values(topics).filter(topic => topic.words.some(word => words.includes(word)))
    .flatMap(topic => topic.words);
}

const miniModes = {
  pictures: {name: "Найди картинку", description: "Выбери одну из девяти картинок к английскому слову."},
  spelling: {name: "Назови предмет", description: "Посмотри на картинку и напиши слово по-английски."},
};

// A round has nine initial pictures and one fresh replacement between questions.
// Reserve the target slots first. A new picture never gives away the next answer.
function pictureDeck(plan, pool) {
  const slots = Array.from({length: 9 + plan.length - 1}, (_, i) => i);
  const deck = [];
  plan.forEach((word, i) => {
    const count = slots.filter(slot => slot <= Math.max(8, i + 7)).length;
    const [slot] = slots.splice(Math.floor(Math.random() * count), 1);
    deck[slot] = word;
  });
  const fillers = shuffle(pool.filter(word => !plan.includes(word)));
  if (fillers.length < slots.length) {
    fillers.push(...shuffle(picturePool(pool).filter(word => !pool.includes(word))));
  }
  slots.forEach((slot, i) => deck[slot] = fillers[i]);
  return {board: deck.slice(0, 9), reserve: deck.slice(9)};
}

// Old saves may have unrelated or already solved pictures. Keep valid tiles
// in place, including the current target, and fill only the gaps in the deck.
function upgradeGameRounds(data) {
  if (data.thematicDecks) return;
  for (const [key, record] of Object.entries(data.records)) {
    const id = key.split(":")[1];
    if (id === "mixed" && record.remaining.length) {
      const additions = Object.values(secondPacks).flatMap(pack => pack.words);
      if (!data.freshPictures) {
        additions.push(...Object.values(firstPacks).filter(pack => pack.entries).flatMap(pack => pack.words));
      }
      record.remaining = shuffle([...record.remaining, ...additions]);
    }
    const round = record.round;
    if (!round?.board || round.done.length === round.plan.length) continue;
    const pool = picturePool(gamePacks[id]?.words ?? id.split(","));
    const solved = new Set(round.done.map(answer => answer.word));
    const deck = [...round.board, ...round.reserve];
    const unseen = shuffle(pool.filter(word => !deck.includes(word) && !solved.has(word)));
    const needed = 9 + round.plan.length - round.done.length - 1;
    for (let i = 0; i < needed; i++) {
      if (pool.includes(deck[i]) && !solved.has(deck[i])) continue;
      deck[i] = unseen.pop();
      if (round.wrong.includes(i)) {
        round.retiredMistake = true;
        round.wrong = round.wrong.filter(index => index !== i);
      }
    }
    round.board = deck.slice(0, 9);
    round.reserve = deck.slice(9, needed);
  }
  data.thematicDecks = true;
}

function setupMiniGames() {
  const data = profile.miniGames ??= {selection: "mixed", custom: [], records: {}};
  upgradeGameRounds(data);
  data.lastPart ??= {};
  const packs = {...gamePacks, custom: {name: "Мой набор", icon: "edit", words: data.custom}};
  const words = new Map();
  for (const [word, , ru, , , info] of b1Lessons.flatMap(lesson => lesson.words)) {
    if (nounArt[word]) words.set(word, {ru, sound: info.sound, rect: nounArt[word], sheet: "nounsheet"});
  }
  for (const pack of Object.values(gamePacks)) {
    if (!pack.entries) continue;
    for (const [word, [ru, sound, rect]] of Object.entries(pack.entries)) {
      words.set(word, {ru, sound, rect, sheet: pack.sheet});
    }
  }
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const selected = () => packs[data.selection];
  const roundSize = () => Math.min(10, selected().words.length);
  let mode, record, round, timer;
  const target = () => round.plan[round.done.length];
  const finished = () => round.done.length === round.plan.length;
  const clean = () => !round.clue && !round.wrong.length && !round.retiredMistake;
  const score = attempt => attempt.done.filter(answer => answer.clean).length;
  byId("arcade").querySelector(".gameMascot").src = document.querySelector(".buddy").src;

  function picture(word) {
    const {rect, sheet} = words.get(word);
    const [, , w, h] = rect;
    return `<svg class="pic" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <svg width="${w}" height="${h}" viewBox="${rect.join(" ")}" overflow="hidden"><use href="#${sheet}"/></svg>
    </svg>`;
  }

  function recordFor(gameMode) {
    // Switching sets, even between two custom lists, must not discard an unfinished round.
    const key = gameMode + ":" + (data.selection === "custom" ? data.custom.join(",") : data.selection);
    return data.records[key] ??= {best: 0, rounds: 0, remaining: [], weak: []};
  }

  function rememberPack(id) {
    data.selection = id;
    if (selected().topic) data.lastPart[selected().topic] = id;
  }

  function selectPack(id) {
    rememberPack(id);
    renderMenu();
    save();
  }

  function wordCard(word) {
    const item = words.get(word);
    return `${picture(word)}<div><strong lang="en">${word}</strong><small>${item.sound}</small><span>${item.ru}</span></div>`;
  }

  function viewWords(edit) {
    const list = edit ? gamePacks.mixed.words : selected().words;
    const groups = Object.values(gamePacks).filter(pack => pack.topic);
    const items = groups.map(group => {
      const entries = group.words.filter(word => list.includes(word));
      if (!entries.length) return "";
      return `<section><h3>${group.name}</h3>
        <div class="packWords">${entries.map(word => edit ?
          `<label><input type="checkbox" value="${word}" ${data.custom.includes(word) ? "checked" : ""}>${wordCard(word)}</label>` :
          `<article>${wordCard(word)}</article>`).join("")}</div></section>`;
    }).join("");
    showDialog(edit ? "Мой набор" : selected().name, `
      ${edit ? "<p>Выбери от 1 до 10 слов. Спрашивать будем только их.</p>" : ""}
      ${list.length > 10 ? `<div class="packSearch"><input type="search" id="packSearch" autocomplete="off"
        placeholder="Слово или перевод" aria-label="Поиск по слову или переводу"></div>` : ""}
      <div id="packList">${items}</div>
      <p id="noPackMatches" role="status" hidden>Ничего не найдено</p>
      <div class="packActions">${edit ? '<button class="secondary" id="clearPack">Очистить</button>' : ""}
        <button class="primary" id="acceptPack">Готово</button>
      </div>`);
    const search = byId("packSearch");
    if (search) search.oninput = () => {
      const query = normalized(search.value).replaceAll("ё", "е");
      let found = false;
      for (const section of byId("packList").children) {
        let any = false;
        for (const card of section.querySelector(".packWords").children) {
          const word = card.querySelector("strong").textContent;
          card.hidden = ![word, words.get(word).ru].some(text => text.replaceAll("ё", "е").includes(query));
          if (!card.hidden) any = true;
        }
        section.hidden = !any;
        if (any) found = true;
      }
      byId("noPackMatches").hidden = found;
      dialog.scrollTop = 0;
    };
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
    const current = selected().topic;
    const choices = {mixed: packs.mixed, ...topics, custom: packs.custom};
    sets.innerHTML = Object.entries(choices).map(([id, pack]) => `
      <button data-pack="${id}" aria-pressed="${id === (current || data.selection)}">
        <span class="packArt">${pack.icon ? icon(pack.icon) : picture(pack.picture)}</span>
        <span>${pack.name}<small>${pack.parts ? pack.parts.length + " × 10 слов" : pack.words.length ? wordCount(pack.words.length) : "Выбрать слова"}</small></span>
        ${icon("okay")}
      </button>`).join("");
    for (const button of sets.children) {
      const id = button.dataset.pack;
      button.onclick = () => {
        if (id === "custom" && (!data.custom.length || id === data.selection)) return viewWords(true);
        selectPack(data.lastPart[id] ?? id);
        sets.querySelector('[aria-pressed="true"]').focus({preventScroll: true});
      };
    }
    const picker = byId("packParts");
    picker.hidden = !current;
    picker.innerHTML = (topics[current]?.parts ?? []).map((id, i) => `
      <button data-part="${id}" aria-pressed="${id === data.selection}" aria-label="${packs[id].name}">
        ${picture(packs[id].picture)}${current === "daily" ? "Набор " + (i + 1) : packs[id].name}
      </button>`).join("");
    for (const button of picker.children) {
      button.onclick = () => {
        selectPack(button.dataset.part);
        picker.querySelector('[aria-pressed="true"]').focus({preventScroll: true});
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
    delete round.retiredMistake;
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
      <p>В каждой теме два набора по 10 слов. Выбери один из них или собери свой из 1–10 слов. В режиме «Все вперемешку» за раунд нужно угадать 10 слов. Вопросы не повторяются, пока не пройдены все ${wordCount(gamePacks.mixed.words.length)}.</p>
      <p><b>Найди картинку.</b> Нажми на картинку или клавишу от 1 до 9. На месте угаданной картинки появится новая. В течение раунда убранные картинки не возвращаются. Вопросы берутся из выбранного набора, а картинки — из обоих наборов той же темы. В «Моём наборе» будут картинки только из выбранных тобой тем.</p>
      <p><b>Назови предмет.</b> Введи английское слово по картинке и переводу. Лампочка подскажет первую букву и длину слова.</p>
      <p>Серия растёт за ответы с первой попытки без подсказок. Сложные слова можно повторить после раунда. Игры не меняют прогресс уроков.</p>
      <button class="primary" id="gotIt">Понятно</button>`);
    byId("gotIt").onclick = () => dialog.close();
  }

  function route() {
    advance();
    const gameLink = location.hash.match(/^#(pictures|spelling)-([a-z]+[0-9]*)$/);
    const match = gameLink && Object.hasOwn(packs, gameLink[2]) ? gameLink : null;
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
      rememberPack(match[2]);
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
