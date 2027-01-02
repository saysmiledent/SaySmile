// Run with the project's Node 24. Mirror the extensionless imports used by Astro.
import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons, lessonsForArticle, nutrition } from '../src/content/tutorials.ts';
import { articles } from '../src/content/articles.ts';
import { library } from '../src/content/library-data.ts';

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL && existsSync(new URL(specifier + '.ts', context.parentURL))) {
      return next(specifier + '.ts', context);
    }
    return next(specifier, context);
  },
});
const { topics, topicsForArticle, topicLibrary } = await import('../src/content/topics.ts');

test('published permalinks are unique across language manifests and have real UTC times', () => {
  const posts = [...topics.map(t => t.reel), ...Object.values(lessons).flat().flatMap(l => l.posts)];
  const unique = new Set();
  for (const { instagram, uploaded } of posts) {
    assert.match(instagram, /^https:\/\/www\.instagram\.com\/reel\/[\w-]+\/$/);
    assert(!unique.has(instagram), instagram);
    unique.add(instagram);
    assert.match(uploaded, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
    assert.equal(new Date(uploaded).toISOString(), uploaded.replace('Z', '.000Z'));
    assert(Date.parse(uploaded) <= Date.now(), 'Unreleased ' + instagram);
  }
  assert.equal(lessons.en.length, 0);
});

test('each lesson maps to a real article, in one language only', () => {
  const slugs = new Set([...articles, ...library].map(a => a.slug));
  const ids = new Set(topics.map(t => t.id));
  for (const [lang, group] of Object.entries(lessons)) {
    for (const lesson of group) {
      const { id, article, posts, sources, seconds } = lesson;
      assert(id.startsWith(lang + '-') && !ids.has(id), id);
      ids.add(id);
      assert(slugs.has(article) || (lang === 'ru' && article === nutrition.slug), article);
      assert(lessonsForArticle(lang, article).includes(lesson));
      assert(!lessonsForArticle(lang === 'ru' ? 'fa' : 'ru', article).includes(lesson));
      assert(posts.length && sources.length && lesson.text && lesson.title, id);
      for (const [label, url] of sources) assert(label && new URL(url).protocol === 'https:');
      for (let i = 1; i < posts.length; i++) assert(posts[i].uploaded < posts[i - 1].uploaded);
      if (seconds !== undefined) assert(Number.isFinite(seconds) && seconds > 0);
    }
  }
  for (const t of topics) {
    assert(t.articles.length && t.reel.seconds > 0);
    for (const paper of topicLibrary(t)) assert(topicsForArticle(paper.slug).includes(t));
  }
});

test('the nutrition guide covers both diet questions and only has a Russian route', () => {
  assert.deepEqual(lessonsForArticle('ru', nutrition.slug).map(l => l.id).sort(), ['ru-juice', 'ru-sweets']);
  assert.equal(lessonsForArticle('fa', nutrition.slug).length, 0);
  assert(existsSync(new URL('../src/pages/articles/' + nutrition.slug + '.astro', import.meta.url)));
});


test('native players have checked-in video and poster; embed-only posts are explicit', () => {
  for (const group of Object.values(lessons)) {
    for (const lesson of group) {
      if (lesson.seconds) {
        assert(existsSync(new URL('../public/videos/' + lesson.id + '.mp4', import.meta.url)), lesson.id);
        assert(existsSync(new URL('../public/videos/' + lesson.id + '.jpg', import.meta.url)), lesson.id);
        assert(!lesson.posts[0].instagramEmbed, lesson.id);
      }
      for (const p of lesson.posts) {
        if (p.instagramEmbed) assert(!lesson.seconds, lesson.id);
      }
    }
  }
  assert(lessons.ru.find(l => l.id === 'ru-juice')?.seconds === 21.24);
  assert(lessons.ru.find(l => l.id === 'ru-floss')?.seconds === 25.8);
  assert(lessons.ru.find(l => l.id === 'ru-sweets')?.posts[0].instagramEmbed);

});
