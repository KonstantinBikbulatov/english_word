// The ten targets are kept separate from the vocabulary needed to read a prompt.
const helperCapitals = new Set(["ben", "sam", "tom", "english", "london", "anna", "paris", "france", "spain", "spanish", "japanese", "italy", "york", "emma", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]);
const helperWords = /[a-zé]+(?:[’'][a-z]+)?/gi;

function helperKey(text) {
  return text.toLowerCase().replaceAll("'", "’");
}

function readingVocabulary() {
  const words = new Map(Object.entries(helperGlossary));
  for (const code of ["A1", "A2", "B1", "B2"]) {
    const source = courses[code].lessons;
    const end = code === level ? state.block : source.length;
    for (const lesson of source.slice(0, end)) {
      for (const [word, , translation] of lesson.words) {
        if (!words.has(word)) words.set(word, translation);
      }
    }
    if (code === level) break;
  }
  for (const [word] of lessonWords[state.block]) words.delete(word);
  return words;
}

function promptTexts(stage) {
  const lesson = lessons[state.block];
  if (stage === "story") {
    const quiz = document.querySelectorAll("#storyQuiz h3, #storyQuiz .responses button");
    return [...Array.from(quiz, node => node.textContent), ...lesson.story.map(([text]) => text)];
  }
  if (stage === "dialogue") {
    const lines = [...byId("conversation").querySelectorAll(".chat p, #reply button")];
    return lines.map(line => line.firstChild.textContent);
  }
  if (stage === "assemble") {
    // Use the shuffled pieces. Showing a model answer here would give away their order.
    return [...byId("phraseBank").children].map(tile => tile.textContent);
  }
  const clues = lesson.words.map(([word, , , sentence, description, info]) =>
    ({combination: info.combination, sentence, description, assemble: phraseTasks[word][1]}));
  if (stage === "words") return clues.flatMap(row => Object.values(row));
  return game.order[1].filter(id => visibleIds.includes(id)).map(id => clues[id][stage]);
}

function showReadingHelp() {
  const stage = progress().stage;
  const vocabulary = readingVocabulary();
  const texts = promptTexts(stage);
  showDialog(stage === "words" ? "Слова для заданий" : "Слова в задании", `<div class="helper-panel">
    <p class="helper-result" role="status">Нажми на английское слово, чтобы узнать его значение.</p>
    <div class="helper-lines" lang="en"></div>
    <button class="secondary" id="closeHelp">Вернуться к заданию</button>
  </div>`);
  const lines = dialog.querySelector(".helper-lines");
  const result = dialog.querySelector(".helper-result");
  byId("closeHelp").onclick = () => dialog.close();
  function addWord(parent, text) {
    const meaning = vocabulary.get(helperKey(text));
    if (!meaning) return parent.append(text);
    const button = document.createElement("button");
    if (text === "aa") text = "AA";
    if (/^i(’|$)/.test(text) || helperCapitals.has(text)) text = text[0].toUpperCase() + text.slice(1);
    button.textContent = text;
    button.onclick = () => {
      lines.querySelector("[aria-pressed=true]")?.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      result.textContent = text + " — " + meaning;
    };
    button.setAttribute("aria-pressed", "false");
    parent.append(button);
  }
  if (stage === "words" || stage === "assemble") {
    const tokens = texts.flatMap(text => text.match(helperWords) ?? []).map(helperKey);
    const words = [...new Set(tokens)].filter(word => vocabulary.has(word)).sort();
    if (stage === "words") {
      // Surface useful repeated words first. Keep even familiar words available for review.
      const familiar = new Set("this that what here have your with from they there like these when someone into only about where their then which something will does some than".split(" "));
      for (let i = 0; i < state.block; i++) {
        if (isLearned(i)) lessonWords[i].forEach(([word]) => familiar.add(word));
      }
      const count = new Map();
      for (const word of tokens) count.set(word, (count.get(word) ?? 0) + 1);
      const common = words.filter(word => word.length > 3 && !word.includes("’") &&
        !familiar.has(word) && count.get(word) > 1)
        .sort((a, b) => count.get(b) - count.get(a)).slice(0, 6);
      if (common.length) {
        const heading = document.createElement("h3");
        heading.lang = "ru";
        heading.textContent = "Часто встречаются в уроке";
        lines.append(heading);
        for (const word of common) addWord(lines, word);
        const rest = document.createElement("h3");
        rest.lang = "ru";
        rest.textContent = "По алфавиту";
        lines.append(rest);
      }
    }
    for (const word of words) addWord(lines, word);
    if (!lines.childElementCount) lines.textContent = "Все слова есть в таблице урока.";
    lines.classList.add("helper-list");
  } else {
    for (const text of texts) {
      const row = document.createElement("p");
      let start = 0;
      for (const match of text.matchAll(helperWords)) {
        row.append(text.slice(start, match.index));
        addWord(row, match[0]);
        start = match.index + match[0].length;
      }
      row.append(text.slice(start));
      lines.append(row);
    }
  }
}

function updateReadingHelp(stage) {
  const button = byId("readingHelp");
  button.hidden = ["pair", "exam"].includes(stage) ||
    (["story", "dialogue"].includes(stage) && !["A1", "A2"].includes(level));
  button.querySelector("span").textContent = stage === "words" ? "Слова для заданий" : "Перевести слово";
  button.onclick = showReadingHelp;
}
