const reviewBatchSize = 10;
const reviewIntervals = [1, 3, 7, 14, 30];
const millisecondsPerDay = 86_400_000;

function reviewDay(date = new Date()) {
  // Use the local calendar date so due words change at local midnight.
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / millisecondsPerDay);
}

function scheduleLessonReview(index, due) {
  for (const [word] of lessonWords[index]) {
    if (!Object.hasOwn(state.reviewSchedule, word)) {
      state.reviewSchedule[word] = { due, step: 0 };
    }
  }
}

function moveReviewEarlier(word) {
  const tomorrow = reviewDay() + 1;
  const previous = state.reviewSchedule[word];
  state.reviewSchedule[word] = {due: Math.min(previous?.due ?? tomorrow, tomorrow), step: 0};
}

function initReviewSchedule() {
  if (!state.reviewSchedule) {
    state.reviewSchedule = {};
    // Older saves have no completion dates. Previously recalled words are due today.
    for (const index of lessonWords.keys()) {
      if (state.lessons[index]?.examPassed) scheduleLessonReview(index, reviewDay());
    }
    save();
  }
}

function setupDailyReview() {
  byId("startReview").onclick = openDailyReview;
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !byId("catalog").hidden) renderDailyReview();
  });
}

function scheduledWords() {
  const words = [];
  for (const [index, rows] of lessonWords.entries()) {
    for (const [position, row] of rows.entries()) {
      const [word] = row;
      if (Object.hasOwn(state.reviewSchedule, word)) {
        words.push({ index, position, row, schedule: state.reviewSchedule[word] });
      }
    }
  }
  // With the same due date, take one word from each lesson before taking the next.
  return words.sort((a, b) => a.schedule.due - b.schedule.due || a.position - b.position);
}

const wordForm = new Intl.PluralRules("ru");
function wordCount(count) {
  const form = {one: "слово", few: "слова", many: "слов", other: "слова"};
  return `${count} ${form[wordForm.select(count)]}`;
}

function renderDailyReview() {
  const words = scheduledWords();
  const due = words.filter(({schedule}) => schedule.due <= reviewDay()).length;
  const start = byId("startReview");
  byId("dailyReview").hidden = due === 0;
  start.hidden = due === 0;
  start.textContent = `Повторить ${wordCount(Math.min(due, reviewBatchSize))}`;

  let message = "Первое повторение появится на следующий день после итогового испытания.";
  if (due) {
    message = `К повторению · ${wordCount(due)}`;
  } else if (words.length) {
    const next = new Date(words[0].schedule.due * millisecondsPerDay);
    const date = next.toLocaleDateString("ru-RU", {day: "numeric", month: "long", timeZone: "UTC"});
    message = `На сегодня всё. Следующее повторение — ${date}.`;
  }
  byId("dailyStatus").textContent = message;
}

function openDailyReview() {
  const batch = scheduledWords()
    .filter(({schedule}) => schedule.due <= reviewDay())
    .slice(0, reviewBatchSize);
  if (!batch.length) return renderDailyReview();

  if (!dialog.open) {
    dialog.addEventListener("close", () => {
      if (!byId("catalog").hidden && byId("startReview").hidden) byId("resume").focus({preventScroll: true});
    }, {once: true});
  }
  let position = 0;
  let correctCount = 0;

  function question() {
    const {index, row, schedule} = batch[position];
    const [word, , translation, sentence] = row;
    const gap = (position + schedule.step) % 2 !== 0;
    showDialog("Повторение на сегодня", `
      <p class="story-step">${position + 1} из ${batch.length} · ${lessons[index].title}</p>
      <p id="dailyPrompt">${gap ? "Вставь пропущенное слово или выражение." : "Переведи на английский."}</p>
      <form id="dailyRecall" autocomplete="off">
        <label for="dailyAnswer" lang="${gap ? "en" : "ru"}">${gap ? sentence : translation}</label>
        <input id="dailyAnswer" lang="en" aria-describedby="dailyPrompt"
          placeholder="Ответ по-английски" spellcheck="false" autocapitalize="none" autocorrect="off" required>
        <button class="primary">Проверить</button>
        <button id="dailySkip" class="secondary" type="button">Не помню</button>
      </form>`);
    const input = byId("dailyAnswer");
    input.focus();

    function grade(correct) {
      const step = correct ? Math.min(schedule.step + 1, reviewIntervals.length - 1) : 0;
      const days = reviewIntervals[step];
      Object.assign(schedule, {due: reviewDay() + days, step});
      if (correct) correctCount++;
      position++;
      save();
      playTone(correct);
      renderDailyReview();
      const when = days === 1 ? "завтра" : `через ${days} ${days === 3 ? "дня" : "дней"}`;
      showDialog(correct ? "Верно!" : "Запомни ответ", `
        <p><b lang="en">${word}</b> — ${translation}</p>
        <p lang="en">${sentence.replace("___", sentenceAnswer(sentence, word))}</p>
        <p>Следующее повторение — ${when}.</p>
        <button id="dailyNext" class="primary">${position < batch.length ? "Дальше" : "К результатам"}</button>`);
      byId("dailyNext").onclick = position < batch.length ? question : finishReview;
      byId("dailyNext").focus();
    }

    byId("dailyRecall").onsubmit = event => {
      event.preventDefault();
      if (input.value.trim()) grade(normalized(input.value) === normalized(word));
    };
    byId("dailySkip").onclick = () => grade(false);
  }

  function finishReview() {
    const hasMore = !byId("startReview").hidden;
    showDialog("Повторение завершено", `
      <p>Верных ответов · <b>${correctCount} из ${batch.length}</b></p>
      ${correctCount < batch.length ? "<p>Сложные слова снова появятся завтра.</p>" : ""}
      <p>${byId("dailyStatus").textContent}</p>
      <button id="closeDaily" class="primary">К урокам</button>
      ${hasMore ? '<button id="dailyMore" class="secondary">Продолжить повторение</button>' : ""}`);
    byId("closeDaily").onclick = () => dialog.close();
    if (hasMore) byId("dailyMore").onclick = openDailyReview;
    byId("closeDaily").focus();
  }

  question();
}
