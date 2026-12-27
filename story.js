const trainStory = [
  [
    "My train journey to Brighton was peaceful until I noticed something unusual. The screen above the door said “Cambridge”. We were going north. I needed to go south!",
    "Моя поездка в Брайтон проходила спокойно, пока я не заметила кое-что необычное. На табло над дверью было написано «Кембридж». Мы ехали на север. А мне нужно было на юг!",
  ],
  [
    "I wanted to improve my English, so I had a little rule: start one conversation a day. Here was my opportunity. I just had to be brave.",
    "Я хотела улучшить свой английский и придумала простое правило — каждый день первой начинать один разговор. Вот и появилась возможность. Надо было только набраться смелости.",
  ],
  [
    "“Excuse me, does this train go to Brighton?” I asked the woman across from me. “I think I’ve made a mistake.”",
    "«Извините, этот поезд идёт в Брайтон? — спросила я женщину напротив. — Кажется, я ошиблась».",
  ],
  [
    "“It’s going to Cambridge,” she said. “Get off at the next stop. You can choose between a fast train back to London and a slower one straight to Brighton.”",
    "«Он идёт в Кембридж, — сказала она. — Выходите на следующей остановке. Можно выбрать быстрый поезд обратно в Лондон или более медленный прямо до Брайтона».",
  ],
  [
    "“I’ll take the slow one, thanks!”\n“Going to the beach?” she asked.\n“Yes, for a beach clean-up. We pick up plastic to protect seabirds.”",
    "«Поеду на медленном, спасибо!»\n«На пляж едете?» — спросила она.\n«Да, на уборку пляжа. Мы собираем пластик, чтобы защитить морских птиц».",
  ],
  [
    "We talked all the way to the next stop. It was only nine in the morning, and the wrong train had already helped me achieve my goal.",
    "Мы проболтали всю дорогу до следующей остановки. Было всего девять утра, а поезд, в который я села по ошибке, уже помог мне достичь цели.",
  ],
];

const trainDialogue = [
  {
    prompt: "Уточни у попутчицы, идёт ли этот поезд в Брайтон.",
    question: "You look worried. Can I help?",
    answer: "Does this train go to Brighton? I think I’ve made a mistake.",
    alternatives: ["How long is the journey to Cambridge?", "Is anyone sitting by the window?"],
    translation: "Этот поезд идёт в Брайтон? Кажется, я ошиблась.",
  },
  {
    prompt: "Объясни, что тебя насторожило на табло.",
    question: "Oh dear, we’re going to Cambridge! What made you ask?",
    answer: "I noticed something unusual. The screen said “Cambridge”.",
    alternatives: ["I wanted an opportunity to practise my English.", "I couldn’t find my ticket."],
    translation: "Я заметила кое-что необычное. На табло было написано «Кембридж».",
  },
  {
    prompt: "Выбери поезд, который довезёт тебя до Брайтона без пересадок.",
    question: "At the next stop you can choose a fast train back to London or a slow one straight to Brighton.",
    answer: "I’ll take the slow one. I’d like a peaceful journey.",
    alternatives: ["I’ll go back to London, thanks.", "I’ll stay on this train until Cambridge."],
    translation: "Поеду на медленном. Хочется спокойной поездки.",
  },
  {
    prompt: "Расскажи, ради кого вы собираете пластик на пляже.",
    question: "What are you going to do in Brighton?",
    answer: "We’re going to pick up plastic to protect seabirds.",
    alternatives: ["I’m going to take photos of the birds.", "I’m meeting my friends at the station."],
    translation: "Мы собираемся убирать пластик, чтобы защитить морских птиц.",
  },
  {
    prompt: "Скажи, что разговор с попутчицей помог тебе выполнить ежедневную цель.",
    question: "It was brave of you to ask. Do you often talk to strangers?",
    answer: "I try to start one conversation a day. You just helped me achieve my goal!",
    alternatives: ["I want to improve my English, but I only practise at home.", "No, I usually read on the train."],
    translation: "Я стараюсь начинать один разговор в день. Вы только что помогли мне достичь цели!",
  },
];

function storyButton() {
  const button = document.createElement("button");
  button.className = "story-entry";
  button.innerHTML = `
    <span class="story-thumb"></span>
    <span><strong>Не тот поезд</strong>Читать историю и разыграть диалог</span>
    <svg class="icon" aria-hidden="true"><use href="#chevron"/></svg>`;
  button.onclick = openStory;
  return button;
}

function makePassage() {
  const passage = byId("passage");
  const context = { improve: "улучшить", journey: "поездка" };
  const words = new Map(wordBlocks[0].map(([word, , translation, , , info]) => [
    word, {translation: context[word] ?? translation, sound: info.sound},
  ]));
  let active;
  const meaning = document.createElement("span");
  meaning.className = "story-meaning";
  meaning.lang = "ru";
  meaning.setAttribute("role", "status");

  for (const [text, translation] of trainStory) {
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

function openStory() {
  const story = byId("story");
  const reading = byId("reading");
  const practice = byId("conversation");
  const translate = byId("translateStory");
  const start = byId("startDialogue");
  const next = byId("storyNext");
  const back = byId("readAgain");
  let step = 0;
  let missed = 0;
  let readingPosition = 0;
  let dialoguePosition = 0;

  function showReading(isReading) {
    practice.hidden = back.hidden = next.hidden = isReading;
    reading.hidden = translate.hidden = start.hidden = !isReading;
    story.scrollTop = isReading ? readingPosition : dialoguePosition;
  }

  function ask() {
    const turn = trainDialogue[step];
    next.disabled = true;
    next.textContent = step === trainDialogue.length - 1 ? "Результат" : "Дальше";
    practice.innerHTML = `
      <p class="story-step">Диалог · ${step + 1} из ${trainDialogue.length}</p>
      <p class="passenger" lang="en">${turn.question}</p>
      <p class="story-prompt">${turn.prompt}</p>
      <div class="responses"></div>
      <p class="story-comment" role="status"></p>`;
    const options = practice.querySelector(".responses");
    const comment = practice.querySelector(".story-comment");
    let firstTry = true;
    for (const text of shuffle([turn.answer, ...turn.alternatives])) {
      const option = document.createElement("button");
      option.lang = "en";
      option.textContent = text;
      option.onclick = () => {
        const correct = text === turn.answer;
        playTone(correct);
        if (!correct) {
          if (firstTry) missed++;
          firstTry = false;
          option.disabled = true;
          option.classList.add("miss");
          comment.textContent = "Эта реплика не подходит к задаче. Попробуй ещё раз.";
          return;
        }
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
      step++;
      if (step < trainDialogue.length) ask();
      else finishStory();
    };
    story.scrollTop = 0;
    options.firstElementChild.focus({preventScroll: true});
  }

  function finishStory() {
    practice.innerHTML = `
      <p class="story-step">Диалог завершён</p>
      <p class="passenger" lang="en">Here’s your stop. Have a lovely day in Brighton!</p>
      <p>Вот и ваша остановка. Хорошего дня в Брайтоне!</p>
      <p class="story-prompt">С первой попытки — ${trainDialogue.length - missed} из ${trainDialogue.length}.</p>`;
    step = 0;
    missed = 0;
    next.textContent = "Повторить диалог";
    next.onclick = ask;
    story.scrollTop = 0;
  }

  byId("passage").replaceChildren();
  makePassage();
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
    if (!practice.childElementCount) ask();
  };
  back.onclick = () => {
    dialoguePosition = story.scrollTop;
    start.textContent = "К диалогу";
    showReading(true);
  };
  showReading(true);
  story.showModal();
  story.scrollTop = 0;
}
