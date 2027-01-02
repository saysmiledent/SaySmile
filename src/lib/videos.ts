import { topics } from '../content/topics';
import { lessons, lessonsForArticle, localClipForPost } from '../content/tutorials';
import { localeUrl, type Locale } from '../i18n';

export const lessonPlayers = Object.entries(lessons).flatMap(([lang, list]) =>
  list.flatMap(lesson => lesson.posts.flatMap(post => {
    const clip = localClipForPost(lesson, post);
    if (!clip) return [];
    const date = new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'ru-RU', {
      timeZone: 'Europe/Moscow', day: 'numeric', month: 'long', year: 'numeric',
      ...(lesson.posts.length > 1 ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' as const } : {}),
    }).format(new Date(post.uploaded));
    return [{
      ...clip, lang: lang as Locale, lesson, title: lesson.posts.length > 1 ? `${lesson.title} · ${date}` : lesson.title,
      summary: lesson.text, instagram: post.instagram, uploaded: post.uploaded,
    }];
  })),
);

export const localPlayers = [
  ...topics.map(t => ({
    lang: 'fa' as const, id: t.id, title: t.title, ...t.reel,
  })),
  ...lessonPlayers,
];

export function playersForArticle(lang: Locale, slug: string) {
  const ids = new Set(lessonsForArticle(lang, slug).flatMap(l => l.posts.flatMap(p => {
    const clip = localClipForPost(l, p);
    return clip ? [clip.id] : [];
  })));
  if (lang === 'fa') {
    for (const t of topics.filter(t => t.articles[0] === slug)) ids.add(t.id);
  }
  return localPlayers.filter(p => p.lang === lang && ids.has(p.id));
}

export function videoSchema(player: typeof localPlayers[number], origin: URL) {
  const base = new URL(import.meta.env.BASE_URL, origin);
  const home = new URL(localeUrl('ru'), origin).href;
  return {
    '@type': 'VideoObject',
    name: player.title,
    description: player.summary,
    inLanguage: player.lang,
    thumbnailUrl: [new URL(`videos/${player.id}.jpg`, base).href],
    uploadDate: player.uploaded,
    duration: `PT${player.seconds}S`,
    contentUrl: new URL(`videos/${player.id}.mp4`, base).href,
    embedUrl: new URL(`embed/${player.id}/`, base).href,
    sameAs: player.instagram,
    author: { '@id': `${home}#doctor` },
    publisher: { '@id': `${home}#clinic` },
  };
}
