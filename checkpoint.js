const checkpointLessonCount = 6;
const checkpointTitle = "Успеть на встречу";

const checkpointScenes = [
  {
    title: "Сообщение о поезде",
    text: "The 8:10 train to York has been cancelled. The next train leaves at 10:40 from platform 3.",
  },
  {
    title: "Обратно в отеле",
    text: "Receptionist: You’ve already checked out. How can I help?",
  },
  {
    title: "Сообщение коллеге",
    text: "Встреча начинается в 10:00. Ты ещё в отеле и хочешь подключиться к ней по видеосвязи.",
  },
];

const checkpointTasks = [
  {
    scene: 0,
    prompt: "Что случилось с поездом на 8:10?",
    choices: ["It won’t run.", "It will leave a little later.", "It will leave from platform 3."],
    word: "cancel",
    feedback: "Has been cancelled означает, что поезд отменили.",
  },
  {
    scene: 0,
    prompt: "Что указано о следующем поезде?",
    choices: [
      "It leaves at 10:40 from platform 3.",
      "It arrives at platform 3 at 10:40.",
      "It leaves at 8:10 from platform 3.",
    ],
    word: "platform",
    feedback: "Leaves at 10:40 from platform 3 — отправляется в 10:40 с третьей платформы.",
  },
  {
    scene: 1,
    prompt: "Попроси оставить багаж в отеле до десяти.",
    choices: [
      "Could I leave my luggage here until ten?",
      "Could I have breakfast at ten?",
      "Could I leave at ten and bring my luggage back later?",
    ],
    word: "luggage",
    feedback: "Leave my luggage here — оставить здесь багаж.",
  },
  {
    scene: 1,
    line: "Receptionist: Of course. Is there anything else I can do?",
    prompt: "Попроси подтвердить, что сумку можно забрать на стойке регистрации.",
    choices: [
      "Could you confirm that I can pick up my bag here at reception?",
      "Could you book another room for me, please?",
      "Could you send my bag to the station?",
    ],
    word: "confirm",
    feedback: "Could you confirm…? — вежливая просьба подтвердить информацию.",
  },
  {
    scene: 2,
    prompt: "Напиши, что перевозчику пришлось отменить поезд.",
    sentence: "The rail company had to ___ my train.",
    word: "cancel",
    alternatives: ["call off"],
    feedback: "После had to нужен глагол в начальной форме. Cancel my train — отменить мой поезд.",
  },
  {
    scene: 2,
    prompt: "Сообщи, во сколько отправляется следующий поезд согласно расписанию.",
    sentence: "___ the timetable, the next train leaves at 10:40.",
    word: "according to",
    alternatives: ["as shown on", "as stated on", "going by", "as per"],
    feedback: "According to the timetable — согласно расписанию.",
  },
  {
    scene: 2,
    prompt: "Объясни, что тебе нужна ссылка на встречу, иначе ты пропустишь начало.",
    sentence: "Could you send me the video link? ___, I’ll miss the start of the meeting.",
    word: "otherwise",
    alternatives: ["if not", "or else"],
    feedback: "Otherwise показывает, что произойдёт, если условие не выполнится.",
  },
];

function renderCheckpoint(onFirstPage, completed) {
  const panel = byId("meetingCheckpoint");
  panel.hidden = !onFirstPage;
  if (!onFirstPage) return;

  const learned = completed.slice(0, checkpointLessonCount).filter(Boolean).length;
  const unlocked = learned === checkpointLessonCount;
  const attempt = state.meetingCheckpoint?.attempt;
  const best = state.meetingCheckpoint?.best;
  const total = checkpointTasks.length;
  const start = byId("startCheckpoint");
  start.hidden = !unlocked;
  start.textContent = "Начать";
  let status = "7 заданий · 5–7 минут";
  if (!unlocked) {
    status = `Откроется после уроков 1–6 · пройдено ${learned} из ${checkpointLessonCount}`;
  } else if (attempt?.answers.length === total && !attempt.feedback) {
    start.textContent = "Результат";
    status = `Пройдена · лучший результат ${best} из ${total}`;
  } else if (attempt?.answers.length) {
    start.textContent = "Продолжить";
    status = `Отвечено ${attempt.answers.length} из ${total}`;
  }
  byId("checkpointStatus").textContent = status;
}

function openCheckpoint() {
  const completed = lessons.map((_, index) => isLearned(index));
  if (completed.slice(0, checkpointLessonCount).filter(Boolean).length < checkpointLessonCount) return;

  const record = state.meetingCheckpoint ??= {};
  const total = checkpointTasks.length;

  function updateCard() {
    renderCheckpoint(filter === "all" && !search.value.trim() && catalogPage === 1, completed);
  }

  function result() {
    const {answers} = record.attempt;
    const correct = answers.filter(Boolean).length;
    const missed = [...new Set(checkpointTasks.filter((_, i) => !answers[i]).map(task => task.word))];
    showDialog(checkpointTitle, `
      <p class="story-step">Контрольная завершена</p>
      <p>Ты получил ссылку и подключился к встрече из отеля.</p>
      <p>Верных ответов · <b>${correct} из ${total}</b></p>
      ${missed.length ? `
        <p>Эти слова и выражения вернутся в повторение не позднее завтра.</p>
        <p class="review-list" lang="en">${missed.join(" · ")}</p>` : ""}
      <button id="checkpointDone" class="primary">К урокам</button>
      <button id="checkpointRetry" class="secondary">Пройти ещё раз</button>`);
    byId("checkpointDone").onclick = () => dialog.close();
    byId("checkpointRetry").onclick = () => {
      record.attempt = {answers: [], feedback: false};
      save();
      updateCard();
      showTask();
    };
    byId("checkpointDone").focus();
  }

  function showTask() {
    const attempt = record.attempt ??= {answers: [], feedback: false};
    if (attempt.answers.length === total && !attempt.feedback) return result();

    const index = attempt.answers.length - Number(attempt.feedback);
    const task = checkpointTasks[index];
    const scene = checkpointScenes[task.scene];
    const step = `<p class="story-step">${index + 1} из ${total} · ${scene.title}</p>`;

    if (attempt.feedback) {
      const expected = task.choices?.[0] ?? task.sentence.replace("___", sentenceAnswer(task.sentence, task.word));
      showDialog(attempt.answers[index] ? "Верно!" : "Подходящий ответ", `
        ${step}
        <p class="checkpoint-context" lang="en">${expected}</p>
        <p>${task.feedback}</p>
        <button id="checkpointNext" class="primary">${index + 1 === total ? "К результатам" : "Дальше"}</button>`);
      byId("checkpointNext").onclick = () => {
        attempt.feedback = false;
        if (attempt.answers.length === total) {
          record.best = Math.max(record.best ?? 0, attempt.answers.filter(Boolean).length);
        }
        save();
        updateCard();
        showTask();
      };
      byId("checkpointNext").focus();
      return;
    }

    const choices = task.choices ? shuffle(task.choices) : [];
    showDialog(checkpointTitle, `
      ${step}
      <p class="checkpoint-context" lang="${task.scene === 2 ? "ru" : "en"}">${task.line ?? scene.text}</p>
      <p id="checkpointPrompt" tabindex="-1">${task.prompt}</p>
      ${choices.length ? `
        <div class="checkpoint-options" role="group" aria-labelledby="checkpointPrompt" lang="en">
          ${choices.map((choice, i) => `<button class="secondary" data-choice="${i}">${choice}</button>`).join("")}
        </div>` : `
        <form id="checkpointRecall" autocomplete="off">
          <label for="checkpointAnswer" lang="en">${task.sentence}</label>
          <input id="checkpointAnswer" lang="en" aria-describedby="checkpointPrompt"
            placeholder="Ответ по-английски" spellcheck="false" autocapitalize="none" autocorrect="off" required>
          <button class="primary">Проверить</button>
          <button id="checkpointSkip" class="secondary" type="button">Не помню</button>
        </form>`}`);

    function grade(correct) {
      attempt.answers.push(correct);
      attempt.feedback = true;
      if (!correct) moveReviewEarlier(task.word);
      save();
      playTone(correct);
      updateCard();
      renderDailyReview();
      showTask();
    }

    if (choices.length) {
      byId("checkpointPrompt").focus({preventScroll: true});
      dialog.querySelectorAll(".checkpoint-options button").forEach(button => {
        button.onclick = () => grade(choices[Number(button.dataset.choice)] === task.choices[0]);
      });
    } else {
      const input = byId("checkpointAnswer");
      input.focus();
      byId("checkpointRecall").onsubmit = event => {
        event.preventDefault();
        const answer = normalized(input.value).replace(/[.!?,]$/, "").trim();
        if (answer) grade([task.word, ...task.alternatives].includes(answer));
      };
      byId("checkpointSkip").onclick = () => grade(false);
    }
  }

  showTask();
}
