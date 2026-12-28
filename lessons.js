// The original 20 blocks remain in words.js. Only this selection is shown.
function entry(word, synonym, ru, sound, sentence, sentenceRu, description, descriptionRu, combination, meaning) {
  return [word, synonym, ru, sentence, description, { sound, sentenceRu, descriptionRu, combination, meaning }];
}

function turn(question, prompt, answer, translation, ...alternatives) {
  return { question, prompt, answer, translation, alternatives };
}

const lessons = [
  {
    title: "Место 24", quote: "Am I in your seat?",
    words: wordBlocks[0], story: trainStory, dialogue: trainDialogue,
    context: { improve: "улучшить", journey: "поездка", protect: "защитить", achieve: "достичь" },
    goodbye: ["You too! Take care of that cake!", "И вам! Берегите торт!"],
  },
  {
    title: "Чужой чемодан", quote: "Is this your bag?",
    words: [
      entry("collect", "pick up", "забирать", "кэлэ́кт", "Where can I ___ my bags?", "Где я могу забрать сумки?", "You go and get something waiting for you.", "Ты приходишь за тем, что тебя ждёт.", "___ your luggage", "забрать багаж"),
      entry("similar", "alike", "похожий", "си́милэ", "Our coats look very ___.", "Наши пальто очень похожи.", "Two things look almost the same.", "Две вещи выглядят почти одинаково.", "a ___ design", "похожий дизайн"),
      entry("notice", "spot", "замечать", "но́утис", "Did you ___ the red mark?", "Ты заметил красную метку?", "Something catches your attention.", "Что-то привлекает твоё внимание.", "___ a difference", "заметить разницу"),
      entry("label", "tag", "бирка", "лэ́йбл", "Write your name on the ___.", "Напиши имя на бирке.", "A small piece of paper attached to a bag.", "Листок, прикреплённый к сумке.", "a luggage ___", "багажная бирка"),
      entry("belong", "be owned by", "принадлежать", "било́нг", "Does this phone ___ to you?", "Этот телефон принадлежит тебе?", "An object is somebody’s property.", "Предмет является чьей-то собственностью.", "___ to someone", "принадлежать кому-то"),
      entry("owner", "possessor", "владелец", "о́унэ", "We found the ___ of the wallet.", "Мы нашли владельца кошелька.", "The person something belongs to.", "Человек, которому что-то принадлежит.", "the rightful ___", "законный владелец"),
      entry("anxious", "worried", "встревоженный", "э́нкшэс", "Dad felt ___ about the delay.", "Папа беспокоился из-за задержки.", "You fear something might go wrong.", "Ты боишься, что что-то пойдёт не так.", "feel ___", "испытывать тревогу"),
      entry("check", "verify", "проверять", "чэк", "Let me ___ the flight number.", "Дай мне проверить номер рейса.", "You make sure the details are right.", "Ты убеждаешься, что данные верны.", "___ the time", "проверить время"),
      entry("swap", "exchange", "меняться", "своп", "Can we ___ seats?", "Можем поменяться местами?", "I give you mine and you give me yours.", "Я даю тебе своё, а ты мне своё.", "___ places", "поменяться местами"),
      entry("relief", "comfort", "облегчение", "рили́ф", "What a ___ to be home!", "Какое облегчение быть дома!", "The feeling when a worry ends.", "Чувство, когда тревога проходит.", "a sense of ___", "чувство облегчения"),
    ],
    story: [
      ["I went to collect my suitcase at the airport. A purple one came round first. I grabbed it and walked towards the exit.", "Я пошла за чемоданом в аэропорту. Первым на ленте появился фиолетовый. Я схватила его и направилась к выходу."],
      ["Only then did I notice the label. It said “Luis”. My name is Lucy. Our names were similar, but the bag clearly didn’t belong to me.", "Только тогда я заметила бирку. На ней было написано «Луис». Меня зовут Люси. Наши имена были похожи, но чемодан явно был чужим."],
      ["I turned back to find the owner. An anxious man was trying to call someone. Just then my phone rang.", "Я повернула назад, чтобы найти владельца. Встревоженный мужчина пытался кому-то дозвониться. Тут у меня зазвонил телефон."],
      ["“Is this your bag?” he asked, pointing at a purple suitcase by his feet. “Let’s check the numbers before we swap,” I said. Both bags had the same little plane on the front. What a relief to see my own name on the second one!", "«Это ваша сумка?» — спросил он, показывая на фиолетовый чемодан у ног. «Давайте сверим номера, прежде чем меняться», — предложила я. На обоих чемоданах спереди был одинаковый самолётик. Какое облегчение было увидеть на втором своё имя!"],
    ],
    dialogue: [
      turn("Is this your bag?", "Скажи, что сумка похожа на твою. Попроси посмотреть бирку.", "It looks similar to mine. Can I see the label?", "Похожа на мою. Можно посмотреть бирку?", "Yes, I bought it yesterday.", "Where can I collect my bags?"),
      turn("Of course. Are you Lucy?", "Представься и уточни имя собеседника.", "Yes, I’m Lucy. Are you Luis?", "Да, я Люси. Вы Луис?", "No, she’s still on the plane.", "Is this your first flight?"),
      turn("Yes! I think you’ve got my suitcase.", "Предложи сверить номера перед обменом.", "Let’s check the numbers before we swap.", "Давайте сверим номера, прежде чем меняться.", "I’ll leave it at the exit.", "I can’t find the owner."),
    ],
    goodbye: ["They match. Here’s your bag!", "Номера совпадают. Вот ваша сумка!"],
  },
  {
    title: "Кофе на двоих", quote: "For here or to go?",
    words: [
      entry("order", "ask for", "заказывать", "о́дэ", "Can we ___ lunch now?", "Можно уже заказать обед?", "You tell a waiter what you want.", "Ты говоришь официанту, чего хочешь.", "___ a drink", "заказать напиток"),
      entry("regular", "standard", "обычный", "рэ́гьюлэ", "I’ll have the ___ size, not the large one.", "Мне обычный размер, не большой.", "This is the usual option.", "Это привычный вариант.", "a ___ coffee", "кофе стандартного размера"),
      entry("instead", "in its place", "вместо этого", "инстэ́д", "We had no bread, so I ate fruit ___.", "Хлеба не было, и я съел фрукты вместо него.", "You replace one choice with another.", "Ты заменяешь один вариант другим.", "tea ___ of coffee", "чай вместо кофе"),
      entry("recommend", "suggest", "рекомендовать", "рэкэмэ́нд", "Which cake would you ___?", "Какой торт вы посоветуете?", "You tell someone what is worth trying.", "Ты советуешь, что стоит попробовать.", "___ a café", "посоветовать кафе"),
      entry("mild", "gentle", "мягкий", "майлд", "This cheese has a ___ taste.", "У этого сыра мягкий вкус.", "A flavour that is not strong.", "Вкус, который не бывает резким.", "a ___ flavour", "мягкий вкус"),
      entry("extra", "additional", "дополнительный", "э́кстрэ", "Could I get an ___ cup?", "Можно ещё одну чашку?", "You get more than the usual amount.", "Ты получаешь больше обычного.", "an ___ shot", "дополнительная порция эспрессо"),
      entry("share", "divide up", "делить", "шэа", "Let’s ___ this pizza between us.", "Давай разделим пиццу на двоих.", "Two people each take part of one thing.", "Два человека берут по части одного целого.", "___ a dessert", "поделить десерт"),
      entry("slice", "piece", "ломтик", "слайс", "Cut me a thin ___ of bread.", "Отрежь мне тонкий ломтик хлеба.", "A flat part cut from a loaf.", "Плоская часть, отрезанная от буханки.", "a ___ of cake", "кусочек торта"),
      entry("local", "nearby", "местный", "ло́укэл", "The milk comes from a ___ farm.", "Молоко привозят с местной фермы.", "From the area where you live.", "Из района, где ты живёшь.", "a ___ bakery", "местная пекарня"),
      entry("surprise", "unexpected event", "сюрприз", "сэпра́йз", "Her visit was a lovely ___.", "Её визит стал приятным сюрпризом.", "You did not know this would happen.", "Ты не знал, что это произойдёт.", "a pleasant ___", "приятный сюрприз"),
    ],
    story: [
      ["Dad was waiting outside our local café with the dog. I went in to order two coffees. “For here or to go?” “To go, please. One regular black coffee and…”", "Папа ждал с собакой у нашей местной кофейни. Я зашла заказать два кофе. «Здесь или с собой?» — «С собой, пожалуйста. Один обычный чёрный и…»"],
      ["Dad usually drank tea. Today he wanted to try coffee instead. “What would you recommend for someone who likes a mild taste?” The barista made a small latte with extra milk.", "Обычно папа пил чай. Сегодня вместо него он захотел попробовать кофе. «Что вы посоветуете тому, кто любит мягкий вкус?» Бариста приготовил маленький латте с дополнительной порцией молока."],
      ["I bought a slice of lemon cake to share. When I got outside, Dad had a surprise for me. He was holding a little paper bag from the bakery next door.", "Я купила кусочек лимонного кекса на двоих. На улице меня ждал папин сюрприз. Он держал бумажный пакет из пекарни по соседству."],
      ["“I got us some lemon cake,” he said. We looked at the two bags and laughed. “One each, then!”", "«Я купил нам лимонный кекс», — сказал он. Мы посмотрели на два пакета и рассмеялись. «Значит, каждому по кусочку!»"],
    ],
    dialogue: [
      turn("For here or to go?", "Закажи два кофе с собой.", "Two coffees to go, please.", "Два кофе с собой, пожалуйста.", "A table for two, please.", "Just some tea for here."),
      turn("One black coffee. And the second one?", "Спроси, что посоветуют любителю мягкого вкуса.", "What would you recommend for a mild taste?", "Что вы посоветуете для мягкого вкуса?", "Which one has the most caffeine?", "How much is a regular coffee?"),
      turn("A latte with extra milk. Anything else?", "Согласись и попроси один кусочек кекса на двоих.", "Sounds good. And a slice of cake to share, please.", "Отлично. И кусочек кекса на двоих, пожалуйста.", "Just the drinks, thanks.", "Could we have two slices each?"),
    ],
    goodbye: ["Here you go. Enjoy your coffee!", "Вот ваш заказ. Наслаждайтесь кофе!"],
  },
  {
    title: "Под дождём", quote: "Can I borrow this?",
    words: [
      entry("forecast", "prediction", "прогноз", "фо́каст", "The weather ___ says it will snow.", "По прогнозу погоды будет снег.", "A report about tomorrow’s weather.", "Сводка о завтрашней погоде.", "the weather ___", "прогноз погоды"),
      entry("suddenly", "all at once", "внезапно", "са́дэнли", "The rain stopped as ___ as it began.", "Дождь кончился так же внезапно, как начался.", "It happens quickly and without warning.", "Это происходит быстро и без предупреждения.", "stop ___", "внезапно остановиться"),
      entry("shelter", "cover", "укрытие", "шэ́лтэ", "We found ___ under a bridge.", "Мы нашли укрытие под мостом.", "A place that keeps the rain off you.", "Место, где можно спрятаться от дождя.", "take ___", "укрыться"),
      entry("borrow", "take on loan", "брать на время", "бо́роу", "May I ___ your pen for a minute?", "Можно на минутку взять твою ручку?", "You take something and give it back later.", "Ты берёшь вещь и позже возвращаешь её.", "___ a book", "взять книгу на время"),
      entry("spare", "extra", "запасной", "спэа", "I keep a ___ key at work.", "Я храню запасной ключ на работе.", "You keep this in case the first one breaks.", "Это хранят на случай поломки основной вещи.", "a ___ tyre", "запасная шина"),
      entry("promise", "give my word", "обещать", "про́мис", "I ___ to call you tonight.", "Обещаю позвонить тебе вечером.", "You say you will definitely do something.", "Ты говоришь, что точно что-то сделаешь.", "___ to help", "пообещать помочь"),
      entry("avoid", "stay clear of", "избегать", "эво́йд", "Leave early to ___ the traffic.", "Выйди пораньше, чтобы избежать пробок.", "You try to keep away from something.", "Ты стараешься держаться от чего-то подальше.", "___ delays", "избежать задержек"),
      entry("narrow", "not wide", "узкий", "нэ́роу", "Only one car fits on this ___ road.", "На этой узкой дороге помещается лишь одна машина.", "There is little space from side to side.", "От одного края до другого мало места.", "a ___ path", "узкая тропинка"),
      entry("soaked", "very wet", "промокший", "соукт", "My socks were ___ after the storm.", "После грозы носки промокли насквозь.", "Even your clothes are full of water.", "Даже одежда пропиталась водой.", "get ___", "промокнуть насквозь"),
      entry("grateful", "thankful", "благодарный", "грэ́йтфул", "I’m ___ for your help.", "Я благодарен за твою помощь.", "You want to thank someone.", "Тебе хочется кого-то поблагодарить.", "deeply ___", "глубоко благодарный"),
    ],
    story: [
      ["The forecast said sunshine. But as I left the library, the sky suddenly went dark. I ran back inside for shelter.", "Прогноз обещал солнце. Но когда я вышел из библиотеки, небо внезапно потемнело. Я побежал обратно, чтобы укрыться."],
      ["A blue umbrella stood by the desk. “Can I borrow this? I promise to bring it back tomorrow.” The librarian smiled. “It’s my spare one. Take it.”", "У стойки стоял синий зонт. «Можно взять его на время? Обещаю завтра вернуть». Библиотекарь улыбнулась. «Он у меня запасной. Берите»."],
      ["To avoid the deep water on King Street, I took a narrow path behind the shops. Halfway home I saw a girl with three library books under her coat. She was already soaked.", "Чтобы обойти огромные лужи на Кинг-стрит, я пошёл по узкой тропинке за магазинами. На полпути домой я увидел девочку с тремя библиотечными книгами под пальто. Она уже промокла насквозь."],
      ["We walked back to the library together under the umbrella. “I’m so grateful,” she said. The librarian looked up. “Back already?” “Just the books,” I said. “I still need the umbrella!”", "Мы вместе вернулись в библиотеку под зонтом. «Я вам так благодарна», — сказала девочка. Библиотекарь подняла глаза. «Уже возвращаете?» — «Только книги, — сказал я. — Зонт мне ещё нужен!»"],
    ],
    dialogue: [
      turn("Are you waiting for the rain to stop?", "Попроси на время синий зонт.", "Yes. Can I borrow this blue umbrella?", "Да. Можно взять на время этот синий зонт?", "Is the library still open?", "No, I’ve got a spare umbrella."),
      turn("Sure. It’s my spare one.", "Пообещай вернуть его завтра.", "I promise to bring it back tomorrow.", "Обещаю вернуть его завтра.", "I left it at home yesterday.", "I’ll buy one next week."),
      turn("King Street is almost under water.", "Поблагодари и скажи, каким путём пойдёшь.", "Thanks! I’ll take the narrow path behind the shops.", "Спасибо! Пойду по узкой тропинке за магазинами.", "How long will the rain last?", "Thanks! Is this your coat?"),
    ],
    goodbye: ["Good idea. Stay dry!", "Хорошая идея. Не промокните!"],
  },
  {
    title: "Не тот размер", quote: "Can I return this?",
    words: [
      entry("return", "give back", "возвращать", "ритё́н", "Can I ___ these shoes to the shop?", "Можно вернуть эти туфли в магазин?", "You take an item back to the seller.", "Ты относишь товар обратно продавцу.", "___ an item", "вернуть товар"),
      entry("receipt", "proof of purchase", "чек", "риси́т", "Would you like a printed ___?", "Хотите бумажный чек?", "A slip showing what you paid.", "Бумажка с указанием уплаченной суммы.", "keep the ___", "сохранить чек"),
      entry("tight", "close-fitting", "тесный", "тайт", "These jeans are too ___ around my waist.", "Эти джинсы слишком тесные в талии.", "Clothes press against your body.", "Одежда сдавливает тело.", "a ___ fit", "плотная посадка"),
      entry("fit", "be the right size", "быть впору", "фит", "Does this jacket ___ you?", "Эта куртка тебе впору?", "Clothes are neither large nor small for you.", "Одежда тебе не велика и не мала.", "___ perfectly", "идеально сидеть"),
      entry("exchange", "swap", "обменивать", "иксчэ́йндж", "Could I ___ this shirt for a larger one?", "Можно обменять рубашку на размер побольше?", "You get another item in place of yours.", "Ты получаешь другую вещь взамен своей.", "___ a gift", "обменять подарок"),
      entry("refund", "money back", "возврат денег", "ри́фанд", "They gave me a full ___.", "Мне вернули всю сумму.", "The shop pays you back.", "Магазин отдаёт тебе деньги обратно.", "get a ___", "получить деньги обратно"),
      entry("available", "in stock", "в наличии", "эвэ́йлэбл", "Is this colour still ___?", "Этот цвет ещё в наличии?", "You can buy it here now.", "Это можно купить здесь сейчас.", "___ online", "в наличии онлайн"),
      entry("plain", "simple", "однотонный", "плэйн", "I prefer a ___ shirt without stripes.", "Я предпочитаю однотонную рубашку без полосок.", "There is no pattern on the fabric.", "На ткани нет рисунка.", "a ___ T-shirt", "однотонная футболка"),
      entry("suit", "look good on", "идти кому-то", "сьют", "Does this colour ___ me?", "Мне идёт этот цвет?", "A colour makes you look good.", "Цвет хорошо на тебе смотрится.", "___ your style", "подходить к твоему стилю"),
      entry("decision", "choice", "решение", "диси́жэн", "It was a difficult ___.", "Это было трудное решение.", "The result of thinking about your options.", "Результат обдумывания вариантов.", "make a ___", "принять решение"),
    ],
    story: [
      ["My brother gave me a red T-shirt with a tiny guitar on it. I loved it, but it was too tight across the shoulders. Luckily he’d put the receipt in the birthday card.", "Брат подарил мне красную футболку с маленькой гитарой. Она мне очень понравилась, но была тесной в плечах. К счастью, брат положил чек в открытку."],
      ["“Can I return this? It doesn’t fit.” The assistant looked at the tag. “Of course. Would you like a refund?” “I’d rather exchange it. Is a larger size available?”", "«Можно вернуть эту вещь? Она мне не впору». Продавец посмотрел на бирку. «Конечно. Хотите вернуть деньги?» — «Я бы лучше обменяла. Есть размер побольше?»"],
      ["He brought me two shirts. One was plain red. The other was dark green with the same little guitar. “Does green suit me?” I sent my brother a photo.", "Он принёс две футболки. Одна была однотонной красной. Другая — тёмно-зелёной с той же гитарой. «Мне идёт зелёный?» Я отправила брату фото."],
      ["His reply made the decision easy. “Get the green one! I’ve got the red one and we’re going to the same concert.”", "После его ответа принять решение было легко. «Бери зелёную! У меня красная, а мы ведь идём на один и тот же концерт»."],
    ],
    dialogue: [
      turn("How can I help?", "Попроси вернуть футболку и объясни причину.", "Can I return this? It’s too tight.", "Можно вернуть эту вещь? Она слишком тесная.", "Can I pay by card?", "This colour doesn’t suit my brother."),
      turn("Do you have the receipt?", "Скажи, что чек внутри открытки.", "Yes, it’s inside this birthday card.", "Да, он в этой открытке.", "No, it was a gift.", "Yes, the tag is still on it."),
      turn("Would you like a refund?", "Выбери обмен на больший размер.", "I’d like to exchange it for a larger size.", "Хочу обменять её на размер побольше.", "Yes, a full refund, please.", "Do you have a smaller one?"),
    ],
    goodbye: ["Try this green one. The fitting room is on your left.", "Примерьте эту зелёную. Примерочная слева."],
  },
  {
    title: "Ночь в отеле", quote: "Do you have a room?",
    words: [
      entry("cancel", "call off", "отменять", "кэ́нсэл", "They had to ___ the flight.", "Им пришлось отменить рейс.", "You decide a planned event won’t happen.", "Ты решаешь, что запланированное событие не состоится.", "___ a booking", "отменить бронь"),
      entry("reservation", "booking", "бронь", "рэзэвэ́йшэн", "I have a ___ under the name Lee.", "У меня бронь на имя Ли.", "A room is kept for you in advance.", "Для тебя заранее оставили номер.", "make a ___", "забронировать номер"),
      entry("single", "for one", "одноместный", "си́нгл", "I’m alone, so a ___ room is fine.", "Я один, так что одноместный номер подойдёт.", "Only one guest can sleep here.", "Здесь может спать только один гость.", "a ___ room", "одноместный номер"),
      entry("rate", "price", "тариф", "рэйт", "What is the nightly ___?", "Какой тариф за ночь?", "The amount you pay per night.", "Сумма, которую платят за ночь.", "a special ___", "специальный тариф"),
      entry("include", "cover", "включать", "инклу́д", "Does the price ___ breakfast?", "В стоимость входит завтрак?", "Something is part of the total cost.", "Что-то входит в общую стоимость.", "___ tax", "включать налог"),
      entry("request", "ask for", "запрашивать", "риквэ́ст", "Can I ___ a wake-up call?", "Можно попросить разбудить меня звонком?", "You politely say what you need.", "Ты вежливо говоришь, что тебе нужно.", "___ a receipt", "запросить чек"),
      entry("quiet", "peaceful", "тихий", "ква́йэт", "Our street is very ___ at night.", "Наша улица ночью очень тихая.", "You hear almost no noise.", "Ты почти не слышишь шума.", "a ___ corner", "тихий уголок"),
      entry("lift", "elevator", "лифт", "лифт", "Take the ___ to the sixth floor.", "Поднимитесь на лифте на шестой этаж.", "It carries people between floors.", "Он возит людей между этажами.", "wait for the ___", "ждать лифт"),
      entry("departure", "leaving", "отправление", "дипа́чэ", "Our train’s ___ is set for six.", "Отправление нашего поезда назначено на шесть.", "The moment a train leaves the station.", "Момент, когда поезд покидает станцию.", "___ time", "время отправления"),
      entry("arrange", "organise", "организовать", "эрэ́йндж", "Could you ___ a taxi for us?", "Не могли бы вы заказать нам такси?", "You plan the details so everything is ready.", "Ты продумываешь детали, чтобы всё было готово.", "___ transport", "организовать транспорт"),
    ],
    story: [
      ["At eleven the station manager had to cancel the last train. The next one was at six. I crossed the road to a small hotel.", "В одиннадцать начальнику станции пришлось отменить последний поезд. Следующий был в шесть. Я перешёл дорогу и зашёл в маленький отель."],
      ["“Do you have a room? I don’t have a reservation.” “We have one single left. The rate is sixty pounds.” “Does that include breakfast?” “Yes, from seven.”", "«У вас есть номер? У меня нет брони». — «Остался один одноместный. Тариф — шестьдесят фунтов». — «Завтрак включён?» — «Да, с семи»."],
      ["“My train leaves at six. Could I request an early breakfast?” The woman wrote down my departure time. “I’ll arrange something. Your room is at the end of the hall, away from the lift. It’s quiet there.”", "«Мой поезд в шесть. Можно попросить ранний завтрак?» Женщина записала время отправления. «Что-нибудь придумаю. Ваш номер в конце коридора, подальше от лифта. Там тихо»."],
      ["At half past five she handed me a warm paper bag. Inside were two rolls, an apple and a note: “For the journey. Good luck today!”", "В половине шестого она протянула мне тёплый бумажный пакет. Внутри были две булочки, яблоко и записка: «В дорогу. Удачи сегодня!»"],
    ],
    context: { single: "одноместный номер", arrange: "организую" },
    dialogue: [
      turn("Good evening. Do you have a reservation?", "Скажи, что брони нет. Попроси номер на одного.", "No. Do you have a single room for tonight?", "Нет. У вас есть одноместный номер на сегодня?", "Yes, under the name Lee.", "No, we need two double rooms."),
      turn("We have one left. It’s sixty pounds.", "Узнай, входит ли завтрак в тариф.", "Does the rate include breakfast?", "В тариф входит завтрак?", "Where is the lift?", "Can I pay in the morning?"),
      turn("Yes. We serve breakfast from seven.", "Объясни, когда поезд, и попроси завтрак пораньше.", "My train leaves at six. Could you arrange an early breakfast?", "У меня поезд в шесть. Можно организовать ранний завтрак?", "I’ll come down at eight.", "Can I request a quiet room?"),
    ],
    goodbye: ["I’ll have a bag ready for you at half past five.", "Я приготовлю вам пакет с завтраком к половине шестого."],
  },
];

// Each question has one correct answer and two distractors. Shuffle on display.
const storyQuestions = [
  [
    ["Why was the woman going to York?", "To celebrate her sister’s birthday", "To go to an English class", "To meet a new teacher"],
    ["Why did both tickets show seat 24?", "The seats were in different coaches.", "The tickets were for different days.", "The two passengers had booked the same seat."],
    ["What did the man remind her to take?", "Her ticket", "Her cake", "Her phone"],
  ],
  [
    ["When did Lucy first realise the bag wasn’t hers?", "When she read the name on the label", "When she opened the suitcase", "When a man called her name"],
    ["Who was trying to call Lucy?", "The owner of the bag she had taken", "An airport worker at the exit", "A friend waiting outside"],
    ["Why were the bags easy to mix up?", "Both were purple with a little plane on the front.", "Both had Lucy’s name on the label.", "Both had the same luggage number."],
  ],
  [
    ["Why did Dad wait outside?", "He was with the dog.", "He was waiting for a bus.", "He was talking to the barista."],
    ["Why did the barista add extra milk?", "Dad wanted a mild drink.", "The coffee was too hot.", "There was no tea left."],
    ["Why did they laugh outside the café?", "They had both bought lemon cake.", "The dog had eaten the cake.", "They had both ordered coffee."],
  ],
  [
    ["What was unexpected about the weather?", "The forecast had promised sunshine.", "It was much warmer than usual.", "It stopped raining near the library."],
    ["Why did the narrator take the narrow path?", "There was deep water on King Street.", "The shops were about to close.", "The librarian had lost her umbrella there."],
    ["What did they bring back that day?", "The girl’s library books", "The spare umbrella", "A coat from the shops"],
  ],
  [
    ["What was wrong with the red T-shirt?", "It was too tight across the shoulders.", "It was too long.", "It had no guitar on it."],
    ["Where did she find the receipt?", "Inside the birthday card", "In the T-shirt pocket", "On the counter at the shop"],
    ["Why did her brother suggest green?", "He was wearing red to the same concert.", "He didn’t like the guitar design.", "The green shirt cost less."],
  ],
  [
    ["Why did the traveller need a hotel?", "The last train was cancelled.", "He had lost his ticket.", "His reservation was for the wrong day."],
    ["Why couldn’t he have breakfast at the usual time?", "His train left before breakfast started.", "The hotel kitchen was closed for repairs.", "Breakfast wasn’t included in the rate."],
    ["What was in the paper bag?", "Two rolls, an apple and a note", "A sandwich, a key and a ticket", "An apple, a receipt and a map"],
  ],
];
