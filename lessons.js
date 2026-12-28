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
];
