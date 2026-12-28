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

// Only link topics with a direct connection to an existing treatment page.
export function relatedService(slug: string, category?: string): ServiceSlug | undefined {
  if (slug === 'professional-hygiene' || category === 'hygiene' || category === 'gums') return 'professional-hygiene';
  if (slug === 'caries-treatment' || slug === 'rubber-dam' || category === 'caries' || category === 'restorations') return 'caries-treatment';
  if (slug === 'teeth-whitening' || category === 'whitening') return 'teeth-whitening';
}

export const relatedContentCopy = {
  ru: { service: 'Услуга по теме статьи', learn: 'Что почитать перед приёмом', local: 'Приём в GAM Clinic, Санкт-Петербург', video: 'Обучающее видео' },
  fa: { service: 'خدمات مرتبط با این مطلب', learn: 'مطالب مفید پیش از مراجعه', local: 'پذیرش در کلینیک GAM، سن‌پترزبورگ', video: 'ویدیوی آموزشی' },
  en: { service: 'Related dental service', learn: 'Read before your appointment', local: 'Appointments at GAM Clinic, Saint Petersburg', video: 'Educational video' },
} as const;
