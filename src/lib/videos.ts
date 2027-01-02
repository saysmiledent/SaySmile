import { topics } from '../content/topics';
import { lessons, lessonsForArticle } from '../content/tutorials';
import { localeUrl, type Locale } from '../i18n';

export const localPlayers = [
  ...topics.map(t => ({
    lang: 'fa' as const, id: t.id, title: t.title, ...t.reel,
  })),
  ...Object.entries(lessons).flatMap(([lang, list]) => list.flatMap(l => l.seconds ? [{
    lang: lang as Locale, id: l.id, title: l.title, seconds: l.seconds,
    summary: l.text, ...l.posts[0],
  }] : [])),
];

export function playersForArticle(lang: Locale, slug: string) {
  const ids = new Set(lessonsForArticle(lang, slug).filter(l => l.seconds).map(l => l.id));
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
