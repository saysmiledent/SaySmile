// Only public, reviewed Instagram permalinks belong here. See tools/VIDEO-PUBLISHING.md.
// The three original Persian lessons retain their slides and article lists in topics.ts.
import type { Locale } from '../i18n';

export interface NativeClip { id: string; seconds: number }

export interface Post {
  instagram: string;
  uploaded: string;
  /** Public embedding verified with Meta oEmbed; not a hosted MP4. */
  instagramEmbed?: true;
  /** Per-post local clip for posts grouped under the same topic. */
  native?: NativeClip;
}

export interface Lesson {
  id: string;
  title: string;
  article: string;
  text: string;
  sources: [string, string][];
  posts: [Post, ...Post[]];
  // Only set for an existing, licensed movie and matching poster in public/videos/.
  seconds?: number;
}

const post = (code: string, uploaded: string, playback?: true | NativeClip): Post => ({
  instagram: `https://www.instagram.com/reel/${code}/`, uploaded,
  ...(playback === true ? { instagramEmbed: true as const } : playback ? { native: playback } : {}),
});

/** Existing lesson-wide seconds apply only to its first post, never all variants. */
export function localClipForPost(lesson: Lesson, post: Post): NativeClip | undefined {
  return post.native ?? (post === lesson.posts[0] && lesson.seconds ? { id: lesson.id, seconds: lesson.seconds } : undefined);
}
const ada = (slug: string) => `https://www.mouthhealthy.org/all-topics-a-z/${slug}`;
const nhsBrushing = 'https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/';
const nidcrDecay = 'https://www.nidcr.nih.gov/health-info/tooth-decay';
const nidcrGums = 'https://www.nidcr.nih.gov/health-info/gum-disease';

export const nutrition = {
  slug: 'juice-and-sweets',
  title: 'Апельсиновый сок и сладости. Когда чистить зубы?',
  description: 'Как кислый сок и частые сладкие перекусы влияют на эмаль, когда брать щётку после завтрака и как сократить число перекусов с сахаром.',
  lead: 'Если к завтраку вы пьёте сок, а к чаю берёте несколько конфет, для зубов имеют значение и количество сахара, и то, как долго длится перекус.',
  closing: 'Попробуйте завтра выпить сок за завтраком, а между приёмами пищи держать под рукой воду. Для сладкого выберите одну небольшую порцию вместе с едой. Дважды в день чистите зубы пастой с фтором.',
  source: nhsBrushing,
};

export const lessons: Record<Locale, Lesson[]> = {
  en: [],
  ru: [
    {
      id: 'ru-juice', article: nutrition.slug, seconds: 21.24,
      title: 'Когда чистить зубы после апельсинового сока?',
      text: 'После сока прополощите рот водой и подождите около часа перед чисткой. Кислота в напитке временно размягчает поверхность эмали. За это время слюна помогает нейтрализовать кислоту. Даже сок без добавленного сахара лучше пить за едой. Если растянуть стакан на всё утро, зубы будут снова и снова контактировать с кислотой.',
      sources: [['ADA · Кислоты и эрозия эмали', ada('dietary-acids-and-your-teeth')]],
      posts: [post('DhmpAc0B7V-', '2026-12-31T07:00:44Z')],
    },
    {
      id: 'ru-sweets', article: nutrition.slug, seconds: 25,
      title: 'Три конфеты за обедом или по одной каждый час?',
      text: 'Если количество одинаковое, лучше съесть их с обедом. При каждом сладком перекусе бактерии налёта превращают сахар в кислоты. Между такими эпизодами слюна помогает вернуть минералы в эмаль. Частые перекусы сокращают эти промежутки. Общее количество сахара тоже важно, поэтому стоит уменьшить и саму порцию.',
      sources: [['NIDCR · Как возникает кариес', nidcrDecay], ['NHS · Сахар и здоровье зубов', 'https://www.nhs.uk/live-well/eat-well/food-types/how-does-sugar-in-our-diet-affect-our-health/']],
      posts: [post('Dhini0mn_jy', '2026-12-29T17:30:46Z')],
    },
    {
      id: 'ru-floss', article: 'floss-and-interdental-brushes', seconds: 25.8,
      title: 'Нужна ли нить, если между зубами ничего не застряло?',
      text: 'Налёт между зубами можно не заметить. Раз в день аккуратно очищайте эти участки. Обогните нитью боковую поверхность одного зуба и проведите вверх и вниз. Повторите движение у соседнего зуба, не вдавливая нить в десну.',
      sources: [['ADA · Ежедневный уход', ada('flossing')], ['NHS · Техника чистки', nhsBrushing]],
      posts: [post('DhcQyUHqV2W', '2026-12-27T06:16:59Z')],
    },
    {
      id: 'ru-purple', article: 'over-the-counter-whitening-products', seconds: 20.329,
      title: 'Как работает фиолетовая паста?',
      text: 'Фиолетовый пигмент может на время сделать желтизну менее заметной. В одном исследовании с участием 60 человек проверяли конкретную сыворотку и оценивали результат только в течение часа. По этим данным нельзя предсказать стойкость эффекта других средств. При отбеливании пероксидами цвет меняется за счёт химической реакции.',
      sources: [['PubMed · Исследование сыворотки', 'https://pubmed.ncbi.nlm.nih.gov/39056984/'], ['ADA · Отбеливание', ada('teeth-whitening')]],
      posts: [post('Df6hKvEDFT_', '2026-11-19T07:14:31Z')],
    },
    {
      id: 'ru-cold', article: 'why-teeth-become-sensitive', seconds: 23.032,
      title: 'Почему на холоде ломит зубы?',
      text: 'Реакцию на холод могут вызвать обнажение корня, износ эмали, трещина или кариес. Если боль повторяется, при осмотре расскажите, где именно болит и сколько времени длится приступ.',
      sources: [['ADA · Чувствительность зубов', ada('sensitive-teeth')]],
      posts: [post('Df5NbT1is2g', '2026-11-18T19:05:32Z')],
    },
    {
      id: 'ru-whitening', article: 'teeth-whitening', seconds: 36.415,
      title: 'Как отбеливание влияет на эмаль?',
      text: 'После отбеливания возможна временная чувствительность зубов. Слишком частое применение средства может повредить эмаль или десну. Обсудите с врачом подходящий режим и следуйте инструкции.',
      sources: [['ADA · Безопасность отбеливания', ada('teeth-whitening')]],
      posts: [post('Df41a8HDxIH', '2026-11-18T15:33:01Z')],
    },
    {
      id: 'ru-caries', article: 'caries-treatment', seconds: 30.953,
      title: 'Бывает ли кариес без боли?',
      text: 'Ранний кариес часто протекает без симптомов. На осмотре врач оценит глубину поражения и объяснит, можно ли остановить процесс без пломбы.',
      sources: [['NIDCR · Признаки кариеса', nidcrDecay]],
      posts: [post('Df365V_kyND', '2026-11-18T07:01:37Z')],
    },
    {
      id: 'ru-scaling', article: 'professional-hygiene', seconds: 32,
      title: 'Что снимают при профессиональной чистке?',
      text: 'Мягкий налёт со временем может затвердеть. Для удаления зубного камня нужна профессиональная чистка. Врач оценит состояние дёсен и подберёт способ ухода.',
      sources: [['NIDCR · Зубной камень и дёсны', nidcrGums]],
      posts: [post('Df2d3gYksfj', '2026-11-17T17:28:41Z')],
    },
    {
      id: 'ru-intro', article: 'dental-anxiety-in-adults', seconds: 35,
      title: 'Что делать, если страшно идти к стоматологу?',
      text: 'Доктор Сейван рассказывает, как проходит приём. Если вы тревожитесь, скажите об этом заранее. Договоритесь с врачом о сигнале для паузы, например поднятой руке.',
      sources: [['ADA · Тревога перед приёмом', ada('anxiety')]],
      posts: [post('Df2VdU1jXrK', '2026-11-17T16:15:09Z')],
    },
  ],
  fa: [
    {
      id: 'fa-scaling', article: 'professional-hygiene',
      title: 'جرم‌گیری چه چیزی را از روی دندان برمی‌دارد؟',
      text: 'پلاک نرمی که روی دندان می‌ماند ممکن است به جرم سخت تبدیل شود. مسواک برای برداشتن جرم سخت کافی نیست. دندان‌پزشک یا بهداشت‌کار جرم را برمی‌دارد و وضعیت لثه را بررسی می‌کند. اگر هنگام مسواک زدن لثه‌تان خونریزی می‌کند، این موضوع را در معاینه مطرح کنید.',
      sources: [['راهنمای سلامت لثه از NIDCR', nidcrGums]],
      posts: [
        post('Df9Eyp-x5xV', '2026-11-20T07:05:32Z', true),
        post('DfeHGpxox2H', '2026-11-08T06:28:05Z', { id: 'fa-scaling-20261108', seconds: 43.667 }),
        post('DfWpSVXRYBY', '2026-11-05T08:53:05Z', { id: 'fa-scaling-20261105', seconds: 43.667 }),
        post('DfH-_WzO_ox', '2026-10-30T16:13:53Z', { id: 'fa-scaling-20261030', seconds: 42 }),
        post('DfHAFpej76L', '2026-10-30T07:04:33Z', true),
      ],
    },
    {
      id: 'fa-floss', article: 'floss-and-interdental-brushes',
      title: 'اگر غذا بین دندان‌ها نمانده، باز هم نخ بکشیم؟',
      text: 'پلاک بین دندان‌ها همیشه دیده نمی‌شود. روزی یک بار این فضاها را تمیز کنید. نخ را آرام از نقطهٔ تماس رد کنید، دور یک دندان به شکل C خم کنید و روی سطح کناری آن بالا و پایین ببرید. سطح دندان کناری را هم تمیز کنید.',
      sources: [['آموزش نخ دندان از NHS', nhsBrushing]],
      posts: [post('DfPIh15RdfR', '2026-11-02T10:52:47Z', { id: 'fa-floss-20261102', seconds: 25.934 })],
    },
    {
      id: 'fa-brushing', article: 'manual-toothbrushes-and-when-to-replace-them',
      title: 'سه اشتباه رایج در مسواک زدن',
      text: 'فشار زیاد، عجله و فرسودگی مسواک را بررسی کنید. موهای مسواک نرم را با زاویهٔ حدود ۴۵ درجه روی مرز دندان و لثه بگذارید و با حرکت‌های کوتاه و ملایم پیش بروید. روزی دو بار، هر بار حدود دو دقیقه، با خمیردندان فلورایددار همهٔ سطوح را تمیز کنید. مسواک را هر سه تا چهار ماه یا اگر موهایش زودتر از شکل افتادند، همان موقع عوض کنید.',
      sources: [['راهنمای مسواک زدن از انجمن دندان‌پزشکی آمریکا', ada('brushing-your-teeth')]],
      posts: [
        post('DfC0Pc_x5wv', '2026-10-28T16:03:56Z', { id: 'fa-brushing-20261028-pm', seconds: 46.251 }),
        post('DfCXJbRxvBR', '2026-10-28T11:50:22Z', { id: 'fa-brushing-20261028-am', seconds: 49.293 }),
      ],
    },
  ],
};

export const lessonsForArticle = (lang: Locale, slug: string) =>
  lessons[lang].filter((lesson) => lesson.article === slug);
