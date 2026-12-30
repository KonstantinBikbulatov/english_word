const trainStory = [
  ["I was on platform six with a cake for my sister’s birthday when I heard an announcement. The train to York was leaving from platform nine. In two minutes!", "Я стояла на шестой платформе с тортом на день рождения сестры, когда услышала объявление. Поезд до Йорка отправлялся с девятой платформы. Через две минуты!"],
  ["I held the box tight to protect the cake and ran. I made it! A man in seat 24 was on the phone.", "Я крепко прижала коробку к себе, чтобы не помять торт, и побежала. Успела! На месте 24 мужчина говорил по телефону."],
  ["I didn’t want to interrupt him. He saw me hesitate and put his phone down. “Oh, am I in your seat?”", "Мне не хотелось его перебивать. Он заметил, что я колеблюсь, и отложил телефон. «Ой, я на вашем месте?»"],
  ["“I think there’s been a misunderstanding. According to my ticket, this is my seat.” We compared tickets. Both said 24. He pointed to the B on mine. “This is carriage C. You want the next one.”", "«Думаю, произошло недоразумение. Судя по билету, это моё место». Мы сверили билеты. В обоих стояло 24. Он показал на букву B в моём билете. «Это вагон C. Вам в следующий»."],
  ["I felt embarrassed. In my hurry, I’d accidentally got into the wrong part of the train. He smiled. “Don’t worry. Just don’t forget your ticket!”", "Мне стало неловко. В спешке я случайно села не в ту часть поезда. Он улыбнулся. «Ничего страшного. Только билет не забудьте!»"],
];

const trainDialogue = [
  {
    prompt: "Вежливо объясни, почему ты думаешь, что это твоё место.",
    question: "Oh, am I in your seat?",
    answer: "I think there’s been a misunderstanding. My ticket says seat 24.",
    alternatives: ["Excuse me. Is this the train to York?", "Sorry, could you move your bag off the table?"],
    translation: "Кажется, произошло недоразумение. У меня в билете указано место 24.",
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
    question: "We’re both going to York. Which carriage are you in?",
    answer: "According to my ticket, I’m in carriage B. Is this the right one?",
    alternatives: ["Coach B. How long is the journey to York?", "Coach C. Am I in the right seat?"],
    translation: "Судя по билету, мне в вагон B. Я в нужном вагоне?",
  },
  {
    prompt: "Попроси придержать дверь. Обе руки заняты коробкой с тортом.",
    question: "This is carriage C. B is through that door. Do you need a hand?",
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
  // Use curated review words when supplied. Older lessons highlight earlier expressions.
  for (const [index, earlier] of lessons.entries()) {
    if (earlier === lesson) break;
    for (const [word, , translation, , , info] of earlier.words) {
      if ((lesson.review ? lesson.review.includes(word) : info.expressionType) && !words.has(word)) {
        words.set(word, {translation, sound: info.sound, reviewLesson: index + 1});
      }
    }
  }
  // Match a whole expression, including its spaces, as one tappable target.
  const targets = [...words.keys()].sort((a, b) => b.length - a.length)
    .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp("\\b(" + targets.join("|") + ")\\b", "i");
  let active;
  const meaning = document.createElement("span");
  meaning.className = "story-meaning";
  meaning.lang = "ru";
  meaning.setAttribute("role", "status");

  for (const [text, translation] of lesson.story) {
    const paragraph = document.createElement("p");
    const parts = text.split(pattern);
    for (const [i, part] of parts.entries()) {
      const entry = words.get(part.toLowerCase());
      if (!entry) {
        paragraph.append(part);
        continue;
      }
      const button = document.createElement("button");
      button.className = entry.reviewLesson ? "story-review" : "story-word";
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
        const source = entry.reviewLesson ? ` · Урок ${entry.reviewLesson}` : "";
        meaning.textContent = `${part} [${entry.sound}] — ${entry.translation}${source}`;
        paragraph.after(meaning);
        meaning.scrollIntoView({block: "nearest"});
      };
      // Keep punctuation attached to a highlighted word on narrow screens.
      const marks = parts[i + 1]?.match(/^[.,!?;:’”]+/)?.[0];
      if (marks) {
        const unit = document.createElement("span");
        unit.style.whiteSpace = "nowrap";
        unit.append(button, marks);
        paragraph.append(unit);
        parts[i + 1] = parts[i + 1].slice(marks.length);
      } else paragraph.append(button);
    }
    const russian = document.createElement("p");
    russian.className = "story-russian";
    russian.lang = "ru";
    russian.textContent = translation;
    passage.append(paragraph, russian);
  }
  if (lesson.grammar) {
    const [topic, hint] = lesson.grammar;
    const note = document.createElement("details");
    note.className = "grammar";
    note.lang = "ru";
    const title = document.createElement("summary");
    title.textContent = topic;
    note.append(title, hint);
    passage.append(note);
  }
}

function openStory() {
  byId("story").hidden = false;
  byId("passage").replaceChildren();
  makePassage(lessons[state.block]);
  const translate = byId("translateStory");
  translate.setAttribute("aria-pressed", "false");
  translate.textContent = "Показать перевод";
  translate.onclick = () => {
    const visible = translate.getAttribute("aria-pressed") !== "true";
    translate.setAttribute("aria-pressed", visible);
    translate.textContent = visible ? "Скрыть перевод" : "Показать перевод";
  };
  renderQuiz();
}

function renderQuiz() {
  const record = progress();
  const quiz = byId("storyQuiz");
  const questions = storyQuestions[state.block];
  const button = byId("storyContinue");
  const step = record.quizStep ?? 0;
  button.hidden = !record.read;
  button.onclick = () => goToStage(nextStage("story"));
  if (step === questions.length) {
    quiz.innerHTML = `<p class="quiz-success">✓ Все три ответа верны</p>
      <button class="secondary">Повторить вопросы</button>`;
    quiz.querySelector("button").onclick = () => {
      record.quizStep = 0;
      save();
      renderQuiz();
    };
    return;
  }

  const [prompt, answer, ...alternatives] = questions[step];
  quiz.innerHTML = `<p class="story-step">По сюжету · Вопрос ${step + 1} из ${questions.length}</p>
    <h3 lang="en">${prompt}</h3>
    <div class="responses"></div><p class="quiz-status" role="status"></p>`;
  const options = quiz.querySelector(".responses");
  for (const text of shuffle([answer, ...alternatives])) {
    const option = document.createElement("button");
    option.lang = "en";
    option.textContent = text;
    option.onclick = () => {
      const correct = answer === text;
      playTone(correct);
      if (!correct) {
        option.disabled = true;
        option.classList.add("miss");
        quiz.querySelector(".quiz-status").textContent = "Загляни в историю и попробуй ещё раз.";
        return;
      }
      record.quizStep = step + 1;
      if (record.quizStep === questions.length) record.read = true;
      save();
      refreshSteps();
      renderQuiz();
      const focus = button.hidden ? quiz.querySelector("button") : button;
      focus.focus({preventScroll: true});
      quiz.scrollIntoView({block: "nearest"});
    };
    options.append(option);
  }
}

function openDialogue() {
  const lesson = lessons[state.block];
  const turns = lesson.dialogue;
  const record = progress();
  record.turn ??= 0;
  record.missed ??= [];
  const panel = byId("conversation");
  panel.hidden = false;
  panel.innerHTML = `
    <div class="chat" role="log" aria-label="Переписка"></div>
    <div id="reply"></div>
    <div class="chat-actions">
      <button class="secondary" id="readAgain">К истории</button>
      <button class="primary" id="storyNext">Дальше</button>
    </div>`;
  const chat = panel.querySelector(".chat");
  const next = byId("storyNext");
  const reply = byId("reply");
  byId("readAgain").onclick = () => goToStage("story");

  function bubble(text, mine = false, translation = "") {
    const message = document.createElement("p");
    message.className = mine ? "outgoing" : "incoming";
    message.lang = "en";
    message.textContent = text;
    if (translation) {
      const meaning = document.createElement("small");
      meaning.lang = "ru";
      meaning.textContent = translation;
      message.append(meaning);
    }
    chat.append(message);
    chat.scrollTop = chat.scrollHeight;
  }

  function ask() {
    if (record.turn === turns.length) {
      record.dialogueDone = true;
      refreshSteps();
      save();
      bubble(lesson.goodbye[0], false, lesson.goodbye[1]);
      reply.innerHTML = `<p class="story-step">Диалог завершён · С первой попытки — ${turns.length - record.missed.length} из ${turns.length}</p>`;
      byId("readAgain").textContent = "Повторить диалог";
      byId("readAgain").onclick = () => {
        record.turn = 0;
        record.missed = [];
        goToStage("dialogue");
      };
      next.disabled = false;
      next.textContent = "Испытание →";
      next.onclick = () => goToStage("exam");
      return;
    }
    const turn = turns[record.turn];
    bubble(turn.question);
    next.disabled = true;
    next.textContent = record.turn === turns.length - 1 ? "Результат" : "Дальше";
    reply.innerHTML = `<p class="story-step">Реплика ${record.turn + 1} из ${turns.length}</p>
      <p class="story-prompt">${turn.prompt}</p><div class="responses"></div>
      <p class="story-comment" role="status"></p>`;
    const options = reply.querySelector(".responses");
    for (const text of shuffle([turn.answer, ...turn.alternatives])) {
      const option = document.createElement("button");
      option.lang = "en";
      option.textContent = text;
      option.onclick = () => {
        const correct = text === turn.answer;
        playTone(correct);
        if (!correct) {
          if (!record.missed.includes(record.turn)) record.missed.push(record.turn);
          save();
          option.disabled = true;
          option.classList.add("miss");
          reply.querySelector(".story-comment").textContent = "Попробуй другую реплику.";
          return;
        }
        record.turn++;
        save();
        refreshSteps();
        reply.replaceChildren();
        bubble(text, true, turn.translation);
        next.disabled = false;
        next.focus({preventScroll: true});
        next.scrollIntoView({block: "nearest"});
      };
      options.append(option);
    }
    next.onclick = () => {
      ask();
      chat.scrollIntoView({block: "nearest"});
    };
  }

  for (const turn of turns.slice(0, record.turn)) {
    bubble(turn.question);
    bubble(turn.answer, true, turn.translation);
  }
  ask();
}
