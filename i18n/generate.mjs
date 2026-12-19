// Run `node i18n/generate.mjs` after editing the English homepage or Russian copy.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ru, labels } from "./ru.mjs";

const root = new URL("../", import.meta.url);
const source = readFileSync(new URL("index.html", root), "utf8");
const title = "Стикеры для Telegram, WhatsApp и iMessage на iPhone | Stickerpunk";
const description = "Создавайте фото- и 6-секундные видеостикеры для Telegram, WhatsApp и iMessage на iPhone и iPad. ИИ-вырезка фона на устройстве, белая обводка, без регистрации.";

function translate(dictionary, key) {
  if (!Object.hasOwn(dictionary, key)) throw new Error(`Missing Russian translation: ${key}`);
  return dictionary[key];
}

const html = source
  .replace('lang="en" dir="ltr"', 'lang="ru" dir="ltr"')
  .replaceAll("ct=landing_en", "ct=landing_ru")
  .replace(/(<title>).*?(<\/title>)/, `$1${title}$2`)
  .replace(/"description": "[^"]+"/, `"description": ${JSON.stringify(description)}`)
  .replace(/"featureList": \[.*\]/, '"featureList": ["ИИ-вырезка фона на устройстве", "6-секундные видеостикеры", "Экспорт в Telegram", "Экспорт в WhatsApp (WASticker)", "Нативная панель стикеров iMessage", "Подбор по эмодзи"]')
  .replace(/((?:name|property)="(?:og:|twitter:)?description"\s+content=")[^"]+"/g, `$1${description}"`)
  .replace(/((?:name|property)="(?:og|twitter):title" content=")[^"]+"/g, `$1${title}"`)
  .replace(/((?:rel="canonical" href|property="og:url" content)="https:\/\/stickerpunk.space\/)"/g, '$1ru/"')
  .replaceAll("-latin-wght-normal.woff2", "-cyrillic-wght-normal.woff2")
  .replaceAll('href="/ru/" lang="ru" hreflang="ru"', 'href="/" lang="en" hreflang="en"')
  .replace('aria-label="Русский">RU', 'aria-label="English">EN')
  .replace(">Русский</a>", ">English</a>")
  .replace(/(data-i18n(?:-html)?="([^"]+)"\s*>)[\s\S]*?(?=<\/(?:span|div|a|h2|h3|p)>)/g,
    (_, start, key) => start + translate(ru, key))
  .replace(/((?:alt|aria-label)=")([^"]+)"/g, (_, start, label) => start + translate(labels, label) + '"')
  .replace("iOS SHARE SHEET", "МЕНЮ «ПОДЕЛИТЬСЯ»")
  .replace('class="footer-links guides" aria-label="Инструкции" lang="en"', 'class="footer-links guides" aria-label="Инструкции на английском"')
  .replace(">Photo to Telegram sticker<", ">Стикер из фото (EN)<")
  .replace(">Video sticker maker<", ">Видеостикеры (EN)<")
  .replace(">How to make Telegram stickers on iPhone<", ">Как сделать набор на iPhone (EN)<");

mkdirSync(new URL("ru/", root), { recursive: true });
writeFileSync(new URL("ru/index.html", root), html);
