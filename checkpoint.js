// Keep the original questions for saved attempts. Retrying starts the current version.
const legacyScenes = [
  {
    title: "Сообщение о поезде",
    text: "The 8:10 train to York has been cancelled. The next train leaves at 10:40 from platform 3.",
  },
  {
    title: "Обратно в отеле",
    text: "Receptionist: You’ve already checked out. How can I help?",
  },
  {
    title: "Сообщение коллеге", lang: "ru",
    text: "Встреча начинается в 10:00. Ты ещё в отеле и хочешь подключиться к ней по видеосвязи.",
  },
];

const legacyTasks = [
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

const b1Checkpoints = [
  {
    id: "meeting",
    title: "Успеть на встречу",
    ending: "Ссылка пришла вовремя. Ты подключился к встрече из кафе рядом с отелем.",
    scenes: [
      legacyScenes[0],
      {title: "На стойке регистрации", text: "Receptionist: You can leave your bag here and pick it up after your meeting."},
      {title: "Где подключиться", text: "Receptionist: The café next door has free Wi-Fi. You can work there until your train leaves."},
      {title: "По дороге в кафе", lang: "ru", text: "На улице дождь. Коллега предлагает вызвать такси до вокзала, но кафе совсем рядом."},
      {title: "Возврат билета", lang: "ru", text: "Ты решаешь поехать вечером другим поездом. В чате перевозчика можно вернуть деньги за отменённый рейс."},
      {title: "За минуту до встречи", lang: "ru", text: "Ноутбук уже подключён к Wi-Fi в кафе. Осталось получить ссылку от коллеги."},
    ],
    tasks: [
      {...legacyTasks[1], scene: 0},
      {
        scene: 1, word: "confirm",
        prompt: "Уточни, точно ли можно будет забрать сумку на стойке регистрации.",
        choices: ["Could you confirm that I can pick up my bag here?", "Could you send my bag to the station?", "Could I take my bag with me now?"],
        feedback: "Could you confirm…? — вежливая просьба подтвердить информацию.",
      },
      {
        scene: 2, word: "next door",
        prompt: "Где находится кафе с бесплатным Wi-Fi?",
        choices: ["Right beside the hotel.", "Inside the station.", "Across the road from the hotel."],
        feedback: "The café next door — кафе по соседству, прямо рядом с отелем.",
      },
      {
        scene: 3, word: "despite", alternatives: ["in spite of"],
        prompt: "Скажи, что пойдёшь пешком, несмотря на дождь.",
        sentence: "___ the rain, I’ll walk to the café.",
        feedback: "После despite можно сразу поставить существительное. Despite the rain — несмотря на дождь.",
      },
      {
        scene: 4, word: "refund", alternatives: ["reimbursement"],
        prompt: "Спроси, можно ли получить полный возврат денег за билет.",
        sentence: "Can I get a full ___ for my ticket?",
        feedback: "A full refund означает возврат всей уплаченной суммы.",
      },
      {...legacyTasks[6], scene: 5},
    ],
  },
  {
    id: "concert",
    title: "Концерт во дворе",
    ending: "Стулья расставлены, микрофоны работают. С первыми звуками музыки во двор выходят соседи.",
    scenes: [
      {title: "Перед репетицией", text: "Max: I hurt my wrist yesterday. I can sing, but I can’t carry the speakers."},
      {title: "В музыкальном магазине", text: "Max: Our microphones haven’t arrived. The shop assistant offered to check our order."},
      {title: "Звонок из школы", text: "Caretaker: A pipe has burst in the hall. There’s water near the stage and the concert starts in an hour."},
      {title: "Поиск посылки", lang: "ru", text: "Концерт перенесли во двор школы. В службе доставки просят номер заказа."},
      {title: "Подготовка во дворе", lang: "ru", text: "Микрофоны нашлись у охранника. Теперь нужно вынести стулья из соседнего класса."},
      {title: "Выход на сцену", lang: "ru", text: "Публика собралась во дворе. Ты выходишь к микрофону, чтобы объявить первый номер."},
    ],
    tasks: [
      {
        scene: 0, word: "wrist",
        prompt: "Почему Макс не может нести колонки?",
        choices: ["He injured the joint between his hand and his arm.", "He hurt his ankle during rehearsal.", "He has lost his voice."],
        feedback: "Wrist — запястье. Макс может петь, но ему трудно поднимать тяжести.",
      },
      {
        scene: 1, word: "assistant",
        prompt: "Кто предложил проверить заказ?",
        choices: ["A member of staff at the music shop.", "The driver who delivered the order.", "A customer waiting in the shop."],
        feedback: "Shop assistant — продавец или консультант в магазине.",
      },
      {
        scene: 2, word: "urgent",
        prompt: "Передай организаторам, что нужно срочно найти другое место.",
        choices: ["It’s urgent. We need another place to perform right away.", "It’s a minor problem. We can deal with it after the concert.", "The hall is ready. Let’s start the concert early."],
        feedback: "Urgent означает «срочный». Right away подчёркивает, что действовать нужно прямо сейчас.",
      },
      {
        scene: 3, word: "locate", alternatives: ["find", "track", "trace"],
        prompt: "Попроси помочь найти посылку с микрофонами.",
        sentence: "Could you help me ___ the parcel with our microphones?",
        feedback: "Locate the parcel — выяснить, где находится посылка.",
      },
      {
        scene: 4, word: "volunteer", alternatives: ["offer"],
        prompt: "Спроси, кто готов вызваться помочь перенести стулья.",
        sentence: "Would anyone like to ___ to help move the chairs?",
        feedback: "Volunteer to do something — по своей инициативе предложить что-то сделать.",
      },
      {
        scene: 5, word: "choir", alternatives: ["chorus"],
        prompt: "Попроси поприветствовать школьный хор.",
        sentence: "Please welcome our school ___!",
        feedback: "Choir — хор, группа людей, которые поют вместе.",
      },
    ],
  },
  {
    id: "camp",
    title: "Велопоход с классом",
    ending: "Группа добралась до лагеря. На общей фотографии рядом с велосипедами сидит новый знакомый из кемпинга.",
    scenes: [
      {title: "У школы", text: "Coach: Sam, leave your bike here for a moment. Your helmet is still on the bus."},
      {title: "Обед в пути", text: "Sam: I’m allergic to peanuts. Can you check the label on that snack?"},
      {title: "Остановка в музее", text: "Receptionist: Your guide is waiting by the sculpture in the main hall."},
      {title: "В кемпинге", lang: "ru", text: "Вы приехали в лагерь до темноты. Сэм держит две стойки."},
      {title: "Снимок на память", lang: "ru", text: "Все согласились поделиться общим снимком в закрытом альбоме класса."},
      {title: "Гость на фото", lang: "ru", text: "На снимке виден рыжий котёнок хозяина кемпинга. Сэм его не заметил."},
    ],
    tasks: [
      {
        scene: 0, word: "helmet",
        prompt: "Зачем Сэму нужно вернуться в автобус?",
        choices: ["To get something to protect his head.", "To collect his bike.", "To tighten a wheel."],
        feedback: "Helmet — шлем. Сэм оставил его в автобусе.",
      },
      {
        scene: 1, word: "allergic",
        prompt: "Почему Сэм просит проверить состав?",
        choices: ["Peanuts could make him ill.", "He wants a spicy snack.", "He doesn’t eat meat."],
        feedback: "Be allergic to peanuts — иметь аллергию на арахис.",
      },
      {
        scene: 2, word: "guide",
        prompt: "Спроси, кто проведёт экскурсию.",
        choices: ["Who will be our guide today?", "Who made the sculpture?", "How much is admission?"],
        feedback: "Guide — человек, который проводит экскурсию.",
      },
      {
        scene: 3, word: "tent",
        prompt: "Попроси помочь поставить палатку.",
        sentence: "Could you help me put up the ___?",
        feedback: "Put up a tent — поставить палатку.",
      },
      {
        scene: 4, word: "upload", alternatives: ["add", "post"],
        prompt: "Предложи загрузить фото в онлайн-альбом.",
        sentence: "I can ___ the photo to our online album.",
        feedback: "Upload — загрузить файл со своего устройства в интернет.",
      },
      {
        scene: 5, word: "kitten", alternatives: ["little cat"],
        prompt: "Укажи на рыжего котёнка рядом с велосипедом.",
        sentence: "Look at the orange ___ next to your bike!",
        feedback: "Kitten — котёнок. Для взрослой кошки подошло бы слово cat.",
      },
    ],
  },
  {
    id: "island",
    title: "Фестиваль на острове",
    ending: "Твой репортаж о фестивале прозвучал по радио. Вечером вы с командой успели увидеть комету с берега.",
    scenes: [
      {title: "Путь на фестиваль", text: "Tickets for the morning ferry are sold out. You can still board the one at noon."},
      {title: "На ярмарке", text: "Organiser: Our book stall is next to the stage. Every penny goes to the library."},
      {title: "Прямой эфир", text: "Producer: We’re live in a minute. Who would you like to speak to first?"},
      {title: "На старте", lang: "ru", text: "Организатор рассказал тебе о благотворительном забеге. Уточни время старта."},
      {title: "После финиша", lang: "ru", text: "Для следующей части репортажа ты хочешь научиться делать кружку."},
      {title: "У причала", lang: "ru", text: "Перед вечерним рейсом ты встречаешь астронома. У тебя с собой нет телескопа."},
    ],
    tasks: [
      {
        scene: 0, word: "ferry",
        prompt: "На какой рейс ещё можно попасть?",
        choices: ["The midday ferry.", "The morning ferry.", "Only the last ferry at night."],
        feedback: "The one at noon — паром, который отправляется в полдень.",
      },
      {
        scene: 1, word: "stall",
        prompt: "Где можно купить книги в пользу библиотеки?",
        choices: ["At the stand beside the stage.", "Inside the library.", "At the ticket office."],
        feedback: "Book stall — книжный прилавок. Он находится рядом со сценой.",
      },
      {
        scene: 2, word: "interview",
        prompt: "Предложи сначала взять интервью у организатора.",
        choices: ["I’d like to interview the organiser first.", "Let’s start with a song.", "I’ve already spoken to the organiser."],
        feedback: "Interview the organiser — взять интервью у организатора.",
      },
      {
        scene: 3, word: "race", alternatives: ["run"],
        prompt: "Спроси, во сколько начинается забег.",
        sentence: "What time does the charity ___ start?",
        feedback: "A charity race — благотворительный забег.",
      },
      {
        scene: 4, word: "workshop", alternatives: ["class"],
        prompt: "Попроси записать тебя на мастер-класс по гончарному делу.",
        sentence: "Could you sign me up for the pottery ___?",
        feedback: "A pottery workshop — практическое занятие по гончарному делу.",
      },
      {
        scene: 5, word: "visible",
        prompt: "Спроси, видна ли комета без телескопа.",
        sentence: "Is the comet ___ without a telescope?",
        feedback: "Visible — видимый. Is it visible? — Его видно?",
      },
    ],
  },
  {
    id: "freshStart", title: "Начало новой жизни",
    ending: "Первая неделя в новом городе позади. Макс присылает фотографию с поэтического вечера, а ты вкладываешь её в письмо себе в будущем.",
    scenes: [
      {title: "Дорога в колледж", text: "Max: The square is closed to cars this week. How will you get to college?"},
      {title: "Новое жильё", text: "Landlord: You’ll get this money back when you leave if nothing is broken."},
      {title: "Первая встреча", text: "Max: There’s a poetry evening on campus. Will you come?"},
      {title: "Выходной", text: "Max: You’ve been online all morning. Shall we go cycling?"},
      {title: "Бюджет", text: "Max: Can you manage your first month’s rent?"},
      {title: "Письмо домой", text: "Mum: Did the college agree to cover your fees?"},
    ],
    tasks: [
      {scene: 0, word: "transport", prompt: "Предложи воспользоваться общественным транспортом.",
        choices: ["Let’s use public transport.", "I’ll drive through the square.", "Let’s stay at home."], feedback: "Public transport — общественный транспорт."},
      {scene: 1, word: "deposit", prompt: "Уточни, идёт ли речь о залоге.",
        choices: ["Do you mean the deposit?", "Is that the rent?", "Is parking free?"], feedback: "Deposit — возвратный залог."},
      {scene: 2, word: "spectator", prompt: "Согласись прийти в качестве зрителя.",
        choices: ["Yes, as a spectator.", "Yes, I’ll perform first.", "I’ll stay home."], feedback: "A spectator смотрит выступление."},
      {scene: 3, word: "active", prompt: "Скажи, что хочешь оставаться активным.",
        sentence: "I want to stay ___.", feedback: "Stay active — оставаться активным."},
      {scene: 4, word: "expense", prompt: "Ответь, что аренда — самая большая статья расходов.",
        sentence: "Rent is my biggest ___.", feedback: "Expense — расход."},
      {scene: 5, word: "scholarship", prompt: "Сообщи, что получил стипендию.",
        sentence: "I won a ___!", feedback: "Win a scholarship — получить стипендию."},
    ],
  }
];

function seriesRange(page) {
  const start = (page - 1) * lessonsPerPage;
  const end = Math.min(start + lessonsPerPage, lessons.length);
  return {start, end, label: `Уроки ${start + 1}–${end}`};
}

function seriesCheckpoint(page) {
  const quiz = checkpoints[page - 1];
  if (!quiz) return null;
  const saved = state.checkpoints?.[quiz.id];
  const legacy = quiz.id === "meeting" && !saved && state.meetingCheckpoint?.attempt;
  const record = legacy ? state.meetingCheckpoint : saved;
  const {start, end, label} = seriesRange(page);
  const tasks = legacy ? legacyTasks : quiz.tasks;
  const attempt = record?.attempt;
  const finished = attempt?.answers.length === tasks.length && !attempt.feedback;
  return {
    ...quiz, tasks, record, finished, label,
    scenes: legacy ? legacyScenes : quiz.scenes,
    ending: legacy ? "Ты получил ссылку и подключился к встрече из отеля." : quiz.ending,
    ready: end - start === lessonsPerPage && lessons.slice(start, end).every((_, i) => isLearned(start + i)),
  };
}

function renderCheckpoint(quiz) {
  const panel = byId("meetingCheckpoint");
  panel.hidden = !quiz;
  if (!quiz) return;
  const {ready, finished, label, title, tasks, record} = quiz;
  const count = record?.attempt?.answers.length ?? 0;
  panel.classList.toggle("ready", ready);
  byId("checkpointLock").toggleAttribute("hidden", ready);
  byId("checkpointLabel").textContent = "Контрольная · " + label;
  byId("checkpointTitle").textContent = title;
  const start = byId("startCheckpoint");
  start.hidden = !ready;
  start.textContent = finished ? "Результат" : count ? "Продолжить" : "Начать";
  byId("checkpointStatus").textContent = !ready ? "Откроется после завершения всех уроков этой серии" :
    finished ? `Пройдена · лучший результат ${record.best} из ${tasks.length}` :
    count ? `Отвечено ${count} из ${tasks.length}` :
    `${tasks.length} заданий · по одному из каждого урока`;
}

function openCheckpoint() {
  const quiz = seriesCheckpoint(catalogPage);
  if (!quiz?.ready) return;
  const {id, title, tasks, scenes, ending} = quiz;
  state.checkpoints ??= {};
  const record = quiz.record ?? (state.checkpoints[id] = {});
  const total = tasks.length;

  function updateCard() {
    const current = seriesCheckpoint(catalogPage);
    renderCheckpoint(current);
    renderResume(current);
  }

  function result() {
    const {answers} = record.attempt;
    const correct = answers.filter(Boolean).length;
    const missed = [...new Set(tasks.filter((_, i) => !answers[i]).map(task => task.word))];
    const next = catalogPage * lessonsPerPage < lessons.length;
    showDialog(title, `
      <p class="story-step">Контрольная завершена</p>
      <p>${ending}</p>
      <p>Верных ответов · <b>${correct} из ${total}</b></p>
      ${missed.length ? `
        <p>Эти слова и выражения вернутся в повторение не позднее завтра.</p>
        <p class="review-list" lang="en">${missed.join(" · ")}</p>` : ""}
      <button id="checkpointDone" class="primary">${next ? "Дальше · " + seriesRange(catalogPage + 1).label : "К урокам"}</button>
      <button id="checkpointRetry" class="secondary">Пройти ещё раз</button>`);
    byId("checkpointDone").onclick = () => {
      dialog.close();
      if (next) changeCatalogPage(catalogPage + 1);
    };
    byId("checkpointRetry").onclick = () => {
      const current = state.checkpoints[id] ??= {};
      current.attempt = {answers: [], feedback: false};
      save();
      updateCard();
      openCheckpoint();
    };
    byId("checkpointDone").focus();
  }

  function showTask() {
    const attempt = record.attempt ??= {answers: [], feedback: false};
    if (attempt.answers.length === total && !attempt.feedback) return result();

    const index = attempt.answers.length - Number(attempt.feedback);
    const task = tasks[index];
    const scene = scenes[task.scene];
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
    showDialog(title, `
      ${step}
      <p class="checkpoint-context" lang="${scene.lang ?? "en"}">${task.line ?? scene.text}</p>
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
        if (answer) grade(answer === task.word || (task.alternatives ?? []).includes(answer));
      };
      byId("checkpointSkip").onclick = () => grade(false);
    }
  }

  showTask();
}
