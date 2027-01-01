import { topics } from '../content/topics';
import { lessons } from '../content/tutorials';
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
