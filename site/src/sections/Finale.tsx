import { FAQ, LICENSES_URL, MAC_URL, mediaUrl, NARROW, REPO, WIN_URL } from '../content';
import { Picture } from '../lib/Picture';
import { Get, Logo } from './Hero';

export function Finale() {
  return (
    <section id="download" className="finale" aria-labelledby="finale-title">
      <Picture className="finale-view" src={mediaUrl(NARROW ? 'evening-small.webp' : 'evening.webp')} alt="Вечер, Бублик встречает гостей с пиццей и попкорном на пороге дома" {...(NARROW ? { width: 1080, height: 1194 } : { width: 2400, height: 1350 })} />
      <div className="finale-text">
        <h2 id="finale-title">Зовите гостей</h2>
        <Get id="get-end" />
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="wrap">
        <h2 id="faq-title">Частые вопросы</h2>
        <div>
          {FAQ.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
          <details>
            <summary>Почему система ругается при установке и что нажать?</summary>
            <p>Сборки не подписаны платными сертификатами, поэтому первый запуск система остановит.</p>
            <h3>macOS</h3>
            <ol>
              <li>Перетащите игру в «Программы» и запустите.</li>
              <li>Откройте «Системные настройки» → «Конфиденциальность и безопасность» и нажмите внизу «Всё равно открыть».</li>
              <li>На вопрос про входящие подключения ответьте «Разрешить», иначе телефоны не подключатся.</li>
            </ol>
            <h3>Windows</h3>
            <ol>
              <li>В окне SmartScreen нажмите «Подробнее», затем «Выполнить в любом случае».</li>
              <li>Разрешите права администратора: установщик откроет игре порт в брандмауэре для домашней сети.</li>
            </ol>
          </details>
          <details>
            <summary>Как запустить из исходников?</summary>
            <p>Нужен Node.js 22.12 или новее.</p>
            <pre>
              <code>{`git clone ${REPO}.git\ncd which-of-us\nnpm install\nnpm start`}</code>
            </pre>
          </details>
        </div>
      </div>
    </section>
  );
}

const FOOT = [
  {
    title: 'Игра',
    links: [
      ['Как играть', '#how'],
      ['Места', '#places'],
      ['Мини-игры', '#games'],
      ['Скриншоты', '#screens'],
    ],
  },
  {
    title: 'Скачать',
    links: [
      ['Для macOS', MAC_URL],
      ['Для Windows', WIN_URL],
      ['Все версии', `${REPO}/releases`],
    ],
  },
  {
    title: 'Проект',
    links: [
      ['Исходный код', REPO],
      ['Сообщить об ошибке', `${REPO}/issues`],
      ['Лицензия', `${REPO}/blob/master/LICENSE`],
      ['Использованные материалы', LICENSES_URL],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="foot" style={{ backgroundImage: `linear-gradient(rgb(18 8 34 / 0.35), rgb(18 8 34 / 0.86)), url(${mediaUrl('curtain.webp')})` }}>
      <div className="wrap">
        <a href="#top" className="foot-logo" aria-label="Кто из нас? К началу страницы">
          <Logo />
        </a>
        <Picture src={mediaUrl('mascot.webp')} width={1420} height={1261} />
        <nav aria-label="Ссылки внизу страницы">
          {FOOT.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href}>{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
