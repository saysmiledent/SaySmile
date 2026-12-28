export const services = ['hygiene','caries','whitening','endo','crown','veneer'] as const;
export type Lang = 'ru'|'fa'|'en';
export const interfaceText = {
 ru:['Стоматология в 3D','Выберите тему','Предыдущая модель','Следующая модель','Поверните модель пальцем или мышью','Приблизить','Отдалить','Сбросить','На весь экран','Закрыть','Запустить','Пауза','Этапы','Учебная модель. Анатомия и этапы упрощены. Это не индивидуальный план лечения.','Смотреть в 3D'],
 fa:['دندان‌پزشکی سه‌بعدی','انتخاب موضوع','مدل قبلی','مدل بعدی','با انگشت یا ماوس مدل را بچرخانید','بزرگ‌نمایی','کوچک‌نمایی','بازنشانی','تمام‌صفحه','بستن','پخش','مکث','مراحل','این مدل آموزشی، آناتومی و مراحل را به‌صورت ساده نشان می‌دهد و جای طرح درمان فردی را نمی‌گیرد.','نمای سه‌بعدی'],
 en:['Dentistry in 3D','Choose a topic','Previous model','Next model','Drag to rotate the model','Zoom in','Zoom out','Reset view','Full screen','Close','Play','Pause','Stages','Educational model with simplified anatomy and stages. Individual treatment plans vary.','View in 3D']
};
const models:Record<string,string[]>={
 implant:[
 'Зубной имплантат|Разберите четырёхкомпонентную модель: керамическая коронка, винт, абатмент и титановый имплантат. Выберите отдельную деталь для осмотра.|В сборе|По частям',
 'ایمپلنت دندان|چهار قطعهٔ مدل را از هم جدا کنید: روکش سرامیکی، پیچ اتصال، اباتمنت و پایهٔ تیتانیومی. هر قطعه را جداگانه بررسی کنید.|مونتاژشده|قطعات جدا',
 'Dental implant|Explore the four-part model: ceramic crown, fixation screw, abutment and titanium implant. Select individual components to inspect them.|Assembled|Exploded'],
 placement:[
 'Имплантат в кости|На срезе челюсти проследите за установкой имплантата, срастанием с костью в ускоренной съёмке и фиксацией абатмента и коронки.|Установка|Интеграция|Коронка',
 'کاشت ایمپلنت|در برش فک، قرارگیری پایه، روند سریع‌شدهٔ جوش خوردن با استخوان و سپس اتصال اباتمنت و روکش را ببینید.|کاشت|جوش خوردن|روکش',
 'Implant in bone|Follow placement in a jaw section, watch bone integration in time-lapse, then see the abutment and crown connect.|Placement|Integration|Crown'],
 hygiene:[
 'Профессиональная гигиена|Посмотрите, где скапливаются отложения у края десны и как выглядит поверхность после чистки.|Отложения|После чистки',
 'جرم‌گیری دندان|محل تجمع جرم کنار لثه و سطح دندان را بعد از پاک‌سازی مقایسه کنید.|تجمع جرم|بعد از جرم‌گیری',
 'Professional cleaning|Compare deposits along the gumline with the surface after professional cleaning.|Deposits|After cleaning'],
 caries:[
 'Лечение кариеса|Рассмотрите поражённую фиссуру, полость и восстановленную жевательную поверхность.|Кариес|Полость|Реставрация',
 'درمان پوسیدگی|شیار پوسیده، حفرهٔ آماده و سطح بازسازی‌شدهٔ دندان آسیاب را از نزدیک ببینید.|پوسیدگی|حفره|ترمیم',
 'Cavity treatment|Look into a decayed groove, the prepared cavity and the restored chewing surface.|Decay|Cavity|Restored'],
 whitening:[
 'Отбеливание|Сравните два оттенка передних зубов. Изменение цвета показано для примера.|Исходный оттенок|Светлее',
 'سفید کردن دندان|دو طیف رنگ دندان‌های جلو را مقایسه کنید. مقدار تغییر رنگ در این مدل فقط یک نمونه است.|رنگ اولیه|روشن‌تر',
 'Teeth whitening|Compare two shades of the front teeth. The change in shade is illustrative.|Initial shade|Lighter shade'],
 endo:[
 'Лечение каналов|На разрезе видны пульпарная камера и два канала. Проследите, где после обработки находится пломбировочный материал.|Пульпа|Очистка|Пломбирование',
 'درمان ریشه|در مقطع دندان، اتاقک پالپ و دو کانال را ببینید و جای مواد پرکنندهٔ کانال را بعد از پاک‌سازی بررسی کنید.|پالپ|پاک‌سازی|پر کردن کانال‌ها',
 'Root canal treatment|See the pulp chamber and two canals in section, then locate the filling material after cleaning.|Pulp|Cleaning|Filled canals'],
 crown:[
 'Керамическая коронка|Поверните модель и посмотрите, как коронка садится на подготовленный зуб.|До фиксации|На зубе',
 'روکش سرامیکی|مدل را بچرخانید و ببینید روکش چطور روی دندان تراش‌خورده قرار می‌گیرد.|پیش از نصب|روی دندان',
 'Ceramic crown|Rotate the model to see how a crown fits over a prepared natural tooth.|Separate|Seated'],
 veneer:[
 'Винир|Посмотрите сбоку, как тонкая керамическая накладка прилегает к передней поверхности резца.|Отдельно|На зубе',
 'لمینت سرامیکی|از پهلو ببینید پوستهٔ نازک سرامیکی چطور روی سطح جلویی دندان قرار می‌گیرد.|جدا از دندان|روی دندان',
 'Ceramic veneer|Turn to the side to see a thin shell meet the front surface of an incisor.|Separate|Seated'],
 composite:[
 'Скол резца|Сравните повреждённый край резца и его контур после реставрации композитом.|Скол|Новый контур',
 'ترمیم کامپوزیت|لبهٔ شکستهٔ دندان جلو را با شکل بازسازی‌شدهٔ آن مقایسه کنید.|لب‌پریدگی|ترمیم',
 'Composite bonding|Compare the chipped edge of an incisor with its contour after composite repair.|Chipped edge|Repaired edge'],
 anatomy:[
 'Внутри зуба|Откройте продольный разрез. Светлый наружный слой покрывает дентин, а красным отмечена пульпа.|Снаружи|В разрезе',
 'ساختار دندان|مقطع طولی را باز کنید. زیر لایهٔ روشن مینا، عاج قرار دارد. پالپ با رنگ قرمز مشخص شده است.|نمای بیرونی|برش طولی',
 'Inside a tooth|Open a longitudinal section. See the pale enamel over dentin and the pulp highlighted in red.|Outside|Cross-section'],
 sensitivity:[
 'Чувствительность зубов|Рассмотрите участок у шейки зуба. Голубые линии условно показывают увеличенные дентинные канальцы.|Шейка зуба|Открытый дентин',
 'حساسیت دندان|ناحیهٔ طوق دندان را بررسی کنید. خطوط آبی نمایش بزرگ‌نمایی‌شدهٔ لوله‌های عاجی هستند.|طوق دندان|عاج نمایان',
 'Tooth sensitivity|Inspect the neck of a tooth. Blue lines represent dentinal tubules enlarged for clarity.|Tooth neck|Exposed dentin'],
 gums:[
 'Воспаление дёсен|Сравните контур и цвет края десны рядом с отложениями.|Здоровая десна|Воспаление',
 'التهاب لثه|تغییر رنگ و شکل لبهٔ لثه را در مجاورت تجمع رسوبات ببینید.|لثهٔ سالم|التهاب',
 'Gum inflammation|Compare the colour and contour of the gumline around deposits.|Healthy gum|Inflammation'],
 floss:[
 'Зубная нить|Поверните модель вверх, чтобы увидеть, как нить огибает боковую поверхность зуба.|Над зубами|Между зубами',
 'نخ دندان|مدل را از بالا ببینید تا انحنای نخ دور سطح کناری دندان مشخص شود.|بالای دندان‌ها|بین دندان‌ها',
 'Dental floss|Look from above to see the floss follow the side of a tooth.|Above the teeth|Between teeth'],
 brush:[
 'Зубная щётка|Поверните модель и посмотрите, где щетинки касаются зубов у края десны.|Одна сторона|Другая сторона',
 'مسواک|مدل را بچرخانید و محل تماس الیاف مسواک با دندان‌ها را در نزدیکی لثه ببینید.|یک سمت|سمت دیگر',
 'Toothbrush|Rotate the brush to see where the bristles meet the teeth along the gumline.|One side|Other side'],
 braces:[
 'Брекеты|Приблизьте модель, чтобы рассмотреть замочки, лигатуры и соединяющую их дугу.|Детали|На зубах',
 'براکت ارتودنسی|مدل را بزرگ کنید تا براکت‌ها، کش‌های دور آن‌ها و سیم ارتودنسی را ببینید.|اجزا|روی دندان‌ها',
 'Braces|Zoom in to examine the brackets, elastic ties and connecting archwire.|Appliance|On the teeth'],
 aligner:[
 'Элайнер|Посмотрите, как прозрачная капа повторяет форму передних зубов.|Снят|На зубах',
 'الاینر شفاف|ببینید قالب شفاف چطور روی سطح دندان‌های جلو می‌نشیند.|جدا از دندان|روی دندان‌ها',
 'Clear aligner|See how the transparent tray follows the contours of the front teeth.|Removed|In place'],
 fluoride:[
 'Фторлак|Поверните зубы и посмотрите, как лак покрывает эмаль. Для наглядности он выделен голубым.|Эмаль|Покрытие',
 'وارنیش فلوراید|دندان‌ها را بچرخانید و پوشش روی مینا را ببینید. برای وضوح بیشتر، وارنیش آبی نمایش داده شده است.|مینا|پوشش وارنیش',
 'Fluoride varnish|Rotate the teeth to see the varnish on the enamel. The coating is tinted blue for visibility.|Enamel|Coating'],
 sealant:[
 'Герметизация фиссур|Посмотрите сверху на бороздки жевательной поверхности. Герметик выделен голубым.|Фиссуры|Герметик',
 'فیشور سیلانت|از بالا به شیارهای سطح جونده نگاه کنید. مادهٔ پوشانندهٔ شیارها با رنگ آبی نشان داده شده است.|شیارها|سیلانت',
 'Fissure sealant|Look down into the grooves on the chewing surface. The sealant is highlighted in blue.|Grooves|Sealant'],
 filling:[
 'Зубная пломба|Проследите, как материал заполняет полость и восстанавливает рельеф зуба.|Полость|Пломба',
 'پر کردن دندان|ببینید مادهٔ ترمیمی چگونه حفره را پر می‌کند و فرورفتگی و برجستگی‌های دندان را بازسازی می‌کند.|حفره|ترمیم',
 'Dental filling|Watch the filling material restore the contours of the chewing surface.|Cavity|Filling'],
 dam:[
 'Коффердам|Осмотрите изолирующее полотно и металлический зажим вокруг рабочего зуба.|Отдельно|Изоляция',
 'رابردم|پردهٔ ایزولاسیون و گیرهٔ فلزی دور دندان را از زوایای مختلف بررسی کنید.|جدا|ایزولاسیون',
 'Rubber dam|Inspect the isolation sheet and metal clamp around a single tooth.|Separate|Isolated tooth'],
 abscess:[
 'Абсцесс у корня|На разрезе отмечена область у верхушки корня. Увеличьте её, чтобы увидеть расположение очага.|Верхушка корня|Очаг',
 'آبسهٔ انتهای ریشه|در برش دندان، ناحیهٔ مشخص‌شده در نوک ریشه را بزرگ کنید تا محل آبسه را ببینید.|نوک ریشه|محل آبسه',
 'Dental abscess|Zoom in on the highlighted area at the root tip to locate an abscess in this example.|Root tip|Abscess'],
 extraction:[
 'Зуб и лунка|Рассмотрите форму корней и пространство, которое остаётся после удаления зуба.|Зуб в лунке|После удаления',
 'دندان و حفرهٔ استخوانی|شکل ریشه‌ها و فضای باقی‌مانده بعد از کشیدن دندان را ببینید.|درون حفره|پس از کشیدن',
 'Tooth and socket|Examine the roots and the space left behind after a tooth is removed.|In the socket|After extraction']
};
export function topics(lang:Lang){
 const i=lang==='ru'?0:lang==='fa'?1:2;
 return Object.entries(models).map(([id,tr])=>{const [title,description,...stages]=tr[i].split('|');return {id,title,description,stages}});
}
// Show a model only for a matching article, independent of the display language.
const rules:[RegExp,string][]=[
 [/fluoride-varnish|topical-fluoride/,'fluoride'],[/rubber-dam/,'dam'],[/abscess/,'abscess'],[/root-canal/,'endo'],[/extraction|dry-socket|teeth-are-removed/,'extraction'],
 [/floss|interdental/,'floss'],[/sealant/,'sealant'],[/aligner/,'aligner'],[/braces/,'braces'],
 [/sensitiv|tooth-neck/,'sensitivity'],[/whitening/,'whitening'],[/professional-hygiene|scale-and-polish|cleaning-below/,'hygiene'],
 [/gum-disease|gum-treatment|gum-inflammation|treating-gums|for-gums/,'gums'],
 [/filling|glass-ionomer/,'filling'],[/caries|decay|cavities/,'caries'],[/toothbrush|brushing/,'brush']
];
export function forArticle(slug:string){return rules.find(([pattern])=>pattern.test(slug))?.[1]}
