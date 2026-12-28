// The original 20 blocks remain in words.js. Only this selection is shown.
// Omit expressionType for individual words. The label describes the expression
// (e.g. Связка, Фразовый глагол, Идиома) independently of its word count.
function entry(word, synonym, ru, sound, synonymSound, sentence, sentenceRu, description, descriptionRu, combination, meaning, expressionType) {
  return [word, synonym, ru, sentence, description, { sound, synonymSound, sentenceRu, descriptionRu, combination, meaning, expressionType }];
}

// Reuse the glossary entry and pronunciation, but practise it in this story.
function linker(text, sentence, sentenceRu, combination, meaning) {
  const [word, synonym, ru, , description, info] = phraseBlocks.flat().find(row => row[0] === text);
  return [word, synonym, ru, sentence, description,
    {...info, expressionType: "Связка", sentenceRu, combination, meaning}];
}

function turn(question, prompt, answer, translation, ...alternatives) {
  return { question, prompt, answer, translation, alternatives };
}

// Target words are checked against the CEFR-J Wordlist v1.5 by part of speech.
// Compiled by Yukio Tono, Tokyo University of Foreign Studies (Tono Laboratory).
// https://github.com/openlanguageprofiles/olp-en-cefrj
const lessons = [
  {
    title: "Место 24", quote: "Am I in your seat?",
    words: [
      entry("platform", "boarding area", "платформа", "плэ́тфом", "бо́динг э́риэ", "The train to York leaves from ___ six.", "Поезд до Йорка отправляется с шестой платформы.", "The part of a station where people wait beside the tracks.", "Часть станции у путей, где люди ждут поезд.", "on the station ___", "на платформе вокзала"),
      entry("carriage", "coach", "вагон", "кэ́ридж", "коуч", "The café is in the next ___, just through that door.", "Кафе в соседнем вагоне, сразу за этой дверью.", "One section of a train with seats for travellers.", "Часть поезда с местами для пассажиров.", "a first-class ___", "вагон первого класса"),
      entry("embarrassed", "self-conscious", "смущённый", "имбэ́рэст", "сэлф-ко́ншэс", "I felt ___ when everyone saw my mistake.", "Я смутился, когда все заметили мою ошибку.", "You feel awkward because people noticed what you did.", "Тебе неловко, потому что другие заметили твой поступок.", "feel ___", "испытывать неловкость"),
      entry("hesitate", "pause in doubt", "колебаться", "хэ́зитэйт", "поз ин даут", "If you need help, don’t ___ to ask.", "Если нужна помощь, не стесняйся спросить.", "You wait a moment because you are unsure what to do.", "Ты медлишь, потому что не знаешь, как поступить.", "___ before answering", "помедлить перед ответом"),
      entry("misunderstanding", "mix-up", "недоразумение", "мисандэстэ́ндинг", "ми́кс-ап", "We thought you meant Tuesday. It was a ___.", "Мы думали, что вы имели в виду вторник. Произошло недоразумение.", "Two people understand the same words in different ways.", "Два человека по-разному поняли одни и те же слова.", "clear up a ___", "прояснить недоразумение"),
      entry("interrupt", "break in", "перебивать", "интэра́пт", "брэйк ин", "Please let me finish and don’t ___ me.", "Пожалуйста, дай мне договорить и не перебивай.", "You start speaking while someone else is still talking.", "Ты начинаешь говорить, пока другой человек ещё говорит.", "___ a conversation", "прервать разговор"),
      entry("announcement", "public message", "объявление", "эна́унсмэнт", "па́блик мэ́сидж", "Did you hear the ___ about the delay over the loudspeaker?", "Ты слышал объявление о задержке по громкой связи?", "Information given to many people at once.", "Информация, которую сообщают сразу многим людям.", "make an ___", "сделать объявление"),
      entry("protect", "keep safe", "защищать", "протэ́кт", "кип сэйф", "Wrap the glass in a towel to ___ it from damage.", "Заверни стакан в полотенце, чтобы он не разбился.", "You stop something from getting damaged.", "Ты оберегаешь вещь от повреждений.", "___ from harm", "защищать от вреда"),
      entry("accidentally", "by mistake", "случайно", "эксидэ́нтэли", "бай мистэ́йк", "I ___ left my ticket on the table.", "Я случайно оставила билет на столике.", "You did something without meaning to.", "Ты сделал что-то не нарочно.", "___ spill a drink", "случайно пролить напиток"),
      linker("according to", "Our train leaves at noon ___ the timetable.", "Согласно расписанию, наш поезд отправляется в полдень.", "___ my ticket", "согласно моему билету"),
    ],
    story: trainStory, dialogue: trainDialogue,
    context: { protect: "защитить", embarrassed: "мне стало неловко", hesitate: "колебаться", interrupt: "перебивать" },
    goodbye: ["You too! Take care of that cake!", "И вам! Берегите торт!"],
  },
  {
    title: "Чужой чемодан", quote: "Is this your bag?",
    words: [
      entry("reclaim", "claim back", "получать обратно", "риклэ́йм", "клэйм бэк", "Where can I ___ my lost luggage?", "Где мне получить обратно потерянный багаж?", "You get back something that belongs to you.", "Ты возвращаешь себе свою вещь.", "___ lost property", "получить обратно потерянные вещи"),
      entry("alike", "similar", "похожие", "эла́йк", "си́милэ", "The two purple bags look so ___ that I took the wrong one.", "Два фиолетовых чемодана так похожи, что я взяла чужой.", "Two things are almost the same in appearance.", "Две вещи почти не отличаются на вид.", "look ___", "выглядеть одинаково"),
      entry("recognise", "identify", "узнавать", "рэ́кэгнайз", "айдэ́нтифай", "I can ___ my bag by its yellow ribbon.", "Я могу узнать свою сумку по жёлтой ленте.", "You know someone or something because you have seen them before.", "Ты понимаешь, кто или что перед тобой, потому что уже видел это раньше.", "___ a familiar face", "узнать знакомое лицо"),
      entry("attach", "fasten", "прикреплять", "этэ́ч", "фа́сэн", "Please ___ this label to the handle.", "Прикрепите эту бирку к ручке.", "You join one thing to another so it stays in place.", "Ты закрепляешь один предмет на другом.", "___ a label", "прикрепить бирку"),
      entry("destination", "end of a trip", "пункт назначения", "дэстинэ́йшэн", "энд эв э трип", "We changed planes twice before reaching our final ___.", "Прежде чем добраться до места назначения, мы дважды пересаживались.", "The place you are travelling to.", "Место, куда ты направляешься.", "a holiday ___", "место для отдыха"),
      linker("instead of", "I picked up a stranger’s bag ___ my own.", "Я взяла чужую сумку вместо своей.", "___ a suitcase", "вместо чемодана"),
      entry("concerned", "worried", "обеспокоенный", "кэнсё́нд", "уа́рид", "Dad was ___ because my flight was three hours late.", "Папа беспокоился, потому что мой рейс задержался на три часа.", "You feel that something might be wrong.", "Ты тревожишься, что что-то идёт не так.", "deeply ___", "сильно обеспокоенный"),
      entry("terminal", "airport building", "терминал", "тё́минэл", "э́апот би́лдинг", "Our flight leaves from ___ 2 at Heathrow.", "Наш рейс вылетает из второго терминала Хитроу.", "The building where passengers check in for flights.", "Здание, где пассажиры регистрируются на рейсы.", "the arrivals ___", "терминал прилёта"),
      entry("grab", "take quickly", "схватить", "грэб", "тэйк кви́кли", "Quick, ___ the handle before the bag falls!", "Скорее хватайся за ручку, пока сумка не упала!", "You reach out and take hold of something quickly.", "Ты протягиваешь руку и быстро хватаешь предмет.", "___ someone’s arm", "схватить кого-то за руку"),
      entry("confirm", "verify", "подтверждать", "кэнфё́м", "вэ́рифай", "Could you ___ that this is your phone number?", "Подтвердите, пожалуйста, что это ваш номер телефона.", "You say that a detail is correct.", "Ты сообщаешь, что данные верны.", "___ a booking", "подтвердить бронь"),
    ],
    story: [
      ["At the airport in Rome, I followed the signs through the terminal to reclaim my bag. I thought I’d recognise it anywhere. How many people travel with a purple suitcase with a little plane on it?", "В аэропорту Рима я пошла по указателям через терминал, чтобы забрать багаж. Я думала, что узнаю свой чемодан где угодно. Ну у кого ещё есть фиолетовый чемодан с самолётиком?"],
      ["I saw one on the belt and reached out to grab it. Near the exit I read the label. The destination was right, but the name was Luis. I’m Lucy.", "Я увидела такой на ленте и потянулась за ним. У выхода я прочитала бирку. Пункт назначения совпадал, но на бирке было написано «Луис». А я Люси."],
      ["My phone rang. A man was standing beside another purple suitcase, calling the number on my label. He looked as concerned as I felt. “Is this your bag?” he asked.", "У меня зазвонил телефон. Рядом с другим фиолетовым чемоданом стоял мужчина и звонил по номеру на моей бирке. Он выглядел таким же обеспокоенным, как и я. «Это ваша сумка?» — спросил он."],
      ["The bags looked exactly alike. “I’m sorry, I took yours instead of mine!” We checked the tag numbers to confirm which bag was mine and swapped bags. Next time I’ll attach a bright yellow ribbon to mine.", "Чемоданы были как две капли воды. «Простите, я взяла ваш вместо своего!» Мы сверили номера на бирках, чтобы убедиться, где мой чемодан, и поменялись. В следующий раз я привяжу к своему ярко-жёлтую ленту."],
    ],
    dialogue: [
      turn("Is this your bag?", "Скажи, что сумка похожа на твою. Попроси посмотреть бирку.", "Our bags look alike. Can I see the label?", "Наши сумки похожи. Можно посмотреть бирку?", "Yes, I bought it yesterday.", "Where can I collect my bags?"),
      turn("Of course. Are you Lucy?", "Представься и уточни имя собеседника.", "Yes, I’m Lucy. Are you Luis?", "Да, я Люси. Вы Луис?", "No, she’s still on the plane.", "Is this your first flight?"),
      turn("Yes! I think you’ve got my suitcase.", "Извинись и скажи, что взяла его чемодан вместо своего.", "I’m sorry, I took yours instead of mine!", "Простите, я взяла ваш вместо своего!", "I’ll leave it at the exit.", "I can’t find the owner."),
    ],
    goodbye: ["That’s your name on the label. Here’s your bag!", "На бирке ваше имя. Вот ваша сумка!"],
  },
  {
    title: "Кофе на двоих", quote: "For here or to go?",
    words: [
      entry("queue", "line", "очередь", "кью", "лайн", "There were five people ahead of me in the ___.", "В очереди передо мной стояли пять человек.", "People waiting for their turn, one behind another.", "Люди, которые стоят друг за другом и ждут своей очереди.", "join the ___", "встать в очередь"),
      entry("flavour", "taste", "вкус", "флэ́йвэ", "тэйст", "The lemon gives this cake a fresh, fruity ___.", "Лимон придаёт этому кексу свежий фруктовый вкус.", "What food or drink tastes like.", "То, какой вкус имеет еда или напиток.", "a rich ___", "насыщенный вкус"),
      entry("bitter", "sharp-tasting", "горький", "би́тэ", "шап-тэ́йстинг", "Without sugar, the coffee was too ___ for me.", "Без сахара кофе был для меня слишком горьким.", "It tastes like very dark chocolate or strong black coffee.", "На вкус это напоминает тёмный шоколад или крепкий чёрный кофе.", "a ___ aftertaste", "горькое послевкусие"),
      entry("recommend", "suggest", "рекомендовать", "рэкэмэ́нд", "сэджэ́ст", "Which cake would you ___?", "Какой торт вы посоветуете?", "You tell someone what is worth trying.", "Ты советуешь, что стоит попробовать.", "___ a café", "посоветовать кафе"),
      entry("mild", "not strong", "мягкий на вкус", "майлд", "нот стронг", "This cheese is very ___, with no strong taste at all.", "У этого сыра очень мягкий вкус, совсем без резкости.", "A flavour that is not strong.", "Нерезкий, мягкий вкус.", "a ___ cheese", "сыр с мягким вкусом"),
      linker("meanwhile", "I paid for the drinks. ___, Dad was buying cake across the street.", "Я расплатилась за напитки. Тем временем папа покупал кекс на другой стороне улицы.", "___, back at the café", "тем временем в кофейне"),
      entry("charge", "ask for payment", "брать плату", "чадж", "аск фо пэ́ймэнт", "How much do you ___ for oat milk?", "Сколько вы берёте за овсяное молоко?", "You ask a customer to pay a certain amount.", "Ты назначаешь покупателю цену за товар или услугу.", "___ extra", "брать дополнительную плату"),
      entry("next door", "right beside us", "по соседству", "нэкст до", "райт биса́йд ас", "Our neighbours live right ___, in the flat beside ours.", "Наши соседи живут совсем рядом, в соседней квартире.", "In the building or room immediately beside yours.", "В здании или комнате прямо рядом с вами.", "live ___ to someone", "жить по соседству с кем-то", "Выражение"),
      entry("bakery", "bread shop", "пекарня", "бэ́йкэри", "брэд шоп", "The ___ next door sells fresh bread every morning.", "В пекарне по соседству каждое утро продают свежий хлеб.", "A place where bread and cakes are made and sold.", "Место, где пекут и продают хлеб и пироги.", "a local ___", "местная пекарня"),
      entry("discount", "price cut", "скидка", "ди́скаунт", "прайс кат", "Students get a ten per cent ___ on drinks.", "Студентам дают скидку десять процентов на напитки.", "You pay less than the usual price.", "Ты платишь меньше обычной цены.", "a student ___", "студенческая скидка"),
    ],
    story: [
      ["Dad waited outside the café with our dog while I joined the queue. He wanted to try coffee for the first time, but he didn’t like anything bitter.", "Папа ждал у кофейни с нашей собакой, а я встала в очередь. Он хотел впервые попробовать кофе, но не любил ничего горького."],
      ["“For here or to go?” the barista asked. “To go, please. One black coffee for me. What would you recommend for someone who likes a mild flavour?”", "«Здесь или с собой?» — спросил бариста. «С собой, пожалуйста. Мне один чёрный кофе. А что вы посоветуете тому, кто любит мягкий вкус?»"],
      ["“A latte with extra milk is a good option.” He started making it. “We also have a discount on lemon cake with two drinks.” It was topped with pistachios. Dad’s favourite!", "«Хороший вариант — латте с дополнительной порцией молока». Он начал готовить кофе. «К двум напиткам у нас ещё и скидка на лимонный кекс». Сверху были фисташки. Папины любимые!"],
      ["“Do you charge extra for a box?” I asked. “No, it’s free.” Meanwhile, Dad was buying a treat from the bakery next door through its little window. Outside, we opened our boxes and laughed. Two slices of lemon cake, both with pistachios!", "«За коробку нужно доплачивать?» — спросила я. «Нет, она бесплатная». Тем временем папа покупал угощение в окошке соседней пекарни. На улице мы открыли обе коробки и рассмеялись. Два кусочка лимонного кекса, и оба с фисташками!"],
    ],
    dialogue: [
      turn("For here or to go?", "Закажи два кофе с собой.", "Two coffees to go, please. One black, and…", "Два кофе с собой, пожалуйста. Один чёрный и…", "A table for two, please.", "Just some tea for here."),
      turn("One black coffee. And the second one?", "Спроси, что посоветуют любителю мягкого вкуса.", "What would you recommend for someone who likes a mild flavour?", "Что вы посоветуете тому, кто любит мягкий вкус?", "Which one has the most caffeine?", "How much is a regular coffee?"),
      turn("A latte with extra milk. Anything else?", "Согласись на латте. Скажи, что пока выберешь десерт, и спроси, из соседней ли он пекарни.", "Yes, please. Meanwhile, I’ll pick out a cake. Are these from the bakery next door?", "Да, пожалуйста. А я тем временем выберу десерт. Это из пекарни по соседству?", "Just the drinks, thanks.", "Could we have two slices each?"),
    ],
    goodbye: ["Yes, they are. The lemon cake is my favourite!", "Да, оттуда. Больше всего мне нравится лимонный кекс!"],
  },
  {
    title: "Под дождём", quote: "Can I borrow this?",
    words: [
      entry("forecast", "prediction", "прогноз", "фо́каст", "приди́кшэн", "The weather ___ says it will snow.", "По прогнозу погоды будет снег.", "A report about what the weather will be like.", "Сообщение о том, какой будет погода.", "the weather ___", "прогноз погоды"),
      entry("lightning", "flash in the sky", "молния", "ла́йтнинг", "флэш ин зэ скай", "We saw ___ before we heard the thunder.", "Мы увидели молнию, прежде чем услышали гром.", "A bright light in the sky during a storm.", "Яркая вспышка в небе во время грозы.", "a flash of ___", "вспышка молнии"),
      entry("shelter", "cover", "укрытие", "шэ́лтэ", "ка́вэ", "We found ___ under a bridge.", "Мы нашли укрытие под мостом.", "A place that keeps the rain off you.", "Место, где можно спрятаться от дождя.", "take ___", "укрыться"),
      entry("damp", "slightly wet", "влажный", "дэмп", "сла́йтли уэт", "My coat is almost dry, but the sleeves are still ___.", "Пальто почти высохло, но рукава ещё влажные.", "There is a little water in or on something.", "Внутри или на поверхности предмета есть немного воды.", "a ___ towel", "влажное полотенце"),
      linker("despite", "We got home dry ___ the heavy rain.", "Несмотря на сильный дождь, мы добрались домой сухими.", "___ the bad weather", "несмотря на плохую погоду"),
      entry("promise", "give your word", "обещать", "про́мис", "гив ё уёд", "I ___ to call you tonight.", "Обещаю позвонить тебе вечером.", "You say you will definitely do something.", "Ты говоришь, что точно что-то сделаешь.", "___ to help", "пообещать помочь"),
      entry("librarian", "library worker", "библиотекарь", "лайбрэ́эриэн", "ла́йбрэри уё́кэ", "The ___ showed me where to find the travel books.", "Библиотекарь показала мне, где найти книги о путешествиях.", "Someone who helps readers borrow books.", "Человек, который помогает читателям брать книги.", "ask the ___", "спросить библиотекаря"),
      entry("narrow", "not wide", "узкий", "нэ́роу", "нот уайд", "Only one car fits on this ___ road.", "На этой узкой дороге помещается лишь одна машина.", "There is little space from side to side.", "От одного края до другого мало места.", "a ___ path", "узкая тропинка"),
      entry("slip", "lose your footing", "поскользнуться", "слип", "луз ё фу́тинг", "Walk slowly so you don’t ___ on the wet steps.", "Иди медленно, чтобы не поскользнуться на мокрых ступенях.", "Your foot slides and you almost fall.", "Нога скользит, и ты чуть не падаешь.", "___ on ice", "поскользнуться на льду"),
      entry("thankful", "grateful", "благодарный", "сэ́нкфэл", "грэ́йтфэл", "I’m ___ for your help with my heavy bags.", "Я благодарна за помощь с тяжёлыми сумками.", "You feel pleased that someone helped you.", "Ты ценишь то, что тебе помогли.", "be ___ for support", "быть благодарным за поддержку"),
    ],
    story: [
      ["According to the forecast, it was going to be sunny. As I left the library, a flash of lightning lit up the street. I ran back inside for shelter.", "По прогнозу должно было быть солнечно. Когда я вышел из библиотеки, улицу озарила вспышка молнии. Я побежал обратно, чтобы укрыться."],
      ["When the thunder stopped, it was still raining. I pointed at a blue umbrella. “Can I borrow this? I promise to bring it back tomorrow.” The librarian smiled. “Of course. Be careful on the steps. They’re wet and you might slip.”", "Когда гром стих, дождь всё ещё шёл. Я показал на синий зонт. «Можно взять его на время? Обещаю вернуть завтра». Библиотекарь улыбнулась. «Конечно. Осторожнее на ступеньках. Там мокро, можно поскользнуться»."],
      ["King Street was under water, so I took a narrow path behind the shops. A girl was trying to keep three library books dry under her coat. The covers were already damp.", "Кинг-стрит затопило, и я пошёл по узкой тропинке за магазинами. Девочка прятала под пальто три библиотечные книги от дождя. Обложки уже были влажными."],
      ["Despite the rain, we made it back to the library together under my umbrella. The books were safe. “I’m so thankful you came along,” she said. “Back already?” asked the librarian. “Just the books,” I said. “I still need the umbrella!”", "Несмотря на дождь, мы вместе добрались до библиотеки под моим зонтом. Книги были спасены. «Как же я благодарна, что вы мне встретились», — сказала девочка. «Уже возвращаете?» — спросила библиотекарь. «Только книги. Зонт мне ещё нужен!»"],
    ],
    dialogue: [
      turn("Are you waiting for the rain to stop?", "Попроси на время синий зонт.", "Yes. Can I borrow this blue umbrella?", "Да. Можно взять на время этот синий зонт?", "Is the library still open?", "No, I’ve got a spare umbrella."),
      turn("Sure. Be careful on the steps. You might slip.", "Пообещай вернуть его завтра.", "I promise to bring it back tomorrow.", "Обещаю вернуть его завтра.", "I left it at home yesterday.", "I’ll buy one next week."),
      turn("King Street is almost under water.", "Скажи, что узкая тропинка всё ещё открыта, несмотря на дождь.", "The narrow path behind the shops is still open despite the rain.", "Узкая тропинка за магазинами всё ещё открыта, несмотря на дождь.", "How long will the rain last?", "Thanks! Is this your coat?"),
    ],
    goodbye: ["Good idea. Stay dry!", "Хорошая идея. Не промокните!"],
  },
  {
    title: "Не тот размер", quote: "Can I return this?",
    words: [
      entry("sleeve", "arm covering", "рукав", "слив", "ам ка́вэринг", "The left ___ of my jacket is longer than the right one.", "Левый рукав моей куртки длиннее правого.", "The part of a shirt that covers your arm.", "Часть рубашки, которая закрывает руку.", "roll up a ___", "закатать рукав"),
      entry("proof", "evidence", "доказательство", "пруф", "э́видэнс", "Keep the receipt as ___ that you paid.", "Сохрани чек в подтверждение оплаты.", "Something that shows a statement is true.", "То, что подтверждает правдивость утверждения.", "___ of purchase", "подтверждение покупки"),
      entry("cotton", "plant fibre", "хлопок", "ко́тэн", "плант фа́йбэ", "This T-shirt is made of 100% ___.", "Эта футболка сделана из стопроцентного хлопка.", "A soft white material that grows on a plant and is used for clothes.", "Мягкий белый материал растительного происхождения для пошива одежды.", "pure ___", "чистый хлопок"),
      entry("fit", "be the right size", "быть впору", "фит", "би зэ райт сайз", "Does this jacket still ___ you, or is it too small?", "Эта куртка тебе ещё впору или уже мала?", "Clothes are neither large nor small for you.", "Одежда тебе не велика и не мала.", "___ like a glove", "сидеть как влитой"),
      entry("exchange", "swap", "обменивать", "иксчэ́йндж", "своп", "Could I ___ this shirt for a larger one?", "Можно обменять рубашку на размер побольше?", "You get another item in place of yours.", "Ты получаешь другую вещь взамен своей.", "___ one size for another", "обменять один размер на другой"),
      entry("refund", "money back", "возврат денег", "ри́фанд", "ма́ни бэк", "They gave me a full ___.", "Мне вернули всю сумму.", "The shop pays you back.", "Магазин отдаёт тебе деньги обратно.", "get a ___", "получить деньги обратно"),
      entry("available", "in stock", "в наличии", "эвэ́йлэбл", "ин сток", "Is this colour still ___?", "Этот цвет ещё в наличии?", "You can buy it here now.", "Это можно купить здесь сейчас.", "___ online", "в наличии онлайн"),
      entry("plain", "without a pattern", "однотонный", "плэйн", "уиза́ут э пэ́тэн", "I prefer a ___ shirt without stripes.", "Я предпочитаю однотонную рубашку без полосок.", "There is no pattern on the fabric.", "На ткани нет рисунка.", "a ___ white shirt", "однотонная белая рубашка"),
      entry("pattern", "design", "узор", "пэ́тэн", "диза́йн", "The scarf has a colourful ___ of stars and circles.", "На шарфе разноцветный узор из звёзд и кругов.", "A set of shapes or colours that repeats.", "Повторяющееся сочетание фигур или цветов.", "a striped ___", "узор в полоску"),
      entry("decision", "choice", "решение", "диси́жэн", "чойс", "I tried both sizes before making my ___.", "Я примерила оба размера, прежде чем принять решение.", "The result of thinking about your options.", "Результат обдумывания вариантов.", "reach a ___", "прийти к решению"),
    ],
    story: [
      ["My brother gave me a red cotton T-shirt for my birthday. It had a tiny guitar on the left sleeve. I loved it, but it was too tight across the shoulders.", "Брат подарил мне на день рождения красную хлопковую футболку. На левом рукаве была маленькая гитара. Футболка мне очень понравилась, но оказалась тесной в плечах."],
      ["“Can I return this? It doesn’t fit,” I told the shop assistant. “Do you have proof of purchase?” Luckily my brother had put the receipt in my birthday card.", "«Можно вернуть футболку? Она мне не впору», — сказала я продавцу. «У вас есть подтверждение покупки?» К счастью, брат положил чек в поздравительную открытку."],
      ["“Would you like a refund?” “I’d rather exchange it. Is a larger size available?” He brought out two shirts. One was plain red. The other was dark green with a pattern of little guitars.", "«Хотите вернуть деньги?» — «Я бы лучше обменяла. Есть размер побольше?» Он принёс две футболки. Одна была однотонной красной. Другая — тёмно-зелёной с узором из маленьких гитар."],
      ["I couldn’t make a decision, so I sent my brother a photo. “Get the green one instead of the red one,” he wrote. “I’ve got the red one and we’re going to the same concert.”", "Я никак не могла принять решение и отправила брату фото. «Бери зелёную вместо красной, — написал он. — У меня красная, а мы ведь идём на один и тот же концерт»."],
    ],
    dialogue: [
      turn("How can I help?", "Спроси, можно ли вернуть футболку, и объясни причину.", "Can I return this? It doesn’t fit.", "Можно вернуть эту футболку? Она мне не впору.", "Can I pay by card?", "This colour doesn’t suit my brother."),
      turn("Do you have proof of purchase?", "Скажи, что чек внутри открытки.", "Yes, the receipt is inside this birthday card.", "Да, он в этой открытке.", "No, it was a gift.", "Yes, the tag is still on it."),
      turn("Would you like a refund?", "Выбери обмен на больший размер.", "I’d like to exchange it for a larger size.", "Хочу обменять её на размер побольше.", "Yes, a full refund, please.", "Do you have a smaller one?"),
    ],
    goodbye: ["Try this green one. The fitting room is on your left.", "Примерьте эту зелёную. Примерочная слева."],
  },
  {
    title: "Ночь в отеле", quote: "Do you have a room?",
    words: [
      entry("cancel", "call off", "отменять", "кэ́нсэл", "кол оф", "They had to ___ the flight.", "Им пришлось отменить рейс.", "You decide a planned event won’t happen.", "Ты решаешь, что запланированное событие не состоится.", "___ a booking", "отменить бронь"),
      entry("reservation", "booking", "бронь", "рэзэвэ́йшэн", "бу́кинг", "I have a ___ under the name Lee.", "У меня бронь на имя Ли.", "A room is kept for you in advance.", "Для тебя заранее оставили номер.", "make a ___", "забронировать номер"),
      entry("vacancy", "free room", "свободный номер", "вэ́йкэнси", "фри рум", "Every hotel in town was full, but this one had a ___.", "Все гостиницы города были заполнены, но в этой нашёлся свободный номер.", "A room that nobody has booked yet.", "Номер, который пока никто не забронировал.", "ask about a ___", "спросить о свободном номере"),
      linker("otherwise", "Set an alarm. ___, you might miss the train.", "Поставь будильник. Иначе можешь опоздать на поезд.", "hurry up, ___ we’ll be late", "поторопись, иначе мы опоздаем"),
      entry("overnight", "for the night", "на ночь", "оувэна́йт", "фо зэ найт", "We missed the last train and had to stay ___.", "Мы опоздали на последний поезд и остались ночевать.", "You stay somewhere until the next morning.", "Ты остаёшься где-то до следующего утра.", "stay ___", "остаться ночевать"),
      entry("request", "ask for", "запрашивать", "риквэ́ст", "аск фо", "Use this form to ___ a wake-up call.", "Заполните эту форму, если хотите, чтобы вас разбудили звонком.", "You politely say what you need.", "Ты вежливо говоришь, что тебе нужно.", "___ a late check-out", "попросить о позднем выезде"),
      entry("reception", "front desk", "стойка регистрации", "рисэ́пшэн", "франт дэск", "Please leave your room key at ___ when you check out.", "При выезде оставьте ключ от номера на стойке регистрации.", "The place where hotel guests check in.", "Место, где регистрируют гостей отеля.", "call ___", "позвонить на стойку регистрации"),
      entry("luggage", "baggage", "багаж", "ла́гидж", "бэ́гидж", "Can I leave my ___ here after check-out?", "Можно оставить у вас багаж после выезда?", "All the bags you take on a trip.", "Все сумки, которые ты берёшь в поездку.", "store your ___", "оставить багаж на хранение"),
      entry("departure", "leaving", "отправление", "дипа́чэ", "ли́винг", "Our train’s ___ is set for six.", "Отправление нашего поезда назначено на шесть.", "The moment a train leaves the station.", "Момент, когда поезд покидает станцию.", "___ time", "время отправления"),
      entry("arrange", "organise", "организовать", "эрэ́йндж", "о́гэнайз", "We need to ___ for a bus to collect all thirty guests.", "Нам нужно договориться, чтобы автобус забрал всех тридцать гостей.", "You plan the details so everything is ready.", "Ты продумываешь детали, чтобы всё было готово.", "___ for a taxi to come", "договориться о подаче такси"),
    ],
    story: [
      ["At eleven the railway company had to cancel the last train. The next one was at six in the morning. I needed somewhere to stay overnight.", "В одиннадцать железнодорожной компании пришлось отменить последний поезд. Следующий был в шесть утра. Мне нужно было где-то переночевать."],
      ["I left the station, went into the small hotel next door and walked up to reception. “Do you have a room? I don’t have a reservation.” The woman checked her screen. “We have one vacancy. Sixty pounds with breakfast.”", "Я вышел с вокзала, зашёл в маленький отель по соседству и подошёл к стойке регистрации. «У вас есть номер? У меня нет брони». Женщина посмотрела на экран. «Есть один свободный номер. Шестьдесят фунтов с завтраком»."],
      ["“Breakfast starts at seven,” she added. I put down my luggage. “My train leaves at six. Could I request an early breakfast? I need to leave by a quarter to six. Otherwise, I’ll miss my train.” She wrote down my departure time. “I’ll arrange something.”", "«Завтрак с семи», — добавила она. Я поставил багаж на пол. «Мой поезд в шесть. Можно попросить ранний завтрак? Мне нужно выйти в 5:45. Иначе я опоздаю на поезд». Она записала время отправления. «Что-нибудь придумаю»."],
      ["At half past five she handed me a warm paper bag. Inside were two rolls, an apple and a note. “For the journey. Good luck today!”", "В половине шестого она протянула мне тёплый бумажный пакет. Внутри были две булочки, яблоко и записка. «В дорогу. Удачи сегодня!»"],
    ],
    context: { arrange: "организую" },
    dialogue: [
      turn("Good evening. Do you have a reservation?", "Скажи, что брони нет. Попроси номер на одного.", "No. Do you have a vacancy for one person tonight?", "Нет. У вас есть одноместный номер на сегодня?", "Yes, under the name Lee.", "No, we need two double rooms."),
      turn("We have one left. It’s sixty pounds.", "Узнай, входит ли завтрак в тариф.", "Does the rate include breakfast?", "В тариф входит завтрак?", "Where is the lift?", "Can I pay in the morning?"),
      turn("Yes. We serve breakfast from seven.", "Попроси завтрак пораньше и объясни, что иначе опоздаешь на поезд.", "Could you arrange an early breakfast? Otherwise, I’ll miss my train.", "Можно организовать ранний завтрак? Иначе я опоздаю на поезд.", "I’ll come down at eight.", "Can I request a quiet room?"),
    ],
    goodbye: ["I’ll have a bag ready for you at half past five.", "Я приготовлю вам пакет с завтраком к половине шестого."],
  },
  {
    title: "Перед финалом", quote: "Can you move it?",
    words: [
      entry("clinic", "medical centre", "клиника", "кли́ник", "мэ́дикэл сэ́нтэ", "The sports ___ opens at eight.", "Спортивная клиника открывается в восемь.", "A place where you see a doctor and usually go home the same day.", "Место, где тебя осматривает врач и обычно в тот же день отпускают домой.", "a sports ___", "спортивная клиника"),
      entry("wrist", "joint above the hand", "запястье", "рист", "джойнт эба́в зэ хэнд", "I had to take my watch off my left ___.", "Мне пришлось снять часы с левого запястья.", "The part of your body where your hand meets your arm.", "Часть тела между кистью и предплечьем.", "bend your ___", "согнуть запястье"),
      entry("swollen", "bigger than usual", "опухший", "сво́улэн", "би́гэ зэн ю́жуэл", "My finger was so ___ that my ring wouldn’t come off.", "Палец так распух, что кольцо не снималось.", "A body part has grown larger after an accident.", "Часть тела увеличилась в размере после травмы.", "a ___ ankle", "опухшая лодыжка"),
      entry("painful", "sore", "болезненный", "пэ́йнфэл", "со", "It was too ___ to hold a pen.", "Держать ручку было слишком больно.", "Something hurts when you do it.", "Когда ты что-то делаешь, тебе больно.", "a ___ movement", "болезненное движение"),
      entry("examine", "check carefully", "осматривать", "игзэ́мин", "чек кэ́эфэли", "The doctor will ___ your hand before you leave.", "Перед уходом врач осмотрит твою кисть.", "You look closely at a patient to find the problem.", "Ты внимательно осматриваешь пациента, чтобы найти проблему.", "___ a patient", "осмотреть пациента"),
      entry("minor", "not serious", "незначительный", "ма́йнэ", "нот си́эриэс", "Luckily, the cut was ___ and needed no stitches.", "К счастью, порез был небольшим и швы не понадобились.", "A problem is small and not dangerous.", "Проблема небольшая и неопасная.", "a ___ cut", "небольшой порез"),
      entry("injury", "physical harm", "травма", "и́нджэри", "фи́зикэл хам", "A knee ___ kept him out of the team for a month.", "Из-за травмы колена он месяц не играл за команду.", "Harm to your body after a fall or an accident.", "Повреждение тела после падения или несчастного случая.", "a sports ___", "спортивная травма"),
      entry("bandage", "cloth wrap", "бинт", "бэ́ндидж", "клос рэп", "The nurse put a clean ___ around my arm.", "Медсестра обмотала мне руку чистым бинтом.", "A long strip of cloth you wrap around a hurt body part.", "Длинная полоска ткани, которой обматывают повреждённую часть тела.", "change a ___", "сменить повязку"),
      entry("recover", "get better", "восстановиться", "рика́вэ", "гет бэ́тэ", "How long will it take me to ___ from the fall?", "Сколько времени мне понадобится, чтобы восстановиться после падения?", "You become well again after being hurt.", "Ты снова чувствуешь себя хорошо после травмы.", "___ fully", "полностью восстановиться"),
      linker("because of", "I missed practice ___ my sore hand.", "Я пропустила тренировку из-за боли в кисти.", "___ the pain", "из-за боли"),
    ],
    story: [
      ["Despite the rain, we went out for one last game before the tennis final. I ran for a ball, fell and landed on my right hand. By lunchtime my wrist was swollen.", "Несмотря на дождь, мы вышли сыграть ещё одну партию перед теннисным финалом. Я побежала за мячом, упала и приземлилась на правую руку. К обеду запястье распухло."],
      ["At the clinic, a doctor asked me to take off my watch so she could examine my hand. “Can you move it?” I tried. “Yes, but turning it is painful.”", "В клинике врач попросила снять часы, чтобы осмотреть кисть. «Можете ею пошевелить?» Я попробовала. «Да, но поворачивать больно»."],
      ["After an X-ray, she smiled. “Nothing’s broken. It’s a minor injury.” She put a bandage around my wrist. “Give it time to recover. No tennis tomorrow.”", "Посмотрев снимок, она улыбнулась. «Перелома нет. Это лёгкая травма». Она наложила повязку на запястье. «Дайте ему восстановиться. Завтра никакого тенниса»."],
      ["I thought I’d miss the final because of my fall. Then my coach called. “Can you keep score with your left hand?” The next morning I had the best seat in the club.", "Я думала, что из-за падения пропущу финал. Тут позвонил тренер. «Сможешь вести счёт левой рукой?» На следующее утро мне досталось лучшее место в клубе."],
    ],
    context: {"swollen": "распухшее", "painful": "больно", "minor": "лёгкая", "bandage": "повязка", "examine": "осмотреть"},
    dialogue: [
      turn("What brings you in today?", "Объясни, что после падения опухло запястье.", "My wrist is swollen after a fall.", "После падения у меня опухло запястье.", "I’m here to visit a friend.", "My knee hurts when I run."),
      turn("Can you move it?", "Скажи, что двигать можешь, но поворачивать больно.", "Yes, but it’s painful to turn it.", "Да, но поворачивать больно.", "No, I can’t move it at all.", "Yes, it feels fine now."),
      turn("You’ll need to rest it for a while.", "Уточни, придётся ли пропустить игру из-за травмы.", "Will I miss tomorrow’s game because of the injury?", "Я пропущу завтрашнюю игру из-за травмы?", "Can you change the bandage now?", "What time does the clinic open?"),
    ],
    goodbye: ["Yes, but you can still go and watch.", "Да, но вы всё равно можете прийти поболеть."],
  },
  {
    title: "Первая работа", quote: "Can you start on Friday?",
    words: [
      entry("application", "formal request", "заявка", "эпликэ́йшэн", "фо́мэл риквэ́ст", "Please send your job ___ by email.", "Отправьте заявку на вакансию по электронной почте.", "You send this to a company to ask for a job.", "Ты отправляешь это в компанию, чтобы устроиться на работу.", "fill in an ___", "заполнить заявку"),
      entry("assistant", "helper", "помощник", "эси́стэнт", "хэ́лпэ", "The shop ___ helped me find a book.", "Продавец помог мне найти книгу.", "A person who helps someone else at work.", "Человек, который помогает другому в работе.", "a teaching ___", "помощник учителя"),
      entry("part-time", "for part of the week", "с неполной занятостью", "пат-та́йм", "фо пат ов зэ уик", "It’s a ___ job, just two days a week.", "Это работа с неполной занятостью, всего два дня в неделю.", "A job with fewer hours than a full working week.", "Работа, которая занимает меньше полной рабочей недели.", "a ___ position", "должность с неполной занятостью"),
      entry("deadline", "time limit", "крайний срок", "дэ́длайн", "тайм ли́мит", "The ___ for applications is noon on Friday.", "Крайний срок подачи заявок — полдень пятницы.", "The latest time you can send something in.", "Последний момент, когда ещё можно что-то сдать.", "meet a ___", "уложиться в срок"),
      entry("previous", "earlier", "предыдущий", "при́виэс", "ё́лиэ", "My ___ manager wrote me a letter before I left.", "Перед моим уходом предыдущий руководитель написал мне письмо.", "This came before the one you have now.", "Это было перед тем, что у тебя есть сейчас.", "a ___ job", "предыдущая работа"),
      entry("reliable", "dependable", "надёжный", "рила́йэбэл", "дипэ́ндэбэл", "We need someone ___ who always turns up on time.", "Нам нужен надёжный человек, который всегда приходит вовремя.", "You can trust this person to do what they say.", "Этому человеку можно доверять, он держит слово.", "a ___ worker", "надёжный работник"),
      entry("confidence", "belief in yourself", "уверенность в себе", "ко́нфидэнс", "били́ф ин ёсэ́лф", "Practising with a friend gave me the ___ to speak.", "Репетиция с другом придала мне уверенности, чтобы заговорить.", "You believe you can do something well.", "Ты веришь, что можешь с чем-то хорошо справиться.", "gain ___", "обрести уверенность"),
      entry("impression", "idea of someone", "впечатление", "импрэ́шэн", "айди́э ов са́мван", "She made a good first ___ on the manager.", "Она произвела хорошее первое впечатление на руководителя.", "The feeling you get when you first meet someone.", "Чувство, которое возникает при знакомстве с человеком.", "make an ___", "произвести впечатление"),
      entry("hire", "employ", "нанимать", "ха́йэ", "импло́й", "The store plans to ___ three people for summer.", "Магазин планирует нанять трёх человек на лето.", "You give someone a paid job.", "Ты берёшь кого-то на оплачиваемую работу.", "___ new staff", "нанять новых сотрудников"),
      entry("whether", "if", "ли", "уэ́зэ", "иф", "I asked ___ I could work on Saturdays.", "Я спросил, могу ли работать по субботам.", "This introduces a question with a yes or no answer inside a sentence.", "Так вводят косвенный вопрос с ответом «да» или «нет».", "find out ___ it’s possible", "узнать, возможно ли это", "Связка"),
    ],
    story: [
      ["The bookshop next door needed a part-time assistant. I sent in my application ten minutes before the deadline. The very next day, the manager invited me for a chat.", "В книжный магазин по соседству требовался помощник на неполный день. Я отправил заявку за десять минут до окончания приёма. Уже на следующий день управляющая пригласила меня на беседу."],
      ["I wanted to make a good impression, but her first question was about my previous job. I’d never had one. “Have you ever been responsible for anything?” she asked.", "Я хотел произвести хорошее впечатление, но первый вопрос был о моей предыдущей работе. А я ещё нигде не работал. «Вам когда-нибудь приходилось за что-то отвечать?» — спросила она."],
      ["I told her about the school book club. I’d opened the library every Friday for two years. “So you’re reliable,” she said. That gave me the confidence to ask whether I could run a club for young readers in the shop.", "Я рассказал о школьном книжном клубе. Два года я каждую пятницу открывал библиотеку. «Значит, вы надёжный человек», — сказала она. Это придало мне уверенности, и я спросил, могу ли вести в магазине клуб юных читателей."],
      ["She picked up a pile of children’s books. “That’s exactly why I want to hire someone. Can you start on Friday?”", "Она взяла стопку детских книг. «Именно для этого я и хочу нанять сотрудника. Можете начать в пятницу?»"],
    ],
    context: {"part-time": "на неполный день", "reliable": "надёжный", "hire": "нанять"},
    dialogue: [
      turn("Why are you interested in this job?", "Скажи, что любишь книги и ищешь работу на неполный день.", "I love books and I’m looking for a part-time job.", "Я люблю книги и ищу работу на неполный день.", "I’m looking for a full-time job in a café.", "I’d like to buy a book."),
      turn("Have you worked in a shop before?", "Скажи, что нет, и расскажи о своём опыте в книжном клубе.", "No, but I ran a school book club for two years.", "Нет, но я два года вёл школьный книжный клуб.", "Yes, I worked in a shop for two years.", "No, I’ve never been to a library."),
      turn("Can you start on Friday?", "Согласись и уточни, нужно ли прийти до девяти.", "Yes. Could you tell me whether I need to arrive before nine?", "Да. Подскажите, нужно ли прийти до девяти?", "Sorry, I can only start on Monday.", "Yes. How many books can I borrow?"),
    ],
    goodbye: ["Nine is fine. I’ll show you around first.", "К девяти будет в самый раз. Сначала я вам всё покажу."],
  },
  {
    title: "Лужа на кухне", quote: "Can you fix it today?",
    words: [
      entry("landlord", "property owner", "хозяин квартиры", "лэ́ндлод", "про́пэти о́унэ", "I pay rent to my ___ every month.", "Я каждый месяц плачу хозяину квартиры за аренду.", "The man you rent your home from.", "Мужчина, у которого ты снимаешь жильё.", "call the ___", "позвонить хозяину квартиры"),
      entry("pipe", "tube", "труба", "пайп", "тьюб", "Water was coming out of a broken ___ under the sink.", "Вода текла из сломанной трубы под раковиной.", "Water travels through this long hollow object.", "По этому длинному полому предмету течёт вода.", "a water ___", "водопроводная труба"),
      entry("notice", "spot", "замечать", "но́утис", "спот", "Did you ___ the wet marks on the wall?", "Ты заметил мокрые пятна на стене?", "You see something that you hadn’t seen before.", "Ты видишь то, чего раньше не замечал.", "___ a change", "заметить изменение"),
      entry("carpet", "floor covering", "ковёр", "ка́пит", "фло ка́вэринг", "We rolled up the wet ___ and took it outside.", "Мы свернули мокрый ковёр и вынесли его на улицу.", "A soft, thick covering for a floor.", "Мягкое толстое покрытие для пола.", "a fitted ___", "ковровое покрытие"),
      entry("damage", "harm", "ущерб", "дэ́мидж", "хам", "The water caused serious ___ to the wooden floor.", "Вода нанесла серьёзный ущерб деревянному полу.", "The harm an accident does to something.", "Вред, который происшествие причиняет вещи.", "cause ___", "причинить ущерб"),
      entry("fix", "repair", "чинить", "фикс", "рипэ́э", "Can you ___ the broken tap today?", "Вы можете сегодня починить сломанный кран?", "You make something broken work again.", "Ты делаешь так, чтобы сломанная вещь снова работала.", "___ a leak", "устранить протечку"),
      entry("temporary", "short-term", "временный", "тэ́мпэрэри", "шот тём", "This is only a ___ solution until the new part arrives.", "Это лишь временное решение, пока не придёт новая деталь.", "Something will last for a limited time.", "Что-то прослужит лишь ограниченное время.", "a ___ repair", "временный ремонт"),
      entry("underneath", "below", "под", "андэни́с", "било́у", "The spare key is hidden ___ the doormat.", "Запасной ключ спрятан под ковриком у двери.", "Something is directly below another object.", "Что-то находится прямо под другим предметом.", "___ the sink", "под раковиной"),
      entry("urgent", "needing attention now", "срочный", "ё́джэнт", "ни́динг этэ́ншэн нау", "It’s ___! Water is pouring into the hall.", "Это срочно! Вода льётся в коридор.", "This cannot wait until tomorrow.", "Это не может ждать до завтра.", "an ___ problem", "срочная проблема"),
      entry("unless", "except if", "если не", "анлэ́с", "иксэ́пт иф", "The room will get wet ___ we stop the water.", "Комнату зальёт, если мы не остановим воду.", "What you say will happen except in one particular case.", "Сказанное произойдёт за исключением одного случая.", "___ we act now", "если мы не примем меры сейчас", "Связка"),
    ],
    story: [
      ["I was making tea when my sock got wet. How could I fail to notice a pool of water in my own kitchen? I opened the cupboard underneath the sink. A pipe was leaking.", "Я заваривал чай, когда у меня промок носок. Как можно было не заметить лужу на собственной кухне? Я открыл шкафчик под раковиной. Текла труба."],
      ["I called my landlord. “It’s urgent. The water is almost at the hall carpet. Can you fix it today?” He told me where to turn off the water. “Otherwise, the damage could be much worse.”", "Я позвонил хозяину квартиры. «Дело срочное. Вода уже почти добралась до ковра в коридоре. Вы можете починить это сегодня?» Он объяснил, где перекрыть воду. «Иначе ущерб может быть гораздо больше»."],
      ["A plumber arrived within an hour. “I can do a temporary repair,” he said. “But I won’t be able to finish today unless I can find the right part.” He took a photo and sent it to his brother at the shop.", "Через час уже приехал сантехник. «Могу сделать временный ремонт, — сказал он. — Но сегодня не закончу, если не найду нужную деталь». Он сделал снимок и отправил брату в магазин."],
      ["Twenty minutes later his brother arrived with the part. By four, the floor was dry and I could finally make that cup of tea.", "Через двадцать минут брат привёз деталь. К четырём пол высох, и я наконец смог заварить себе чай."],
    ],
    context: {"notice": "заметить", "fix": "починить", "urgent": "срочно", "temporary": "временный"},
    dialogue: [
      turn("Hello, is everything OK in the flat?", "Сообщи хозяину квартиры о протечке под раковиной.", "No, a pipe underneath the sink is leaking.", "Нет, под раковиной течёт труба.", "Yes, everything is dry.", "No, I’ve lost my keys."),
      turn("Can it wait until tomorrow?", "Объясни, что ковёр промокнет, если ничего не сделать.", "No. The carpet will get wet unless we do something now.", "Нет. Ковёр промокнет, если мы сейчас ничего не сделаем.", "Yes, next week would be fine.", "No, I want a new carpet for the bedroom."),
      turn("I’ll send a plumber over.", "Поблагодари и спроси, где перекрыть воду.", "Thanks. Where can I turn off the water?", "Спасибо. Где можно перекрыть воду?", "Thanks. When is the rent due?", "Thanks. Can you turn the heating on?"),
    ],
    goodbye: ["There’s a blue handle under the sink. I’ll stay on the phone.", "Под раковиной есть синяя ручка. Я останусь на линии."],
  },
  {
    title: "Две двери № 8", quote: "Where’s my parcel?",
    words: [
      entry("parcel", "package", "посылка", "па́сэл", "пэ́кидж", "There was a brown ___ with my name on it.", "Там лежала коричневая посылка с моим именем.", "Something wrapped up and sent by post.", "Что-то упакованное и отправленное по почте.", "send a ___", "отправить посылку"),
      entry("delivery", "bringing an order", "доставка", "дили́вэри", "бри́нгинг эн о́дэ", "The shop offers free ___ on orders over £30.", "Магазин предлагает бесплатную доставку при заказе от 30 фунтов.", "The service that brings your order to your door.", "Услуга, благодаря которой заказ привозят к твоей двери.", "next-day ___", "доставка на следующий день"),
      entry("signature", "signed name", "подпись", "си́гнэчэ", "сайнд нэйм", "The driver asked for my ___ on his screen.", "Водитель попросил меня расписаться на экране.", "Your name written by hand to show you received something.", "Написанное от руки имя в подтверждение получения.", "require a ___", "требовать подписи"),
      entry("postman", "mail carrier", "почтальон", "по́устмэн", "мэйл кэ́риэ", "Our ___ brings the letters before lunch.", "Наш почтальон приносит письма до обеда.", "A man whose job is to bring people their letters.", "Мужчина, который разносит людям письма.", "the local ___", "местный почтальон"),
      entry("knock", "tap", "стучать", "нок", "тэп", "Please ___ on the door if the bell doesn’t work.", "Постучите в дверь, если звонок не работает.", "You hit a door with your fingers to get attention.", "Ты ударяешь пальцами по двери, чтобы привлечь внимание.", "___ twice", "постучать дважды"),
      entry("locate", "find", "найти", "лоукэ́йт", "файнд", "Can you help me ___ my missing order?", "Поможете найти мой пропавший заказ?", "You find out exactly where something is.", "Ты выясняешь, где именно что-то находится.", "___ a missing item", "найти пропавшую вещь"),
      entry("confusion", "mix-up", "путаница", "кэнфью́жэн", "ми́кс-ап", "Two streets with the same name caused a lot of ___.", "Две улицы с одним названием вызвали большую путаницу.", "People are unsure what is correct or what has happened.", "Люди не понимают, что правильно или что произошло.", "avoid ___", "избежать путаницы"),
      entry("apology", "saying sorry", "извинение", "эпо́лэджи", "сэ́йинг со́ри", "The company sent a written ___ for the mistake.", "Компания прислала письменное извинение за ошибку.", "You say or write this to show you are sorry.", "Ты говоришь или пишешь это, чтобы выразить сожаление.", "accept an ___", "принять извинение"),
      entry("nearby", "close by", "ближайший", "ниэба́й", "клоус бай", "I asked at a ___ shop just across the road.", "Я спросил в ближайшем магазине через дорогу.", "A place is only a short distance away.", "Место находится совсем недалеко.", "a ___ street", "соседняя улица"),
      entry("via", "by means of", "через", "ва́йэ", "бай минз ов", "Send us the photo ___ our app.", "Отправьте нам фото через наше приложение.", "This tells you which service someone uses to send something.", "Так указывают, каким сервисом пользуются для отправки.", "___ the website", "через сайт", "Связка"),
    ],
    story: [
      ["I stayed home all morning because of a delivery. At noon a message came via the shop’s app. “Your parcel has arrived.” I hadn’t heard anyone knock. I opened the door. Nothing.", "Всё утро я сидела дома из-за доставки. В полдень через приложение магазина пришло сообщение. «Ваша посылка доставлена». Я не слышала, чтобы кто-то стучал. Я открыла дверь. Пусто."],
      ["“Where’s my parcel?” I asked the shop. “It’s a birthday present for my dad.” The woman on the phone offered to help me locate it. “I can see a signature here. Is your name Patel?”", "«Где моя посылка? — спросила я, позвонив в магазин. — Это подарок папе на день рождения». Сотрудница предложила помочь мне её найти. «Я вижу здесь подпись. Ваша фамилия Патель?»"],
      ["That explained the confusion. A nearby shop called Patel’s had the same number as my flat. The postman had taken the box to number eight on King Street. I lived at number eight on King Road.", "Это объясняло путаницу. У соседнего магазина «Патель» был тот же номер, что и у моей квартиры. Почтальон отнёс коробку в дом восемь на Кинг-стрит. Я жила в доме восемь на Кинг-роуд."],
      ["When I got there, Mr Patel was already looking up my address. I got my box, a written apology from the delivery company and a birthday card for Dad from Mr Patel.", "Когда я пришла, мистер Патель уже искал мой адрес. Я получила коробку, письменное извинение от службы доставки и открытку для папы от мистера Пателя."],
    ],
    context: {"knock": "стучал", "nearby": "соседний", "delivery": "доставка"},
    dialogue: [
      turn("How can I help you?", "Скажи, что в приложении отмечена доставка, но посылки нет.", "The app says my parcel is here, but I can’t find it.", "По данным приложения, посылка здесь, но я не могу её найти.", "I’d like to send a parcel.", "My order arrived early. Thank you!"),
      turn("Did you get a message from us?", "Подтверди, что в полдень пришло сообщение через приложение.", "Yes, I got one via the app at noon.", "Да, в полдень через приложение.", "No, I don’t have a phone.", "Yes, a letter arrived yesterday."),
      turn("The signature says Patel. Is that you?", "Ответь, что нет, и предложи проверить соседний магазин.", "No. Could you check the nearby shop called Patel’s?", "Нет. Проверьте, пожалуйста, соседний магазин «Патель».", "Yes, that’s my signature.", "No, I want to cancel my order."),
    ],
    goodbye: ["You’re right. They have your box. I’m sorry for the confusion.", "Вы правы. Коробка у них. Простите за путаницу."],
  },
  {
    title: "Сад во дворе", quote: "Can I help out?",
    words: [
      entry("neighbourhood", "local area", "район", "нэ́йбэхуд", "ло́укэл э́риэ", "Our ___ has a new park near the school.", "В нашем районе появился новый парк рядом со школой.", "The area around your home where other people also live.", "Местность вокруг твоего дома, где живут и другие люди.", "a quiet ___", "тихий район"),
      entry("gardening", "growing plants", "садоводство", "га́дэнинг", "гро́уинг плантс", "My uncle loves ___ and spends hours growing flowers.", "Мой дядя любит садоводство и часами выращивает цветы.", "The activity of looking after flowers and vegetables.", "Занятие, связанное с уходом за цветами и овощами.", "do some ___", "поработать в саду"),
      entry("volunteer", "offer to help", "вызваться помочь", "волэнти́э", "о́фэ ту хэлп", "Would anyone like to ___ to water the tomatoes?", "Кто-нибудь хочет вызваться поливать помидоры?", "You offer to do a task without being asked or paid.", "Ты сам предлагаешь выполнить задачу без оплаты.", "___ to help", "вызваться помочь"),
      entry("rubbish", "waste", "мусор", "ра́биш", "уэйст", "Please put the ___ in the bin.", "Положите мусор в контейнер.", "Things you no longer want and throw away.", "Ненужные вещи, которые выбрасывают.", "pick up ___", "подбирать мусор"),
      entry("equipment", "tools and supplies", "инвентарь", "икви́пмэнт", "тулз энд сэпла́йз", "We keep all our garden ___ in a shed.", "Весь садовый инвентарь мы храним в сарае.", "The things you need for a particular activity.", "Вещи, необходимые для определённого занятия.", "safety ___", "защитное снаряжение"),
      entry("dig", "make a hole", "копать", "диг", "мэйк э хоул", "Can you ___ a hole for this tree?", "Можешь выкопать яму для этого дерева?", "You move earth out of the way with a tool.", "Ты убираешь землю с помощью инструмента.", "___ a hole", "выкопать яму"),
      entry("plant", "put in the ground", "сажать", "плант", "пут ин зэ граунд", "Let’s ___ these seeds in a sunny spot.", "Давай посадим эти семена на солнечном месте.", "You put seeds in the ground so they can grow.", "Ты помещаешь семена в землю, чтобы они проросли.", "___ a tree", "посадить дерево"),
      entry("organic", "grown without artificial chemicals", "органический", "ога́ник", "гроун уиза́ут атифи́шэл кэ́микэлз", "These vegetables are ___, grown without artificial chemicals.", "Эти овощи органические, их выращивают без синтетических химикатов.", "Food grown using natural methods rather than artificial chemicals.", "Еда, выращенная естественными методами без синтетических химикатов.", "___ food", "органические продукты"),
      entry("crop", "harvest", "урожай", "кроп", "ха́вист", "We had a good ___ of potatoes this year.", "В этом году у нас был хороший урожай картофеля.", "All the vegetables of one kind grown in a season.", "Все овощи одного вида, выращенные за сезон.", "a good ___", "хороший урожай"),
      entry("including", "with", "включая", "инклу́динг", "уиз", "Six people came, ___ two children.", "Пришли шесть человек, включая двоих детей.", "You name someone or something that is part of a larger group.", "Ты называешь кого-то или что-то из более крупной группы.", "___ everyone", "включая всех", "Связка"),
    ],
    story: [
      ["I’d just moved to the neighbourhood and didn’t know anyone. One Saturday I saw a sign on our gate. “New gardening club. Everyone welcome, including beginners.”", "Я только переехала в этот район и никого не знала. Однажды в субботу на воротах я увидела объявление. «Новый клуб садоводов. Приглашаем всех, включая новичков»."],
      ["Three people were clearing rubbish from the yard. I wasn’t sure whether they needed another pair of hands. “Can I help out?” I asked. “Of course! We have enough equipment for everyone.”", "Трое людей убирали мусор во дворе. Я не была уверена, нужны ли им ещё рабочие руки. «Могу помочь?» — спросила я. «Конечно! Инвентаря на всех хватит»."],
      ["I learnt how to dig small holes and plant tomatoes. We wanted to grow organic vegetables, so we used compost from a local farm. I was the first to volunteer to water the garden on Sundays.", "Я научилась копать небольшие лунки и сажать помидоры. Мы хотели выращивать органические овощи, поэтому взяли компост на местной ферме. Я первой вызвалась поливать сад по воскресеньям."],
      ["By August we had our first crop. It was just enough for one big bowl of salad. We carried a table into the yard. For the first time, I knew everyone sitting round it.", "К августу мы собрали первый урожай. Его хватило как раз на одну большую миску салата. Мы вынесли стол во двор. Впервые я знала всех, кто за ним сидел."],
    ],
    context: {"volunteer": "вызваться", "plant": "сажать", "organic": "органические", "dig": "копать"},
    dialogue: [
      turn("Hi! Have you come to join the gardening club?", "Скажи, что недавно переехала и хочешь помочь.", "Yes, I’m new to the neighbourhood. Can I help out?", "Да, я недавно в этом районе. Могу помочь?", "No, I’m looking for the station.", "Yes, I’m here to buy a salad."),
      turn("Have you brought any tools?", "Скажи, что нет, и спроси, предоставляют ли всё, включая перчатки.", "No. Do you provide everything, including gloves?", "Нет. Вы выдаёте всё, включая перчатки?", "Yes, I have my own gloves.", "No, I don’t want to get my hands dirty."),
      turn("Yes, we do. Can you come back another day?", "Предложи поливать сад по воскресеньям.", "I can water the garden on Sundays.", "Я могу поливать сад по воскресеньям.", "I can dig holes right now.", "I’m away every weekend."),
    ],
    goodbye: ["Perfect. I’ll put your name down for Sunday.", "Отлично. Запишу вас на воскресенье."],
  },
  {
    title: "Песня для Анны", quote: "Will you sing with me?",
    words: [
      entry("farewell", "goodbye", "прощание", "фэауэ́л", "гудба́й", "We gathered to say ___ to our music teacher.", "Мы собрались, чтобы попрощаться с учительницей музыки.", "You say this when someone is leaving for a long time.", "Это говорят, когда кто-то надолго уезжает.", "say ___", "попрощаться"),
      entry("invitation", "request to come", "приглашение", "инвитэ́йшэн", "риквэ́ст ту кам", "I received an ___ to the school concert.", "Я получил приглашение на школьный концерт.", "A message asking you to come to an event.", "Сообщение, в котором тебя зовут на мероприятие.", "accept an ___", "принять приглашение"),
      entry("choir", "singing group", "хор", "ква́йэ", "си́нгинг груп", "My sister sings in the school ___.", "Моя сестра поёт в школьном хоре.", "A group of people who sing together.", "Группа людей, которые поют вместе.", "join a ___", "вступить в хор"),
      entry("talented", "gifted", "талантливый", "тэ́лэнтид", "ги́фтид", "She’s a ___ musician who can play any song by ear.", "Она талантливая музыкантша, может подобрать любую песню на слух.", "Someone has a natural ability to do something very well.", "У человека есть природная способность делать что-то очень хорошо.", "a ___ singer", "талантливый певец"),
      entry("surprise", "amaze", "удивить", "сэпра́йз", "эмэ́йз", "We hope to ___ her with a song she hasn’t heard for years.", "Мы надеемся удивить её песней, которую она не слышала много лет.", "You do something that someone doesn’t expect.", "Ты делаешь то, чего другой человек не ожидает.", "___ a friend", "удивить друга"),
      entry("curtain", "stage drape", "занавес", "кё́тэн", "стэйдж дрэйп", "The red ___ went up and the show began.", "Красный занавес поднялся, и представление началось.", "A large piece of cloth that hides the stage.", "Большое полотнище, которое закрывает сцену.", "behind the ___", "за занавесом"),
      entry("courage", "bravery", "смелость", "ка́ридж", "брэ́йвэри", "It took a lot of ___ to sing alone.", "Чтобы спеть одному, понадобилось много смелости.", "You do something even though you’re afraid.", "Ты делаешь что-то, хотя тебе страшно.", "find the ___ to speak", "набраться смелости заговорить"),
      entry("loud", "noisy", "громкий", "лауд", "но́йзи", "The music was so ___ that I couldn’t hear you.", "Музыка была такой громкой, что я тебя не слышал.", "A sound is strong and easy to hear from far away.", "Звук сильный, его легко услышать издалека.", "a ___ voice", "громкий голос"),
      entry("applause", "clapping", "аплодисменты", "эпло́з", "клэ́пинг", "The room filled with ___ as the singers bowed.", "Зал наполнился аплодисментами, когда певцы поклонились.", "People hit their hands together to show they liked the show.", "Люди хлопают в ладоши, чтобы показать, что им понравилось выступление.", "a round of ___", "бурные аплодисменты"),
      entry("throughout", "all through", "на протяжении", "сруа́ут", "ол сру", "She smiled ___ the entire song.", "Она улыбалась на протяжении всей песни.", "Something continues from the beginning to the end of an event.", "Что-то длится от начала до конца события.", "___ the evening", "на протяжении всего вечера", "Связка"),
    ],
    story: [
      ["Our music teacher Anna was moving abroad. We wanted to say farewell, so we sent her an invitation to our last school concert. The choir had a plan to surprise her with the first song she’d ever taught us.", "Наша учительница музыки Анна переезжала за границу. Мы хотели попрощаться и отправили ей приглашение на наш последний школьный концерт. Хор задумал удивить её первой песней, которую она с нами разучила."],
      ["My friend Max had the first line. He was a talented singer, but five minutes before the show I found him behind the curtain, shaking. “I can’t do it unless someone starts with me. Will you sing with me?”", "Первую строчку должен был спеть мой друг Макс. Он был талантливым певцом, но за пять минут до начала я нашла его за занавесом. Он дрожал. «У меня не получится, если кто-нибудь не начнёт вместе со мной. Споёшь со мной?»"],
      ["I was scared too. Then I saw Anna in the front row. She gave us a little wave. That gave me the courage to step up to the microphone. We sang the first line together.", "Мне тоже было страшно. Тут я увидела Анну в первом ряду. Она слегка помахала нам. Это придало мне смелости подойти к микрофону. Первую строчку мы спели вместе."],
      ["Anna sang along throughout the song. The applause was so loud that we almost missed her last words. “One more time?” This time, she joined us on stage.", "Анна подпевала нам на протяжении всей песни. Аплодисменты были такими громкими, что мы едва расслышали её последние слова. «Ещё разок?» На этот раз она вышла к нам на сцену."],
    ],
    context: {"talented": "талантливый", "loud": "громкими", "applause": "аплодисменты"},
    dialogue: [
      turn("I’m nervous. Will you sing with me?", "Согласись спеть вместе первую строчку.", "Of course. Let’s sing the first line together.", "Конечно. Давай споём первую строчку вместе.", "Sorry, I’ve forgotten the words.", "You should sing the first line alone."),
      turn("Where will you stand?", "Пообещай стоять рядом всю песню.", "I’ll stand next to you throughout the song.", "Я буду стоять рядом с тобой всю песню.", "I’ll sit in the front row.", "I’ll wait behind the curtain."),
      turn("Look, there’s Anna! Shall we tell her what we’re singing?", "Предложи сохранить песню в секрете, чтобы удивить Анну.", "No, let’s keep it a secret and surprise her.", "Нет, давай сохраним это в тайне и удивим её.", "Yes, let’s show her the words now.", "No, let’s cancel the concert."),
    ],
    goodbye: ["Good idea. There’s the music. Ready?", "Отличная идея. Вот и музыка. Готова?"],
  },
];

// Each question has one correct answer and two distractors. Shuffle on display.
const storyQuestions = [
  [
    ["Why was the woman going to York?", "To celebrate her sister’s birthday", "To go to an English class", "To meet a new teacher"],
    ["Why did both tickets show seat 24?", "The seats were in different carriages.", "The tickets were for different days.", "The two passengers had booked the same seat."],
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
  [
    ["What was the player doing when she fell?", "Running for a ball", "Cycling to the clinic", "Taking off her watch"],
    ["Why did the doctor ask her to take off her watch?", "To examine her hand", "To check the time", "To fix the watch"],
    ["How did the player take part in the final?", "She kept score.", "She played with her left hand.", "She took photos."],
  ],
  [
    ["When did he apply?", "Just before the deadline", "After the bookshop closed for good", "Two weeks after the deadline"],
    ["Why did the manager think he was reliable?", "He had opened the library every Friday.", "He had managed a shop before.", "He had sent in his application early."],
    ["What did the manager want the new assistant to do?", "Run a club for young readers", "Deliver books to schools", "Open a new shop"],
  ],
  [
    ["How did he first realise something was wrong?", "His sock got wet.", "His landlord called.", "He heard a loud noise."],
    ["Why did he turn off the water?", "To prevent more damage", "To wash the carpet", "To make tea"],
    ["Who brought the part?", "The plumber’s brother", "The landlord", "A neighbour"],
  ],
  [
    ["Who was the present for?", "Her father", "Mr Patel", "The postman"],
    ["What helped her work out where the box was?", "The name on the signature", "A photo of her door", "A call from her father"],
    ["What was different about the two addresses?", "The street names", "The numbers", "The towns"],
  ],
  [
    ["Where did she learn about the club?", "On a sign on the gate", "In a newspaper", "At a farm"],
    ["What did she offer to do every Sunday?", "Water the garden", "Bring compost", "Make lunch"],
    ["What changed for her by August?", "She knew the people around the table.", "She had moved away.", "She had opened a shop."],
  ],
  [
    ["Why did the choir choose this song?", "It was the first song Anna taught them.", "It was the shortest song they knew.", "Max had written it."],
    ["What did Max ask his friend to do?", "Start the song with him", "Move the microphone", "Find Anna a seat"],
    ["What happened when they sang again?", "Anna came up on stage.", "The audience left.", "Max sang alone."],
  ],
];
