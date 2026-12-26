import { localeUrl, type Locale } from '../i18n';

// This order matches the shared, localized services and FAQ content. New services should be
// appended to both the content and this list; the upcoming services are not landing pages.
export const serviceSlugs = ['professional-hygiene', 'caries-treatment', 'teeth-whitening'] as const;
export type ServiceSlug = (typeof serviceSlugs)[number];
export const servicePath = (slug: ServiceSlug) => `services/${slug}/`;
export const serviceUrl = (lang: Locale, slug: ServiceSlug) => localeUrl(lang, servicePath(slug));
export const serviceFaqIndices = [[0], [1, 2], [3]] as const;

export const serviceCopy = {
  ru: {
    review: 'Оставить отзыв о приёме на ПроДокторов',
    more: 'Подробнее',
    price: 'Стоимость и запись',
    related: 'Другие услуги',
    titles: [
      'Профессиональная гигиена зубов в Санкт-Петербурге',
      'Лечение кариеса в Санкт-Петербурге',
      'Отбеливание зубов в Санкт-Петербурге',
    ],
  },
  fa: {
    review: 'ثبت نظر درباره ویزیت در ПроДокторов',
    more: 'اطلاعات بیشتر',
    price: 'هزینه و نوبت‌گیری',
    related: 'خدمات دیگر',
    titles: [
      'جرم‌گیری و بهداشت حرفه‌ای دندان در سن‌پترزبورگ',
      'درمان پوسیدگی دندان در سن‌پترزبورگ',
      'سفید کردن دندان در سن‌پترزبورگ',
    ],
  },
  en: {
    review: 'Leave a review about your visit on ProDoctorov',
    more: 'More details',
    price: 'Price and booking',
    related: 'Other services',
    titles: [
      'Professional dental hygiene in Saint Petersburg',
      'Cavity treatment in Saint Petersburg',
      'Teeth whitening in Saint Petersburg',
    ],
  },
} as const;
