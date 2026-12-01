# План саундтрека (Suno)

Сейчас вся музыка синтезируется на лету в `client/src/common/audio.ts`: для каждой темы
(`lobby`, `final` и 51 локации) задан свой темп и аккорды. Задача — заменить это на треки из Suno:
своя мелодия для главного меню, для каждой локации и для каждой мини-игры.

Итого: **1 главная тема + 1 финал + 51 локация + 66 мини-игр = 119 треков.**

## Общие правила для всех треков

- Только инструментал. Поверх музыки говорит Бублик, вокал будет мешать.
- Общая «подпись» саундтрека: глокеншпиль, Rhodes, слэп-бас, хлопки. В каждом треке
  она остаётся, меняются только жанр и колорит места. Тогда 119 треков звучат как одна игра.
- После того как выберем главную тему, сохраняем её в Suno как Persona и делаем остальное от неё.
- Трек крутится по кругу целиком, как сгенерировался, без нарезки. Пробовали вырезать петлю
  из середины с кроссфейдом — шов на слух заметен, отказались.
- Сжатие: m4a, AAC 96 kbps (`ffmpeg -i in.wav -c:a aac_at -b:a 96k -movflags +faststart out.m4a`).
  Порядок размера: ~2 МБ на трёхминутный трек, ~240 МБ на весь саундтрек.
- Файлы складываем в `client/src/assets/music/<id>.m4a`, где `<id>` — ключ из таблиц ниже.
  Тема с файлом играет его по кругу, тема без файла — синтезатор. Код трогать не нужно.

## Этапы

### 0. Главное меню — `lobby`

- [x] Сгенерировать и выбрать главную тему — «Game Show Groove», `client/src/assets/music/lobby.m4a`
- [ ] Сохранить как Persona
- [x] Подключить проигрывание файлов вместо синтезатора
- [ ] Послушать в игре и подогнать `TRACK_LEVEL` в `client/src/common/audio.ts`

Промпт:

**Style of Music**
```
looping video game menu music, instrumental, upbeat cozy party game theme, playful funk-pop with jazzy chords, bouncy slap bass, bright Rhodes piano, glockenspiel and pizzicato strings melody, handclaps and finger snaps, light brass stabs, warm analog synth pad, catchy whistle-able hook, friendly and mischievous mood, steady 112 BPM, strict 4/4, 8-bar phrases, constant groove from start to end, no ending, no fade out, no vocals
```

**Exclude Styles**
```
vocals, singing, choir, lyrics, fade out, outro, ending, final chord, ritardando, tempo change, silence, aggressive, dark, dubstep drop, epic orchestral trailer, sad
```

**Lyrics**
```
[Intro]
[4 bars, glockenspiel motif and finger snaps, groove kicks in]

[Main Theme]
[8 bars, catchy lead melody on Rhodes and pizzicato, slap bass groove, handclaps]

[Variation]
[8 bars, brass stabs answer the melody, playful call and response]

[Breakdown]
[8 bars, bass and snaps only, light and teasing, same tempo]

[Main Theme]
[8 bars, full band, melody returns brighter, whistle doubles the hook]

[Turnaround]
[4 bars, drum fill leading straight back into the main theme, no ending]

[Main Theme]
[8 bars, catchy lead melody on Rhodes and pizzicato, slap bass groove, handclaps]
```

Настройки: Instrumental вкл., Weirdness 35–45%, Style Influence ~70%.

### 1. Финал — `final`

- [x] `final` — «Grand Finale Fanfare», `client/src/assets/music/final.m4a`. Итоги и награды. Мотив главной темы, но торжественнее: медь, литавры, хлопки.

Делаем через **Cover** от «Game Show Groove» (или с Persona, если уже сохранена), чтобы мелодия
была узнаваемой. Audio Strength / Cover Strength ~50–60%: мотив остаётся, аранжировка меняется.

**Style of Music**
```
triumphant celebration theme for a party game finale and award ceremony, instrumental, festive funk-pop with big brass section fanfares, timpani rolls and cymbal swells, bouncy slap bass, bright Rhodes piano, glockenspiel melody, handclaps and crowd-style claps, confetti energy, proud and warm, slightly cheeky, TV game show grand finale, 120 BPM, major key, wide modern mix, no vocals
```

**Exclude Styles**
```
vocals, singing, choir, lyrics, sad, dark, aggressive, heavy metal, dubstep, slow ballad, epic movie trailer
```

**Lyrics**
```
[Intro]
[Timpani roll and brass fanfare, cymbal swell]

[Main Theme]
[The lobby hook on brass and glockenspiel, slap bass groove, big handclaps]

[Celebration]
[Call and response between brass and Rhodes, festive and bouncy]

[Award Moment]
[Drums drop to snare roll, glockenspiel plays the hook softly, building suspense]

[Main Theme]
[Full band, brass plays the hook a step higher, cymbal crashes]

[Finale]
[Brass fanfare and timpani, warm closing chord that rings out]
```

Настройки: Instrumental вкл., Weirdness 30–40%, Style Influence ~70%.

### 2. Локации (51), партиями по 8–9

**Партия 2.1 — базовые**

- [ ] `party` 🪩 Вечеринка — музыка, закуски и соседи за стенкой
- [ ] `camp` 🏕️ Лагерь — палатки, костёр и комары
- [ ] `space` 🚀 Космос — невесомость, скафандры и инопланетяне
- [ ] `ocean` 🐙 Океан — глубина, осьминоги и затонувшие сокровища
- [ ] `city` 🌃 Ночной город — ночное такси, огни и последнее метро
- [ ] `jungle` 🌴 Джунгли — лианы, обезьяны и экспедиция в чащу
- [ ] `snow` ❄️ Зимняя сказка — снеговики, санки и горячее какао
- [ ] `desert` 🌵 Дикий Запад — ковбои, салун и дуэль в полдень
- [ ] `castle` 🏰 Замок с привидениями — скрипучие лестницы и привидения

**Партия 2.2 — развлечения**

- [ ] `arcade` 🕹️ Ретро-аркада — жетоны, рекорды и хватайка с игрушками
- [ ] `beach` 🏖️ Пляж — солнце, песок и крем от загара
- [ ] `circus` 🎪 Цирк — клоуны, акробаты и попкорн
- [ ] `cinema` 🎬 Кинотеатр — попкорн, трейлеры и спойлеры
- [ ] `stadium` 🏟️ Стадион — болельщики, кричалки и пенальти
- [ ] `fair` 🎡 Парк аттракционов — американские горки, сахарная вата и очереди
- [ ] `bowling` 🎳 Боулинг — страйки, желоба и чужие ботинки
- [ ] `karaoke` 🎤 Караоке — микрофон, дуэты и фальшивые ноты
- [ ] `race` 🏎️ Гонки — пит-стопы, обгоны и клетчатый флаг

**Партия 2.3 — путешествия и экзотика**

- [ ] `plane` ✈️ Самолёт — чемоданы, подлокотники и привычки в дороге
- [ ] `train` 🚂 Поезд — верхняя полка, чай в подстаканнике и попутчики
- [ ] `roadtrip` 🚗 Автопутешествие — трасса, кафе и «мы что, заблудились?»
- [ ] `pirate` 🏴‍☠️ Пиратский корабль — карты сокровищ, попугаи и шторм
- [ ] `japan` 🏯 Японский сад — суши, оригами и цветущая сакура
- [ ] `egypt` 🐫 Египет — пирамиды, мумии и верблюды
- [ ] `ski` 🏔️ Горнолыжный курорт — подъёмники, склоны и падения в сугроб
- [ ] `volcano` 🌋 Вулкан — лава, извержения и горячие источники
- [ ] `sky` ☁️ Небесные острова — дирижабли, облака и страх высоты

**Партия 2.4 — сказка и фантастика**

- [ ] `dino` 🦖 Парк динозавров — яйца, раскопки и сбежавший тираннозавр
- [ ] `candy` 🍭 Конфетная страна — сладости, пряничные домики и дантисты
- [ ] `forest` 🍄 Сказочный лес — гномы, говорящие звери и волшебные грибы
- [ ] `mine` ⛏️ Гномья шахта — кирки, вагонетки и самоцветы
- [ ] `future` 🤖 Город будущего — роботы, летающие машины и умный дом
- [ ] `lab` 🧪 Лаборатория — опыты, взрывы и изобретения
- [ ] `pumpkin` 🎃 Тыквенная ночь — костюмы, конфеты и страшилки
- [ ] `mystery` 🕯️ Загадочный особняк — тайные ходы, дворецкий и пропавший торт

**Партия 2.5 — повседневность**

- [ ] `restaurant` 🍝 Ресторан — меню, официанты и общий счёт
- [ ] `museum` 🏛️ Музей — экспонаты, экскурсии и «руками не трогать»
- [ ] `school` 🏫 Школа — домашка, шпаргалки и звонок с урока
- [ ] `market` 🛒 Супермаркет — тележки, очереди и покупки «на всякий случай»
- [ ] `zoo` 🦁 Зоопарк — пингвины, обезьяны и кормление по расписанию
- [ ] `farm` 🐄 Ферма — коровы, грядки и подъём на рассвете
- [ ] `gym` 🏋️ Спортзал — гантели, протеин и селфи в зеркале
- [ ] `office` 💼 Офис — планёрки, кофемашина и дедлайны

**Партия 2.6 — по-нашему**

- [ ] `dacha` 🏡 Дача — грядки, шашлык и банки с заготовками
- [ ] `wedding` 💒 Свадьба — тосты, букет и танцы до утра
- [ ] `newyear` 🎄 Новогодняя ночь — оливье, куранты и мандарины
- [ ] `repair` 🛠️ Ремонт — обои, перфоратор соседа и «почти закончили»
- [ ] `clinic` 🩺 Поликлиника — очередь, талончики и «я только спросить»
- [ ] `commute` 🚌 Метро и автобус — час пик, поручни и «передайте за проезд»
- [ ] `moving` 📦 Переезд — коробки, скотч и кот, который не хочет уезжать
- [ ] `feast` 🥗 Застолье у родни — салаты тазиками, компот и «ну расскажи, как дела»

### 3. Мини-игры (66), партиями по настроению

У каждой своя мелодия, но внутри партии общий характер: так проще держать стиль
и генерировать похожими промптами.

**Партия 3.1 — угадываем друзей (спокойно, с интригой)**

- [ ] `predict` Угадай ответ
- [ ] `scale` Шкала
- [ ] `never` Я никогда не…
- [ ] `herd` Стадное чувство
- [ ] `sync` Синхрон
- [ ] `percent` Сколько процентов?
- [ ] `even` Поровну
- [ ] `duel` Дуэль
- [ ] `emoji` Эмодзи-портрет
- [ ] `closest` Ближе всех
- [ ] `wave` Волна
- [ ] `order` По порядку

**Партия 3.2 — рисуем (лёгкий, «творческий» фон)**

- [ ] `guess` Нарисуй и угадай
- [ ] `selfie` Портрет на селфи
- [ ] `describe` Нарисуй по описанию
- [ ] `monster` Монстр по частям
- [ ] `shared` Общий холст
- [ ] `photo` Фото-задание
- [ ] `tale` Сказочник
- [ ] `copy` Срисуй по памяти

**Партия 3.3 — пишем и сочиняем (тихо, не мешает думать)**

- [ ] `quote` Кто это написал?
- [ ] `lie` Кто соврал?
- [ ] `story` Продолжи историю
- [ ] `quip` Битва ответов
- [ ] `blank` Вставь слово
- [ ] `fib` Словарь выдумок
- [ ] `reply` Подбери реплику
- [ ] `rhyme` Рифмач
- [ ] `junk` Барахолка
- [ ] `rush` Без стёрки
- [ ] `list` Кто больше
- [ ] `clover` Четырёхлистник

**Партия 3.4 — слова и объяснения**

- [ ] `mime` Крокодил
- [ ] `hat` Шляпа
- [ ] `clue` Три слова
- [ ] `forehead` Что у меня на лбу?
- [ ] `just` Ровно один
- [ ] `contact` Контакт
- [ ] `bomb` Горячая картошка
- [ ] `radio` Сарафанное радио

**Партия 3.5 — интриги и расследования (детектив, шпионский джаз)**

- [ ] `spy` Шпион
- [ ] `plot` Заговор
- [ ] `date` Свидание вслепую
- [ ] `masq` Маскарад
- [ ] `odd` Чужак в стае
- [ ] `case` Расследование
- [ ] `market` Рынок слухов
- [ ] `mafia` Мафия-ТВ
- [ ] `truth` Верю — не верю
- [ ] `treasure` Сокровища

**Партия 3.6 — викторины**

- [ ] `quiz` Викторина на выбывание
- [ ] `years` В каком году?
- [ ] `rps` Цу-е-фа

**Партия 3.7 — экшен и реакция (быстро, драйвово)**

- [ ] `tilt` Звездопад
- [ ] `reflex` Кто быстрее?
- [ ] `tap` Тапалка
- [ ] `simon` Бублик говорит
- [ ] `ninja` Фруктовый ниндзя
- [ ] `stack` Башня
- [ ] `shaker` Шейкер
- [ ] `paint` Захват
- [ ] `sumo` Сумо на льдине
- [ ] `tag` Квач
- [ ] `tug` Перетягивание каната

**Партия 3.8 — особые случаи**

- [ ] `freeze` Замри! — музыка тут часть механики: под неё танцуют, на паузе замирают.
  Нужен танцевальный трек с ровным битом, без затуханий и тихих мест.
- [ ] `band` Оркестр — ритм-игра, ноты сейчас привязаны к синтезатору (`BAND_ROOTS`).
  Готовый трек подойдёт, только если знать его точный BPM и подогнать ноты под него.
  Решим, когда дойдём: либо трек с фиксированным темпом, либо оставить синтезатор.

### 4. Подключение в игру

- [ ] Проигрывание файлов вместо синтезатора (сделать на этапе 0, дальше только добавлять файлы)
- [ ] Мини-игра перебивает музыку локации, после мини-игры локация возвращается
- [ ] Плавный переход между треками (кроссфейд ~1 с)
- [ ] Синтезатор остаётся запасным вариантом для темы, у которой ещё нет файла
- [ ] Обновить `client/public/licenses` под условия Suno
