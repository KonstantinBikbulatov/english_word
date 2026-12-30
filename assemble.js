// Each entry uses the lesson headword as its key. Alternative answers must use
// the same tiles, including repetitions. Only the finished phrase shows punctuation.
const b1PhraseTasks = {
  platform: ["С какой платформы отправляется наш поезд?", "Which|platform|does|our train|leave from?"],
  carriage: ["Как мне найти шестой вагон?", "How|can|I|find|carriage|six?"],
  embarrassed: ["Мне было неловко из-за своей ошибки.", "I|felt|embarrassed|about|my mistake."],
  hesitate: ["Не стесняйтесь попросить о помощи.", "Don’t|hesitate|to ask|for|help."],
  misunderstanding: ["Думаю, произошло недоразумение.", "I|think|there’s|been|a misunderstanding."],
  interrupt: ["Простите, что перебиваю ваш разговор.", "I’m|sorry|to|interrupt|your conversation."],
  announcement: ["Вы слышали объявление о нашем поезде?", "Did|you|hear|the announcement|about|our train?"],
  protect: ["Этот чехол защитит мой телефон от дождя.", "This case|will|protect|my phone|from rain."],
  accidentally: ["Я случайно сел не на то место.", "I|accidentally|sat|in|the wrong seat.", "I|sat|in|the wrong seat|accidentally.", "Accidentally,|I|sat|in|the wrong seat."],
  "according to": ["Согласно моему билету, я в вагоне B.", "According to|my ticket,|I’m|in|carriage B.", "I’m|in|carriage B|according to|my ticket."],

  reclaim: ["Где я могу забрать чемодан?", "Where|can|I|reclaim|my suitcase?"],
  alike: ["Эти два чемодана выглядят очень похоже.", "These|two|suitcases|look|very|much|alike."],
  recognise: ["Я узнаю свою сумку по красной ленте.", "I|recognise|my bag|by|the red ribbon."],
  attach: ["Вы могли бы прикрепить фото к бланку?", "Could|you|attach|a photo|to|the form?"],
  destination: ["Какой у вас конечный пункт назначения?", "What|is|your|final|destination?"],
  "instead of": ["Я взял вашу сумку вместо своей.", "I|took|your bag|instead of|mine.", "Instead of|mine,|I|took|your bag."],
  concerned: ["Я начинаю беспокоиться о своём чемодане.", "I’m|getting|concerned|about|my suitcase."],
  terminal: ["Из какого терминала вы вылетели?", "Which|terminal|did|you|fly from?"],
  grab: ["Поможешь мне схватить эту сумку?", "Can|you|help me|grab|that bag?"],
  confirm: ["Можете подтвердить номер вашего рейса?", "Could|you|confirm|your flight|number?"],

  queue: ["Это конец очереди?", "Is|this|the end|of|the queue?"],
  flavour: ["Какой вкус тебе больше всего нравится?", "Which|flavour|do|you|like|best?"],
  bitter: ["Этот кофе для меня слишком горький.", "This coffee|is|too|bitter|for me.", "For me,|this coffee|is|too|bitter."],
  recommend: ["Можете посоветовать что-нибудь без сахара?", "Can|you|recommend|something|without|sugar?"],
  mild: ["Мне нравится этот нежный сыр с хлебом.", "I|like|this mild|cheese|with bread."],
  meanwhile: ["Тем временем я найду нам столик.", "Meanwhile,|I’ll|find|us|a table.", "I’ll|find|us|a table|meanwhile."],
  charge: ["Вы берёте дополнительную плату за овсяное молоко?", "Do|you|charge|extra|for|oat milk?"],
  "next door": ["Мой друг работает в магазине по соседству.", "My friend|works|in|the shop|next door.", "My friend|works|next door|in|the shop."],
  bakery: ["Из какой пекарни эти булочки?", "Which|bakery|are|these rolls|from?"],
  discount: ["У вас есть скидка для студентов?", "Do|you|offer|a discount|for|students?"],

  forecast: ["Что в прогнозе погоды на сегодня?", "What|does|the weather|forecast|say|for today?"],
  lightning: ["Ты видел ту вспышку молнии?", "Did|you|see|that flash|of|lightning?"],
  shelter: ["Давай найдём укрытие от дождя.", "Let’s|find|shelter|from|the rain."],
  damp: ["Рукава моей куртки всё ещё влажные.", "The sleeves|of|my jacket|are|still|damp."],
  despite: ["Несмотря на дождь, мы пошли домой пешком.", "Despite|the rain,|we|walked|home.", "We|walked|home|despite|the rain."],
  promise: ["Обещаю вернуть ваш зонт.", "I|promise|to return|your|umbrella."],
  librarian: ["Библиотекарь одолжила мне свой зонт.", "The librarian|lent|me|her|umbrella."],
  narrow: ["Эта дорожка слишком узкая для нас двоих.", "This path|is|too|narrow|for both|of us."],
  slip: ["На мокрых ступеньках легко поскользнуться.", "It’s|easy|to|slip|on|wet steps.", "On|wet steps,|it’s|easy|to|slip."],
  thankful: ["Я так благодарен за вашу помощь.", "I’m|so|thankful|for|your help."],

  sleeve: ["Левый рукав немного длиннее.", "The left|sleeve|is|a little|longer."],
  proof: ["Вам нужно подтверждение того, что я заплатил?", "Do|you|need|proof|that I paid?"],
  cotton: ["Эта рубашка из чистого хлопка?", "Is|this shirt|made|of|pure|cotton?"],
  fit: ["Эта рубашка мне не по размеру.", "This|shirt|doesn’t|fit|me."],
  exchange: ["Можно обменять её на размер поменьше?", "Can|I|exchange|it|for|a smaller size?"],
  refund: ["Я хотел бы получить полный возврат денег.", "I’d|like|to get|a full|refund."],
  available: ["Эта куртка есть в синем цвете?", "Is|this|jacket|available|in blue?"],
  plain: ["Мне больше нравятся однотонные рубашки, чем полосатые.", "I|prefer|plain|shirts|to|striped ones."],
  pattern: ["Мне нравится узор на этой рубашке.", "I|like|the pattern|on|this shirt."],
  decision: ["Мне нужно время, чтобы принять решение.", "I|need|time|to make|a decision."],

  cancel: ["Почему вы отменили мой рейс?", "Why|did|you|cancel|my flight?"],
  reservation: ["У меня бронь на имя Браун.", "I|have|a reservation|under|the name|Brown."],
  vacancy: ["У вас есть свободный номер на сегодня?", "Do|you|have|a vacancy|for tonight?"],
  otherwise: ["Поторопимся, иначе мы опоздаем на поезд.", "Let’s|hurry.|Otherwise,|we’ll|miss|the train."],
  overnight: ["Можно оставить здесь сумки на ночь?", "Can|we|leave|our bags|here|overnight?", "Can|we|leave|our bags|overnight|here?"],
  request: ["Можно попросить номер потише?", "Can|I|request|a quieter|room?"],
  reception: ["Я оставил ключ на стойке регистрации.", "I|left|my key|at|reception.", "At|reception,|I|left|my key."],
  luggage: ["Вам помочь с багажом?", "Can|I|help you|with|your luggage?"],
  departure: ["В какое время мы отправляемся?", "What|is|our|departure|time?"],
  arrange: ["Можете организовать для нас такси?", "Could|you|arrange|a taxi|for us?"],

  clinic: ["Где ближайшая спортивная клиника?", "Where|is|the nearest|sports|clinic?"],
  wrist: ["Ты можешь согнуть левое запястье?", "Can|you|bend|your left|wrist?"],
  swollen: ["У меня до сих пор опухший палец.", "My|finger|is|still|swollen."],
  painful: ["Мне больно открывать эту дверь.", "It’s|painful|for me|to open|this door."],
  examine: ["Вы можете осмотреть мою руку?", "Could|you|examine|my|hand?"],
  minor: ["К счастью, это был небольшой порез.", "Luckily,|it|was|a minor|cut.", "It|was|a minor|cut|luckily."],
  injury: ["Как ты получил эту травму?", "How|did|you|get|this injury?"],
  bandage: ["Мне нужно сменить повязку?", "Do|I|need|to change|the bandage?"],
  recover: ["Надеюсь, я полностью восстановлюсь.", "I|hope|I’ll|recover|fully.", "I|hope|I’ll|fully|recover."],
  "because of": ["Мы остановились из-за боли.", "We|had|to stop|because of|the pain.", "Because of|the pain,|we|had|to stop."],

  application: ["Вы получили мою заявку на работу?", "Have|you|received|my job|application?"],
  assistant: ["Я работаю помощником в библиотеке.", "I|work|as|a library|assistant."],
  "part-time": ["Я ищу работу с неполной занятостью.", "I’m|looking|for|a part-time|job."],
  deadline: ["Когда истекает срок подачи заявок?", "When|is|the deadline|for|applications?"],
  previous: ["Чем вы занимались на предыдущей работе?", "What|did|you|do|in|your previous|job?"],
  reliable: ["Нам нужен надёжный человек.", "We|need|someone|who|is|reliable."],
  confidence: ["Это придало мне больше уверенности в себе.", "That|gave|me|more|confidence."],
  impression: ["Я хочу произвести хорошее впечатление.", "I|want|to make|a good|impression."],
  hire: ["Сколько человек вы хотите нанять?", "How many|people|do|you|want|to hire?"],
  whether: ["Она спросила, могу ли я начать завтра.", "She|asked|whether|I|could start|tomorrow."],

  landlord: ["Мне стоит позвонить хозяину квартиры?", "Should|I|call|the|landlord?"],
  pipe: ["Из этой трубы течёт вода.", "Water|is|coming|from|this pipe."],
  notice: ["Когда ты заметил эту проблему?", "When|did|you|notice|the problem?"],
  carpet: ["Давай уберём ковёр из коридора.", "Let’s|take|the carpet|out of|the hall."],
  damage: ["Вода причинила большой ущерб?", "Did|the water|cause|much|damage?"],
  fix: ["Вы можете починить это сегодня?", "Can|you|fix|it|today?"],
  temporary: ["Это лишь временное решение.", "This|is|only|a temporary|solution."],
  underneath: ["Поставь ведро под раковину.", "Put|the bucket|underneath|the kitchen|sink."],
  urgent: ["Мне нужно сообщить о срочной проблеме.", "I|need|to report|an urgent|problem."],
  unless: ["Мы опоздаем, если не поторопимся.", "We’ll|be|late|unless|we|hurry.", "Unless|we|hurry,|we’ll|be|late."],

  parcel: ["Где моя посылка с книгами?", "Where|is|my parcel|of|books?"],
  delivery: ["Сколько стоит доставка на дом?", "How much|does|home|delivery|cost?"],
  signature: ["Вам здесь нужна моя подпись?", "Do|you|need|my signature|here?"],
  postman: ["Почтальон уже приходил?", "Has|the|postman|been|yet?"],
  knock: ["Ты слышал, как кто-то стучал?", "Did|you|hear|someone|knock?"],
  locate: ["Мы пытаемся найти ваш заказ.", "We|are|trying|to locate|your order."],
  confusion: ["Хочу избежать дальнейшей путаницы.", "I|want|to avoid|any more|confusion."],
  apology: ["Пожалуйста, примите наши извинения за задержку.", "Please|accept|our apology|for|the delay."],
  nearby: ["Мы нашли её в соседнем магазине.", "We|found|it|in|a nearby shop."],
  via: ["Я отправила фото через приложение.", "I|sent|the photo|via|the app.", "Via|the app,|I|sent|the photo."],

  neighbourhood: ["Я недавно переехала в этот район.", "I|recently|moved|to|this neighbourhood.", "I|moved|to|this neighbourhood|recently.", "Recently,|I|moved|to|this neighbourhood."],
  gardening: ["Моя сестра увлекается садоводством.", "My sister|is|really|into|gardening."],
  volunteer: ["Кто хочет вызваться поливать цветы?", "Who|would like|to volunteer|to water|the flowers?"],
  rubbish: ["Давай соберём весь мусор.", "Let’s|pick|up|all|the rubbish.", "Let’s|pick|all|the rubbish|up."],
  equipment: ["Где хранится наш садовый инвентарь?", "Where|do|we|keep|our garden|equipment?"],
  dig: ["Насколько глубоко нужно копать?", "How|deep|do|we|need|to dig?"],
  plant: ["Что нам посадить в этом году?", "What|should|we|plant|this year?", "This year,|what|should|we|plant?"],
  organic: ["Мы выращиваем органические овощи.", "We|grow|our own|organic|vegetables."],
  crop: ["У нас был хороший урожай помидоров.", "We|had|a good|crop|of|tomatoes."],
  including: ["Пришли десять человек, включая меня.", "Ten|people|came,|including|me.", "Including|me,|ten|people|came."],

  farewell: ["Пора попрощаться с нашей учительницей.", "It’s|time|to say|farewell|to our teacher."],
  invitation: ["Ты получил моё приглашение на концерт?", "Did|you|get|my invitation|to the concert?"],
  choir: ["Как давно ты поёшь в хоре?", "How long|have|you|been|in the choir?"],
  talented: ["У неё очень талантливый брат.", "She|has|a very|talented|brother."],
  surprise: ["Как нам удивить нашу учительницу?", "How|can|we|surprise|our teacher?"],
  curtain: ["Кто прячется за занавесом?", "Who|is|hiding|behind|the curtain?"],
  courage: ["Это придало мне смелости спеть.", "That|gave|me|the courage|to sing."],
  loud: ["Музыка для тебя слишком громкая?", "Is|the music|too|loud|for you?"],
  applause: ["Мы слышали аплодисменты из коридора.", "We|could hear|the applause|from|the hall.", "From|the hall,|we|could hear|the applause."],
  throughout: ["Она улыбалась на протяжении всего концерта.", "She|smiled|throughout|the entire|concert.", "Throughout|the entire|concert,|she|smiled."],

  helmet: ["Этот шлем хорошо на тебе сидит?", "Does|this helmet|fit|you|properly?"],
  cycle: ["Сколько ты проезжаешь на велосипеде каждый день?", "How far|do|you|cycle|each day?"],
  bent: ["Переднее колесо погнулось или просто разболталось?", "Is|the front wheel|bent|or|just loose?"],
  mechanical: ["Может, это механическая неполадка?", "Could|it|be|a mechanical|problem?"],
  tighten: ["Можешь затянуть этот винт?", "Can|you|tighten|this|screw?"],
  safety: ["Вы бесплатно проверяете безопасность велосипеда?", "Do|you|offer|a free|safety check?"],
  mechanic: ["Может ли механик сегодня посмотреть мой велосипед?", "Could|a mechanic|look at|my bike|today?"],
  cautious: ["Почему ты так осторожен на поворотах?", "Why|are|you|so cautious|on corners?"],
  properly: ["Оба тормоза теперь работают как следует?", "Are|both brakes|working|properly|now?"],
  whenever: ["Каждый раз, когда я поворачиваю налево, что-то щёлкает.", "It|clicks|whenever|I|turn left."],

  ingredient: ["Угадаешь секретный ингредиент?", "Can|you|guess|the secret|ingredient?"],
  spicy: ["Красный суп сегодня очень острый?", "Is|the red soup|very|spicy|today?"],
  allergic: ["У кого-нибудь из гостей есть аллергия на молоко?", "Are|any of|our guests|allergic|to milk?"],
  stir: ["Как часто мне помешивать суп?", "How often|should|I|stir|the soup?"],
  peanut: ["В заправке есть арахисовое масло?", "Does|the dressing|contain|any|peanut oil?"],
  taste: ["Хочешь попробовать суп?", "Would|you|like|to taste|the soup?"],
  vegetarian: ["Какие из этих блюд вегетарианские?", "Which|of|these dishes|are|vegetarian?"],
  ginger: ["Сколько имбиря нам добавить?", "How much|ginger|should|we|add?"],
  contain: ["В этом соусе есть сливки?", "Does|this sauce|contain|any|cream?"],
  besides: ["Что в этом есть кроме имбиря?", "What else|is|in it|besides|ginger?"],

  admission: ["Для студентов вход бесплатный?", "Is|admission|free|for|students?"],
  sculpture: ["Кто создал скульптуру у входа?", "Who|made|the sculpture|by|the entrance?"],
  guide: ["Где мы встретимся с экскурсоводом?", "Where|will|we|meet|our guide?"],
  marble: ["Эта статуя сделана из мрамора?", "Is|this statue|made|of|marble?"],
  historic: ["Можно посетить старинную ратушу?", "Can|we|visit|the historic|town hall?"],
  object: ["Какой предмет здесь самый старый?", "Which|object|is|the oldest|here?"],
  display: ["Где выставят наши рисунки?", "Where|will|they|display|our drawings?"],
  curious: ["Что тебе так любопытно?", "What|are|you|so curious|about?"],
  artist: ["Художник жил в этом доме?", "Did|the artist|live|in|this house?"],
  beneath: ["Что ты нашёл под лестницей?", "What|did|you|find|beneath|the stairs?"],

  campsite: ["Далеко отсюда до кемпинга?", "How far|is|the campsite|from|here?"],
  tent: ["Поможешь мне поставить палатку?", "Can|you|help me|put up|the tent?"],
  pole: ["Где вторая стойка палатки?", "Where|is|the other|tent|pole?"],
  stormy: ["Сегодня ночью будет буря?", "Will|it|be|stormy|tonight?"],
  mud: ["Пожалуйста, смой грязь с ботинок.", "Please|wash|the mud|off|your boots."],
  stream: ["Отсюда слышно ручей?", "Can|you|hear|the stream|from here?"],
  flood: ["Может ли река затопить эту тропу?", "Could|the river|flood|this|path?"],
  steep: ["Эта тропа слишком крутая для детей?", "Is|the path|too steep|for|children?"],
  outdoors: ["Тебе доводилось ночевать на открытом воздухе?", "Have|you|ever|slept|outdoors?"],
  provided: ["Можно остаться, если будем вести себя тихо.", "We|can stay|provided|we|keep quiet."],

  device: ["Можно воспользоваться другим устройством?", "Can|I|use|another|device?"],
  delete: ["Ты хотел удалить этот альбом?", "Did|you|mean|to delete|this album?"],
  upload: ["Куда я могу загрузить фотографии?", "Where|can|I|upload|my photos?"],
  password: ["Как изменить пароль?", "How|do|I|change|my password?"],
  network: ["Мы подключены к одной сети?", "Are|we|on|the same|network?"],
  digital: ["У тебя есть цифровая копия?", "Do|you|have|a digital|copy?"],
  restore: ["Как нам восстановить альбом?", "How|can|we|restore|the album?"],
  precious: ["Почему тебе так дорога эта фотография?", "Why|is|this photo|so precious|to you?"],
  privacy: ["Можно изменить настройки приватности?", "Can|I|change|my privacy|settings?"],
  regarding: ["Я звоню по поводу пропавшего альбома.", "I’m|calling|regarding|a missing|album."],

  kitten: ["Сколько этому котёнку на фотографии?", "How old|is|the kitten|in|this picture?"],
  collar: ["Какого цвета был ошейник у вашей кошки?", "What colour|was|the collar|on|your cat?"],
  vet: ["Нам стоит отвезти его к ветеринару?", "Should|we|take him|to|the vet?"],
  adopt: ["Ты хотел бы взять домой котёнка?", "Would|you|like|to adopt|a kitten?"],
  feed: ["Как часто мне его кормить?", "How often|should|I|feed|him?"],
  fur: ["У него ещё немного мокрая шерсть.", "His fur|is|still|a little|wet."],
  tiny: ["Видишь это крошечное пятнышко?", "Can|you|see|that tiny|spot?"],
  noticeboard: ["У входа есть доска объявлений?", "Is|there|a noticeboard|near|the entrance?"],
  rescue: ["Кто помог тебе спасти кошку?", "Who|helped|you|rescue|the cat?"],
  wherever: ["Он находит меня, где бы я ни прятался.", "He|finds|me|wherever|I hide.", "Wherever|I hide,|he|finds|me."],

  ferry: ["Когда отправляется следующий паром на остров?", "When|does|the next ferry|leave|for the island?"],
  port: ["Как мне добраться до порта?", "How|do|I|get|to the port?"],
  board: ["Можно уже подняться на паром?", "Can|we|board|the ferry|now?"],
  coastal: ["Какие прибрежные деревни мы можем посетить?", "Which|coastal villages|can|we|visit?"],
  wildlife: ["Каких диких животных мы можем увидеть?", "What kind|of wildlife|can|we|see?"],
  dolphin: ["Ты когда-нибудь видел дельфина?", "Have|you|ever|seen|a dolphin?"],
  surface: ["Что движется прямо под поверхностью воды?", "What’s|moving|just below|the water’s|surface?"],
  distance: ["Видишь маяк вдалеке?", "Can|you|see|the lighthouse|in the distance?"],
  observe: ["Где можно понаблюдать за тюленями?", "Where|can|we|observe|the seals?"],
  shortly: ["Мы скоро отправимся.", "We|will|be|leaving|shortly."],

  charity: ["В какую благотворительную организацию идут деньги?", "Which charity|does|the money|go|to?"],
  stall: ["Кто завтра будет торговать за книжным прилавком?", "Who|will|run|the book stall|tomorrow?"],
  amount: ["Какую сумму нужно заплатить?", "What|is|the total|amount|due?"],
  afford: ["Нам хватит денег на все три книги?", "Can|we|afford|all|three books?"],
  fund: ["Как мне помочь библиотечному фонду?", "How|can|I|help|the library fund?"],
  penny: ["У меня нет ни пенни.", "I|haven’t|got|a single|penny."],
  "second-hand": ["Вы продаёте подержанные комиксы?", "Do|you|sell|second-hand|comics?"],
  generous: ["Это было очень щедро с твоей стороны.", "That|was|very generous|of|you."],
  contribute: ["Хотите сделать взнос в наш фонд?", "Would|you|like|to contribute|to our fund?"],
  per: ["Сколько вы берёте за коробку?", "How much|do|you|charge|per box?"],

  studio: ["Можно уже зайти в студию?", "Can|I|come into|the studio|now?"],
  broadcast: ["Ты слышал вчерашнюю передачу?", "Did|you|hear|yesterday’s|broadcast?"],
  interview: ["Кто возьмёт интервью у капитана команды?", "Who|will|interview|the team|captain?"],
  producer: ["Продюсер видел наши вопросы?", "Has|the producer|seen|our|questions?"],
  live: ["Мы в прямом эфире на радио?", "Are|we|live|on|the radio?"],
  journalist: ["Почему вы стали журналистом?", "Why|did|you|become|a journalist?"],
  signal: ["Что означает этот красный сигнал?", "What|does|that|red signal|mean?"],
  volume: ["Можете немного убавить громкость?", "Could|you|turn down|the volume|a little?"],
  pause: ["Почему пауза была такой долгой?", "Why|was|there|such a long|pause?"],
  initially: ["Что ты изначально собирался спросить?", "What|did|you|initially|plan|to ask?"],

  race: ["Во сколько завтра начинается забег?", "When|does|the race|start|tomorrow?"],
  pace: ["Можем бежать в более медленном темпе?", "Can|we|run|at a slower|pace?"],
  signpost: ["Ты видел указатель у моста?", "Did|you|see|the signpost|by the bridge?"],
  register: ["Где я могу зарегистрироваться на забег?", "Where|can|I|register|for the race?"],
  competitor: ["Твой брат был твоим главным соперником?", "Was|your brother|your|main|competitor?"],
  slope: ["Насколько крутой склон после поворота?", "How steep|is|the slope|after|the bend?"],
  exhausted: ["Почему ты выглядишь таким измотанным?", "Why|do|you|look|so exhausted?"],
  support: ["Кто пришёл поддержать нашу команду?", "Who|came|to support|our|team?"],
  participant: ["Каждый участник получает бутылку воды?", "Does|each participant|get|a water|bottle?"],
  eventually: ["В конце концов мы нашли нужную тропу.", "We|eventually|found|the right|path.", "Eventually,|we|found|the right|path."],

  workshop: ["Мастер-класс подходит для начинающих?", "Is|the workshop|suitable|for|beginners?"],
  pottery: ["Ты когда-нибудь пробовал заниматься гончарным делом?", "Have|you|ever|tried|pottery?"],
  shape: ["Как мне придать форму основанию?", "How|do|I|shape|the base?"],
  handle: ["Миску уже безопасно брать в руки?", "Is|it|safe|to handle|the bowl?"],
  instructor: ["Может ли инструктор показать мне это ещё раз?", "Could|the instructor|show me|that|again?"],
  delicate: ["Эта чашка слишком хрупкая для повседневного использования?", "Is|this cup|too delicate|for|daily use?"],
  unique: ["Что делает эту вещь такой особенной?", "What|makes|this piece|so|unique?"],
  pot: ["Можно сделать цветочный горшок?", "Can|I|make|a flower|pot?"],
  technique: ["Какая техника лучше всего подходит новичкам?", "Which technique|works|best|for|beginners?"],
  afterwards: ["После этого мы вместе выпили чаю.", "We|had|tea|together|afterwards.", "Afterwards,|we|had|tea|together."],

  astronomer: ["Как вы стали астрономом?", "How|did|you|become|an astronomer?"],
  orbit: ["Можете показать мне орбиту кометы?", "Can|you|show me|the comet’s|orbit?"],
  distant: ["Это огни далёкого города?", "Are|those lights|from|a distant|town?"],
  comet: ["Когда комета вернётся?", "When|will|the comet|come|back?"],
  visible: ["Это видно невооружённым глазом?", "Is|it|visible|to|the naked eye?"],
  horizon: ["Посмотри чуть выше линии морского горизонта.", "Look|just|above|the sea|horizon."],
  observation: ["Где лучшее место для наблюдения?", "Where|is|the best|observation|point?"],
  darkness: ["Ты видишь в темноте?", "Can|you|see|in|the darkness?"],
  steadily: ["Огонёк теперь движется равномерно?", "Is|the light|moving|steadily|now?"],
  nevertheless: ["Мы устали. Тем не менее мы остались.", "We|were tired.|Nevertheless,|we|stayed."],
  "access": ["У кого есть доступ в гараж?", "Who|has|access|to|the garage?"],
  "traffic jam": ["Длинная пробка перекрыла обе полосы.", "A|long traffic jam|blocked|both|lanes."],
  "vehicle": ["Здесь может проехать только одна машина.", "Only|one vehicle|can|pass|here."],
  "transport": ["Нам нужен более удобный общественный транспорт.", "We|need|better|public|transport."],
  "reduce": ["Что, если бы мы попробовали уменьшить шум?", "What if|we tried|to reduce|the|noise?"],
  "promote": ["Они хотят поощрять пешие прогулки на работу.", "They|want|to promote|walking|to work."],
  "propose": ["Что ты предлагаешь взамен?", "What|do|you|propose|instead?"],
  "central": ["Встретимся на центральном вокзале.", "Meet|me|at|the central|station."],
  "environmental": ["Они изучили экологические последствия поездок на машине.", "They|studied|the environmental|cost|of driving."],
  "consequently": ["В результате мы опоздали на час.", "Consequently,|we|arrived|an hour|late."],
  "property": ["Кому принадлежит соседний дом?", "Who|owns|the property|next|door?"],
  "parking": ["Парковка входит в арендную плату?", "Is|parking|included|in|the rent?"],
  "advert": ["В объявлении сказано, что можно с животными.", "The advert|says|pets|are|welcome."],
  "agreement": ["Можно сначала посмотреть договор?", "May|I|see|the agreement|first?"],
  "deposit": ["Подскажите, каков размер залога?", "Could you|tell me|how much|the deposit|is?"],
  "furnish": ["Кто обставит спальню?", "Who|will|furnish|the|bedroom?"],
  "advertise": ["Они рекламируют свои комнаты в кампусе.", "They|advertise|their rooms|on|campus."],
  "accessible": ["До здания удобно добираться автобусом?", "Is|the building|accessible|by|bus?"],
  "annual": ["Каков ежегодный сбор за обслуживание?", "How much|is|the annual|service|charge?"],
  "approximately": ["Это стоит около пятидесяти фунтов.", "It|costs|approximately|fifty|pounds."],
  "poetry": ["Раньше она писала стихи по ночам.", "She|used to|write|poetry|at night.", "At night|she|used to|write|poetry."],
  "performer": ["Первый исполнитель спел песню.", "The|first performer|sang|a|song."],
  "spectator": ["Каждый зритель получил программу.", "Every|spectator|received|a|programme."],
  "poet": ["Ты встречался с поэтом?", "Have|you|met|the|poet?"],
  "prize": ["Кто выиграл приз в прошлом году?", "Who|won|the prize|last|year?"],
  "attend": ["Можем мы пойти на чтения вместе?", "Can|we|attend|the reading|together?"],
  "recite": ["Я могу прочитать всё стихотворение наизусть.", "I|can|recite|the whole|poem."],
  "artistic": ["Наша школа поощряет творческое самовыражение.", "Our|school|encourages|artistic|expression."],
  "impressive": ["Какой впечатляющий финал!", "What|an impressive|way|to|finish!"],
  "aloud": ["Попробуй произнести свои реплики вслух.", "Try|saying|your|lines|aloud."],
  "accessory": ["Какой аксессуар ты бы выбрал?", "Which|accessory|would|you|choose?"],
  "routine": ["Давай изменим привычный распорядок.", "Let’s|change|our|usual|routine."],
  "tablet": ["Попробуй оставить планшет дома.", "Try|leaving|your tablet|at|home."],
  "workout": ["Мы закончили тренировку до завтрака.", "We|finished|our workout|before|breakfast.", "Before|breakfast|we|finished|our workout."],
  "limit": ["Можем звонить только в экстренных случаях?", "Can|we|limit|calls|to emergencies?"],
  "switch": ["Давай перейдём на бумажную карту.", "Let’s|switch|to|a paper|map."],
  "ignore": ["Не игнорируй предупреждающие знаки.", "Don’t|ignore|the|warning|signs."],
  "active": ["Как тебе удаётся оставаться активным?", "How|do|you|stay|active?"],
  "aware": ["Я знал о проблеме.", "I|was|aware|of|the problem."],
  "frequently": ["Как часто ты проверяешь сообщения?", "How|frequently|do|you|check messages?"],
  "account": ["Питание составляет десять процентов.", "Meals|account|for|ten|per cent."],
  "expense": ["Это необходимый расход?", "Is|this|a|necessary|expense?"],
  "tax": ["В цену уже входит налог?", "Does|the price|already|include|tax?"],
  "currency": ["Где можно обменять валюту?", "Where|can|we|exchange|currency?"],
  "calculate": ["Можешь вычислить полную стоимость?", "Can|you|calculate|the total|cost?"],
  "repay": ["Нам не придётся возвращать долг сегодня.", "We|won’t have to|repay|it|today."],
  "waste": ["Зачем зря тратить деньги на такси?", "Why|waste|money|on|taxis?"],
  "financial": ["Нам нужен чёткий финансовый план.", "We|need|a|clear|financial plan."],
  "responsible": ["Я отвечаю за наш бюджет.", "I’m|responsible|for|our|budget."],
  "monthly": ["Проверим ежемесячные расходы.", "Let’s|check|our|monthly|spending."],
  "achievement": ["Какое твоё главное достижение?", "What|is|your|greatest|achievement?"],
  "future": ["Нашим будущим студентам нужна поддержка.", "Our|future|students|need|support."],
  "career": ["Ты когда-нибудь думал о карьере в преподавании?", "Have you|ever|considered|a career|in teaching?"],
  "scholarship": ["Я подал заявку на стипендию.", "I|applied|for|a|scholarship."],
  "ambitious": ["Это был амбициозный план.", "That|was|an|ambitious|plan."],
  "graduate": ["Каждый выпускник получил письмо.", "Each|graduate|received|a|letter."],
  "accomplish": ["Вместе мы можем добиться большего.", "Together|we|can|accomplish|more.", "We|can|accomplish|more|together."],
  "fluent": ["Ты свободно владеешь французским?", "Are|you|fluent|in|French?"],
  "proud": ["Я горжусь своей командой.", "I’m|proud|of|my|team."],
  "fluently": ["Ты можешь бегло читать по-английски?", "Can|you|read|English|fluently?"],
};

function phraseTile(part) {
  const text = part.replace(/[,.!?]+$/, "");
  return /^(I([’']|$)|Brown$)/.test(text) ? text : text[0].toLowerCase() + text.slice(1);
}

function openAssembly(restart = false) {
  dialog.close();
  const key = gameKey(state.block, "assemble");
  if (restart || !state.games[key]) state.games[key] = newGame(state.games[key]);
  game = state.games[key];
  byId("assemble").hidden = false;
  showPhrase();
}

function showPhrase() {
  const panel = byId("assemble");
  const id = game.draft?.id ?? game.order[0].find(i => !game.done.includes(i));
  const word = lessonWords[state.block][id][0];
  const [prompt, ...answers] = phraseTasks[word];
  const variants = answers.map(answer => answer.split("|").map(phraseTile));
  const tiles = variants[0];
  // Store indices rather than words so an identical tile can occur twice.
  // An older save can refer to a different set of tiles. Reset only this draft.
  if (!game.draft || game.draft.phrase !== answers[0]) {
    const bank = shuffle(tiles.map((_, index) => index));
    while (variants.some(parts => parts.every((part, i) => part === tiles[bank[i]]))) {
      bank.push(bank.shift());
    }
    game.draft = {id, phrase: answers[0], bank, chosen: []};
  }
  const {bank, chosen} = game.draft;
  panel.innerHTML = `
    <h3 id="phrasePrompt" tabindex="-1"></h3>
    <div class="phrase-label">Твой ответ <button id="phraseClear">Очистить</button></div>
    <div id="phraseAnswer" class="tiles" role="group" aria-label="Твой ответ"></div>
    <div id="phraseNote" role="status"></div>
    <div id="phraseBank" class="tiles" role="group" aria-label="Части фразы"></div>
    <div class="phrase-actions">
      <button id="phraseHint" class="secondary">Подсказка</button>
      <button id="phraseCheck" class="primary">Проверить</button>
    </div>`;
  byId("phrasePrompt").textContent = prompt;
  const answer = byId("phraseAnswer");
  const pool = byId("phraseBank");
  const note = byId("phraseNote");
  const check = byId("phraseCheck");
  const hint = byId("phraseHint");
  const clear = byId("phraseClear");

  function tile(index, remove) {
    const button = document.createElement("button");
    button.textContent = tiles[index];
    button.lang = "en";
    button.dataset.tile = index;
    button.title = remove ? "Вернуть в набор" : "Добавить в ответ";
    button.onclick = event => {
      if (remove) chosen.splice(chosen.indexOf(index), 1);
      else chosen.push(index);
      render();
      if (!event.detail) (pool.querySelector(":enabled") ?? check).focus();
    };
    return button;
  }
  for (const index of bank) pool.append(tile(index, false));

  // Follow the longest valid beginning, including alternative word orders.
  function bestMatch() {
    let best = {length: -1};
    variants.forEach((parts, index) => {
      let length = 0;
      while (length < chosen.length && tiles[chosen[length]] === parts[length]) length++;
      if (length > best.length) best = {length, parts, index};
    });
    return best;
  }

  function render(message = "") {
    save();
    updateMeter();
    const done = game.done.includes(id);
    answer.classList.toggle("correct", done);
    note.className = "";
    note.textContent = message;
    pool.hidden = hint.hidden = clear.hidden = done;
    if (done) {
      answer.innerHTML = `<strong lang="en">${answers[bestMatch().index].replaceAll("|", " ")}</strong>`;
      note.className = "positive";
      note.textContent = "Верно!";
      check.disabled = false;
      check.textContent = game.done.length === 10 ? "Итоги" : "Следующая фраза";
      check.onclick = () => {
        if (game.done.length === 10) return finish();
        delete game.draft;
        showPhrase();
        byId("phrasePrompt").focus({preventScroll: true});
        byId("activityTitle").scrollIntoView({block: "nearest"});
      };
      return;
    }
    answer.replaceChildren(...chosen.map(index => tile(index, true)));
    if (!chosen.length) answer.textContent = "Выбери части фразы внизу";
    for (const button of pool.children) button.disabled = chosen.includes(Number(button.dataset.tile));
    clear.disabled = !chosen.length;
    check.disabled = chosen.length !== tiles.length;
  }

  function markForReview() {
    if (!game.missed.includes(id)) game.missed.push(id);
  }

  clear.onclick = () => {
    chosen.length = 0;
    render();
    pool.firstElementChild.focus();
  };
  hint.onclick = () => {
    const {length, parts} = bestMatch();
    if (length === tiles.length) {
      note.textContent = "Нажми «Проверить».";
      return;
    }
    markForReview();
    const index = bank.find(i => tiles[i] === parts[length] && !chosen.slice(0, length).includes(i));
    if (chosen.includes(index)) chosen.splice(chosen.indexOf(index), 1);
    chosen.splice(length, 0, index);
    render(`Часть № ${length + 1} на месте.`);
    answer.children[length].classList.add("suggested");
  };
  check.onclick = () => {
    const {length} = bestMatch();
    if (length < tiles.length) {
      game.mistakes++;
      markForReview();
      playTone(false);
      render(`Проверь порядок, начиная с части № ${length + 1}.`);
      note.className = "negative";
      answer.children[length].classList.add("misplaced");
      return;
    }
    game.done.push(id);
    playTone(true);
    render();
    refreshSteps();
  };
  render();
}
