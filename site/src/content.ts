import generated from './generated.json';

export const REPO = 'https://github.com/swchck/which-of-us';
// fixed asset names the release workflow gives the installers, so «latest» always resolves to a file
const LATEST = `${REPO}/releases/latest/download`;
export const MAC_URL = `${LATEST}/kto-iz-nas-macos-arm64.dmg`;
export const WIN_URL = `${LATEST}/kto-iz-nas-windows-x64-setup.exe`;
export const LICENSES_URL = `${REPO}/tree/master/client/public/licenses`;

export interface Game {
  id: string;
  title: string;
  pitch: string;
  players?: number;
  cover?: string;
}

interface Pack {
  id: string;
  title: string;
  description: string;
  cover?: string;
}

export const THEMES = generated.themes as Pack[];
const gamePacks = generated.gamePacks as (Pack & { games: Game[] })[];
/** Every mini-game, one from each pack in turn, so that neighbours in the deck differ. */
export const GAMES: Game[] = Array.from({ length: Math.max(...gamePacks.map((p) => p.games.length)) }, (_, i) =>
  gamePacks.flatMap((p) => p.games[i] ?? []),
).flat();
export const QUESTION_PACKS = generated.questionPacks as (Pack & { count: number })[];
export const GAMES_COUNT = generated.games;
export const PLACES_COUNT = generated.places;
/** Rounded down to a hundred, for «больше N». */
export const QUESTIONS_COUNT = Math.floor(generated.questions / 100) * 100;

const base = import.meta.env.BASE_URL;
/** Whether the window is a phone's; matches the 700px in index.css. */
export const NARROW = matchMedia('(max-width: 700px)').matches;
export const mediaUrl = (file: string) => `${base}media/${file}`;
export const coverUrl = (name: string) => `${base}covers/${name}.webp`;
export const sceneUrl = (name: string) => `${base}scenes/${name}.webp`;
/** The rendered game box of a pack, by the pack's id. */
export const boxUrl = (pack: string) => `${base}boxes/${pack}.webp`;
export const screenUrl = (name: string) => `${base}screens/${name}.webp`;

/** The company on the promo phone, in the colours and with the animals the game deals out; the first one holds it. */
export const PEOPLE = [
  { name: 'Аня', face: '1f98a.webp', color: '#ff4f8b' },
  { name: 'Миша', face: '1f43c.webp', color: '#ffb81f' },
  { name: 'Катя', face: '1f989.webp', color: '#2ed47a' },
  { name: 'Дима', face: '1f43b.webp', color: '#22b8ff' },
  { name: 'Робот Вася', face: '1f430.webp', color: '#a66bff', bot: true },
  { name: 'Кибер-Маша', face: '1f994.webp', color: '#ff7a2f', bot: true },
] as const;

/** Real questions of the dinosaur park, with the titles they give and what Бублик says after them. */
export const QUESTIONS = [
  { q: 'Кто проспит побег динозавра из вольера?', title: 'Соня мезозоя', after: 'Утром всё уже кончилось, динозавра вернули. Самый спокойный турист парка ничего не заметил.' },
  { q: 'Кто заведёт маленького динозавра вместо собаки?', title: 'Дрессировщик ящеров', after: 'Гулять с ним придётся три раза в день, а тапки он сгрызёт вместе с прихожей.' },
  { q: 'Кто спрячется от динозавра за самым тонким деревом?', title: 'Мастер маскировки', after: 'Маскировка идеальная, если смотреть очень издалека и с закрытыми глазами.' },
  { q: 'Кто купит в сувенирной лавке огромного плюшевого динозавра?', title: 'Коллекционер плюша', after: 'Теперь он поедет домой на соседнем сиденье. Билет ему, кстати, тоже нужен.' },
  { q: 'Кто приедет в парк в костюме динозавра?', title: 'Ряженый ящер', after: 'Охрана едва не загнала гостя в вольер. Хорошо, что вовремя показали билет.' },
  { q: 'Кто тайком назовёт динозавра в честь своего кота?', title: 'Крёстный ящера', after: 'Теперь в парке живёт трёхтонный Барсик. Кот дома ещё не знает, какая у него слава.' },
] as const;

export const STEPS = [
  { title: 'Включите игру на телевизоре', text: 'Приложение стоит на компьютере, картинка идёт на большой экран по HDMI, AirPlay или Chromecast.' },
  { title: 'Наведите камеру на QR-код', text: 'Игра откроется в браузере телефона. Имя, цвет, селфи по желанию, и вы в комнате.' },
  { title: 'Нажмите «Поехали!»', text: 'Дальше ведёт Бублик: читает вопросы, объясняет правила и считает очки.' },
] as const;

/** The words between asterisks stand out. */
export const FEATURES = [
  { icon: '1f451', title: 'Раунд про одного', text: 'Бублик выбирает героя, и *весь раунд посвящён ему*. Он отвечает, остальные угадывают.' },
  { icon: '1f0cf', title: 'Джокер', text: 'Уверены, что большинство ответит как вы? *Очки удвоятся*. Ошиблись, и джокер сгорит.' },
  { icon: '1f48c', title: 'Тайные миссии', text: 'У каждого своя секретная цель на всю игру. Справились: *плюс 300 очков*.' },
  { icon: '1f91d', title: 'Две команды', text: '*От четырёх игроков* можно разделиться пополам и складывать очки.' },
  { icon: '270d', title: 'Свои вопросы', text: 'Впишите то, что поймёт *только ваша компания*. Прозвучат они первыми.' },
  { icon: '1f37f', title: 'Зрители', text: 'Опоздавшие *голосуют без очков*, а в следующей игре садятся за стол.' },
  { icon: '1f30d', title: 'Друзья в другом городе', text: 'Включите игру через интернет, и телефоны зайдут *из любой сети*.' },
  { icon: '1f4f8', title: 'Альбом на память', text: 'Лучшие рисунки и фото остаются на телефонах. Сохранить можно *одной кнопкой*.' },
] as const;

export const SHOTS = [
  { name: 'tv-reveal', caption: 'Комната решила: океан, вопрос про карту сокровищ' },
  { name: 'phone-vote', caption: 'Голосование' },
  { name: 'tv-quiz', caption: 'Викторина на выбывание' },
  { name: 'phone-quiz', caption: 'Та же викторина в руке' },
  { name: 'tv-draw', caption: 'Монстр по частям: рисунки видны сразу' },
  { name: 'phone-draw', caption: 'Рисуем пальцем' },
  { name: 'tv-active', caption: 'Сумо: льдина тает, двое ещё держатся' },
  { name: 'phone-joystick', caption: 'Телефон стал джойстиком' },
  { name: 'tv-years', caption: 'В каком году?' },
  { name: 'phone-mafia', caption: 'Ночь в «Мафии-ТВ»' },
  { name: 'tv-mafia', caption: 'Утром недосчитались робота Васи' },
  { name: 'tv-shaker', caption: 'Шейкер: чей шарик больше' },
  { name: 'tv-bomb', caption: 'Горячая картошка' },
  { name: 'tv-packs', caption: 'Темы и мини-игры на вечер' },
  { name: 'tv-final', caption: 'Итоги и награды' },
] as const;

export const FAQ = [
  {
    q: 'Гостям нужно ставить приложение?',
    a: 'Нет. Телефон открывает игру в обычном браузере по QR-коду. Приложение ставят только на компьютер, который показывает игру на телевизоре.',
  },
  {
    q: 'Сколько человек может играть?',
    a: 'От 2 до 8. Если вас мало, позовите ботов кнопкой в лобби. Кто пришёл посреди игры, становится зрителем, а в следующей партии садится за стол.',
  },
  {
    q: 'Можно играть с детьми?',
    a: 'Да. Выберите в лобби «Семья с детьми», и острых вопросов не будет. Набор «Острое 18+» предназначен для взрослой компании и лежит отдельно.',
  },
  {
    q: 'Работает ли без интернета?',
    a: 'Да, хватит общей сети Wi-Fi. Голос ведущего тоже звучит без интернета. Выход в сеть нужен, только если гости играют из разных мест.',
  },
  {
    q: 'Как вывести игру на телевизор?',
    a: 'Надёжнее всего кабелем HDMI. Подойдут также AirPlay, трансляция вкладки через Chromecast и браузер смарт-ТВ: откройте в нём адрес из лобби.',
  },
  {
    q: 'Это правда бесплатно?',
    a: 'Да, без рекламы, подписок и покупок. Исходный код открыт под лицензией GPL-3.0.',
  },
] as const;
