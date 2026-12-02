import type {
  AboutContent,
  ContactsContent,
  HeroContent,
  ProcessContent,
  StatsContent,
  TestimonialsContent,
} from "@/db/schema";

export interface SiteContentBundle {
  hero: HeroContent;
  stats: StatsContent;
  about: AboutContent;
  process: ProcessContent;
  testimonials: TestimonialsContent;
  contacts: ContactsContent;
}

export interface ServiceItem {
  id: number;
  title: string;
  category: string;
  description: string;
  priceFrom: number;
  duration: string;
  isActive: boolean;
  sortOrder: number;
}

export interface QaEntryItem {
  id: number;
  question: string;
  answer: string;
  keywords: string[];
  source: "admin" | "ai";
  isActive: boolean;
  hitCount: number;
}

export interface ChatMessageItem {
  id: number;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  source: "user" | "admin_db" | "ai";
  qaEntryId: number | null;
  isEdited: boolean;
  createdAt: string;
}

export interface FeedbackRequestItem {
  id: number;
  name: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  message: string;
  source: "web" | "telegram_mini_app";
  telegramUserId?: string | null;
  telegramUsername?: string | null;
  status: "new" | "in_progress" | "done";
  telegramSent: boolean;
  telegramError?: string | null;
  createdAt: string;
}

export const UZ_SITE_CONTENT: SiteContentBundle = {
  hero: {
    badge: "Сертифицированный техцентр полного цикла в Ташкенте",
    title: "Точный сервис для автомобилей, на которые вы полагаетесь",
    subtitle:
      "Дилерская компьютерная диагностика, регламентное ТО, ремонт двигателя и детейлинг в Ташкенте с прозрачной сметой в сумах до начала работ.",
    primaryCta: "Записаться на диагностику",
    secondaryCta: "Прайс в сумах",
    highlights: [
      "Гарантия 24 месяца на работы и запчасти",
      "Фото- и видеоотчёт из ремзоны",
      "Приём в день обращения",
    ],
  },
  stats: {
    items: [
      { value: 12, suffix: "+", label: "лет профильного опыта" },
      { value: 18400, suffix: "+", label: "автомобилей обслужено" },
      { value: 24, suffix: " мес", label: "гарантия на работы" },
      { value: 98, suffix: "%", label: "клиентов возвращаются снова" },
    ],
  },
  about: {
    eyebrow: "Инженерный подход",
    title: "Работаем по заводским регламентам без навязанных услуг",
    description:
      "Каждый автомобиль проходит входную инструментальную проверку. Вы получаете точную дефектовку, фиксированную смету в UZS и прямую связь с мастером-приёмщиком.",
    features: [
      {
        title: "Дилерское оборудование",
        description:
          "Официальные диагностические комплексы Bosch, Launch и стенд развал-схождения 3D для европейских, корейских, японских и китайских марок.",
      },
      {
        title: "Собственный склад запчастей",
        description:
          "Оригинальные комплектующие и проверенные OEM-аналоги в наличии в Ташкенте — без многодневного ожидания доставки.",
      },
      {
        title: "Прозрачная смета в UZS",
        description:
          "Итоговая стоимость в сумах фиксируется в заказ-наряде до старта работ. Никаких скрытых доплат при выдаче автомобиля.",
      },
      {
        title: "Комфортная зона ожидания",
        description:
          "Обзорное остекление в ремзону, быстрый Wi-Fi, кофе и уведомления о готовности автомобиля.",
      },
    ],
  },
  process: {
    eyebrow: "Как мы работаем",
    title: "Четыре понятных этапа от заявки до выдачи автомобиля",
    steps: [
      {
        step: "01",
        title: "Заявка или вопрос ИИ-ассистенту",
        description:
          "Оставьте заявку на сайте или уточните цену в чате справа внизу — сразу подберём свободный пост.",
      },
      {
        step: "02",
        title: "Приёмка и точная диагностика",
        description:
          "Проверяем узлы на стенде и сканере, фиксируем состояние кузова и салона при вас.",
      },
      {
        step: "03",
        title: "Согласование сметы и ремонт",
        description:
          "Присылаем фото дефектов и варианты запчастей с точной ценой в сумах. Работаем только после подтверждения.",
      },
      {
        step: "04",
        title: "Контрольный тест и гарантия",
        description:
          "Финальная проверка по 28 пунктам, выдача заказ-наряда и гарантии на 24 месяца.",
      },
    ],
  },
  testimonials: {
    eyebrow: "Отзывы владельцев",
    title: "Водители Ташкента рекомендуют APEX AUTO",
    items: [
      {
        author: "Сардор Рахимов",
        car: "Chevrolet Malibu 2",
        rating: 5,
        text: "Нашли причину вибрации за 40 минут, хотя до этого предлагали менять половину ходовой. Прислали видео со стенда, всё точно по смете.",
      },
      {
        author: "Мадина Каримова",
        car: "Kia K5",
        rating: 5,
        text: "Делала большое ТО с заменой масла в АКПП и тормозных колодок. Всё чисто, аккуратно, старые детали показали при выдаче.",
      },
      {
        author: "Тимур Абдуллаев",
        car: "BYD Song Plus",
        rating: 5,
        text: "Удобный ИИ-консультант на сайте: за секунду назвал стоимость диагностики в сумах и помог записаться на тот же день.",
      },
    ],
  },
  contacts: {
    brandName: "APEX AUTO",
    address: "г. Ташкент, ул. Махтумкули, 114Б",
    phone: "+998 (71) 200-48-30",
    email: "service@apex-auto.uz",
    hours: "Ежедневно с 08:30 до 21:00",
    telegram: "@apex_auto_uz",
  },
};

export const UZ_SERVICES: ServiceItem[] = [
  {
    id: 1,
    title: "Компьютерная диагностика всех систем",
    category: "ТО и диагностика",
    description:
      "Чтение и расшифровка ошибок ЭБУ двигателя, АКПП, ABS, подушек безопасности и проверка параметров в реальном времени.",
    priceFrom: 220000,
    duration: "40 минут",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 2,
    title: "Комплексное регламентное ТО",
    category: "ТО и диагностика",
    description:
      "Замена моторного масла, масляного, воздушного и салонного фильтров, проверка 32 контрольных точек и сброс интервала.",
    priceFrom: 650000,
    duration: "1,5 часа",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 3,
    title: "Замена масла в АКПП / DSG / вариаторе",
    category: "Двигатель и КПП",
    description:
      "Полная аппаратная или частичная замена трансмиссионной жидкости с заменой фильтра и прокладки поддона по температуре.",
    priceFrom: 950000,
    duration: "2 часа",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 4,
    title: "Замена комплекта ГРМ (цепь / ремень)",
    category: "Двигатель и КПП",
    description:
      "Замена ремня или цепи ГРМ, роликов, натяжителей и помпы с выставлением фаз газораспределения специнструментом.",
    priceFrom: 1850000,
    duration: "4–6 часов",
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 5,
    title: "Диагностика и ремонт ходовой части",
    category: "Ходовая и тормоза",
    description:
      "Проверка рычагов, сайлентблоков, амортизаторов, рулевых тяг и ступичных подшипников на подъёмнике с дефектовкой.",
    priceFrom: 180000,
    duration: "45 минут",
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 6,
    title: "Тормозная система и развал-схождение 3D",
    category: "Ходовая и тормоза",
    description:
      "Замена колодок и дисков, чистка и смазка направляющих суппортов, прокачка жидкости и настройка углов колёс 3D.",
    priceFrom: 420000,
    duration: "1,5 часа",
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 7,
    title: "Поиск и устранение неисправностей автоэлектрики",
    category: "Электрика",
    description:
      "Проверка генератора, стартера, утечек тока, восстановление проводки и адаптация электронных блоков управления.",
    priceFrom: 350000,
    duration: "1–3 часа",
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 8,
    title: "Заправка и антибактериальная очистка кондиционера",
    category: "Электрика",
    description:
      "Вакуумирование системы, проверка герметичности ультрафиолетом, заправка фреоном R134a / R1234yf и озонирование салона.",
    priceFrom: 450000,
    duration: "1 час",
    isActive: true,
    sortOrder: 8,
  },
  {
    id: 9,
    title: "Полировка кузова и керамическая защита 9H",
    category: "Детейлинг",
    description:
      "Восстановительная 2-фазная полировка ЛКП и нанесение защитного керамического состава 9H с гидрофобным эффектом.",
    priceFrom: 2800000,
    duration: "1 день",
    isActive: true,
    sortOrder: 9,
  },
];

export const UZ_QA_ENTRIES: QaEntryItem[] = [
  {
    id: 1,
    question: "Какой у вас график работы и где вы находитесь?",
    answer:
      "Техцентр APEX AUTO работает ежедневно с 08:30 до 21:00 без выходных. Наш адрес: г. Ташкент, ул. Махтумкули, 114Б. Телефон для записи: +998 (71) 200-48-30.",
    keywords: ["график", "время работы", "часы", "адрес", "где находитесь", "ташкент"],
    source: "admin",
    isActive: true,
    hitCount: 14,
  },
  {
    id: 2,
    question: "Сколько стоит компьютерная диагностика автомобиля?",
    answer:
      "Компьютерная диагностика всех электронных систем стоит от 220 000 сум и занимает около 40 минут. Вы получаете полную расшифровку ошибок и рекомендации мастера.",
    keywords: ["диагностика", "компьютерная диагностика", "ошибки", "сканер", "цена"],
    source: "admin",
    isActive: true,
    hitCount: 22,
  },
  {
    id: 3,
    question: "Сколько стоит замена масла в двигателе?",
    answer:
      "Комплексное ТО с заменой моторного масла и фильтров стоит от 650 000 сум (итоговая цена зависит от объёма масла и марки авто). Масла и фильтры в наличии на складе.",
    keywords: ["замена масла", "масло", "двигатель", "то", "техобслуживание"],
    source: "admin",
    isActive: true,
    hitCount: 19,
  },
  {
    id: 4,
    question: "Даёте ли вы гарантию на ремонт и запчасти?",
    answer:
      "Да, мы предоставляем официальную гарантию 24 месяца на все выполненные работы и запчасти, приобретённые на нашем складе.",
    keywords: ["гарантия", "срок гарантии", "качество", "договор"],
    source: "admin",
    isActive: true,
    hitCount: 9,
  },
  {
    id: 5,
    question: "Как записаться на сервис и можно ли приехать сегодня?",
    answer:
      "Оставьте заявку в форме записи на сайте или позвоните по номеру +998 (71) 200-48-30. Обычно у нас есть свободные посты в день обращения.",
    keywords: ["запись", "записаться", "сегодня", "свободное время", "очередь"],
    source: "admin",
    isActive: true,
    hitCount: 11,
  },
  {
    id: 6,
    question: "Какие марки автомобилей вы обслуживаете?",
    answer:
      "Мы обслуживаем Chevrolet, Kia, Hyundai, BYD, Chery, Geely, Toyota, Lexus, BMW, Mercedes-Benz, Volkswagen и другие популярные в Узбекистане марки.",
    keywords: ["марки", "chevrolet", "byd", "kia", "тойота", "бмв", "какие авто"],
    source: "admin",
    isActive: true,
    hitCount: 15,
  },
];

export const DEMO_FEEDBACK_REQUESTS: FeedbackRequestItem[] = [
  {
    id: 1,
    name: "Жахонгир Алимов",
    phone: "+998 (90) 123-45-67",
    carModel: "Chevrolet Tracker 2",
    serviceTitle: "Комплексное регламентное ТО",
    message: "Хочу записаться на завтра в 10:00 на замену масла и диагностику ходовой.",
    source: "web",
    status: "new",
    telegramSent: true,
    createdAt: "2026-12-02T09:15:00.000Z",
  },
  {
    id: 2,
    name: "Дилноза Усманова",
    phone: "+998 (93) 555-20-11",
    carModel: "BYD Chazor",
    serviceTitle: "Компьютерная диагностика всех систем",
    message: "Появился сигнал проверки датчика давления шин, нужно проверить сегодня.",
    source: "telegram_mini_app",
    status: "in_progress",
    telegramSent: true,
    createdAt: "2026-12-02T08:40:00.000Z",
  },
];
