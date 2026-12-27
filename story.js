const trainStory = [
  [
    "A man was sitting in my seat on the train to York. He was fast asleep. So much for a peaceful journey.",
    "На моём месте в поезде до Йорка сидел мужчина. Он крепко спал. Вот тебе и спокойная поездка.",
  ],
  [
    "I was on my way to my sister’s birthday party. I had both arms around a big white box to protect the cake inside. My ticket was between my teeth.",
    "Я ехала на день рождения к сестре. Чтобы торт не помялся, я обеими руками обхватила большую белую коробку. Билет держала в зубах.",
  ],
  [
    "Every Friday in English class, we choose a small goal to achieve over the weekend. I wanted to improve my spoken English. This time my goal was to start a conversation with a stranger.",
    "Каждую пятницу на уроке английского мы выбираем небольшую цель, которой хотим достичь за выходные. Я хотела подтянуть разговорный английский. На этот раз моей целью было заговорить с незнакомым человеком.",
  ],
  [
    "Well, here was my opportunity. I didn’t feel very brave. I put the box on the table and took the ticket out of my mouth.",
    "Ну вот и появилась возможность. Смелости мне явно не хватало. Я поставила коробку на столик и вынула билет изо рта.",
  ],
  [
    "“Excuse me…”\nThe man opened his eyes. “Oh, am I in your seat?”\n“I think there’s been a mistake. My ticket says seat 24.”\n“That’s unusual. So does mine. Which coach are you in?”\n“Coach B.”\n“Ah. This is coach C. B is just through that door.”",
    "«Извините…»\nМужчина открыл глаза. «Ой, я на вашем месте?»\n«Кажется, произошла ошибка. У меня в билете указано место 24».\n«Странно. У меня тоже. А у вас какой вагон?»\n«Вагон B».\n«А, это вагон C. Вагон B сразу за той дверью».",
  ],
  [
    "“Oh, sorry! Thanks for your help.” I picked up the box and headed for the door.\n“Excuse me, miss!” he called. “You’ve left your ticket on the table!”",
    "«Ой, простите! Спасибо за помощь». Я взяла коробку и направилась к двери.\n«Девушка! — окликнул он меня. — Вы билет на столике забыли!»",
  ],
];

const trainDialogue = [
  {
    prompt: "Вежливо объясни, почему ты думаешь, что это твоё место.",
    question: "Oh, am I in your seat?",
    answer: "I think there’s been a mistake. My ticket says seat 24.",
    alternatives: ["Excuse me. Is this the train to York?", "Sorry, could you move your bag off the table?"],
    translation: "Кажется, произошла ошибка. У меня в билете указано место 24.",
  },
  {
    prompt: "Удивись совпадению и предложи сравнить билеты.",
    question: "Seat 24? That’s my seat too!",
    answer: "That’s unusual. Can we check our tickets together?",
    alternatives: ["That’s fine. I’ll look for another seat.", "Would you like to sit by the window?"],
    translation: "Странно. Давайте сверим билеты?",
  },
  {
    prompt: "У тебя билет в вагон B. Уточни, в каком вагоне ты сейчас.",
    question: "We’re both going to York. Which coach are you in?",
    answer: "Coach B. Is this the right coach?",
    alternatives: ["Coach B. How long is the journey to York?", "Coach C. Am I in the right seat?"],
    translation: "Вагон B. Я в нужном вагоне?",
  },
  {
    prompt: "Попроси придержать дверь. Обе руки заняты коробкой с тортом.",
    question: "This is coach C. Coach B is through that door. Do you need a hand?",
    answer: "Could you hold the door for me, please? I’ve got a cake in this box.",
    alternatives: ["Could you put the box on the shelf for me?", "Thanks, but I can carry it myself."],
    translation: "Не могли бы вы придержать для меня дверь? У меня в коробке торт.",
  },
  {
    prompt: "Поблагодари попутчика за напоминание и пожелай ему спокойной поездки.",
    question: "Wait! You’ve left your ticket on the table!",
    answer: "Thanks for reminding me! Have a peaceful journey.",
    alternatives: ["Thanks! Is this your ticket or mine?", "I’ll get it later. Could you save my seat?"],
    translation: "Спасибо, что напомнили! Спокойной поездки!",
  },
];

function makePassage(lesson) {
  const passage = byId("passage");
  const context = lesson.context ?? {};
  const words = new Map(lesson.words.map(([word, , translation, , , info]) => [
    word, {translation: context[word] ?? translation, sound: info.sound},
  ]));
  let active;
  const meaning = document.createElement("span");
  meaning.className = "story-meaning";
  meaning.lang = "ru";
  meaning.setAttribute("role", "status");

  for (const [text, translation] of lesson.story) {
    const paragraph = document.createElement("p");
    for (const part of text.split(/([a-z]+)/i)) {
      const entry = words.get(part.toLowerCase());
      if (!entry) {
        paragraph.append(part);
        continue;
      }
      const button = document.createElement("button");
      button.className = "story-word";
      button.textContent = part;
      button.setAttribute("aria-expanded", "false");
      button.onclick = () => {
        active?.setAttribute("aria-expanded", "false");
        meaning.remove();
        if (active === button) {
          active = null;
          return;
        }
        active = button;
        button.setAttribute("aria-expanded", "true");
        meaning.textContent = `${part} [${entry.sound}] — ${entry.translation}`;
        paragraph.after(meaning);
        meaning.scrollIntoView({block: "nearest"});
      };
      paragraph.append(button);
    }
    const russian = document.createElement("p");
    russian.className = "story-russian";
    russian.lang = "ru";
    russian.textContent = translation;
    passage.append(paragraph, russian);
  }
}

function openStory(talk = false) {
  const lesson = lessons[state.block];
  const record = progress();
  byId("storyTitle").textContent = lesson.title;
  byId("storyNumber").textContent = "Урок " + (state.block + 1);
  illustrate(document.querySelector("#story .art"), state.block);
  const story = byId("story");
  const reading = byId("reading");
  const practice = byId("conversation");
  const translate = byId("translateStory");
  const start = byId("startDialogue");
  const next = byId("storyNext");
  const back = byId("readAgain");
  let step = record.turn ?? 0;
  const missed = record.missed ??= [];
  let readingPosition = 0;
  let dialoguePosition = 0;

  function showReading(isReading) {
    record.stage = isReading ? "story" : "dialogue";
    save();
    practice.hidden = back.hidden = next.hidden = isReading;
    reading.hidden = translate.hidden = start.hidden = !isReading;
    story.scrollTop = isReading ? readingPosition : dialoguePosition;
  }

  function ask() {
    const turn = lesson.dialogue[step];
    next.disabled = true;
    next.textContent = step === lesson.dialogue.length - 1 ? "Результат" : "Дальше";
    practice.innerHTML = `
      <p class="story-step">Диалог · ${step + 1} из ${lesson.dialogue.length}</p>
      <p class="passenger" lang="en">${turn.question}</p>
      <p class="story-prompt">${turn.prompt}</p>
      <div class="responses"></div>
      <p class="story-comment" role="status"></p>`;
    const options = practice.querySelector(".responses");
    const comment = practice.querySelector(".story-comment");

    for (const text of shuffle([turn.answer, ...turn.alternatives])) {
      const option = document.createElement("button");
      option.lang = "en";
      option.textContent = text;
      option.onclick = () => {
        const correct = text === turn.answer;
        playTone(correct);
        if (!correct) {
          if (!missed.includes(step)) missed.push(step);
          save();
          option.disabled = true;
          option.classList.add("miss");
          comment.textContent = "Эта реплика не подходит к задаче. Попробуй ещё раз.";
          return;
        }
        record.turn = step + 1;
        save();
        option.classList.add("right-answer");
        for (const item of options.children) item.disabled = true;
        comment.textContent = turn.translation;
        next.disabled = false;
        next.focus({preventScroll: true});
        comment.scrollIntoView({block: "nearest"});
      };
      options.append(option);
    }
    next.onclick = () => {
      step = record.turn;
      if (step < lesson.dialogue.length) ask();
      else finishStory();
    };
    story.scrollTop = 0;
    options.firstElementChild.focus({preventScroll: true});
  }

  function finishStory() {
    practice.innerHTML = `
      <p class="story-step">Диалог завершён</p>
      <p class="passenger" lang="en">${lesson.goodbye[0]}</p>
      <p>${lesson.goodbye[1]}</p>
      <p class="story-prompt">С первой попытки — ${lesson.dialogue.length - missed.length} из ${lesson.dialogue.length}.</p>`;
    record.dialogueDone = true;
    record.stage = "exam";
    refreshSteps();
    save();
    next.textContent = "Испытание";
    next.onclick = () => {
      story.close();
      openExam();
    };
    const again = document.createElement("button");
    again.className = "secondary";
    again.textContent = "Повторить диалог";
    again.onclick = () => {
      step = record.turn = 0;
      missed.length = 0;
      record.stage = "dialogue";
      save();
      ask();
    };
    practice.append(again);
    story.scrollTop = 0;
  }

  byId("passage").replaceChildren();
  makePassage(lesson);
  translate.setAttribute("aria-pressed", "false");
  translate.onclick = () => {
    translate.setAttribute("aria-pressed", translate.getAttribute("aria-pressed") !== "true");
  };
  byId("closeStory").onclick = () => story.close();
  practice.replaceChildren();
  start.textContent = "Разыграть диалог";
  start.onclick = () => {
    readingPosition = story.scrollTop;
    showReading(false);
    if (!talk) record.read = true;
    refreshSteps();
    save();
    if (step === lesson.dialogue.length) finishStory();
    else if (!practice.childElementCount) ask();
  };
  back.onclick = () => {
    talk = false;
    dialoguePosition = story.scrollTop;
    start.textContent = "К диалогу";
    showReading(true);
  };
  showReading(true);
  story.showModal();
  if (talk) start.click();
  story.scrollTop = 0;
}
