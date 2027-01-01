/* ============================================================
   Student Hub — единый файл бэкенда для Cloudflare Workers
   Сборка: 2027-01-02 02:07 · 834e2d66
   Вставлять целиком в Dashboard → Edit code → Deploy.
   Переменные: DB (биндинг D1), GEMINI_KEYS (secret), ALLOW_ORIGIN
   ============================================================ */

(function () {
  'use strict';

  /**
   * Единый источник демо-данных.
   * Используется и фронтендом (localStorage-режим), и воркером Cloudflare
   * (первичное наполнение D1) — данные не расходятся между клиентом и сервером.
   */
  function buildSeed(nowMs) {
    const t = nowMs || Date.now();
    const DAY = 864e5;
    const iso = (d) => new Date(d).toISOString();
    const inDays = (n) => iso(t + n * DAY);

    const users = [
      { id: 'u_admin', name: 'Ирина Соколова', email: 'admin@school.ru', role: 'admin', position: 'Завуч по учебной работе', city: 'Москва', school: 'Школа №1520', color: 'lavender' },
      {
        id: 'u_me', name: 'Азиз Рахимов', email: 'aziz@school.ru', role: 'student',
        grade: '10 класс', city: 'Москва', school: 'Школа №1520', color: 'sun',
        skills: ['Python', 'HTML/CSS', 'Figma', 'ИИ', 'Хакатоны'], interests: ['Дизайн'], rating: 78,
        portfolio: {
          gpaScale: '5.0',
          gpa: { g8: '4.80', g9: '4.92', g10: '4.95', g11: '', g12: '' },
          english: { type: 'IELTS', score: '7.5', details: 'L 8.0 · R 8.0 · W 7.0 · S 7.5', certName: '', certData: '' },
          sat: { total: '1490', math: '780', ebrw: '710', certName: '', certData: '' },
          honors: [
            { id: 'hn1', title: 'Городская олимпиада по информатике', level: 'Regional', year: '10 класс · 2026', place: 'Призёр (2 степень)', certName: '', certData: '' },
            { id: 'hn2', title: 'Хакатон «AI для школы»', level: 'National', year: '9 класс · 2025', place: '1 место', certName: '', certData: '' }
          ],
          extracurriculars: [
            { id: 'ec1', title: 'Школьный клуб ИИ и веб-разработки', role: 'Co-Founder & Lead', period: '9–10 класс', hours: '5 ч/нед · 34 нед/год', description: 'Организация воркшопов по Python и совместная разработка школьных сервисов.', certName: '', certData: '' },
            { id: 'ec2', title: 'Волонтёрский корпус «Школа — району»', role: 'Ментор младших классов', period: '9–10 класс', hours: '3 ч/нед', description: 'Помощь ученикам 6–7 классов по информатике и математике.', certName: '', certData: '' }
          ]
        }
      },
      { id: 'u1', name: 'Мария Ковалёва', email: 'maria@school.ru', role: 'student', grade: '11 класс', city: 'Москва', school: 'Школа №1520', color: 'blush', skills: ['Математика', 'C++'], interests: ['Олимпиады'] },
      { id: 'u2', name: 'Тимур Алиев', email: 'timur@school.ru', role: 'student', grade: '10 класс', city: 'Москва', school: 'Школа №1520', color: 'sky', skills: ['React', 'Node.js'], interests: ['Веб', 'Стартапы'] },
      { id: 'u3', name: 'Дана Сеитова', email: 'dana@school.ru', role: 'student', grade: '9 класс', city: 'Москва', school: 'Школа №1520', color: 'mint', skills: ['Биология', 'Химия'], interests: ['Наука'] },
      { id: 'u4', name: 'Егор Волков', email: 'egor@school.ru', role: 'student', grade: '11 класс', city: 'Москва', school: 'Школа №1520', color: 'lavender', skills: ['Java', 'Android'], interests: ['Мобильная разработка'] },
      { id: 'u5', name: 'Алина Жукова', email: 'alina@school.ru', role: 'student', grade: '8 класс', city: 'Москва', school: 'Школа №1520', color: 'sun', skills: ['Английский'], interests: ['Эссе', 'История'] },
      { id: 'u6', name: 'Роман Гусев', email: 'roman@school.ru', role: 'student', grade: '10 класс', city: 'Москва', school: 'Школа №1520', color: 'sky', skills: ['Робототехника'], interests: ['Инженерия'] },
      { id: 'u7', name: 'Пётр Иванов', email: 'petr@school.ru', role: 'teacher', position: 'Учитель информатики', school: 'Школа №1520', color: 'mint' },
      { id: 'u8', name: 'Софья Лебедева', email: 'sofia@school.ru', role: 'student', grade: '9 класс', city: 'Москва', school: 'Школа №1520', color: 'blush', skills: ['Графический дизайн'], interests: ['Искусство'] }
    ];

    const events = [
      {
        id: 'e1', title: 'Хакатон «AI для школы»', category: 'hackathon', organizer: 'Кружок ИИ · Школа №1520',
        format: 'Онлайн', isFree: true, views: 640,
        deadlineDate: inDays(5), eligibility: '8–11 классы', location: null,
        tags: ['ИИ', 'Команда 3–4', '48 часов'], status: 'published',
        description: 'Два дня, чтобы собрать прототип, который решает настоящую задачу школы: расписание, навигация по кабинетам, помощь с домашкой. Наставники — выпускники и студенты МФТИ. Лучший проект школа внедряет у себя.'
      },
      {
        id: 'e2', title: 'Городская олимпиада по информатике', category: 'olympiad', organizer: 'Департамент образования',
        format: 'Офлайн', isFree: true, views: 1580,
        deadlineDate: inDays(9), eligibility: '7–11 классы', location: 'Москва, ул. Тверская, 12',
        tags: ['Алгоритмы', 'C++', 'Python'], status: 'published',
        description: 'Отборочный тур городской олимпиады. Два уровня сложности, победители едут на всероссийский этап. Решение задач в течение 4 часов.'
      },
      {
        id: 'e3', title: 'Летняя школа по Data Science', category: 'course', organizer: 'ВШЭ · Факультет компьютерных наук',
        format: 'Гибрид', isFree: true, views: 880,
        deadlineDate: inDays(21), eligibility: '9–11 классы', location: 'Москва / онлайн',
        tags: ['Python', 'Pandas', '3 недели'], status: 'published',
        description: 'Три недели практики: разберёшь реальный датасет, соберёшь первую модель и защитишь проект перед менторами. По итогам — сертификат и рекомендация для портфолио.'
      },
      {
        id: 'e4', title: 'Стажировка для школьников в IT-компании', category: 'internship', organizer: 'Яндекс · Образовательные проекты',
        format: 'Гибрид', isFree: false, views: 2140,
        deadlineDate: inDays(14), eligibility: '10–11 классы', location: 'Москва, офис на Льва Толстого',
        tags: ['Оплачиваемая', 'Frontend', 'Ментор'], status: 'published',
        description: 'Два месяца в команде продукта: реальные задачи, код-ревью и ментор. Нужен базовый опыт в одном из языков и желание разбираться в чужом коде.'
      },
      {
        id: 'e5', title: 'Конкурс школьных проектов «Стартап»', category: 'competition', organizer: 'Фонд «Талант»',
        format: 'Офлайн', isFree: true, views: 430,
        deadlineDate: inDays(30), eligibility: '8–11 классы', location: 'Москва, Технопарк',
        tags: ['Питч', 'Приз 100 000 ₽', 'Команда'], status: 'published',
        description: 'Питч-конкурс для школьных команд. Нужна идея, прототип и умение рассказать о ней за 3 минуты. Финалисты получают менторскую поддержку и грант на развитие.'
      },
      {
        id: 'e6', title: 'Курс по веб-разработке с нуля', category: 'course', organizer: 'Онлайн-школа Skillbox',
        format: 'Онлайн', isFree: true, views: 3020,
        deadlineDate: inDays(40), eligibility: 'Все классы', location: null,
        tags: ['HTML', 'CSS', 'JavaScript'], status: 'published',
        description: 'Самый быстрый способ собрать первое портфолио: HTML, CSS, JavaScript и один законченный сайт в конце. Домашки проверяют кураторы.'
      },
      {
        id: 'e7', title: 'Международная олимпиада по математике', category: 'olympiad', organizer: 'IMO Committee',
        format: 'Офлайн', isFree: true, views: 4100,
        deadlineDate: inDays(25), eligibility: '9–11 классы', location: 'Разные города',
        tags: ['Математика', 'Отбор'], status: 'published',
        description: 'Региональный отборочный тур. Задачи уровня IMO, шесть задач, два дня по 4,5 часа. Победители получают приглашение в национальную сборную.'
      },
      {
        id: 'e8', title: 'Школьный научный фестиваль', category: 'event', organizer: 'Школа №1520 · Научное общество',
        format: 'Офлайн', isFree: true, views: 210,
        deadlineDate: inDays(3), eligibility: 'Все классы', location: 'Актовый зал, 3 этаж',
        tags: ['Наука', 'Выставка', 'Своя школа'], status: 'published',
        description: 'Один день, чтобы показать свой проект: стенды, эксперименты и короткие выступления. Можно прийти без проекта — просто посмотреть и найти команду.'
      },
      {
        id: 'e9', title: 'Стипендия «Талант» на обучение', category: 'fellowship', organizer: 'Образовательный фонд',
        format: 'Онлайн', isFree: true, views: 1200,
        deadlineDate: inDays(18), eligibility: '9–11 классы', location: null,
        tags: ['Грант', 'Портфолио', 'Мотивационное письмо'], status: 'published',
        description: 'Ежемесячная стипендия на дополнительное обучение: языки, курсы, олимпиадные школы. Нужно портфолио достижений и мотивационное письмо на 500 слов.'
      },
      {
        id: 'e10', title: 'Инженерный буткемп: роботы', category: 'course', organizer: 'Политехнический музей',
        format: 'Офлайн', isFree: false, views: 390,
        deadlineDate: inDays(11), eligibility: '8–11 классы', location: 'Москва, Политех',
        tags: ['Робототехника', 'Ардуино', '2 недели'], status: 'published',
        description: 'Две недели в лаборатории: собираем автономного робота, программируем контроллеры, в конце — гонки на время и демо-день для родителей.'
      },
      {
        id: 'e11', title: 'Волонтёрская программа «Школа — району»', category: 'event', organizer: 'Штаб волонтёров Москвы',
        format: 'Офлайн', isFree: true, views: 140,
        deadlineDate: inDays(7), eligibility: '8–11 классы', location: 'Районные площадки',
        tags: ['Волонтёрство', 'Часы в портфолио'], status: 'published',
        description: 'Помогаем младшим классам с домашкой и проводим мастер-классы. Часы засчитываются в индивидуальные достижения.'
      },
      {
        id: 'e12', title: 'Конкурс эссе «Город будущего»', category: 'competition', organizer: 'МГУ · Школа юного журналиста',
        format: 'Онлайн', isFree: true, views: 500,
        deadlineDate: inDays(12), eligibility: '8–11 классы', location: null,
        tags: ['Эссе', 'Литература', 'Гуманитарное'], status: 'draft',
        description: 'Эссе на 3000 знаков о том, каким будет твой город через двадцать лет. Победители публикуются в школьном альманахе и получают приглашение на лекции МГУ.'
      }
    ];

    // Student Hub — агрегатор: заявок внутри нет, кнопка ведёт на сайт мероприятия.
    const EVENT_LINKS = {'e1': 'https://events.yandex.ru/', 'e2': 'https://olimpiada.ru/', 'e3': 'https://www.hse.ru/', 'e4': 'https://yandex.ru/jobs/', 'e5': 'https://olimpiada.ru/', 'e6': 'https://skillbox.ru/', 'e7': 'https://www.imo-official.org/', 'e8': 'https://polymus.ru/', 'e9': 'https://olimpiada.ru/', 'e10': 'https://polymus.ru/', 'e11': 'https://dobro.ru/', 'e12': 'https://www.msu.ru/'};
    events.forEach((ev) => { ev.link = EVENT_LINKS[ev.id] || ''; });

    const posts = [
      { id: 'p1', authorId: 'u2', text: 'Ищу двух человек в команду на хакатон «AI для школы». Нужен дизайнер и кто-нибудь, кто умеет говорить с людьми 😅 Пишите в личку.', createdAt: iso(t - 2 * 3600e3), likes: 14, replies: 3, status: 'published', tag: 'Поиск команды' },
      { id: 'p2', authorId: 'u1', text: 'Кто-нибудь готовится к городской олимпиаде по информатике? Разбираю задачи прошлых лет, могу объяснить, как решать задачу про графы. Собираемся в 105 кабинете.', createdAt: iso(t - 26 * 3600e3), likes: 22, replies: 7, status: 'published', tag: 'Учёба' },
      { id: 'p3', authorId: 'u3', text: 'Разобрала стипендию «Талант»: дедлайн 20 ноября, нужны два письма и портфолио. Кто идёт — давайте вместе вычитывать мотивационные письма, глаза замыливаются.', createdAt: iso(t - 3 * DAY), likes: 9, replies: 4, status: 'published', tag: 'Стипендия' },
      { id: 'p4', authorId: 'u5', text: 'Продаю решённые варианты ЕГЭ по истории. Пишите, недорого.', createdAt: iso(t - 4 * DAY), likes: 1, replies: 0, status: 'flagged', tag: '' }
    ];

    const teams = [
      { id: 'tm1', title: 'Команда на хакатон «AI для школы»', description: 'Нужен фронтенд и дизайнер. Есть идея: PWA, которая заменяет школьный дневник и добавляет ИИ-подбор мероприятий.', type: 'Хакатон', spotsOpen: 2, tags: ['ИИ', 'Web', 'PWA'], leadId: 'u2', members: ['u2'], createdAt: iso(t - 2 * 3600e3), status: 'open' },
      { id: 'tm2', title: 'Проект на конкурс «Стартап»', description: 'Ищем человека с опытом в экономике — посчитать unit-экономику и собрать финансовую модель для питча.', type: 'Конкурс', spotsOpen: 1, tags: ['Стартапы', 'Питч', 'Экономика'], leadId: 'u4', members: ['u4', 'u6'], createdAt: iso(t - 2 * DAY), status: 'open' },
      { id: 'tm3', title: 'Школьный научный стенд', description: 'Делаем стенд про микропластик в воде. Нужны биологи и один человек, который оформит постер.', type: 'Фестиваль', spotsOpen: 2, tags: ['Наука', 'Биология', 'Оформление'], leadId: 'u3', members: ['u3', 'u8'], createdAt: iso(t - 3 * DAY), status: 'open' }
    ];

    const chats = [
      { id: 'c1', title: 'AI для школы · команда', memberIds: ['u_me', 'u2', 'u8'], lastAt: iso(t - 40 * 60e3), unread: 2,
        messages: [
          { id: 'm1', authorId: 'u2', text: 'Привет! Закинул структуру прототипа, посмотрите в репозитории.', at: iso(t - 5 * 3600e3) },
          { id: 'm2', authorId: 'u8', text: 'Вижу, красиво. А если сделать установку на главный экран прямо из шапки?', at: iso(t - 4 * 3600e3) },
          { id: 'm3', authorId: 'u_me', text: 'Да, сделаем баннер + инструкцию на три шага. Главное — чтобы ставилось в один тап.', at: iso(t - 2 * 3600e3) },
          { id: 'm4', authorId: 'u2', text: 'Ок. Тогда я беру админку и подключение данных.', at: iso(t - 50 * 60e3) },
          { id: 'm5', authorId: 'u8', text: 'Скиньте, где смотреть кейсы, я подготовлю вопросы ментору.', at: iso(t - 40 * 60e3) }
        ] },
      { id: 'c2', title: 'Олимпиадники · информатика', memberIds: ['u_me', 'u1', 'u4'], lastAt: iso(t - 6 * 3600e3), unread: 0,
        messages: [
          { id: 'm1', authorId: 'u1', text: 'Сегодня разбираем задачу про дерево отрезков, приходите в 105.', at: iso(t - 7 * 3600e3) },
          { id: 'm2', authorId: 'u_me', text: 'Буду. Можно мне прошлогодние варианты?', at: iso(t - 6 * 3600e3) }
        ] },
      { id: 'c3', title: 'Классный руководитель', memberIds: ['u_me', 'u_admin'], lastAt: iso(t - 2 * DAY), unread: 0,
        messages: [
          { id: 'm1', authorId: 'u_admin', text: 'Напоминаю: школьный фестиваль в пятницу, сбор участников в 15:00 в актовом зале.', at: iso(t - 2 * DAY) }
        ] }
    ];

    /* ── роадмап: вехи, марафоны и задачи дня ──
       даты считаем от текущего момента, поэтому демо всегда «живое» */
    const at = (dayOffset, hh, mm) => {
      const d = new Date(t + dayOffset * DAY);
      d.setHours(hh || 0, mm || 0, 0, 0);
      return iso(d);
    };

    const plan = [
      { id: 'p_sat', userId: 'u1', kind: 'track', title: 'Марафон подготовки к SAT',
        note: 'Математика и Reading по будням, в субботу — полный пробник.',
        startAt: at(-34), endAt: at(26), color: 'sun', done: 0,
        checklist: [
          { id: 'ch1', text: 'Неделя 1 · Math Grid-ins', done: 1 },
          { id: 'ch2', text: 'Неделя 2 · Reading History Passages', done: 1 },
          { id: 'ch3', text: 'Неделя 3 · Пробный тест 1400+', done: 0 },
          { id: 'ch4', text: 'Неделя 4 · Разбор ошибок', done: 0 }
        ] },
      { id: 'p_ielts', userId: 'u1', kind: 'milestone', title: 'Сдача IELTS', note: 'Регистрация закрылась, место подтверждено.',
        startAt: at(-50, 9, 0), endAt: '', color: 'sky', done: 1, eventId: '' },
      { id: 'p_hack', userId: 'u1', kind: 'milestone', title: 'Дедлайн подачи на хакатон kk.', note: 'Загрузить проект и ссылку на репозиторий.',
        startAt: at(17, 23, 59), endAt: '', color: 'blush', done: 0, eventId: '' },
      { id: 'p_boot', userId: 'u1', kind: 'track', title: 'Олимпиадный буткемп', note: 'Выездная смена перед региональным этапом.',
        startAt: at(28), endAt: at(38), color: 'lavender', done: 0, checklist: [] },
      { id: 'p_zerde', userId: 'u1', kind: 'milestone', title: 'Дедлайн Zerde', note: 'Стипендия на обучение за рубежом.',
        startAt: at(109, 23, 59), endAt: '', color: 'mint', done: 0, eventId: '' },
      { id: 'p_intern', userId: 'u1', kind: 'track', title: 'Стажировка в стартапе', note: 'Летний трек по продукту, 3 месяца.',
        startAt: at(210), endAt: at(300), color: 'mint', done: 0,
        checklist: [{ id: 'ch1', text: 'Собрать портфолио', done: 0 }, { id: 'ch2', text: 'Пройти интервью', done: 0 }] },
      { id: 'p_common', userId: 'u1', kind: 'milestone', title: 'Подача Common App', note: 'Эссе + рекомендации.',
        startAt: at(400, 23, 59), endAt: '', color: 'sky', done: 0, eventId: '' },
      { id: 'p_t1', userId: 'u1', kind: 'task', title: 'Урок физики', note: 'Кабинет 205',
        startAt: at(0, 15, 0), endAt: '', color: 'sky', done: 0 },
      { id: 'p_t2', userId: 'u1', kind: 'task', title: 'Созвон с командой kk.', note: 'Разобрать прототип роадмапа',
        startAt: at(0, 18, 0), endAt: '', color: 'lavender', done: 0 },
      { id: 'p_t3', userId: 'u1', kind: 'task', title: 'Дописать абстракт проекта', note: 'До 23:59 в форме',
        startAt: at(0, 22, 30), endAt: '', color: 'blush', done: 0 },
      { id: 'p_t4', userId: 'u1', kind: 'task', title: 'Разбор задач SAT Math', note: 'Блок grid-ins',
        startAt: at(1, 10, 0), endAt: '', color: 'sun', done: 0 },
      { id: 'p_t5', userId: 'u1', kind: 'task', title: 'Дописать мотивационное письмо', note: '',
        startAt: at(3, 19, 0), endAt: '', color: 'mint', done: 0 },

      { id: 'p_me1', userId: 'u_me', kind: 'track', title: 'Курс по веб-разработке', note: 'Модули 1–4, по 3 часа в неделю',
        startAt: at(-20), endAt: at(25), color: 'sky', done: 0,
        checklist: [{ id: 'ch1', text: 'Модуль 1 · HTML', done: 1 }, { id: 'ch2', text: 'Модуль 2 · CSS', done: 1 }, { id: 'ch3', text: 'Модуль 3 · JS', done: 0 }] },
      { id: 'p_me2', userId: 'u_me', kind: 'milestone', title: 'Городская олимпиада', note: 'Отборочный этап',
        startAt: at(8, 10, 0), endAt: '', color: 'mint', done: 0, eventId: '' },
      { id: 'p_me3', userId: 'u_me', kind: 'task', title: 'Выступить с проектом на фестивале', note: 'Актовый зал, 15:00',
        startAt: at(2, 15, 0), endAt: '', color: 'sun', done: 0 }
    ];

    const goals = [
      { id: 'g1', userId: 'u_me', title: 'Поступить на IT-направление в вузы', createdAt: iso(t - 12 * DAY) }
    ];

    const tasks = [
      { id: 'tk1', goalId: 'g1', userId: 'u_me', title: 'Собрать портфолио из 3 проектов', dateLabel: 'до 20 ноября', status: 'done' },
      { id: 'tk2', goalId: 'g1', userId: 'u_me', title: 'Пройти курс по веб-разработке', dateLabel: 'до 5 декабря', status: 'done' },
      { id: 'tk3', goalId: 'g1', userId: 'u_me', title: 'Зарегистрироваться на городскую олимпиаду', dateLabel: 'до 11 ноября', status: 'current' },
      { id: 'tk4', goalId: 'g1', userId: 'u_me', title: 'Выступить с проектом на школьном фестивале', dateLabel: '14 ноября', status: 'planned' },
      { id: 'tk5', goalId: 'g1', userId: 'u_me', title: 'Подготовить мотивационное письмо на стипендию', dateLabel: 'до 20 ноября', status: 'planned' }
    ];

    return {
      version: 1,
      users,
      events,
      posts,
      teams,
      chats,
      goals,
      tasks,
      plan,
      // стартовое состояние — гость. Вход только через экран авторизации
      // (в облаке — по токену из /api/auth/login, офлайн — по локальной проверке)
      session: { userId: null },
      settings: { theme: 'light', installDismissed: false, onboardingDone: false },
      meta: { seededAt: iso(t), mode: 'demo' }
    };
  }

  if (typeof globalThis !== 'undefined') globalThis.buildSeed = buildSeed;
  if (typeof window !== 'undefined') {
    window.SH = window.SH || {};
    window.SH.buildSeed = buildSeed;
  }
})();


/**
 * ============================================================================
 *  Student Hub API — бэкенд для Cloudflare Workers (D1)
 * ============================================================================
 *  Один файл: схема, миграции, сид демо-данных, авторизация, API, прокси Gemini.
 *
 *  Роли:
 *    root  — один. Управляет админами и всеми пользователями. Его не может
 *            менять никто, кроме него самого (и только пароль/профиль).
 *    admin — много. Управляет учениками, событиями, заявками, модерацией,
 *            ИИ-ключами. Не видит root в списках и не может его трогать.
 *    student — обычный пользователь.
 *
 *  Переменные окружения (Settings → Variables and Secrets):
 *    DB            — Bindings → D1 database (именно биндинг, не Variable!)
 *    ALLOW_ORIGIN  — адрес сайта или *
 *    GEMINI_KEYS   — секрет, ключи через запятую (резерв)
 *    ROOT_PASSWORD — необязательно: переопределить пароль root
 * ============================================================================
 */

/* ───────────────────────── базовое ───────────────────────── */

const BUILD = '2027-01-02 02:07 · 834e2d66';

const CORS = (o) => ({
  'access-control-allow-origin': o,
  'access-control-allow-methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization',
  'access-control-max-age': '86400',
  vary: 'origin'
});

const json = (data, status = 200, origin = '*') =>
  new Response(JSON.stringify(data), {
    status,
    headers: Object.assign({ 'content-type': 'application/json; charset=utf-8' }, CORS(origin))
  });

const uid = (p) => p + '_' + crypto.randomUUID().slice(0, 8);
const nowISO = () => new Date().toISOString();
const K = (v) => JSON.stringify(v == null ? null : v);
const P = (v, d) => { try { return v ? JSON.parse(v) : d; } catch { return d; } };
const str = (v, n) => String(v == null ? '' : v).slice(0, n || 2000).trim();

/* ───────────────────────── крипто ───────────────────────── */

const enc = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
const sha256 = async (t) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));

async function hashPassword(password, saltHex) {
  const salt = new Uint8Array(saltHex.match(/.{1,2}/g).map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 10000, hash: 'SHA-256' }, key, 256);
  return hex(bits);
}

const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)));

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** Одноразовый пароль: 4 группы по 4 символа без похожих букв. */
function makeOtp() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const chars = Array.from(bytes).map((b) => alphabet[b % alphabet.length]);
  return [chars.slice(0, 4), chars.slice(4, 8), chars.slice(8, 12), chars.slice(12, 16)].map((g) => g.join('')).join('-');
}

/* ───────────────────────── root ───────────────────────── */

const ROOT_ID = 'u_root';
const ROOT_SALT = 'c2332e8f9194634b14f32de9ddd925d1';
const ROOT_HASH = 'd8ba72046f56b32ad54164ee378b6e79377c630419952debe90c48d6a16bdfbc';
const ROOT_LOGINS = ['root', 'admin'];

/* Что входит в полный бэкап (сессии и одноразовые коды не переносим) */
const BACKUP_TABLES = [
  'users', 'user_logins', 'events', 'posts', 'post_likes', 'post_comments',
  'teams', 'team_members', 'chats', 'chat_members', 'messages',
  'goals', 'tasks', 'plan_items', 'ai_keys', 'ai_prompts'
];

/* Ключ для служебных эндпоинтов (/api/health, /api/ping).
   Подставляется при сборке; без ключа эти адреса отвечают «ничего не найдено». */
const TEST_KEY = 'c83bf189d186acab6dfb175f6d6189254b038319dcae1fb2';

const noKey = (origin) => json({ ok: false, error: 'Не найдено' }, 404, origin);
const keyOk = (url) => {
  const given = String(url.searchParams.get('key') || '');
  if (!TEST_KEY || TEST_KEY.startsWith('__')) return false;
  return given.length === TEST_KEY.length && safeEqual(given, TEST_KEY);
};

/* ───────────────────────── схема ───────────────────────── */

const TABLES = [
  `create table if not exists users (
    id text primary key, name text, email text, pass text, pass_hash text, salt text,
    role text default 'student', grade text, school text, city text, color text,
    position text, rating integer default 0, avatar text, blocked integer default 0,
    skills text default '[]', interests text default '[]', created_at text)`,
  `create table if not exists user_logins (login text primary key, user_id text, created_at text)`,
  `create table if not exists sessions (id text primary key, user_id text, created_at text, expires_at text, ua text)`,
  `create table if not exists otp_codes (
    id text primary key, user_id text, code_hash text, salt text, expires_at text,
    used integer default 0, created_by text, created_at text)`,
  /* v1.25: таблица events слита в feed_events (единая сущность «мероприятие»).
     Оставлена только как история миграции: см. docs/events_dump_v125.json. */
  `create table if not exists applications (
    id text primary key, event_id text, user_id text, status text default 'pending',
    created_at text, updated_at text, note text, unique(event_id, user_id))`,
  /* v1.72: «популярно за неделю» — один человек считается один раз в день на каждое действие */
  `create table if not exists feed_hits (
    event_id text, user_id text, kind text, day text, primary key (event_id, user_id, kind, day))`,
  `create table if not exists saved_events (
    user_id text, event_id text, created_at text, primary key (user_id, event_id))`,
  `create table if not exists posts (
    id text primary key, author_id text, text text, tag text, status text default 'published',
    likes integer default 0, created_at text, resolved_at text)`,
  `create table if not exists post_likes (post_id text, user_id text, primary key (post_id, user_id))`,
  `create table if not exists post_comments (
    id text primary key, post_id text, author_id text, text text, created_at text, edited_at text)`,
  `create table if not exists teams (
    id text primary key, title text, description text, type text, spots_open integer default 1,
    lead_id text, tags text default '[]', status text default 'open', created_at text)`,
  `create table if not exists team_members (team_id text, user_id text, created_at text, primary key (team_id, user_id))`,
  `create table if not exists chats (id text primary key, title text, kind text default 'group', unread integer default 0, last_at text)`,
  `create table if not exists chat_members (chat_id text, user_id text, primary key (chat_id, user_id))`,
  `create table if not exists messages (id text primary key, chat_id text, author_id text, text text, created_at text, edited_at text)`,
  `create table if not exists goals (id text primary key, user_id text, title text, created_at text)`,
  `create table if not exists tasks (id text primary key, goal_id text, user_id text, title text, date_label text, status text default 'planned')`,
  `create table if not exists plan_items (
    id text primary key, user_id text, kind text default 'task', title text, note text,
    start_at text, end_at text, done integer default 0, event_id text,
    checklist text default '[]', color text default 'sky', created_at text, updated_at text)`,
  `create table if not exists ai_keys (
    id text primary key, label text, secret text, endpoint text, enabled integer default 1,
    last_status text, last_checked text, last_response text, used_count integer default 0, created_at text,
    models text)`,
  `create table if not exists ai_prompts (
    key text primary key, title text, where_used text, template text, updated_at text)`,
  `create table if not exists audit_log (
    id text primary key, actor_id text, action text, target text, detail text, created_at text)`,
  `create table if not exists organizations (
    id text primary key, name text, plan text default 'agency', city text, contact text,
    status text default 'active', manager_id text, note text, created_at text)`,
  `create table if not exists org_slots (
    id text primary key, org_id text, student_id text, title text, note text,
    date text, kind text default 'internal', done integer default 0,
    created_by text, created_at text)`,
  `create table if not exists org_students (
    user_id text primary key, mentor_id text, tags text, grade text,
    gpa text, gpa_note text, sat text, sat_note text, ielts text, ielts_note text,
    goal text, goal_note text, status text default 'plan', template_id text, updated_at text)`,
  `create table if not exists org_portfolio (
    id text primary key, user_id text, kind text, title text, note text, year text,
    created_at text)`,
  `create table if not exists roadmap_templates (
    id text primary key, org_id text, title text, tags text, grade text, items text,
    created_at text)`,
  `create table if not exists push_subs (
    id text primary key, user_id text, endpoint text, p256dh text, auth text, created_at text)`,
  `create table if not exists org_sprints (
    id text primary key, org_id text, user_id text, project text, title text,
    start_date text, end_date text, status text default 'plan', created_at text)`,
  `create table if not exists org_tag_groups (
    id text primary key, org_id text, title text, tags text, created_at text)`,
  `create table if not exists org_reports (
    id text primary key, user_id text, period text, comment text, payload text,
    created_by text, created_at text)`,
  `create table if not exists org_call_slots (
    id text primary key, org_id text, mentor_id text, slot_date text, slot_time text,
    duration integer default 60, link text, student_id text, topic text,
    importance text default 'middle', org_slot_id text, created_at text, booked_at text)`,
  `create table if not exists feed_events (
    id text primary key, title text not null, category text not null, sub_tags text,
    short_pitch text, description text, format text, location text,
    eligibility_grade text, eligibility_notes text, cost text, price_details text,
    deadline text, event_dates text, benefits text, prestige_tier text,
    apply_url text, cover_image text, status text default 'draft', extra_details text,
    organizer text, priority integer default 0, views integer default 0, applicants integer default 0,
    created_by text, created_at text, updated_at text)`,
  `create table if not exists meta (key text primary key, value text)`,
  /* v1.60: сбор возможностей из публичных Telegram-каналов */
  `create table if not exists tg_sources (
    username text primary key, title text, enabled integer default 1, last_post_id integer default 0,
    last_checked text, last_error text, found integer default 0, added_at text)`,
  `create table if not exists tg_seen (
    source text, post_id integer, verdict text, event_id text, reason text, created_at text,
    primary key (source, post_id))`,
  /* v1.64: разобранные страницы событий Astana Hub */
  `create table if not exists hub_seen (url text primary key, verdict text, event_id text, reason text, created_at text)`,
  /* v1.63: официальные страницы ежегодных программ */
  `create table if not exists web_sources (
    url text primary key, hint text, title text, event_id text, enabled integer default 1,
    last_checked text, last_error text, last_cycle text, added_at text)`,
  /* v1.61: картинки возможностей, сохранённые к себе (base64) */
  `create table if not exists fe_images (id text primary key, mime text, data text, size integer, created_at text)`,
  /* аудит 1.4: дневной счётчик запросов к ИИ на пользователя */
  `create table if not exists ai_usage (user_id text, day text, count integer default 0, primary key (user_id, day))`,
  /* аудит, волна 3: жалобы на пост, комментарий и личное сообщение */
  `create table if not exists content_reports (
     id text primary key, kind text, target_id text, chat_id text, post_id text,
     reporter_id text, author_id text, reason text, excerpt text,
     status text default 'open', created_at text, resolved_by text, resolved_at text)`,
  /* аудит 2.5/2.6: инвайт-коды в организацию (kind='join') и одноразовые ссылки первого входа (kind='setup').
     Для setup хранится только sha256 токена; для join — сам код (его видит админ и может отозвать). */
  `create table if not exists org_invites (
     id text primary key, kind text, code text, org_id text, user_id text, mentor_id text,
     created_by text, created_at text, expires_at text, used_at text, used_by text,
     uses integer default 0, max_uses integer default 1)`,
  /* v1.30: стикер-паки. atlas — картинка-сетка (dataURL), items — JSON описаний */
  `create table if not exists sticker_packs (
    id text primary key, owner_id text, title text, emoji text, atlas text,
    items text default '[]', cols integer default 4, rows integer default 1,
    system integer default 0, created_at text)`,
  /* v1.32: уведомления (в т.ч. таргет по профилю) */
  `create table if not exists notifications (
    id text primary key, user_id text, kind text default 'event', title text,
    body text, link text, read integer default 0, created_at text)`,
  /* v1.91: журнал согласий (правовое заключение 17.12.2026): только добавление, не правится */
  `create table if not exists consents (
    id text primary key, user_id text, kind text, version text, value integer, ua text, created_at text)`
];

const COLUMNS = [
  ['feed_events', 'cover_tried', 'text'],
  /* v1.95: проверка ссылок и связь события ментора с карточкой возможности */
  ['feed_events', 'link_checked', 'text'], ['feed_events', 'link_fails', 'integer default 0'],
  ['org_slots', 'event_id', 'text'],
  ['feed_events', 'official_checked', 'text'],
  ['sticker_packs', 'source', 'text'], ['sticker_packs', 'total', 'integer default 0'],
  ['users', 'pass_hash', 'text'], ['users', 'salt', 'text'], ['users', 'avatar', 'text'],
  ['users', 'blocked', 'integer default 0'],
  ['applications', 'updated_at', 'text'], ['applications', 'note', 'text'],
  ['posts', 'resolved_at', 'text'],
  ['messages', 'edited_at', 'text'],
  ['chats', 'kind', "text default 'group'"],
  ['ai_keys', 'endpoint', 'text'], ['ai_keys', 'last_response', 'text'],
  ['ai_keys', 'models', 'text'],
  /* v1.30 / v1.32 */
  ['messages', 'kind', "text default 'text'"], ['messages', 'payload', 'text'],
  ['feed_events', 'org_id', 'text'], ['feed_events', 'pinned_until', 'text'],
  ['feed_events', 'promo_days', 'integer default 0'],
  ['users', 'org_id', 'text'],
  ['organizations', 'note', 'text'], ['organizations', 'status', "text default 'active'"],
  ['feed_events', 'organizer', 'text'], ['feed_events', 'priority', 'integer default 0'],
  ['feed_events', 'source_url', 'text'], ['feed_events', 'source_channel', 'text'],
  /* v1.62: догрузка истории канала назад (t.me/s/<канал>?before=<id>) */
  ['tg_sources', 'bf_before', 'integer'], ['tg_sources', 'bf_done', 'integer default 0'],
  ['tg_sources', 'bf_checked', 'text'], ['tg_sources', 'bf_oldest', 'text'],
  ['feed_events', 'views', 'integer default 0'], ['feed_events', 'applicants', 'integer default 0'],
  ['users', 'org_role', 'text'],
  ['org_students', 'template_id', 'text'],
  ['org_slots', 'importance', "text default 'middle'"],
  ['org_slots', 'notify', 'integer default 0'],
  ['org_slots', 'end_date', 'text'],
  ['org_slots', 'project', 'text'],
  ['org_slots', 'color', 'text'],
  ['org_slots', 'slot_time', 'text'],
  ['org_slots', 'link', 'text'],
  ['org_portfolio', 'file_name', 'text'],
  ['org_portfolio', 'file_size', 'integer default 0'],
  ['org_portfolio', 'file_data', 'text'],
  ['users', 'portfolio', 'text'],
  ['teams', 'invite_code', 'text'],
  ['messages', 'attachment', 'text'],
  ['messages', 'reactions', 'text'],
  ['messages', 'updated_at', 'text'],
  ['chats', 'pinned_msg_id', 'text'],
  ['plan_items', 'chat_id', 'text'],
  /* v1.56: важность события и напоминание (push за час до дела, за сутки до дедлайна/марафона) */
  ['plan_items', 'importance', 'text'],
  ['plan_items', 'notify', 'integer default 0'],
  ['plan_items', 'notified_at', 'text'],
  ['org_slots', 'notified_at', 'text'],
  /* v1.92: из какого пункта шаблона создано событие — чтобы повторное назначение не дублировало */
  ['org_slots', 'tpl_key', 'text'],
  /* v1.92: сохранённый отчёт видит только та организация, которая его сделала */
  ['org_reports', 'org_id', 'text'],
  /* v1.59: расписание занятий марафона {days:[1..7], time:'HH:MM', tz:<минуты getTimezoneOffset>}
     и момент последнего напоминания о занятии */
  ['plan_items', 'schedule', 'text'],
  ['plan_items', 'lesson_notified_at', 'text'],
  ['users', 'admin_tags', "text default '[]'"],
  ['users', 'admin_note', 'text'],
  /* аудит 1.5: какая организация создала аккаунт — только ей можно сбрасывать пароль */
  ['users', 'created_by_org_id', 'text'],
  /* юзернеймы как в Telegram: @name, по ним ищут друзей */
  ['users', 'username', 'text'],
  /* команда, собранная из друзей в чатах, не светится в «Найти команду» */
  ['teams', 'visibility', "text default 'public'"],
  ['teams', 'roles', "text default '[]'"],
  ['teams', 'city', 'text'],
  ['teams', 'event_id', 'text'],
  ['teams', 'listing', 'integer default 0'],
  /* непрочитанные — у каждого участника свои (раньше один счётчик на чат, всегда 0) */
  ['chat_members', 'last_read_at', 'text'],
  ['chat_members', 'muted', 'integer default 0'],
  /* конфиденциальность: {profile: all|contacts|nobody, search: all|nobody, messages: all|contacts} */
  ['users', 'privacy', 'text'],
  /* v1.91: {pd: версия согласия на обработку данных, ai: передача в Google Gemini за рубеж, at} */
  ['users', 'consent', 'text'],
  ['users', 'deleted_at', 'text'],
  /* группы как в Telegram: администраторы с правами, аватарка и описание группы */
  ['chat_members', 'role', 'text'],
  ['chat_members', 'perms', 'text'],
  ['chats', 'avatar', 'text'],
  ['chats', 'description', 'text'],
  ['chats', 'member_perms', 'text']
];

/* права в группе. Владелец может всё; админ — то, что ему выдали; участник — то, что разрешено всем */
const ADMIN_PERMS = ['info', 'invite', 'kick', 'pin', 'admins'];
const MEMBER_PERMS_DEFAULT = { invite: true, pin: false, info: false };
function memberPermsOf(chat) {
  const p = P(chat && chat.member_perms, null) || {};
  const out = Object.assign({}, MEMBER_PERMS_DEFAULT);
  Object.keys(MEMBER_PERMS_DEFAULT).forEach((k) => { if (typeof p[k] === 'boolean') out[k] = p[k]; });
  return out;
}
function adminPermsOf(row) {
  const p = P(row && row.perms, null) || {};
  const out = {};
  ADMIN_PERMS.forEach((k) => { out[k] = !!p[k]; });
  return out;
}
/* роль: владелец команды — лидер в teams, у прочих групп — строка с role='owner' */
async function chatRoleOf(db, chat, userId) {
  const row = await db.prepare('select role, perms from chat_members where chat_id=? and user_id=?').bind(chat.id, userId).first();
  if (!row) return null;
  const teamId = String(chat.id).startsWith('chat_tm') ? chat.id.slice(5) : '';
  let owner = row.role === 'owner';
  if (teamId) {
    const t = await db.prepare('select lead_id from teams where id=?').bind(teamId).first();
    owner = !!(t && t.lead_id === userId);
  }
  if (owner) return { role: 'owner', perms: Object.fromEntries(ADMIN_PERMS.map((k) => [k, true])) };
  if (row.role === 'admin') return { role: 'admin', perms: adminPermsOf(row) };
  const mp = memberPermsOf(chat);
  return { role: 'member', perms: { info: mp.info, invite: mp.invite, pin: mp.pin, kick: false, admins: false } };
}

/* v1.91: версия текста согласия. Когда юрист пришлёт окончательные тексты — поднять,
   и все ещё раз подтвердят согласие при входе. */
const CONSENT_VERSION = '2026-12-draft';
function consentOf(row) {
  const c = P(row && row.consent, null) || {};
  return { pd: c.pd || '', ai: !!c.ai, at: c.at || '' };
}
async function consentLog(env, userId, kind, value, ua) {
  await env.DB.prepare('insert into consents (id, user_id, kind, version, value, ua, created_at) values (?,?,?,?,?,?,?)')
    .bind(uid('cs'), userId, kind, CONSENT_VERSION, value ? 1 : 0, String(ua || '').slice(0, 200), nowISO()).run();
}
/* полное имя → только имя (для гостей) */
function firstNameOnly(name) {
  return String(name || '').trim().split(/\s+/)[0] || 'Участник';
}

const PRIVACY_DEFAULT = { profile: 'all', search: 'all', messages: 'all' };
const PRIVACY_VALUES = { profile: ['all', 'contacts', 'nobody'], search: ['all', 'nobody'], messages: ['all', 'contacts'] };
function privacyOf(row) {
  const p = P(row && row.privacy, null) || {};
  const out = Object.assign({}, PRIVACY_DEFAULT);
  Object.keys(PRIVACY_VALUES).forEach((k) => { if (PRIVACY_VALUES[k].includes(p[k])) out[k] = p[k]; });
  return out;
}
/* «контакт» — человек, с которым есть общий чат */
async function isContact(db, a, b) {
  if (!a || !b || a === b) return a === b;
  return !!(await db.prepare(
    'select 1 from chat_members x join chat_members y on y.chat_id=x.chat_id where x.user_id=? and y.user_id=? limit 1'
  ).bind(a, b).first());
}
/* видит ли viewer профиль target целиком; сотрудники его организации и админы — всегда */
function profileVisible(viewer, target, contact) {
  if (!viewer) return false;
  if (viewer.id === target.id || viewer.role === 'admin' || viewer.role === 'root') return true;
  if (viewer.role === 'org' && viewer.orgId && viewer.orgId === (target.org_id || target.orgId)) return true;
  const pv = privacyOf(target).profile;
  return pv === 'all' || (pv === 'contacts' && contact);
}
/* скрытый профиль: только имя, аватар и юзернейм */
const hiddenUser = (u) => ({ id: u.id, name: u.name, username: u.username || '', color: u.color, avatar: u.avatar || null,
  role: u.role, orgId: u.orgId || null, orgRole: u.orgRole || null, hidden: true, skills: [], interests: [] });

/* непрочитанные по моим чатам: { chatId: n } */
async function unreadMap(db, userId) {
  const r = await db.prepare(
    `select m.chat_id, count(*) as n from messages m
       join chat_members cm on cm.chat_id=m.chat_id and cm.user_id=?
      where m.author_id<>? and m.created_at > coalesce(cm.last_read_at,'')
      group by m.chat_id`
  ).bind(userId, userId).all();
  const out = {};
  (r.results || []).forEach((x) => { out[x.chat_id] = x.n; });
  return out;
}

const USERNAME_RE = /^[a-z0-9_.]{3,24}$/;
const USERNAME_RESERVED = new Set(['admin', 'root', 'support', 'kk', 'moderator', 'system', 'help', 'api']);
const normUsername = (v) => String(v || '').trim().toLowerCase().replace(/^@+/, '');

const MONTHS_RU = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

/* ───────────────────────── Web Push: RFC 8291 + VAPID ───────────────────────── */

const b64u = {
  enc(buf) {
    const b = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  dec(str) {
    const s = atob(String(str).replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
};

async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, len * 8);
  return new Uint8Array(bits);
}

function concatBytes(...arrs) {
  const total = arrs.reduce((n, a) => n + a.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const a of arrs) { out.set(a, o); o += a.length; }
  return out;
}

/** Шифрует payload для одной push-подписки. */
async function encryptPush(payload, p256dh, auth) {
  const uaPublic = b64u.dec(p256dh);
  const authSecret = b64u.dec(auth);
  const asKeys = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', asKeys.publicKey));

  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, asKeys.privateKey, 256));

  const prk = await hkdf(authSecret, shared, concatBytes(new TextEncoder().encode('WebPush: info\0'), uaPublic, asPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, prk, new TextEncoder().encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, prk, new TextEncoder().encode('Content-Encoding: nonce\0'), 12);

  const aesKey = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  // один рекорд: payload + 0x02 (последний) + паддинг
  const data = concatBytes(new TextEncoder().encode(payload), new Uint8Array([2]));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, tagLength: 128 }, aesKey, data));

  // заголовок: salt(16) | rs(4) | idlen(1) | keyid(asPublic 65)
  const rs = new Uint8Array([0, 0, 16, 0]);
  const head = concatBytes(salt, rs, new Uint8Array([asPublic.length]), asPublic);
  return { body: concatBytes(head, cipher), asPublic };
}

/* Аудит 2.9: на проде лежит только секрет VAPID_PRIVATE_JWK, а публичного ключа нет —
   поэтому /push/key отдавал пустоту. Публичный ключ однозначно выводится из JWK (x, y):
   0x04 || x || y в base64url. Отдельная переменная VAPID_PUBLIC_KEY, если задана, главнее. */
function vapidPublicKey(env) {
  if (env.VAPID_PUBLIC_KEY) return env.VAPID_PUBLIC_KEY;
  try {
    const jwk = typeof env.VAPID_PRIVATE_JWK === 'string' ? JSON.parse(env.VAPID_PRIVATE_JWK) : env.VAPID_PRIVATE_JWK;
    if (!jwk || !jwk.x || !jwk.y) return '';
    return b64u.enc(concatBytes(new Uint8Array([4]), b64u.dec(jwk.x), b64u.dec(jwk.y)));
  } catch (e) { return ''; }
}

function vapidSubject(env) {
  if (env.VAPID_SUBJECT) return env.VAPID_SUBJECT;
  const o = String(env.ALLOW_ORIGIN || '').split(',')[0].trim();
  if (/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(o) && !/localhost/i.test(o)) return o.replace(/\/+$/, '');
  return 'https://projecticov.github.io';
}

/** VAPID JWT (ES256) для endpoint'а. */
async function vapidAuth(env, endpoint, subject) {
  const pub = vapidPublicKey(env);
  const privJwk = env.VAPID_PRIVATE_JWK;
  if (!pub || !privJwk) return null;
  const aud = new URL(endpoint).origin;
  const header = b64u.enc(new TextEncoder().encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  /* v1.78.1: Apple (web.push.apple.com) отвечает 403 BadJwtToken, если sub — не настоящий
     https-адрес или mailto (раньше стоял mailto:…@studenthub.local). Берём адрес сайта. */
  const claims = b64u.enc(new TextEncoder().encode(JSON.stringify({ aud, exp, sub: subject || vapidSubject(env) })));
  const unsigned = header + '.' + claims;
  const key = await crypto.subtle.importKey('jwk', typeof privJwk === 'string' ? JSON.parse(privJwk) : privJwk,
    { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(unsigned)));
  return 'vapid t=' + unsigned + '.' + b64u.enc(sig) + ', k=' + pub;
}

/** Аудит 2.9: push на все устройства пользователя (ошибки не роняют основной запрос). */
async function pushToUser(env, userId, payload) {
  if (!userId) return 0;
  try {
    const subs = await env.DB.prepare('select * from push_subs where user_id=?').bind(userId).all();
    let sent = 0;
    for (const sub of (subs.results || [])) {
      const r = await sendPush(env, sub, typeof payload === 'string' ? payload : JSON.stringify(payload));
      if (r && r.ok) sent += 1;
    }
    return sent;
  } catch (e) { return 0; }
}

/** Отправить одно уведомление на подписку. */
async function sendPush(env, sub, payload, subject) {
  try {
    const auth = await vapidAuth(env, sub.endpoint, subject);
    if (!auth) return { ok: false, error: 'vapid не настроен' };
    const { body } = await encryptPush(payload, sub.p256dh, sub.auth);
    const res = await fetch(sub.endpoint, {
      method: 'POST',
      headers: {
        Authorization: auth,
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: '86400',
        Urgency: 'normal'
      },
      body
    });
    if (res.status === 404 || res.status === 410) {
      await env.DB.prepare('delete from push_subs where id=?').bind(sub.id).run();
      return { ok: false, gone: true };
    }
    let reason = '';
    if (!res.ok) { try { reason = (await res.text()).slice(0, 200); } catch (x) { reason = ''; } }
    return { ok: res.ok, status: res.status, reason, host: new URL(sub.endpoint).host };
  } catch (e) {
    return { ok: false, error: String(e.message || e) };
  }
}

/** Напоминания: события в ближайшие 48 часов и просроченные. */
/* v1.56: напоминания о событиях роадмапа с включённым «Напомнить».
   Дело — за час до начала, дедлайн и марафон — за сутки. Каждое событие напоминаем один раз
   (notified_at). Запускается по крону каждые 10 минут.
   v1.93: общего роадмапа у команд больше нет — событие с chat_id принадлежит только автору. */
const PLAN_LEAD_MS = { task: 60 * 60000, milestone: 24 * 3600000, track: 24 * 3600000 };
async function planReminders(env, nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  const from = new Date(now - 26 * 3600000).toISOString();
  const to = new Date(now + 40 * 3600000).toISOString();
  const rows = await env.DB.prepare(
    `select * from plan_items where notify=1 and coalesce(done,0)=0 and notified_at is null
       and start_at >= ? and start_at <= ? order by start_at limit 300`).bind(from, to).all();
  const mark = (id) => env.DB.prepare('update plan_items set notified_at=? where id=? and notified_at is null')
    .bind(new Date(now).toISOString(), id).run();
  let sent = 0;
  for (const r of (rows.results || [])) {
    const at = Date.parse(r.start_at);
    if (!isFinite(at)) continue;
    const title = String(r.title || '').slice(0, 80);
    const vip = r.importance === 'high' ? 'Knock knock, это важно · ' : '';
    const local = new Date(at + KZ_OFF_MS).toISOString();
    const hm = local.slice(11, 16);
    let payload = null;
    if (hm === '23:59' || hm === '00:00') {
      /* v1.95: событие на весь день (дедлайн, старт марафона) — накануне в 9:00 по Казахстану, а не среди ночи.
         Добавили позже — в тот же день в 9:00. */
      const nine = Date.parse(local.slice(0, 10) + 'T09:00:00Z') - KZ_OFF_MS;
      const touched = Date.parse(r.updated_at || r.created_at || '');
      const eve = !(touched > nine - 86400000);
      if (now > nine + 12 * 3600000) { await mark(r.id); continue; }
      if (now < (eve ? nine - 86400000 : nine)) continue;
      if (!eve && touched > nine) { await mark(r.id); continue; }   /* добавили сегодня — и так помнит */
      const tomorrow = now < nine - 9 * 3600000;
      const word = tomorrow ? 'завтра' : 'сегодня';
      const isDl = r.kind === 'milestone' && (/^дедлайн/i.test(title) || !!r.event_id);
      const name = title.replace(/^дедлайн:\s*/i, '');
      payload = {
        title: (r.kind === 'track' && (!r.event_id || /^подготовка/i.test(title)) ? 'Марафон начинается: ' : isDl ? 'Дедлайн: ' : (tomorrow ? 'Завтра: ' : 'Сегодня: ')) + name,
        body: vip + word + (isDl ? ' последний день подачи' : ''), url: './#/roadmap'
      };
    } else {
      const lead = PLAN_LEAD_MS[r.kind] || PLAN_LEAD_MS.task;
      if (at < now - 15 * 60000) { await mark(r.id); continue; }   /* давно прошло */
      if (at - now > lead) continue;                              /* рано */
      const mins = Math.max(0, Math.round((at - now) / 60000));
      const when = mins < 90 ? (mins <= 1 ? 'сейчас' : 'через ' + mins + ' мин')
        : 'через ' + Math.round(mins / 60) + ' ч';
      const kindWord = r.kind === 'milestone' ? 'Дедлайн' : (r.kind === 'track' ? 'Марафон начинается' : 'Скоро');
      payload = { title: kindWord + ': ' + title.replace(/^дедлайн:\s*/i, ''), body: vip + when, url: './#/roadmap' };
    }
    await mark(r.id);
    sent += await pushToUser(env, r.user_id, payload);
  }
  sent += await lessonReminders(env, now);
  sent += await orgSlotReminders(env, now);
  return { ok: true, sent };
}

/* v1.95: момент созвона (время в слотах — казахстанское) */
const callMs = (r) => Date.parse(String(r.slot_date || '').slice(0, 10) + 'T' + (/^\d{2}:\d{2}$/.test(r.slot_time || '') ? r.slot_time : '17:00') + ':00Z') - KZ_OFF_MS;
/* v1.95: ученик ушёл к другому ментору или ментора удалили — будущие созвоны между ними отменяем:
   раньше они оставались в роадмапе и отменить их было нельзя. Прошедшие не трогаем.
   dropOpen — убрать и свободные окна (ментора больше нет). */
/* аккаунт удаляют: он мог быть ментором (его окна) или учеником (его записи) */
async function releaseUserCalls(env, id) {
  await releaseCalls(env, { mentorId: id, dropOpen: true, why: 'ментор больше не работает в агентстве' });
  const own = (await env.DB.prepare("select distinct mentor_id from org_call_slots where student_id=? and slot_date>=date('now','-1 day')").bind(id).all()).results || [];
  for (const r of own) await releaseCalls(env, { studentId: id, mentorId: r.mentor_id, studentGone: true });
}
const NEW_MENTOR_WHY = 'у тебя новый ментор, выбери время у него';
async function releaseCalls(env, x) {
  if (!x.mentorId) return 0;
  const now = Date.now();
  const rows = (await env.DB.prepare('select * from org_call_slots where mentor_id=? and slot_date>=?' + (x.studentId ? ' and student_id=?' : '') + ' limit 1000')
    .bind(...[x.mentorId, new Date(now - 864e5).toISOString().slice(0, 10)].concat(x.studentId ? [x.studentId] : [])).all()).results || [];
  let n = 0;
  for (const r of rows) {
    if (!(callMs(r) > now)) continue;
    if (!r.student_id) { if (x.dropOpen) await env.DB.prepare('delete from org_call_slots where id=?').bind(r.id).run(); continue; }
    if (r.org_slot_id) await env.DB.prepare('delete from org_slots where id=?').bind(r.org_slot_id).run();
    /* окно, которое ментор открывал сам, снова свободно; назначенный лично созвон просто исчезает */
    if (x.dropOpen || (r.booked_at && r.booked_at === r.created_at)) await env.DB.prepare('delete from org_call_slots where id=?').bind(r.id).run();
    else await env.DB.prepare('update org_call_slots set student_id=null, topic=null, org_slot_id=null, booked_at=null where id=?').bind(r.id).run();
    n++;
    const when = String(r.slot_date).slice(0, 10).split('-').reverse().slice(0, 2).join('.') + ' в ' + (r.slot_time || '17:00');
    if (!x.studentGone) await pushToUser(env, r.student_id, { title: 'Созвон с ментором отменён', body: when + (x.why ? ' · ' + x.why : ''), url: './#/roadmap' });
    if (!x.dropOpen) await pushToUser(env, x.mentorId, { title: 'Созвон отменён', body: when + ' · ученик больше не закреплён за вами', url: './#/org/calendar' });
  }
  return n;
}

/* v1.78: «Напомнить» у событий от ментора (org_slots.notify). Раньше флаг сохранялся,
   но напоминаний по нему не было. Время в Казахстане — UTC+5. Есть время — пуш за час;
   только дата — накануне в 9:00; марафон — накануне старта в 9:00. Каждое событие один раз. */
const KZ_OFF_MS = 5 * 3600000;
async function orgSlotReminders(env, now) {
  const day = (ms) => new Date(ms + KZ_OFF_MS).toISOString().slice(0, 10);
  const rows = await env.DB.prepare(
    `select * from org_slots where notify=1 and coalesce(done,0)=0 and notified_at is null
       and student_id is not null and student_id<>'' and date >= ? and date <= ? order by date limit 300`)
    .bind(day(now - 86400000), day(now + 2 * 86400000)).all();
  let sent = 0;
  for (const r of (rows.results || [])) {
    const ymd = String(r.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) continue;
    const tm = /^(\d{1,2}):(\d{2})/.exec(String(r.slot_time || ''));
    const isSpan = !!(r.end_date && String(r.end_date).slice(0, 10) > ymd);
    const startMs = Date.parse(ymd + 'T' + (tm ? tm[1].padStart(2, '0') + ':' + tm[2] : '09:00') + ':00Z') - KZ_OFF_MS;
    const remindAt = (tm && !isSpan) ? startMs - 3600000 : Date.parse(ymd + 'T09:00:00Z') - KZ_OFF_MS - 86400000;
    if (now < remindAt) continue;                       /* ещё рано */
    if (now > startMs + 15 * 60000) {                   /* уже прошло — молча отмечаем */
      await env.DB.prepare('update org_slots set notified_at=? where id=?').bind(new Date(now).toISOString(), r.id).run();
      continue;
    }
    const upd = await env.DB.prepare('update org_slots set notified_at=? where id=? and notified_at is null')
      .bind(new Date(now).toISOString(), r.id).run();
    if (upd && upd.meta && upd.meta.changes === 0) continue;
    const mins = Math.max(0, Math.round((startMs - now) / 60000));
    const title = (isSpan ? 'Завтра старт: ' : (tm ? 'Скоро: ' : 'Завтра: ')) + String(r.title || '').slice(0, 80);
    const body = (r.importance === 'high' ? 'Важно · ' : '') +
      (tm && !isSpan ? (mins <= 1 ? 'сейчас' : 'через ' + (mins < 90 ? mins + ' мин' : Math.round(mins / 60) + ' ч') + ' · ' + tm[0])
        : 'от ментора · ' + ymd.split('-').reverse().slice(0, 2).join('.'));
    sent += await pushToUser(env, r.student_id, { title, body, url: './#/roadmap' });
  }
  return sent;
}

/* v1.78: утренняя сводка «дела на 48 часов» раз в день около 8:00 по Казахстану.
   Отдельного крона 0 3 * * * в wrangler.toml нет — запускаем из 10-минутного, один раз в сутки. */
async function dailyDigest(env, nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  const local = new Date(now + KZ_OFF_MS);
  if (local.getUTCHours() < 8) return { ok: true, skipped: 'рано' };
  const today = local.toISOString().slice(0, 10);
  const last = await env.DB.prepare("select value from meta where key='digest_day'").first();
  if (last && last.value === today) return { ok: true, skipped: 'уже' };
  await env.DB.prepare("insert into meta (key,value) values ('digest_day',?) on conflict(key) do update set value=excluded.value").bind(today).run();
  return pushDigest(env, {});
}

/* v1.59: занятия марафона по расписанию — пуш за час до начала, каждое занятие один раз
   (lesson_notified_at хранит время последнего занятия, о котором напомнили) */
async function lessonReminders(env, now) {
  const LEAD = 60 * 60000;
  const rows = await env.DB.prepare(
    `select * from plan_items where kind='track' and notify=1 and schedule is not null and schedule<>''
       and start_at <= ? and (end_at is null or end_at='' or end_at >= ?) limit 300`)
    .bind(new Date(now + 2 * 86400000).toISOString(), new Date(now - 86400000).toISOString()).all();
  let sent = 0;
  for (const r of (rows.results || [])) {
    const sc = cleanSchedule(P(r.schedule, null));
    if (!sc) continue;
    const [hh, mm] = sc.time.split(':').map(Number);
    const offMs = sc.tz * 60000;               /* local = utc - tz */
    const localNow = new Date(now - offMs);
    for (let add = 0; add <= 1; add++) {
      const d = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), localNow.getUTCDate() + add, hh, mm));
      const dow = ((d.getUTCDay() + 6) % 7) + 1;
      if (!sc.days.includes(dow)) continue;
      const at = d.getTime() + offMs;           /* обратно в UTC */
      if (at <= now || at - now > LEAD) continue;
      /* занятие должно попадать в даты марафона (по местной дате) */
      const dayKey = d.toISOString().slice(0, 10);
      const sKey = new Date(Date.parse(r.start_at) - offMs).toISOString().slice(0, 10);
      const eKey = r.end_at ? new Date(Date.parse(r.end_at) - offMs).toISOString().slice(0, 10) : sKey;
      if (dayKey < sKey || dayKey > eKey) continue;
      const atIso = new Date(at).toISOString();
      if (r.lesson_notified_at === atIso) continue;
      const upd = await env.DB.prepare(
        'update plan_items set lesson_notified_at=? where id=? and (lesson_notified_at is null or lesson_notified_at<>?)')
        .bind(atIso, r.id, atIso).run();
      if (upd && upd.meta && upd.meta.changes === 0) continue;
      const mins = Math.max(0, Math.round((at - now) / 60000));
      const payload = {
        title: 'Занятие: ' + String(r.title || '').slice(0, 80),
        body: sc.time + ' · ' + (mins <= 1 ? 'сейчас' : 'через ' + mins + ' мин'),
        url: './#/roadmap'
      };
      sent += await pushToUser(env, r.user_id, payload);
    }
  }
  return sent;
}

/* ───────────── v1.60: возможности из публичных Telegram-каналов ─────────────
   Раз в 10 минут крон берёт 2 канала, которые проверялись дольше всех (полный круг ≈ час),
   читает публичную веб-версию t.me/s/<канал>, новые посты отдаёт ИИ. v1.61: перед разбором
   сервер открывает ссылку из поста (сайт организатора) и даёт ИИ и пост, и текст страницы;
   картинку поста (или og:image сайта) сохраняет к себе; уверенные находки сразу публикует. */
const TG_DEFAULT_SOURCES = ['launchurspark', 'aveniropportunity', 'FSteenCom', 'airiseproject', 'myextrakz',
  'launchzonehub', 'oppbridge', 'dnevnikflexershi', 'nextyouchannel', 'nextstepuni', 'jasa_project',
  'nasaspaceappskyzylorda', 'founderscommunity1'];
const TG_CATS = ['Hackathon', 'Olympiad', 'Competition', 'Summer Program', 'Course', 'Volunteering', 'Internship', 'Conference', 'Fellowship'];
const TG_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const tgTimeout = (ms) => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined);

function tgUsername(v) {
  const s = String(v || '').trim();
  const m = s.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/(?:s\/)?([A-Za-z0-9_]{4,64})(?:[/?#].*)?$/i) || s.match(/^@?([A-Za-z0-9_]{4,64})$/);
  if (!m || /^(joinchat|addlist|share|s)$/i.test(m[1])) return '';
  return m[1];
}

/* v1.85: официальный канал Astana Hub — анонсы программ, школ и хакатонов (события хабов с сайта берёт hubImport) */
const TG_ADDED_V185 = ['astana_hub'];
async function tgSeedSources(env) {
  const added = await env.DB.prepare("select value from meta where key='tg_seeded_v185'").first();
  if (!added) {
    for (const u of TG_ADDED_V185) {
      await env.DB.prepare('insert or ignore into tg_sources (username, enabled, last_post_id, added_at) values (?,1,0,?)').bind(u, nowISO()).run();
    }
    await env.DB.prepare("insert or replace into meta (key, value) values ('tg_seeded_v185', ?)").bind(nowISO()).run();
  }
  const done = await env.DB.prepare("select value from meta where key='tg_seeded'").first();
  if (done) return;
  const now = nowISO();
  for (const u of TG_DEFAULT_SOURCES) {
    await env.DB.prepare('insert or ignore into tg_sources (username, enabled, last_post_id, added_at) values (?,1,0,?)').bind(u, now).run();
  }
  await env.DB.prepare("insert or replace into meta (key, value) values ('tg_seeded', ?)").bind(now).run();
}

async function tgSetting(env, key, def) {
  const r = await env.DB.prepare('select value from meta where key=?').bind(key).first();
  return r ? r.value : def;
}

const tgDecode = (s) => String(s || '')
  .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&#039;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(Number(n)); } catch (e) { return ' '; } })
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => { try { return String.fromCodePoint(parseInt(n, 16)); } catch (e) { return ' '; } })
  .replace(/&amp;/g, '&');

/* разбор страницы t.me/s/<канал>: [{ id, date, text, links, photo }] */
function tgParse(html, username) {
  const out = [];
  const titleM = html.match(/<meta property="og:title" content="([^"]*)"/);
  const parts = html.split(new RegExp('data-post="' + username + '/', 'i'));
  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i];
    const id = parseInt(seg, 10);
    if (!id) continue;
    const tm = seg.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    if (!tm) continue;
    const links = [];
    const text = tgDecode(tm[1]
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
        const h = tgDecode(href); const l = label.replace(/<[^>]+>/g, '');
        if (/^https?:/i.test(h)) links.push(h);
        return /^https?:/i.test(h) && tgDecode(l).trim() !== h ? l + ' (' + h + ')' : l;
      })
      .replace(/<[^>]+>/g, '')).replace(/\n{3,}/g, '\n\n').trim();
    const dm = seg.match(/<time datetime="([^"]+)"/);
    const pm = seg.match(/tgme_widget_message_(?:photo_wrap|video_thumb)[^>]*background-image:url\('([^']+)'\)/);
    out.push({ id, date: dm ? dm[1] : '', text, links, photo: pm ? tgDecode(pm[1]) : '' });
  }
  return { title: titleM ? tgDecode(titleM[1]) : '', posts: out };
}

const tgNormUrl = (u) => {
  try {
    const x = new URL(String(u || '').trim());
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'igshid'].forEach((k) => x.searchParams.delete(k));
    return (x.host.replace(/^www\./, '') + x.pathname.replace(/\/+$/, '') + (x.search || '')).toLowerCase();
  } catch (e) { return ''; }
};
const tgSkipLink = (u) => /^https?:\/\/(?:www\.)?(t\.me|telegram\.me|instagram\.com|youtube\.com|youtu\.be|wa\.me|tiktok\.com|vk\.com|facebook\.com|x\.com|twitter\.com)\//i.test(u);

/* страница организатора: текст + og:image */
async function tgFetchSite(url, maxChars) {
  if (!/^https?:\/\//i.test(url || '') || tgSkipLink(url)) return null;
  try {
    const res = await fetch(url, { headers: { 'user-agent': TG_UA, 'accept-language': 'ru,en;q=0.8' }, redirect: 'follow', signal: tgTimeout(9000) });
    if (!res.ok) return null;
    if (!/html/i.test(res.headers.get('content-type') || '')) return null;
    let raw = await res.text();
    if (raw.length > 500000) raw = raw.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{200,}/gi, 'data:');
    const html = raw.slice(0, 500000);
    raw = '';
    const meta = (p) => {
      const a = html.match(new RegExp('<meta[^>]+(?:property|name)=["\']' + p + '["\'][^>]*content=["\']([^"\']+)', 'i'))
        || html.match(new RegExp('<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\']' + p + '["\']', 'i'));
      return a ? tgDecode(a[1]) : '';
    };
    let image = meta('og:image') || meta('twitter:image');
    try { if (image) image = new URL(image, res.url || url).href; } catch (e) { image = ''; }
    if (image && feSiteWideImage(image)) image = '';
    /* v1.67: картинки страницы — только кандидаты; берёт их siteCover со строгой проверкой */
    const images = pageImages(html, res.url || url);
    /* ссылки страницы — чтобы дочитать «Deadlines / Dates / Apply» того же сайта */
    const links = [];
    const lre = /<a [^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let lm;
    while ((lm = lre.exec(html)) && links.length < 200) {
      try { links.push({ href: new URL(tgDecode(lm[1]), res.url || url).href, label: tgDecode(lm[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 80) }); } catch (e) { /* битая ссылка */ }
    }
    const desc = meta('og:description') || meta('description');
    const text = tgDecode(html
      .replace(/<(script|style|noscript|svg|nav|footer|iframe)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr|section)>/gi, '\n')
      .replace(/<[^>]+>/g, ' '))
      .replace(/[ \t ]+/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n{2,}/g, '\n').trim();
    return { url: res.url || url, image, images, links, text: ((desc ? desc + '\n' : '') + text).slice(0, maxChars || 5000) };
  } catch (e) { return null; }
}

/* картинку сохраняем к себе (base64 в D1, отдаёт /api/img/<id>) — ссылки Telegram со временем протухают */
async function tgStoreImage(env, src, opt) {
  if (!/^https?:\/\//i.test(src || '')) return '';
  try {
    const origin = await tgSetting(env, 'api_origin', '');
    if (!origin) return '';
    const res = await fetch(src, { headers: { 'user-agent': TG_UA }, redirect: 'follow', signal: tgTimeout(10000) });
    if (!res.ok) return '';
    const ctype = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (/^(text|application\/(json|xml|javascript))/.test(ctype)) return '';
    /* оригинал больше 2 МБ (фото на 18 МБ) не качаем — сразу берём уменьшенную копию */
    let shrunk = false, buf;
    if (Number(res.headers.get('content-length') || 0) > 2000000) {
      try { if (res.body) res.body.cancel(); } catch (e) { /* ок */ }
      buf = await imgShrink(src); shrunk = true;
      if (!buf) return '';
    } else buf = new Uint8Array(await res.arrayBuffer());
    let mime = imgSniff(buf);
    if (!mime || buf.length < 3000) return '';
    /* v1.67: размер и форма — по самой картинке */
    let dim = imgDims(buf);
    if (dim && (dim.w < 200 || dim.h < 120)) return '';
    if (opt && dim && (dim.w < (opt.minW || 0) || dim.w / Math.max(1, dim.h) < (opt.minRatio || 0))) return '';
    if (opt && dim && dim.w / Math.max(1, dim.h) > 6) return '';
    if (opt && opt.minRatio >= 1.3 && !dim) return '';
    /* v1.70: тяжёлую картинку (сайты кладут оригиналы по 1–18 МБ) уменьшаем до 1200 px —
       и обложка находится, и в ленте грузится быстро */
    if (!shrunk && mime !== 'image/gif' && (buf.length > 350000 || (dim && dim.w > 1600))) {
      const small = await imgShrink(src);
      if (small) { buf = small; mime = 'image/jpeg'; dim = imgDims(buf) || dim; }
    }
    if (buf.length > (opt && opt.minRatio >= 1.3 ? 700000 : 1200000)) return '';
    /* v1.68: логотип/надпись на однотонном фоне — не обложка (Pioneer: 1200×630 за 19 КБ) */
    if (opt && dim && buf.length / (dim.w * dim.h) < (/png/.test(mime) ? 0.12 : 0.06)) return '';
    let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    const b64 = btoa(bin);
    /* v1.70: картинка, которую уже признали общей (логотип канала/сайта на разных мероприятиях) */
    if (opt !== 'any' && (await feGenericKeys(env)).includes(buf.length + ':' + b64.substr(1000, 48))) return '';
    const id = uid('img');
    await env.DB.prepare('insert into fe_images (id, mime, data, size, created_at) values (?,?,?,?,?)')
      .bind(id, mime, b64, buf.length, nowISO()).run();
    return origin.replace(/\/+$/, '') + '/api/img/' + id;
  } catch (e) { return ''; }
}

async function imgShrink(src) {
  try {
    const r = await fetch('https://wsrv.nl/?url=' + encodeURIComponent(src) + '&w=1200&h=1200&fit=inside&we&output=jpg&q=80',
      { headers: { 'user-agent': TG_UA }, signal: tgTimeout(25000) });
    if (!r.ok) return null;
    const b = new Uint8Array(await r.arrayBuffer());
    return imgSniff(b) === 'image/jpeg' && b.length > 3000 ? b : null;
  } catch (e) { return null; }
}
function imgSniff(b) {
  if (b[0] === 0xFF && b[1] === 0xD8) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'image/gif';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return '';
}
/* og:image в корне сайта или «картинка для соцсетей по умолчанию» — общая для всех страниц */
function feSiteWideImage(u) {
  try {
    const p = new URL(u).pathname;
    if (/^\/[^/]+$/.test(p)) return true;
    return /(?:^|[\/_-])(?:og[-_]?image|default[-_]?(?:og|share|image)?|placeholder|social[-_]?share|share[-_]?image)[^/]*$/i.test(p);
  } catch (e) { return false; }
}
async function feGenericKeys(env) {
  const r = await env.DB.prepare("select value from meta where key='img_generic'").first().catch(() => null);
  try { return r ? JSON.parse(r.value) : []; } catch (e) { return []; }
}
/* одна и та же картинка на мероприятиях с разными названиями — это логотип канала или сайта, а не
   обложка: снимаем её со всех, запоминаем и больше не берём; обложку потом поищем на сайте программы */
async function feGenericCovers(env) {
  const rows = (await env.DB.prepare("select fe.id, fe.title, fe.cover_image, i.size, substr(i.data, 1001, 48) k from feed_events fe join fe_images i on i.id = substr(fe.cover_image, instr(fe.cover_image, '/api/img/') + 9) where fe.status in ('published','draft','expired') and fe.cover_image like '%/api/img/%'").all()).results || [];
  const by = {};
  for (const r of rows) (by[r.size + ':' + r.k] = by[r.size + ':' + r.k] || []).push(r);
  const keys = await feGenericKeys(env);
  let dropped = 0;
  for (const k of Object.keys(by)) {
    const g = by[k];
    if (g.length < 2 || g.every((r) => feSameTitle(r.title, g[0].title))) continue;
    if (!keys.includes(k)) keys.push(k);
    for (const r of g) {
      await tgDropImage(env, r.cover_image);
      await env.DB.prepare('update feed_events set cover_image=null, cover_tried=null where id=?').bind(r.id).run();
      dropped++;
    }
  }
  if (dropped) await env.DB.prepare("insert or replace into meta (key, value) values ('img_generic', ?)").bind(JSON.stringify(keys.slice(-300))).run();
  return dropped;
}

async function tgDropImage(env, cover) {
  const m = String(cover || '').match(/\/api\/img\/([A-Za-z0-9_-]+)$/);
  if (m) await env.DB.prepare('delete from fe_images where id=?').bind(m[1]).run().catch(() => {});
}

/* ═══════════════ v1.66 — стикеры из Telegram (системные паки) ═══════════════
   Админ вставляет t.me/addstickers/<имя>: сервер через Bot API берёт пак и
   сохраняет файлы к себе (fe_images). Статичные — webp, видео — webm,
   анимированные .tgs (Lottie) — пока их статичная превью-картинка. */
const STK_MAX = 520000;
async function stkToken(env) {
  if (env.TG_BOT_TOKEN) return String(env.TG_BOT_TOKEN).trim();
  const r = await env.DB.prepare("select value from meta where key='tg_bot_token'").first().catch(() => null);
  return r && r.value ? String(r.value).trim() : '';
}
async function stkBot(token, method, params) {
  const q = params ? '?' + new URLSearchParams(params).toString() : '';
  const res = await fetch('https://api.telegram.org/bot' + token + '/' + method + q, { signal: tgTimeout(15000) });
  const j = await res.json().catch(() => ({}));
  if (!j.ok) throw new Error(j.description || ('Telegram ответил ' + res.status));
  return j.result;
}
function stkName(link) {
  const s = String(link || '').trim();
  const m = s.match(/(?:t\.me|telegram\.me)\/addstickers\/([A-Za-z0-9_]{1,64})/i) || s.match(/^([A-Za-z0-9_]{1,64})$/);
  return m ? m[1] : '';
}
async function stkSaveBytes(env, buf, mime) {
  const origin = await tgSetting(env, 'api_origin', '');
  if (!origin) throw new Error('сервер ещё не знает свой адрес — открой приложение и повтори');
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  const id = uid('img');
  await env.DB.prepare('insert into fe_images (id, mime, data, size, created_at) values (?,?,?,?,?)')
    .bind(id, mime, btoa(bin), buf.length, nowISO()).run();
  return origin.replace(/\/+$/, '') + '/api/img/' + id;
}
function stkOut(r) {
  const items = P(r.items, []);
  return { id: r.id, title: r.title || 'Пак', emoji: r.emoji || '🙂', source: r.source || '', count: items.length,
    total: r.total || items.length, preview: items.filter((x) => x.img).slice(0, 8), createdAt: r.created_at };
}
async function stkImport(env, me, link) {
  const token = await stkToken(env);
  if (!token) return { error: 'Сначала подключи бота (токен от @BotFather)' };
  const name = stkName(link);
  if (!name) return { error: 'Нужна ссылка вида t.me/addstickers/ИмяПака' };
  let set;
  try { set = await stkBot(token, 'getStickerSet', { name }); }
  catch (e) { return { error: /STICKERSET_INVALID|not found/i.test(e.message) ? 'Пак «' + name + '» не найден — проверь ссылку' : 'Telegram: ' + e.message }; }
  const stickers = (set.stickers || []).slice(0, 120);
  const id = 'sp_tg_' + name.toLowerCase();
  let row = await env.DB.prepare('select * from sticker_packs where id=?').bind(id).first();
  if (!row) {
    await env.DB.prepare('insert into sticker_packs (id,owner_id,title,emoji,atlas,items,cols,rows,system,created_at,source,total) values (?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, me.id, str(set.title, 60) || name, (stickers[0] && stickers[0].emoji) || '🙂', null, '[]', 4, 1, 1, nowISO(), 't.me/addstickers/' + name, stickers.length).run();
    row = await env.DB.prepare('select * from sticker_packs where id=?').bind(id).first();
  }
  const items = P(row.items, []);
  const start = items.length;
  const chunk = stickers.slice(start, start + 10);
  let fallback = 0, skipped = 0;
  for (const s of chunk) {
    try {
      let file = s, mime = 'image/webp', video = false;
      if (s.is_animated) { file = s.thumbnail || s.thumb; fallback++; }
      else if (s.is_video) { mime = 'video/webm'; video = true; }
      if (!file || !file.file_id) { items.push({ e: s.emoji || '🙂', label: s.emoji || '' }); skipped++; continue; }
      const f = await stkBot(token, 'getFile', { file_id: file.file_id });
      const res = await fetch('https://api.telegram.org/file/bot' + token + '/' + f.file_path, { signal: tgTimeout(15000) });
      const buf = new Uint8Array(await res.arrayBuffer());
      if (!res.ok || buf.length < 200 || buf.length > STK_MAX) { items.push({ e: s.emoji || '🙂', label: s.emoji || '' }); skipped++; continue; }
      if (/\.png$/i.test(f.file_path || '')) mime = 'image/png';
      const img = await stkSaveBytes(env, buf, mime);
      items.push({ e: s.emoji || '🙂', label: s.emoji || '', img, video });
    } catch (e) { items.push({ e: s.emoji || '🙂', label: s.emoji || '' }); skipped++; }
  }
  await env.DB.prepare('update sticker_packs set items=?, total=?, rows=? where id=?')
    .bind(JSON.stringify(items), stickers.length, Math.max(1, Math.ceil(items.length / 4)), id).run();
  return { id, title: row.title, done: items.length >= stickers.length, count: items.length, total: stickers.length, fallback, skipped };
}

/* ═══ v1.67: причины дублей и плохих обложек ═══
   1) Дубли: названия сравниваются по «ключу» — без регистра, тире, кавычек,
      пробелов и годов («2026–27» = «2026-27» = «2027»). Плюс каждый прогон
      склеивает уже появившиеся дубли (на случай двух параллельных импортов).
   2) Обложки: размер и форма проверяются по самим байтам картинки. Картинки
      со страницы (не og:image) берутся только широкие (баннеры), без людей,
      логотипов и иконок. Карточки без обложки дозаполняются сами. */
/* основное название без подзаголовка после «:», « — », « | », «(» */
function feMainKey(t) {
  const s = String(t || '');
  const m = s.split(/\s*[:|(]\s*|\s+[—–-]\s+/)[0];
  return m && m.length < s.length ? feTitleKey(m) : '';
}
/* v1.95: предмет в названии. «Предметная олимпиада: математика» и «…: физика» — разные мероприятия */
const FE_SUBJ = [['math', /математ|\bmath/], ['phys', /физик|\bphysic/], ['chem', /хими|\bchemi/], ['bio', /биолог|\bbiolog/],
  ['geo', /географ|\bgeograph/], ['hist', /истори|\bhistor/], ['it', /информатик|программир|\bcoding|\bprogramming|\binformatic/],
  ['astro', /астроном|\bastronom/], ['econ', /эконом|\beconom/], ['ru', /русск[а-я]* язык/], ['kz', /казахск[а-я]* язык|қазақ тіл/],
  ['en', /английск|\benglish/], ['lit', /литератур|\bliteratur/], ['law', /юрид|\blaw\b/], ['med', /медицин|\bmedic/], ['robot', /робот|\brobot/],
  ['chess', /шахмат|\bchess/], ['foot', /футбол|\bfootball|\bsoccer/], ['basket', /баскетбол|\bbasketball/], ['volley', /волейбол|\bvolleyball/],
  ['tennis', /теннис|\btennis/], ['music', /музык|\bmusic/], ['design', /дизайн|\bdesign/]];
function feSubjects(t) { const s = String(t || '').toLowerCase(); return FE_SUBJ.filter(([, re]) => re.test(s)).map(([k]) => k); }
/* значимые слова названия (первые 5 букв), без годов, городов и общих слов вроде «конкурс», «summer» */
function feStems(t) {
  const out = new Set();
  String(t || '').toLowerCase().replace(/ё/g, 'е').split(/[^a-zа-яәіңғүұқөһ0-9]+/).forEach((x) => {
    if (x.length >= 3 && !/^\d+$/.test(x) && !feGenericWord(x) && !feCities(x).length) out.add(x.slice(0, 5));
  });
  return out;
}
/* одно и то же мероприятие: ключи совпали, или у одного названия просто дописан подзаголовок */
function feSameTitle(a, b) {
  const ka = feTitleKey(a), kb = feTitleKey(b);
  if (ka.length < 5 || kb.length < 5) return false;
  if (ka === kb) return true;
  /* v1.89: в названиях разные города — разные мероприятия (NASA Space Apps Кызылорда ≠ Алматы) */
  const ca = feCities(a), cb = feCities(b);
  if (ca.length && cb.length && !ca.some((c) => cb.includes(c))) return false;
  const sa = feSubjects(a), sb = feSubjects(b);
  if (sa.length && sb.length && !sa.some((s) => sb.includes(s))) return false;
  const ma = feMainKey(a), mb = feMainKey(b);
  if ((ma.length >= 8 && ma === kb) || (mb.length >= 8 && mb === ka)) return true;
  /* v1.89: у обоих свой подзаголовок, а основное название одно («TUMO Astana — центр креативных
     технологий» и «TUMO Astana: обучение IT и креативным направлениям»). v1.95: только если и подзаголовки
     об одном: «Stanford: Humanities» и «Stanford: Math Camp» — разные программы одного вуза. */
  if (!(ma.length >= 6 && ma === mb && feCoreKey(a).length >= 4)) return false;
  const sub = (t) => feStems(String(t).replace(/^.*?(?:\s*[:|(]\s*|\s+[—–-]\s+)/, ''));
  const xb = sub(b);
  return [...sub(a)].some((w) => xb.has(w));
}
const FE_GENERIC = ['олимпиад', 'хакатон', 'конкурс', 'курс', 'школ', 'летн', 'зимн', 'весенн', 'осенн', 'международн', 'республиканск', 'городск', 'областн', 'онлайн', 'программ', 'лагер', 'марафон', 'интенсив', 'буткемп', 'чемпионат', 'турнир', 'фестивал', 'форум', 'конференц', 'акселератор', 'olympiad', 'hackathon', 'contest', 'competition', 'course', 'school', 'summer', 'winter', 'spring', 'autumn', 'international', 'online', 'program', 'camp', 'bootcamp', 'challenge', 'championship', 'festival', 'forum', 'conference', 'the', 'of', 'for', 'and', 'и', 'по', 'для', 'на', 'в'];
/* общее слово: длинные основы — по началу слова («летняя», «школы»), короткие — целиком */
function feGenericWord(w) { return FE_GENERIC.some((g) => (g.length >= 4 ? w.startsWith(g) : w === g)); }
/* основное название без общих слов: «TUMO Astana» → «tumoastana», «Летняя школа» → «» */
function feCoreKey(t) {
  const s = String(t || '');
  const main = s.split(/\s*[:|(]\s*|\s+[—–-]\s+/)[0];
  return main.toLowerCase().replace(/ё/g, 'е').split(/[^a-zа-яәіңғүұқөһ0-9]+/)
    .filter((w) => w && !/^(19|20)\d{2}$/.test(w) && !feGenericWord(w)).join('');
}
const FE_CITY = [['astana', /астан|astana|нур-султан|nur-?sultan/], ['almaty', /алмат|almaty/], ['shymkent', /шымкент|shymkent/],
  ['karaganda', /караганд|қарағанд|karaganda|qaraghandy/], ['aktobe', /актоб|ақтөбе|aktobe|aqtobe/], ['kyzylorda', /кызылорд|қызылорд|kyzylorda|qyzylorda/],
  ['atyrau', /атырау|atyrau/], ['pavlodar', /павлодар|pavlodar/], ['kostanay', /костана|қостанай|kostanay|qostanai/], ['semey', /семей|semey/],
  ['oskemen', /усть-каменогорск|өскемен|оскемен|oskemen/], ['taraz', /тараз|taraz/], ['oral', /уральск|орал|oral\b|uralsk/], ['aktau', /актау|ақтау|aktau|aqtau/],
  ['turkistan', /туркестан|түркістан|turkistan/], ['petropavl', /петропавл|petropavl/], ['kokshetau', /кокшета|көкшета|kokshetau/], ['taldykorgan', /талдыкорган|taldykorgan/]];
function feCities(t) { const s = String(t || '').toLowerCase(); return FE_CITY.filter(([, re]) => re.test(s)).map(([k]) => k); }
function feTitleKey(t) {
  return String(t || '').toLowerCase().replace(/ё/g, 'е')
    /* v1.95: «The Oxford Essay Prize» и «Oxford Essay Prize» — одно и то же */
    .replace(/\b(the|an?)\b/g, ' ')
    .replace(/(19|20)\d{2}(\s*[-–—\/]\s*((19|20)?\d{2}))?/g, ' ')
    .replace(/[^a-zа-яәіңғүұқөһ0-9]+/g, '');
}
function imgDims(b) {
  try {
    if (b[0] === 0x89 && b[1] === 0x50) return { w: (b[16] << 24 | b[17] << 16 | b[18] << 8 | b[19]) >>> 0, h: (b[20] << 24 | b[21] << 16 | b[22] << 8 | b[23]) >>> 0 };
    if (b[0] === 0x47 && b[1] === 0x49) return { w: b[6] | b[7] << 8, h: b[8] | b[9] << 8 };
    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const mk = b[i + 1];
        if (mk >= 0xc0 && mk <= 0xcf && mk !== 0xc4 && mk !== 0xc8 && mk !== 0xcc) return { h: b[i + 5] << 8 | b[i + 6], w: b[i + 7] << 8 | b[i + 8] };
        i += 2 + (b[i + 2] << 8 | b[i + 3]);
      }
    }
    if (b[0] === 0x52 && b[8] === 0x57 && b[9] === 0x45) {
      const f = String.fromCharCode(b[12], b[13], b[14], b[15]);
      if (f === 'VP8 ') return { w: (b[26] | b[27] << 8) & 0x3fff, h: (b[28] | b[29] << 8) & 0x3fff };
      if (f === 'VP8L') return { w: 1 + ((b[22] << 8 | b[21]) & 0x3fff), h: 1 + ((b[24] << 4 | b[23] >> 4) & 0x3fff) };
      if (f === 'VP8X') return { w: 1 + (b[24] | b[25] << 8 | b[26] << 16), h: 1 + (b[27] | b[28] << 8 | b[29] << 16) };
    }
  } catch (e) { /* неизвестный формат */ }
  return null;
}
/* кандидаты-картинки со страницы: только похожие на баннер */
const IMG_BAD = /logo|icon|sprite|avatar|favicon|badge|pixel|spacer|emoji|flag|portrait|headshot|profile|staff|faculty|team|person|people|testimonial|student|alumn|speaker|author|instructor|mentor|founder|ceo|smil|camera|selfie|qr/i;
function pageImages(html, base) {
  const out = [];
  for (const tag of (html.match(/<img[^>]+>/gi) || []).slice(0, 60)) {
    const src = tgDecode((tag.match(/\s(?:data-src|src)=["']([^"']+)["']/i) || [])[1] || '');
    if (!/\.(jpe?g|png|webp)(\?|$)/i.test(src)) continue;
    const alt = (tag.match(/\salt=["']([^"']*)["']/i) || [])[1] || '';
    if (IMG_BAD.test(src) || IMG_BAD.test(alt) || /class=["'][^"']*(logo|avatar|icon)/i.test(tag)) continue;
    const w = Number((tag.match(/\swidth=["']?(\d+)/i) || [])[1] || 0), h = Number((tag.match(/\sheight=["']?(\d+)/i) || [])[1] || 0);
    if (w && h && (w < 600 || w / h < 1.3)) continue;
    let score = (w >= 1000 ? 2 : 1) + (/hero|banner|cover|featured|poster|header-image|masthead/i.test(tag) ? 2 : 0);
    /* из srcset — копия шириной ~1000 px: оригинал часто весит больше лимита */
    const set = ((tag.match(/\ssrcset=["']([^"']+)["']/i) || [])[1] || '').split(',')
      .map((s) => s.trim().split(/\s+/)).map(([u, d]) => ({ u: tgDecode(u || ''), w: parseInt(d, 10) || 0 }))
      .filter((x) => x.u && x.w >= 700 && x.w <= 1600).sort((a, b) => a.w - b.w);
    try {
      if (set[0]) out.push({ src: new URL(set[0].u, base).href, score: score + 0.5 });
      out.push({ src: new URL(src, base).href, score });
    } catch (e) { /* битая ссылка */ }
  }
  /* v1.70: шапки, заданные фоном в CSS (EngineerTeen) */
  const bre = /([^{};]{0,160})background(?:-image)?\s*:[^;{}]*?url\(\s*["']?([^"')\s]+)["']?\s*\)/gi;
  let bm, nb = 0;
  while ((bm = bre.exec(html)) && nb < 40) {
    const src = tgDecode(bm[2]);
    if (/^data:|\.svg(\?|$)|\.gif(\?|$)/i.test(src) || IMG_BAD.test(src) || IMG_BAD.test(bm[1])) continue;
    nb++;
    try {
      const abs = new URL(src, base).href;
      if (out.some((x) => x.src === abs)) continue;
      out.push({ src: abs, score: (/hero|banner|cover|masthead|header|jumbotron|splash/i.test(bm[1]) ? 1.5 : 0.3) });
    } catch (e) { /* битая ссылка */ }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 5);
}
/* обложка с сайта: сначала og:image (сайт сам выбрал её для превью), потом баннеры страницы — строго */
async function siteCover(env, site) {
  if (!site) return '';
  if (site.image) { const c = await tgStoreImage(env, site.image, { minW: 400, minRatio: 0.9 }); if (c) return c; }
  for (const im of (site.images || []).slice(0, 4)) {
    const c = await tgStoreImage(env, im.src, { minW: 600, minRatio: 1.3 });
    if (c) return c;
  }
  return '';
}
async function feFindDupsByKey(env) {
  const rows = (await env.DB.prepare("select id, title, status, cover_image, created_by, created_at, description, cost, price_details from feed_events where coalesce(org_id,'')='' and status in ('published','draft','expired')").all()).results || [];
  /* группы по «одинаковому названию», включая вариант с подзаголовком */
  const groups = [];
  for (const r of rows) {
    if (feTitleKey(r.title).length < 5) continue;
    const g = groups.find((x) => x.some((y) => feSameTitle(y.title, r.title)));
    if (g) g.push(r); else groups.push([r]);
  }
  return groups.filter((g) => g.length > 1);
}
async function feMergeDups(env) {
  let merged = 0;
  const rank = (r) => ({ published: 30, draft: 10, expired: 0 }[r.status] || 0) + (r.cover_image ? 5 : 0) + (r.created_by === 'web-import' ? 3 : 0) + Math.min(2, String(r.description || '').length / 1500);
  for (const g of await feFindDupsByKey(env)) {
    g.sort((a, b) => (rank(b) - rank(a)) || String(a.created_at).localeCompare(String(b.created_at)));
    const win = g[0];
    for (const l of g.slice(1)) {
      if (!win.cover_image && l.cover_image) {
        await env.DB.prepare('update feed_events set cover_image=? where id=?').bind(l.cover_image, win.id).run();
        await env.DB.prepare('update feed_events set cover_image=null where id=?').bind(l.id).run();
        win.cover_image = l.cover_image;
      }
      /* v1.95: у повторов разная цена — верим платной: «Бесплатно» у платного хуже, чем наоборот */
      if (win.cost === 'Free' && l.cost === 'Paid' && l.status === 'published') {
        await env.DB.prepare('update feed_events set cost=?, price_details=? where id=?').bind('Paid', l.price_details || win.price_details || '', win.id).run();
        win.cost = 'Paid';
      }
      await env.DB.prepare("update feed_events set status='duplicate', updated_at=? where id=?").bind(nowISO(), l.id).run();
      await env.DB.prepare('update plan_items set event_id=? where event_id=?').bind(win.id, l.id).run();
      await env.DB.prepare('update org_slots set event_id=? where event_id=?').bind(win.id, l.id).run();
      await env.DB.prepare('update or ignore saved_events set event_id=? where event_id=?').bind(win.id, l.id).run();
      await env.DB.prepare('delete from saved_events where event_id=?').bind(l.id).run();
      for (const t of ['web_sources', 'hub_seen', 'tg_seen']) await env.DB.prepare('update ' + t + ' set event_id=? where event_id=?').bind(win.id, l.id).run().catch(() => {});
      merged++;
    }
  }
  return merged;
}
/* карточки в ленте без обложки — пробуем взять с сайта организатора (каждую один раз) */
async function feCoverFill(env, n) {
  const rows = (await env.DB.prepare("select id, apply_url from feed_events where status='published' and coalesce(cover_image,'')='' and (cover_tried is null or cover_tried < ?) and apply_url like 'http%' order by cover_tried is not null, created_at desc limit ?").bind(new Date(Date.now() - 7 * 864e5).toISOString(), n || 3).all()).results || [];
  let filled = 0;
  for (const r of rows) {
    await env.DB.prepare('update feed_events set cover_tried=? where id=?').bind(nowISO(), r.id).run();
    const site = await tgFetchSite(r.apply_url, 1500);
    const c = await siteCover(env, site);
    if (c) { await env.DB.prepare('update feed_events set cover_image=?, updated_at=? where id=?').bind(c, nowISO(), r.id).run(); filled++; }
  }
  return { checked: rows.length, filled };
}

function tgPrompt(post, channel, today, pages, single) {
  const lines = [
    'Ты редактор каталога возможностей для школьников Казахстана (7–12 класс). Сегодня ' + today + '.',
    single
      ? 'Ниже карточка возможности и текст её официальной страницы. Перепиши карточку подробно и точно по странице (страница важнее карточки). Верни ровно один элемент в items.'
      : 'Ниже пост из Telegram-канала @' + channel + ' и, если есть, текст страниц по ссылкам из поста. Определи, есть ли в посте КОНКРЕТНЫЕ возможности, куда школьник может подать заявку или записаться: олимпиады, хакатоны, конкурсы, летние/зимние школы, курсы и стипендии на обучение, волонтёрство, стажировки, конференции/форумы/MUN.',
    single ? '' : 'НЕ возможность (пропусти): реклама других каналов и подборок, «подпишись», розыгрыши, новости и итоги без набора, мотивационные посты, вакансии для взрослых, программы только для студентов вузов или взрослых, акселераторы и инкубаторы, питчи перед инвесторами, демо-дни, митапы, нетворкинг и лекции для специалистов и предпринимателей, курсы-реклама без конкретной программы, прошедший дедлайн.',
    single ? '' : 'Если в посте подборка — верни каждую возможность отдельно (не больше 5).',
    'Пиши ВСЁ на русском: переводи с английского, казахского, узбекского; названия программ и организаций оставляй как есть.',
    'Факты (даты, требования, призы, стоимость) бери из страницы организатора, если она есть; ничего не выдумывай — если факта нет, оставь поле пустым.',
    'description — 600–1200 символов, по-человечески, короткими абзацами через \\n по схеме: что это (1–2 предложения); кто может участвовать; как проходит и ключевые даты; что получат участники; как подать.',
    'Ответь ТОЛЬКО JSON без пояснений:',
    '{"items":[{"title":"до 70 символов","category":"одно из: ' + TG_CATS.join(' | ') + '",',
    '"sub_tags":["3–6 тегов"],"short_pitch":"суть до 140 символов","description":"см. выше","format":"Online | Offline | Hybrid",',
    '"location":"Страна, город или Global","eligibility_grade":"например 9-11","eligibility_notes":"доп. требования или пусто",',
    '"cost":"Free | Paid | Financial Aid","price_details":"если платно — сколько","deadline":"YYYY-MM-DD или Rolling",',
    '"event_dates":"YYYY-MM-DD — YYYY-MM-DD или пусто","benefits":"призы, сертификат, грант…","prestige_tier":"масштаб, не престиж: Tier 1 — международный, Tier 2 — республиканский (весь Казахстан), Tier 3 — региональный (город/область); неясно — пусто",',
    '"apply_url":"ссылка на подачу или официальную страницу","organizer":"кто проводит",',
    '"extra_details":"2–3 строки: команда и призы для хакатонов; язык, нагрузка, отбор для курсов; оплата и часы для волонтёрства",',
    '"confidence":"0–1: насколько ты уверен, что это реальная актуальная возможность для школьников и поля верны"}],',
    '"skip_reason":"если items пустой — коротко почему"}',
    'ДЕДЛАЙН — самое важное поле. Пиши дату YYYY-MM-DD, только если она прямо указана в посте или на странице.',
    'Если у даты нет года — бери год публикации поста (если такая дата раньше даты поста — следующий год). НЕ сдвигай дату на будущий год только потому, что она уже прошла.',
    '"Rolling" — ТОЛЬКО если прямо сказано, что набор постоянный/круглый год/в любое время. Если дедлайн просто не указан — оставь deadline пустым.',
    'Если дедлайн (по этим правилам) раньше сегодняшней даты — набор закрыт, НЕ включай эту возможность.',
    'Ссылку на подачу не бери из t.me.',
    '',
    (single ? 'КАРТОЧКА:\n' : 'ПОСТ (' + (post.date || '').slice(0, 10) + '):\n') + String(post.text || '').slice(0, 3500)
  ];
  (pages || []).forEach((p, i) => { lines.push('', 'СТРАНИЦА ' + (i + 1) + ' (' + p.url + '):', p.text.slice(0, single ? 7000 : 4000)); });
  return lines.filter((l) => l !== '').join('\n');
}

function tgParseJson(text) {
  const t = String(text || '').replace(/```(?:json)?/gi, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; }
}

/* v1.95: повтор → { row, sure }. sure=false — та же ссылка, но названия о разном: это может быть
   другая программа той же организации, поэтому не выбрасываем, а отдаём админу черновиком. */
async function feFindDup(env, title, url) {
  const cols = 'id, title, status, deadline, event_dates, created_by, cover_image, apply_url';
  const nu = tgNormUrl(url);
  let maybe = null;
  if (nu) {
    const rows = await env.DB.prepare('select ' + cols + " from feed_events where apply_url like ? and status!='duplicate' limit 60")
      .bind('%' + nu.split('/')[0] + '%').all();
    for (const r of (rows.results || [])) {
      if (tgNormUrl(r.apply_url) !== nu) continue;
      if (feTitleKey(r.title) === feTitleKey(title) || feSameTitle(r.title, title)) return { row: r, sure: true };
      const a = feStems(r.title), b = feStems(title);
      const common = [...a].filter((x) => b.has(x)).length, least = Math.min(a.size, b.size);
      const sa = feSubjects(r.title), sb = feSubjects(title);
      const clash = sa.length && sb.length && !sa.some((s) => sb.includes(s));
      if (!clash && least && common / least > 0.5) return { row: r, sure: true };
      maybe = maybe || r;
    }
  }
  if (feTitleKey(title).length < 5) {
    /* короткие названия («IOAI 2027») сверяем только целиком, без года */
    const key = feTitleKey(title);
    const near = (await env.DB.prepare('select ' + cols + " from feed_events where status!='duplicate' and length(title) < 24 order by case status when 'published' then 0 when 'draft' then 1 else 2 end limit 3000").all()).results || [];
    const byTitle = near.find((r) => (key.length >= 3 ? feTitleKey(r.title) === key : r.title.toLowerCase() === String(title).toLowerCase()));
    if (byTitle) return { row: byTitle, sure: true };
  } else {
    const rows = (await env.DB.prepare('select ' + cols + " from feed_events where status!='duplicate' order by case status when 'published' then 0 when 'draft' then 1 else 2 end, created_at limit 5000").all()).results || [];
    const hit = rows.find((r) => feSameTitle(r.title, title));
    if (hit) return { row: hit, sure: true };
  }
  return maybe ? { row: maybe, sure: false } : null;
}
/* v1.95: прошлогодняя карточка лежит в архиве, а пришёл новый сезон того же конкурса.
   Карточку, которую админ убрал сам раньше срока, не воскрешаем. */
function feCanRenew(row, f, today) {
  if (!row || row.status !== 'expired') return false;
  const old = /^\d{4}-\d{2}-\d{2}/.test(row.deadline || '') ? row.deadline.slice(0, 10) : feDatesEnd(row.event_dates);
  if (old ? old >= today : row.created_by !== 'web-import') return false;
  return f.deadline === 'Rolling' || (/^\d{4}-\d{2}-\d{2}$/.test(f.deadline) && f.deadline >= today && f.deadline > old);
}
async function feRenew(env, row, f, x) {
  const sets = []; const args = [];
  const put = (k, v) => { sets.push(k + '=?'); args.push(v); };
  Object.keys(f).forEach((k) => { if (k === 'deadline' || k === 'event_dates' || (f[k] && f[k] !== '[]')) put(k, f[k]); });
  put('apply_url', x.apply); put('status', x.status); put('source_url', x.sourceUrl); put('source_channel', x.channel);
  if (x.cover) put('cover_image', x.cover);
  put('official_checked', null); put('link_checked', null); put('link_fails', 0); put('updated_at', nowISO());
  await env.DB.prepare('update feed_events set ' + sets.join(',') + ' where id=?').bind(...args, row.id).run();
}

/* v1.95: последняя дата из «Когда проходит» (даты вида 2026-08-08); нет таких дат — пусто */
function feDatesEnd(text) {
  const all = String(text || '').match(/\d{4}-\d{2}-\d{2}/g);
  return all ? all.sort().pop() : '';
}
/* v1.95: домена на «.0rg» не бывает — это опечатка вместо «.org» */
const feFixUrl = (u) => String(u || '').trim().replace(/^(https?:\/\/[^\/\s?#]+)\.0rg(?=[\/:?#]|$)/i, '$1.org');
async function feLinkStatus(url) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': TG_UA, 'accept-language': 'ru,en;q=0.8' }, redirect: 'follow', signal: tgTimeout(9000) });
    try { if (res.body && res.body.cancel) await res.body.cancel(); } catch (e) { /* тело не нужно */ }
    return res.status;
  } catch (e) { return 0; }
}
/* v1.95: раз в 3 дня открываем ссылки карточек. Страница удалена (404/410) два раза подряд — ведём
   на главную сайта организатора, если она работает. Другие ошибки (защита от ботов, сбой) не трогаем. */
async function feLinkCheck(env, n) {
  const ago = (ms) => new Date(Date.now() - ms).toISOString();
  const rows = (await env.DB.prepare(
    `select id, title, apply_url, link_fails from feed_events where status='published' and coalesce(org_id,'')='' and apply_url like 'http%'
       and (link_checked is null or link_checked < ? or (link_fails > 0 and link_checked < ?))
     order by case when apply_url like '%.0rg%' then 0 when link_fails > 0 then 1 when link_checked is null then 2 else 3 end, link_checked limit ?`)
    .bind(ago(3 * 864e5), ago(3600000), n || 3).all()).results || [];
  let fixed = 0;
  for (const row of rows) {
    const url = feFixUrl(row.apply_url);
    const st = await feLinkStatus(url);
    const gone = st === 404 || st === 410;
    let next = url, fails = gone ? (Number(row.link_fails) || 0) + 1 : 0;
    if (gone && fails >= 2) {
      let root = '';
      try { root = new URL(url).origin + '/'; } catch (e) { /* битый адрес */ }
      if (root && root !== url && (await feLinkStatus(root)) === 200) { next = root; fails = 0; }
    }
    await env.DB.prepare('update feed_events set apply_url=?, link_checked=?, link_fails=? where id=?').bind(next, nowISO(), fails, row.id).run();
    if (next !== row.apply_url) {
      fixed++;
      await audit(env, null, 'feed.link.fix', row.id, row.title + ': ' + row.apply_url + ' → ' + next).catch(() => {});
    }
  }
  return { checked: rows.length, fixed };
}

/* прошедшие дедлайны — в архив */
async function feedExpire(env) {
  const today = new Date().toISOString().slice(0, 10);
  await env.DB.prepare("update feed_events set status='expired', updated_at=? where status='published' and deadline glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]*' and substr(deadline,1,10) < ?")
    .bind(nowISO(), today).run();
  /* v1.95: дедлайна нет, а само мероприятие уже прошло (олимпиада в августе) — тоже в архив */
  const rows = (await env.DB.prepare("select id, event_dates from feed_events where status='published' and coalesce(deadline,'')='' and event_dates like '%-%-%' limit 500").all()).results || [];
  for (const r of rows) {
    const end = feDatesEnd(r.event_dates);
    if (end && end < today) await env.DB.prepare("update feed_events set status='expired', updated_at=? where id=?").bind(nowISO(), r.id).run();
  }
}

const tgAi = (env, prompt) => callGemini(env, prompt, null, null, null, null, { maxTokens: 6000, temperature: 0.2, timeoutMs: 40000 });

/* v1.62.1: дедлайн — только дата YYYY-MM-DD, явный Rolling или пусто (раньше пустое подменялось на Rolling) */
function tgDeadline(v) {
  const d = String(v || '').trim();
  const m = d.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  return /^rolling$/i.test(d) ? 'Rolling' : '';
}

/* поля карточки из ответа ИИ (общая часть для импорта и «Дополнить с сайта») */
/* v1.68: ИИ иногда пишет **жирным**, ## заголовками и `кодом` — в карточке это мусор */
function aiPlain(s) {
  return String(s || '').replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/__([^_\n]+)__/g, '$1')
    .replace(/(^|\s)\*([^*\n]+)\*(?=\s|[.,!?;:)]|$)/g, '$1$2').replace(/`([^`\n]+)`/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '').replace(/^\s*[*•]\s+/gm, '— ');
}
/* v1.70: уровень по фактам из текста. ИИ угадывал «республиканский» у конкурса,
   в описании которого прямо написано «международный» */
const TIER_INT = /международн(?:ый|ая|ое|ого|ой|ую)\s+(?:конкурс|олимпиад|хакатон|программ|соревнован|чемпионат|форум|конференц|летн|лагер|школ|турнир|проект|фестивал|стипенди|грант|стартап|челлендж)|international\s+(?:competition|olympiad|contest|program|summer|hackathon|challenge|fellowship|conference|school|camp|tournament)|из разных стран|со всего мира|по всему миру|students? (?:from )?around the world|worldwide|open to (?:students|applicants) (?:from )?(?:all|any) countr/i;
const TIER_INT_LOC = /^\s*(?:global|worldwide|international|весь мир|по всему миру|онлайн,?\s*(?:весь мир|global))\s*$|\b(?:usa|сша|united states|uk|united kingdom|великобритан|canada|канад|germany|герман|singapore|сингапур|qatar|катар|doha|доха|switzerland|швейцар|cern|europe|европ)\b/i;
const TIER_REP = /республиканск|всеказахстанск|национальн(?:ый|ая|ое|ого) (?:конкурс|олимпиад|хакатон|чемпионат)|(?:для|среди) (?:школьников|учащихся) (?:всего |всех регионов )?казахстана|по всему казахстану|national (?:competition|olympiad|contest|hackathon)/i;
const TIER_REG = /городск(?:ой|ая|ое|ого) (?:конкурс|олимпиад|хакатон|этап|турнир)|областн(?:ой|ая|ое|ого) (?:конкурс|олимпиад|хакатон|этап|турнир)|для школьников (?:г\.|города)/i;
function feTierFromFacts(f, aiTier) {
  const txt = [f.title, f.short_pitch, f.description, f.eligibility_notes, f.benefits].join('\n');
  const loc = String(f.location || '');
  if (TIER_INT.test(txt) || TIER_INT_LOC.test(loc)) return 'Tier 1';
  if (TIER_REP.test(txt)) return 'Tier 2';
  if (TIER_REG.test(txt)) return 'Tier 3';
  return aiTier || '';
}
function tgFields(it) {
  const tags = (Array.isArray(it.sub_tags) ? it.sub_tags : String(it.sub_tags || '').split(','))
    .map((t) => str(t, 40).replace(/^#/, '')).filter(Boolean).slice(0, 8);
  const pick = (v, list) => { const s = str(v, 30); return list.find((x) => x.toLowerCase() === s.toLowerCase()) || ''; };
  return {
    title: str(it.title, 70), category: TG_CATS.includes(it.category) ? it.category : '',
    sub_tags: JSON.stringify(tags), short_pitch: aiPlain(str(it.short_pitch, 140)), description: aiPlain(str(it.description, 4000)),
    format: pick(it.format, ['Online', 'Offline', 'Hybrid']), location: str(it.location, 120),
    eligibility_grade: str(it.eligibility_grade, 60), eligibility_notes: str(it.eligibility_notes, 300),
    cost: pick(it.cost, ['Free', 'Paid', 'Financial Aid']), price_details: str(it.price_details, 120),
    deadline: tgDeadline(it.deadline), event_dates: str(it.event_dates, 60), benefits: aiPlain(str(it.benefits, 300)),
    prestige_tier: pick(it.prestige_tier, ['Tier 1', 'Tier 2', 'Tier 3']), organizer: str(it.organizer, 120),
    extra_details: str(it.extra_details, 600)
  };
}
function tgFieldsTiered(it) {
  const f = tgFields(it);
  f.prestige_tier = feTierFromFacts(f, f.prestige_tier);
  return f;
}

/* разбор одного поста: сайт → ИИ → карточки */
async function tgHandlePost(env, u, post, today, autopublish) {
  const postUrl = 'https://t.me/' + u + '/' + post.id;
  const uniq = [];
  post.links.filter((l) => !tgSkipLink(l)).forEach((l) => { if (!uniq.some((x) => tgNormUrl(x) === tgNormUrl(l))) uniq.push(l); });
  const pages = (await Promise.all(uniq.slice(0, 2).map(tgFetchSite))).filter((p) => p && p.text.length > 200);
  const r = await tgAi(env, tgPrompt(post, u, today, pages, false));
  const parsed = tgParseJson(r.text);
  const items = parsed && Array.isArray(parsed.items) ? parsed.items.slice(0, 5) : null;
  const out = { verdict: 'skip', reason: '', reasons: [], ids: [], drafts: 0, published: 0, dups: 0 };
  if (!items) { out.verdict = 'error'; out.reason = 'ИИ вернул не JSON'; return out; }
  if (!items.length) { out.reason = (parsed.skip_reason || 'не возможность'); return out; }
  for (const it of items) {
    const f = tgFieldsTiered(it);
    if (!f.title || !f.category) continue;
    if (/^\d{4}-\d{2}-\d{2}/.test(f.deadline) && f.deadline.slice(0, 10) < today) continue;
    const apply = /^https?:\/\//i.test(String(it.apply_url || '')) && !/^https?:\/\/t\.me\//i.test(it.apply_url)
      ? feFixUrl(str(it.apply_url, 400)) : (uniq[0] || postUrl);
    const conf = Number(it.confidence);
    const postAge = post.date ? (Date.now() - Date.parse(post.date)) / 86400000 : 0;
    const sureDeadline = /^\d{4}/.test(f.deadline) || (f.deadline === 'Rolling' && postAge <= 30);
    const lateYear = /^\d{4}/.test(f.deadline) && post.date && Date.parse(f.deadline) - Date.parse(post.date) > 330 * 86400000;
    const dup = await feFindDup(env, f.title, apply !== postUrl ? apply : '');
    const renew = !!(dup && dup.sure && sureDeadline && !lateYear && feCanRenew(dup.row, f, today));
    if (dup && dup.sure && !renew) { out.dups++; out.ids.push('dup:' + dup.row.id); continue; }
    /* обложка: картинка поста (если в нём одна возможность) → og:image сайта → картинка поста */
    const page = pages.find((p) => tgNormUrl(p.url) === tgNormUrl(apply)) || (items.length === 1 ? pages[0] : null);
    let cover = '';
    if (!(renew && dup.row.cover_image)) {
      if (post.photo && items.length === 1) cover = await tgStoreImage(env, post.photo);
      if (!cover && page) cover = await siteCover(env, page);
      if (!cover && post.photo) cover = await tgStoreImage(env, post.photo);
    }
    /* дедлайн: старый пост без даты — почти наверняка набор закрыт; дата на год+ позже поста — ИИ сдвинул год */
    if (!f.deadline && postAge > 30) { out.reasons.push('«' + f.title + '»: дедлайн не указан, пост старше месяца'); continue; }
    if (lateYear) {
      out.reasons.push('«' + f.title + '»: дедлайн через год после поста — похоже, прошлогодний'); continue;
    }
    /* v1.95: та же ссылка, но другое название — пусть решит админ */
    const unsure = !!(dup && !dup.sure);
    const publish = autopublish && (isNaN(conf) || conf >= 0.6) && apply !== postUrl && sureDeadline && !unsure;
    if (unsure) out.reasons.push('«' + f.title + '»: та же ссылка, что у «' + dup.row.title + '» — проверьте, не повтор ли');
    if (renew) {
      await feRenew(env, dup.row, f, { apply, cover, status: publish ? 'published' : 'draft', sourceUrl: postUrl, channel: u });
      out.ids.push(dup.row.id);
      if (publish) out.published++; else out.drafts++;
      continue;
    }
    const id = uid('fe');
    await env.DB.prepare('insert into feed_events (id,title,category,sub_tags,short_pitch,description,format,location,eligibility_grade,eligibility_notes,cost,price_details,deadline,event_dates,benefits,prestige_tier,apply_url,cover_image,status,extra_details,organizer,priority,views,applicants,created_by,created_at,updated_at,source_url,source_channel) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, f.title, f.category, f.sub_tags, f.short_pitch, f.description, f.format, f.location,
        f.eligibility_grade, f.eligibility_notes, f.cost, f.price_details, f.deadline, f.event_dates,
        f.benefits, f.prestige_tier, apply, cover, publish ? 'published' : 'draft', f.extra_details,
        f.organizer, 0, 0, 0, 'tg-import', nowISO(), nowISO(), postUrl, u).run();
    out.ids.push(id);
    if (publish) out.published++; else out.drafts++;
  }
  out.verdict = out.published || out.drafts ? (out.published ? 'published' : 'draft') : (out.dups ? 'dup' : 'skip');
  if (!out.ids.length || (out.reasons.length && !out.reason)) out.reason = out.reasons.length ? out.reasons.join('; ') : 'нет подходящих (категория или дедлайн)';
  return out;
}

async function tgImport(env, opts) {
  const o = opts || {};
  let aiLeft = o.ai || 6;
  const par = o.parallel || 3;
  await tgSeedSources(env);
  await feedExpire(env).catch(() => {});
  const autopublish = (await tgSetting(env, 'tg_autopublish', '1')) === '1';
  const today = new Date().toISOString().slice(0, 10);
  const src = await env.DB.prepare("select * from tg_sources where enabled=1 order by coalesce(last_checked, '') asc limit ?").bind(o.sources || 2).all();
  const summary = { checked: [], drafts: 0, published: 0, skipped: 0, dups: 0, errors: [] };
  for (const s of (src.results || [])) {
    if (aiLeft <= 0) break;
    const u = s.username;
    let page;
    try {
      const res = await fetch('https://t.me/s/' + u, { headers: { 'user-agent': TG_UA }, signal: tgTimeout(12000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      page = tgParse(await res.text(), u);
    } catch (e) {
      await env.DB.prepare('update tg_sources set last_checked=?, last_error=? where username=?').bind(nowISO(), String(e.message || e).slice(0, 200), u).run();
      summary.errors.push(u + ': ' + String(e.message || e));
      continue;
    }
    if (!page.posts.length) {
      await env.DB.prepare('update tg_sources set last_checked=?, last_error=?, title=coalesce(?, title) where username=?')
        .bind(nowISO(), 'нет публичных постов (канал закрыт или веб-просмотр выключен)', page.title || null, u).run();
      summary.checked.push(u + ': 0');
      continue;
    }
    /* новые посты; первый раз — последние 12 за месяц */
    const since = Date.now() - 31 * 86400000;
    let fresh = page.posts.filter((p) => p.id > (s.last_post_id || 0));
    if (!s.last_post_id) fresh = fresh.filter((p) => !p.date || Date.parse(p.date) >= since).slice(-12);
    const mark = (id, verdict, reason, ids) => env.DB.prepare('insert or replace into tg_seen (source, post_id, verdict, event_id, reason, created_at) values (?,?,?,?,?,?)')
      .bind(u, id, verdict, (ids || []).join(','), String(reason || '').slice(0, 300), nowISO()).run();
    const todo = [];
    let firstLeft = 0;   /* первый пост, который не успели разобрать — с него начнём в следующий раз */
    for (const post of fresh) {
      const seen = await env.DB.prepare('select 1 from tg_seen where source=? and post_id=?').bind(u, post.id).first();
      if (seen) continue;
      if (post.text.length < 80) { await mark(post.id, 'skip', 'короткий пост'); summary.skipped++; continue; }
      if (todo.length >= aiLeft) { firstLeft = firstLeft || post.id; continue; }
      todo.push(post);
    }
    aiLeft -= todo.length;
    let found = 0;
    for (let i = 0; i < todo.length; i += par) {
      const chunk = todo.slice(i, i + par);
      const res = await Promise.all(chunk.map((post) => tgHandlePost(env, u, post, today, autopublish)
        .catch((e) => ({ aiError: String(e.message || e).slice(0, 100) }))));
      for (let k = 0; k < chunk.length; k++) {
        const r = res[k]; const post = chunk[k];
        if (r.aiError) { summary.errors.push(u + '/' + post.id + ': ИИ ' + r.aiError); firstLeft = firstLeft ? Math.min(firstLeft, post.id) : post.id; continue; }
        await mark(post.id, r.verdict, r.reason, r.ids);
        summary.drafts += r.drafts; summary.published += r.published; summary.dups += r.dups;
        if (r.verdict === 'skip' || r.verdict === 'error') summary.skipped++;
        found += r.drafts + r.published;
      }
    }
    const maxId = page.posts.reduce((m, p) => Math.max(m, p.id), s.last_post_id || 0);
    const lastId = firstLeft ? Math.max(s.last_post_id || 0, firstLeft - 1) : maxId;
    await env.DB.prepare('update tg_sources set last_checked=?, last_error=?, last_post_id=?, found=coalesce(found,0)+?, title=coalesce(?, title) where username=?')
      .bind(nowISO(), '', lastId, found, page.title || null, u).run();
    summary.checked.push(u + ': ' + todo.length + (firstLeft ? '+' : ''));
  }
  return summary;
}

/* v1.62.1: до этой версии пустой дедлайн из Telegram подменялся на «Rolling» — такие записи
   снимаем из ленты в черновики с пустым дедлайном (админ проверит или нажмёт «Дополнить с сайта») */
async function fixTgRolling(env) {
  try {
    const done = await env.DB.prepare("select value from meta where key='tg_rolling_fix'").first();
    if (done) return;
    await env.DB.prepare("update feed_events set status='draft', deadline='', updated_at=? where created_by='tg-import' and deadline='Rolling' and status<>'expired'")
      .bind(nowISO()).run();
    await env.DB.prepare("insert or replace into meta (key, value) values ('tg_rolling_fix', ?)").bind(nowISO()).run();
  } catch (e) { /* не мешаем запуску */ }
}

/* v1.62: догрузка истории — листаем канал назад страницами по ~20 постов, пока не дойдём
   до постов старше o.days дней. Разобранные посты помечены в tg_seen, поэтому страницу,
   которую не успели разобрать целиком, просто дочитаем в следующий раз. */
async function tgBackfill(env, opts) {
  const o = opts || {};
  let aiLeft = o.ai || 9;
  const par = o.parallel || 3;
  const autopublish = (await tgSetting(env, 'tg_autopublish', '1')) === '1';
  const today = new Date().toISOString().slice(0, 10);
  const cutoff = Date.now() - (o.days || 180) * 86400000;
  const summary = { pages: [], drafts: 0, published: 0, skipped: 0, dups: 0, errors: [] };
  const src = await env.DB.prepare("select * from tg_sources where enabled=1 and coalesce(bf_done,0)=0 order by coalesce(bf_checked,'') asc limit ?")
    .bind(o.sources || 2).all();
  for (const s of (src.results || [])) {
    if (aiLeft <= 0) break;
    const u = s.username;
    let page;
    try {
      const res = await fetch('https://t.me/s/' + u + (s.bf_before ? '?before=' + s.bf_before : ''), { headers: { 'user-agent': TG_UA }, signal: tgTimeout(12000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      page = tgParse(await res.text(), u);
    } catch (e) {
      await env.DB.prepare('update tg_sources set bf_checked=? where username=?').bind(nowISO(), u).run();
      summary.errors.push(u + ' (история): ' + String(e.message || e));
      continue;
    }
    const posts = page.posts.filter((p) => !s.bf_before || p.id < s.bf_before);
    if (!posts.length) {
      await env.DB.prepare('update tg_sources set bf_done=1, bf_checked=? where username=?').bind(nowISO(), u).run();
      summary.pages.push(u + ': конец');
      continue;
    }
    const mark = (id, verdict, reason, ids) => env.DB.prepare('insert or replace into tg_seen (source, post_id, verdict, event_id, reason, created_at) values (?,?,?,?,?,?)')
      .bind(u, id, verdict, (ids || []).join(','), String(reason || '').slice(0, 300), nowISO()).run();
    const todo = [];
    let pending = false;
    for (const post of posts) {
      if (post.date && Date.parse(post.date) < cutoff) continue;
      const seen = await env.DB.prepare('select 1 from tg_seen where source=? and post_id=?').bind(u, post.id).first();
      if (seen) continue;
      if (post.text.length < 80) { await mark(post.id, 'skip', 'короткий пост'); summary.skipped++; continue; }
      if (todo.length >= aiLeft) { pending = true; continue; }
      todo.push(post);
    }
    aiLeft -= todo.length;
    let found = 0;
    for (let i = 0; i < todo.length; i += par) {
      const chunk = todo.slice(i, i + par);
      const res = await Promise.all(chunk.map((post) => tgHandlePost(env, u, post, today, autopublish)
        .catch((e) => ({ aiError: String(e.message || e).slice(0, 100) }))));
      for (let k = 0; k < chunk.length; k++) {
        const r = res[k]; const post = chunk[k];
        if (r.aiError) { pending = true; summary.errors.push(u + '/' + post.id + ': ИИ ' + r.aiError); continue; }
        await mark(post.id, r.verdict, r.reason, r.ids);
        summary.drafts += r.drafts; summary.published += r.published; summary.dups += r.dups;
        if (r.verdict === 'skip' || r.verdict === 'error') summary.skipped++;
        found += r.drafts + r.published;
      }
    }
    const oldest = posts.reduce((a, p) => (p.id < a.id ? p : a), posts[0]);
    const reached = posts.some((p) => p.date && Date.parse(p.date) < cutoff) || oldest.id <= 1;
    if (pending) {
      await env.DB.prepare('update tg_sources set bf_checked=?, found=coalesce(found,0)+? where username=?').bind(nowISO(), found, u).run();
    } else {
      await env.DB.prepare('update tg_sources set bf_before=?, bf_done=?, bf_oldest=?, bf_checked=?, found=coalesce(found,0)+? where username=?')
        .bind(oldest.id, reached ? 1 : 0, oldest.date || '', nowISO(), found, u).run();
    }
    summary.pages.push(u + ': ' + todo.length + (pending ? '+' : '') + (reached && !pending ? ' (история загружена)' : ''));
  }
  return summary;
}

/* ───────────── v1.63: ежегодные программы с официальных сайтов ─────────────
   Список официальных страниц (летние школы вузов, международные конкурсы). Раз в 10 минут
   крон берёт 3 страницы, которые не проверялись 14 дней: ИИ читает страницу, определяет,
   открыт ли набор сейчас, ещё не открыт или уже закрыт, и обновляет одну карточку на
   программу. Закрытые уходят в «Истекло» и сами возвращаются, когда откроется новый набор. */
const WEB_DEFAULT_SOURCES = [
  ['https://globalscholars.yale.edu/how-to-apply', 'Yale Young Global Scholars (YYGS) — летняя программа Йеля для старшеклассников со всего мира'],
  ['https://www.launchx.com/', 'LaunchX — летняя программа по предпринимательству для старшеклассников'],
  ['https://spcs.stanford.edu/programs/stanford-pre-collegiate-summer-institutes', 'Stanford Pre-Collegiate Summer Institutes'],
  ['https://spcs.stanford.edu/programs/stanford-university-mathematics-camp-sumac', 'Stanford University Mathematics Camp (SUMaC)'],
  ['https://summer.harvard.edu/high-school-programs/pre-college-program/', 'Harvard Pre-College Program'],
  ['https://summer.harvard.edu/high-school-programs/secondary-school-program/', 'Harvard Secondary School Program'],
  ['https://www.cee.org/programs/research-science-institute', 'Research Science Institute (RSI) при MIT; иностранные школьники попадают через национальный отбор'],
  ['https://ssp.org/', 'Summer Science Program (SSP)'],
  ['https://rossprogram.org/', 'Ross Mathematics Program'],
  ['https://promys.org/', 'PROMYS — летняя математическая программа Бостонского университета'],
  ['https://www.mathcamp.org/', 'Canada/USA Mathcamp'],
  ['https://education.wolfram.com/summer-research-high-school/admission/', 'Wolfram High School Summer Research Program'],
  ['https://breakthroughjuniorchallenge.org/', 'Breakthrough Junior Challenge — конкурс научных видео, ежегодный'],
  ['https://technovationchallenge.org/', 'Technovation Girls — конкурс мобильных приложений и ИИ для девушек'],
  ['https://diamondchallenge.org/', 'Diamond Challenge — конкурс бизнес-идей для старшеклассников'],
  ['https://conrad.spacecenter.org/', 'Conrad Challenge; по официальному гайду регистрация команд (Activation Stage) сезона 2026–2027 закрылась 29 октября 2026'],
  ['https://www.johnlockeinstitute.com/essay-competition', 'John Locke Institute Essay Competition — ежегодный конкурс эссе'],
  ['https://www.immerse.education/about/programmes/immerse-essay-competition', 'Immerse Education Essay Competition'],
  ['https://precollege.sps.columbia.edu/', 'Columbia Pre-College Programs'],
  ['https://www.risefortheworld.org/', 'Rise — глобальная программа Schmidt Futures и Rhodes Trust для 15–17 лет'],
  ['https://precollege.brown.edu/', 'Brown Pre-College Programs'],
  ['https://bowseat.org/programs/blue-planet-awareness-contest/faqs/', 'Bow Seat Blue Planet Awareness Contest (бывший Ocean Awareness Contest)'],
  ['https://www.nyas.org/learning/high-school-research-programs/the-junior-academy/', 'The Junior Academy, New York Academy of Sciences'],
  ['https://news.samsung.com/kz_ru/solve-for-tomorrow-start-2026', 'Samsung Solve for Tomorrow Казахстан — ежегодный конкурс школьных стартапов; на этой странице набор 2026 года (с 1 марта по конец апреля 2026), следующий сезон ожидается весной 2027'],
  ['https://www.stonybrook.edu/garcia/', 'Garcia Summer Scholar Program, Stony Brook University']
];

/* v1.89: курсы (IELTS, SAT, программирование), программы для школьников из Центральной Азии,
   олимпиады CPFED. Добавляются один раз; если админ удалит источник, он не вернётся. */
const WEB_ADDED_V189 = [
  ['https://mastereducation.kz/', 'Курс с постоянным набором, а не ежегодная программа: если на странице не сказано, что набор закрыт, ставь cycle open, deadline Rolling, category Course. Master Education — онлайн-подготовка к SAT и IELTS (Казахстан), платно'],
  ['https://www.toptier.kz/', 'Курс с постоянным набором, а не ежегодная программа: если на странице не сказано, что набор закрыт, ставь cycle open, deadline Rolling, category Course. Top Tier — онлайн-школа подготовки к IELTS (Алматы), платно'],
  ['https://www.manhattanreview.com/almaty-sat-prep-courses', 'Курс с постоянным набором, а не ежегодная программа: если на странице не сказано, что набор закрыт, ставь cycle open, deadline Rolling, category Course. Manhattan Review — курсы подготовки к SAT в Алматы, платно'],
  ['https://knewit.kz/', 'Курс с постоянным набором, а не ежегодная программа: если на странице не сказано, что набор закрыт, ставь cycle open, deadline Rolling, category Course. KnewIT — школа программирования для детей и подростков (Алматы, онлайн)'],
  ['https://technovationchallenge.org/submission-guidelines/', 'Technovation Girls — конкурс мобильных приложений и ИИ для девушек 8–18 лет, открыт для Казахстана; дедлайн подачи проекта на этой странице'],
  ['https://techgirlsglobal.org/apply/eligibility-and-application-2/', 'TechGirls — летняя программа Госдепа США в STEM для девушек 15–17 лет; страны Центральной Азии участвуют; набор обычно ноябрь–январь'],
  ['https://kazakhstan.americancouncils.org/flex-en', 'FLEX — год учёбы в американской школе для школьников Казахстана, бесплатно (American Councils)'],
  ['https://camp.nu.edu.kz/international', 'NU Summer Camp — летний лагерь Назарбаев Университета для 14–18 лет'],
  ['https://issai.nu.edu.kz/?p=63402', 'ISSAI Summer Research Program — летняя исследовательская программа по ИИ в Назарбаев Университете для 9–12 классов'],
  ['https://www.tellurideassociation.org/our-programs/high-school-students/', 'Telluride Association Summer Seminars (TASP) — бесплатные летние семинары для старшеклассников; уточни, принимают ли иностранцев'],
  ['https://cpfed.kz/projects/tournaments/codegirls', 'CPFED CodeGirls — республиканская олимпиада по спортивному программированию для школьниц (Федерация спортивного программирования Казахстана), бесплатно; страница на казахском'],
  ['https://cpfed.kz/projects/tournaments/ioai', 'IOAI — Международная олимпиада по искусственному интеллекту для школьников; CPFED проводит национальный отбор в сборную Казахстана; страница на казахском'],
  ['https://cpfed.kz/projects/training/camps', 'Учебно-тренировочные сборы CPFED по спортивному программированию для школьников; страница на казахском']
];
/* v1.90: ещё школы подготовки к SAT, IELTS и ЕНТ */
const WEB_ADDED_V190 = [
  ['https://weglobal.kz/', 'Курс с постоянным набором, а не ежегодная программа: если на странице не сказано, что набор закрыт, ставь cycle open, deadline Rolling, category Course. WeGlobal — онлайн-подготовка к SAT и IELTS (Казахстан), платно'],
  ['https://smartestprep.com/', 'Курс с постоянным набором, а не ежегодная программа: если на странице не сказано, что набор закрыт, ставь cycle open, deadline Rolling, category Course. Smartestprep (STP Pass) — онлайн-подготовка к NUET, SAT и IELTS, есть бесплатный ИИ-тренажёр SAT; Казахстан'],
  ['https://ielts.smart-school.kz/', 'Курс с постоянным набором, а не ежегодная программа: если на странице не сказано, что набор закрыт, ставь cycle open, deadline Rolling, category Course. Embassy — центр подготовки к IELTS в Алматы (партнёр British Council), платно'],
  ['https://onstudy.kz/', 'Курс с постоянным набором, а не ежегодная программа: если на странице не сказано, что набор закрыт, ставь cycle open, deadline Rolling, category Course. OnStudy — онлайн-курсы подготовки к ЕНТ для 10–11 классов (Казахстан), платно']
];
async function webSeedSources(env) {
  if (!(await env.DB.prepare("select value from meta where key='web_seeded_v190'").first())) {
    const now = nowISO();
    for (const [url, hint] of WEB_ADDED_V190) {
      await env.DB.prepare('insert or ignore into web_sources (url, hint, enabled, added_at) values (?,?,1,?)').bind(url, hint, now).run();
    }
    await env.DB.prepare("insert or replace into meta (key, value) values ('web_seeded_v190', ?)").bind(now).run();
  }
  const added = await env.DB.prepare("select value from meta where key='web_seeded_v189'").first();
  if (!added) {
    const now = nowISO();
    for (const [url, hint] of WEB_ADDED_V189) {
      await env.DB.prepare('insert or ignore into web_sources (url, hint, enabled, added_at) values (?,?,1,?)').bind(url, hint, now).run();
    }
    /* на главной Technovation нет дат — карточка зависала в черновиках; теперь читаем страницу с дедлайном */
    await env.DB.prepare("update web_sources set enabled=0 where url='https://technovationchallenge.org/'").run();
    await env.DB.prepare("insert or replace into meta (key, value) values ('web_seeded_v189', ?)").bind(now).run();
  }
  const done = await env.DB.prepare("select value from meta where key='web_seeded_v1'").first();
  if (done) return;
  const now = nowISO();
  for (const [url, hint] of WEB_DEFAULT_SOURCES) {
    await env.DB.prepare('insert or ignore into web_sources (url, hint, enabled, added_at) values (?,?,1,?)').bind(url, hint, now).run();
  }
  await env.DB.prepare("insert or replace into meta (key, value) values ('web_seeded_v1', ?)").bind(now).run();
}

function webPrompt(site, hint, row, today) {
  return [
    'Ты редактор каталога возможностей для школьников Казахстана (7–12 класс). Сегодня ' + today + '.',
    'Ниже текст официальной страницы ежегодной программы или конкурса' + (hint ? ' (подсказка редакции: ' + hint + ')' : '') + '.',
    'Составь ОДНУ карточку на текущий или ближайший сезон и определи cycle:',
    '"open" — приём заявок идёт сейчас и дедлайн ещё не прошёл; "upcoming" — набор на следующий сезон ещё не открыт или дедлайн ещё не объявлен, но программа ежегодная и продолжается;',
    '"closed" — набор этого сезона закрыт, а про следующий ничего не сказано, или программа отменена/закрыта; "unknown" — по странице не понять.',
    'Пиши ВСЁ на русском, названия программ и организаций оставляй как есть. Факты бери только со страницы, ничего не выдумывай — если факта нет, оставь поле пустым.',
    'deadline: дата YYYY-MM-DD, только если она прямо указана для ТЕКУЩЕГО/БЛИЖАЙШЕГО сезона; "Rolling" — только если прямо сказано про приём в любое время; иначе пусто.',
    'Если дедлайнов несколько (ранний/обычный приём, этапы) — в deadline ближайший ещё НЕ прошедший, остальные перечисли в description. Если ранний прошёл, а обычный впереди — набор open.',
    'Для "upcoming" в description прямо напиши, что набор ещё не открыт и когда его ждать (только если это сказано на странице или в подсказке).',
    'description — 600–1200 символов, абзацами через \\n: что это; кто может участвовать (возраст/класс, могут ли иностранцы); как проходит и даты; что получат участники и сколько стоит (есть ли стипендии); как подать.',
    'Ответь ТОЛЬКО JSON: {"items":[{"title":"до 70 символов","category":"одно из: ' + TG_CATS.join(' | ') + '","cycle":"open | upcoming | closed | unknown",',
    '"sub_tags":["3–6 тегов"],"short_pitch":"до 140 символов","description":"…","format":"Online | Offline | Hybrid","location":"Страна, город или Global",',
    '"eligibility_grade":"например 9-11","eligibility_notes":"","cost":"Free | Paid | Financial Aid","price_details":"","deadline":"",',
    '"event_dates":"","benefits":"","prestige_tier":"масштаб, не престиж: Tier 1 — международный, Tier 2 — республиканский (весь Казахстан), Tier 3 — региональный (город/область); неясно — пусто","apply_url":"официальная ссылка на подачу","organizer":"","extra_details":"",',
    '"confidence":"0–1"}]}',
    row ? '\nТЕКУЩАЯ КАРТОЧКА (обнови по странице): ' + row.title + ' · дедлайн ' + (row.deadline || '—') : '',
    '',
    'СТРАНИЦА (' + site.url + '):',
    site.text
  ].filter((l) => l !== '').join('\n');
}

async function webCheckOne(env, src, today, autopublish) {
  const site = await tgFetchSite(src.url, 14000);
  if (!site || site.text.length < 300) {
    await env.DB.prepare('update web_sources set last_checked=?, last_error=? where url=?')
      .bind(nowISO(), 'страница не открылась или почти пустая (сайт закрыт от ботов)', src.url).run();
    return { url: src.url, error: 'страница не открылась' };
  }
  /* v1.65: даты часто на соседней странице («Deadlines», «Key dates», «Apply») — дочитываем до двух таких страниц того же сайта */
  try {
    const host = new URL(site.url).host;
    const KEY = /deadline|key-?dates|important-?dates|dates|timeline|calendar|admission|how-to-apply|apply|application|eligib|сроки|дедлайн|даты|қабылдау|прием|приём/i;
    const seen = new Set([site.url.replace(/\/$/, '')]);
    const extra = (site.links || [])
      .filter((l) => { try { return new URL(l.href).host === host; } catch (e) { return false; } })
      .filter((l) => KEY.test(l.href + ' ' + l.label) && !/login|signin|sign-in|portal|\.pdf$/i.test(l.href))
      .map((l) => ({ href: l.href.replace(/\/$/, ''), score: (/deadline|dates|сроки|дедлайн|даты/i.test(l.href + ' ' + l.label) ? 2 : 1) }))
      .sort((a, b) => b.score - a.score)
      .filter((l) => (seen.has(l.href) ? false : (seen.add(l.href), true)))
      .slice(0, 2);
    const more = (await Promise.all(extra.map((l) => tgFetchSite(l.href, 5000)))).filter((p) => p && p.text.length > 200);
    more.forEach((p) => { site.text = site.text.slice(0, 9000) + '\n\nСОСЕДНЯЯ СТРАНИЦА (' + p.url + '):\n' + p.text; if (!site.image && p.image) site.image = p.image; site.images = (site.images || []).concat(p.images || []); });
  } catch (e) { /* без соседних страниц */ }
  const row = src.event_id ? await env.DB.prepare('select * from feed_events where id=?').bind(src.event_id).first() : null;
  const r = await tgAi(env, webPrompt(site, src.hint, row, today));
  const parsed = tgParseJson(r.text);
  const it = parsed && Array.isArray(parsed.items) && parsed.items[0];
  if (!it) {
    await env.DB.prepare('update web_sources set last_checked=?, last_error=? where url=?').bind(nowISO(), 'ИИ не разобрал страницу', src.url).run();
    return { url: src.url, error: 'ИИ не разобрал' };
  }
  const f = tgFieldsTiered(it);
  if (!f.title || !f.category) {
    await env.DB.prepare('update web_sources set last_checked=?, last_error=? where url=?').bind(nowISO(), 'нет названия или категории', src.url).run();
    return { url: src.url, error: 'нет категории' };
  }
  let cycle = ['open', 'upcoming', 'closed', 'unknown'].includes(it.cycle) ? it.cycle : 'unknown';
  const dated = /^\d{4}-\d{2}-\d{2}$/.test(f.deadline);
  if (dated && f.deadline < today) { cycle = 'closed'; f.deadline = ''; }
  if (cycle === 'open' && !dated && f.deadline !== 'Rolling') cycle = 'unknown';
  /* v1.95: нового дедлайна нет, а само мероприятие уже прошло */
  if (cycle !== 'open' && !f.deadline && feDatesEnd(f.event_dates) && feDatesEnd(f.event_dates) < today) cycle = 'closed';
  const conf = Number(it.confidence);
  const sure = isNaN(conf) || conf >= 0.6;
  const status = cycle === 'closed' ? 'expired'
    : (cycle === 'open' || cycle === 'upcoming') && sure && autopublish ? 'published' : 'draft';
  const apply = /^https?:\/\//i.test(String(it.apply_url || '')) ? feFixUrl(str(it.apply_url, 400)) : site.url;
  let target = row;
  if (!target) {
    const dup = await feFindDup(env, f.title, apply);
    if (dup && dup.sure) target = await env.DB.prepare('select * from feed_events where id=?').bind(dup.row.id).first();
  }
  let id;
  if (target) {
    id = target.id;
    const sets = []; const args = [];
    Object.keys(f).forEach((k) => { if (k === 'deadline' || (k === 'event_dates' && f.deadline && f.deadline !== (target.deadline || '')) || (f[k] && f[k] !== '[]')) { sets.push(k + '=?'); args.push(f[k]); } });
    if (!target.cover_image) { const c = await siteCover(env, site); if (c) { sets.push('cover_image=?'); args.push(c); } }
    /* опубликованное админом вручную в черновики не прячем; системные статусы обновляем */
    if (!(target.status === 'published' && status === 'draft')) { sets.push('status=?'); args.push(status); }
    sets.push('updated_at=?'); args.push(nowISO()); args.push(id);
    await env.DB.prepare('update feed_events set ' + sets.join(',') + ' where id=?').bind(...args).run();
  } else {
    id = uid('fe');
    const cover = await siteCover(env, site);
    await env.DB.prepare('insert into feed_events (id,title,category,sub_tags,short_pitch,description,format,location,eligibility_grade,eligibility_notes,cost,price_details,deadline,event_dates,benefits,prestige_tier,apply_url,cover_image,status,extra_details,organizer,priority,views,applicants,created_by,created_at,updated_at,source_url,source_channel) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, f.title, f.category, f.sub_tags, f.short_pitch, f.description, f.format, f.location,
        f.eligibility_grade, f.eligibility_notes, f.cost, f.price_details, f.deadline, f.event_dates,
        f.benefits, f.prestige_tier, apply, cover, status, f.extra_details, f.organizer, 0, 0, 0,
        'web-import', nowISO(), nowISO(), src.url, 'web').run();
  }
  await env.DB.prepare('update web_sources set last_checked=?, last_error=?, event_id=?, title=?, last_cycle=? where url=?')
    .bind(nowISO(), '', id, f.title, cycle, src.url).run();
  return { url: src.url, title: f.title, cycle, status };
}

async function webCheck(env, opts) {
  const o = opts || {};
  await webSeedSources(env);
  const autopublish = (await tgSetting(env, 'tg_autopublish', '1')) === '1';
  const today = new Date().toISOString().slice(0, 10);
  const since = new Date(Date.now() - (o.days || 14) * 86400000).toISOString();
  const rows = await env.DB.prepare("select * from web_sources where enabled=1 and (last_checked is null or last_checked < ?) order by coalesce(last_checked,'') asc limit ?")
    .bind(o.force ? '9999' : since, o.n || 3).all();
  const list = rows.results || [];
  const out = await Promise.all(list.map((s) => webCheckOne(env, s, today, autopublish)
    .catch((e) => ({ url: s.url, error: 'ИИ ' + String(e.message || e).slice(0, 80) }))));
  return { checked: out };
}

/* ───────────── v1.64: события Astana Hub и региональных IT-хабов ─────────────
   На astanahub.com свои события публикуют Astana Hub и региональные хабы (Атырау, Жамбыл,
   СКО, Павлодар, Семей, Мангистау, Улытау, Костанай…). Список берём из официальной карты
   сайта (sitemap-core_event.xml, её указывает robots.txt), страницы событий /ru/event/ разрешены.
   Чтобы не тратить ИИ на бизнес-митапы, сначала отбираем по адресу (хакатон, олимпиада,
   школьники, буткемп…), затем ИИ решает, подходит ли событие школьникам. */
const HUB_SITEMAP = 'https://astanahub.com/sitemap-core_event.xml';
const HUB_RULES_SINCE = '2026-12-17T00:00:00';
const HUB_KW = /hack|khakaton|datathon|ideathon|game-?jam|olimp|olymp|shkol|oqush|konkurs|contest|chempionat|turnir|kubok|cup-|kids|deti|detsk|student|junior|teen|camp|lager|kurs|intensiv|bootcamp|challenge|competition|letn|zimn|robot|stem|molodezh|jas-|jasup|ucheni|nis-|champion|chempion|coding|robot|debat|jam|sprint|ideathon|cyber|kiber|akadem|academ|shkola|school|maraf|master-klass|praktikum|kruzhok|klub|club/i;

async function hubCandidates(env, n) {
  const res = await fetch(HUB_SITEMAP, { headers: { 'user-agent': TG_UA }, signal: tgTimeout(15000) });
  if (!res.ok) throw new Error('карта сайта: HTTP ' + res.status);
  const xml = await res.text();
  const since = new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10);
  const all = [];
  const re = /<url>([\s\S]*?)<\/url>/g;
  let m;
  while ((m = re.exec(xml))) {
    const loc = (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1] || '';
    const mod = (m[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || '';
    if (!/^https:\/\/astanahub\.com\/ru\/event\/[^/]+\/$/.test(loc)) continue;
    if (mod && mod.slice(0, 10) < since) continue;
    if (!HUB_KW.test(loc.split('/event/')[1])) continue;
    all.push({ url: loc, mod });
  }
  all.sort((a, b) => (b.mod > a.mod ? 1 : -1));
  const out = [];
  for (const c of all) {
    if (out.length >= n) break;
    /* v1.85: отсеянное по старым правилам (до HUB_RULES_SINCE) один раз проверяем заново */
    const seen = await env.DB.prepare("select 1 from hub_seen where url=? and not (verdict='skip' and created_at < ?)").bind(c.url, HUB_RULES_SINCE).first();
    if (!seen) out.push(c);
  }
  return { list: out, total: all.length };
}

async function hubHandle(env, c, today, autopublish) {
  const mark = (verdict, reason, ids) => env.DB.prepare('insert or replace into hub_seen (url, verdict, event_id, reason, created_at) values (?,?,?,?,?)')
    .bind(c.url, verdict, (ids || []).join(','), String(reason || '').slice(0, 300), nowISO()).run();
  const site = await tgFetchSite(c.url, 60000);
  if (!site) { await mark('error', 'страница не открылась'); return { verdict: 'error' }; }
  let text = site.text;
  const end = text.indexOf('Сообщить об ошибке');
  if (end > 0) text = text.slice(0, end);
  text = text.slice(-3200);
  const prompt = tgPrompt({ text, date: c.mod }, 'astanahub', today, [], false)
    .replace(/Ниже пост из Telegram-канала @astanahub и, если есть, текст страниц по ссылкам из поста\./,
      'Ниже страница события с сайта Astana Hub (там публикуют события Astana Hub и региональные IT-хабы Казахстана).')
    /* v1.85: раньше брали, только если школьники названы прямо, и почти все хакатоны хабов отсеивались.
       Теперь берём всё, где участвуют сами (хакатон, конкурс, олимпиада, турнир, буткемп, интенсив), если школьникам
       не закрыт вход; лекции и митапы для бизнеса по-прежнему пропускаем. */
    + '\nДля этой страницы: подходит, если школьникам 14–18 лет участвовать не запрещено (открыто для всех, для молодёжи, для школьников, школьников и студентов, или возраст не указан) и это то, где участник сам что-то делает или учится: хакатон, конкурс, олимпиада, чемпионат, турнир, буткемп, курс, интенсив, школа, академия, марафон, кружок, лагерь, мастер-класс с практикой. Пропусти всё для взрослых: акселераторы и инкубаторы, питчи перед инвесторами, демо-дни, нетворкинг, бизнес-завтраки, митапы, лекции, вебинары и конференции для специалистов, предпринимателей, компаний, госорганов или педагогов, а также события только 18+ или только для студентов вузов и сотрудников. Если школьники прямо не названы, в eligibility_notes напиши ограничения по возрасту так, как они указаны на странице.'
    + '\nЕсли отдельного дедлайна регистрации нет — deadline = дата начала события. location — «Казахстан, <город из поля Регион>», для онлайн — «Онлайн».';
  const r = await tgAi(env, prompt);
  const parsed = tgParseJson(r.text);
  const items = parsed && Array.isArray(parsed.items) ? parsed.items.slice(0, 3) : null;
  if (!items) { await mark('error', 'ИИ вернул не JSON'); return { verdict: 'error' }; }
  if (!items.length) { await mark('skip', parsed.skip_reason || 'не для школьников'); return { verdict: 'skip' }; }
  const ids = []; let pub = 0, drafts = 0, dups = 0; const reasons = [];
  for (const it of items) {
    const f = tgFieldsTiered(it);
    if (!f.title || !f.category) continue;
    if (/^\d{4}-\d{2}-\d{2}$/.test(f.deadline) && f.deadline < today) { reasons.push('уже прошло'); continue; }
    const apply = /^https?:\/\//i.test(String(it.apply_url || '')) && !/^https?:\/\/t\.me\//i.test(it.apply_url) ? feFixUrl(str(it.apply_url, 400)) : c.url;
    const dup = await feFindDup(env, f.title, apply);
    const renew = !!(dup && dup.sure && feCanRenew(dup.row, f, today));
    if (dup && dup.sure && !renew) { dups++; ids.push('dup:' + dup.row.id); continue; }
    const cover = renew && dup.row.cover_image ? '' : await siteCover(env, site);
    const conf = Number(it.confidence);
    const publish = autopublish && (isNaN(conf) || conf >= 0.6) && /^\d{4}-\d{2}-\d{2}$/.test(f.deadline) && !(dup && !dup.sure);
    if (renew) {
      await feRenew(env, dup.row, f, { apply, cover, status: publish ? 'published' : 'draft', sourceUrl: c.url, channel: 'astanahub' });
      ids.push(dup.row.id);
      if (publish) pub++; else drafts++;
      continue;
    }
    const id = uid('fe');
    await env.DB.prepare('insert into feed_events (id,title,category,sub_tags,short_pitch,description,format,location,eligibility_grade,eligibility_notes,cost,price_details,deadline,event_dates,benefits,prestige_tier,apply_url,cover_image,status,extra_details,organizer,priority,views,applicants,created_by,created_at,updated_at,source_url,source_channel) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, f.title, f.category, f.sub_tags, f.short_pitch, f.description, f.format, f.location,
        f.eligibility_grade, f.eligibility_notes, f.cost, f.price_details, f.deadline, f.event_dates,
        f.benefits, f.prestige_tier, apply, cover, publish ? 'published' : 'draft', f.extra_details,
        f.organizer, 0, 0, 0, 'hub-import', nowISO(), nowISO(), c.url, 'astanahub').run();
    ids.push(id);
    if (publish) pub++; else drafts++;
  }
  const verdict = pub ? 'published' : drafts ? 'draft' : dups ? 'dup' : 'skip';
  await mark(verdict, ids.length ? '' : (reasons.join('; ') || 'нет подходящих'), ids);
  return { verdict, pub, drafts, dups };
}

async function hubImport(env, opts) {
  const o = opts || {};
  const autopublish = (await tgSetting(env, 'tg_autopublish', '1')) === '1';
  const today = new Date().toISOString().slice(0, 10);
  const { list, total } = await hubCandidates(env, o.n || 4);
  const out = { candidates: total, checked: 0, published: 0, drafts: 0, skipped: 0, dups: 0, errors: [] };
  for (let i = 0; i < list.length; i += 3) {
    const chunk = list.slice(i, i + 3);
    const res = await Promise.all(chunk.map((c) => hubHandle(env, c, today, autopublish)
      .catch((e) => ({ aiError: String(e.message || e).slice(0, 100) }))));
    res.forEach((r) => {
      if (r.aiError) { out.errors.push(r.aiError); return; }   /* не помечено — разберём в следующий раз */
      out.checked++;
      out.published += r.pub || 0; out.drafts += r.drafts || 0; out.dups += r.dups || 0;
      if (r.verdict === 'skip' || r.verdict === 'error') out.skipped++;
    });
  }
  return out;
}

/* «Дополнить с сайта»: перечитать страницу организатора и переписать карточку */
/* ═══ v1.71: ссылка ведёт не к организатору (агрегатор вроде jasa.dev, соцсеть) — ищем официальный сайт ═══
   Признак — сама страница: на ней нет названия программы. Адрес предлагает ИИ, но принимаем его, только если
   сайт открылся и на нём есть название — выдуманная ссылка проверку не пройдёт. */
const FE_STOP = /^(the|and|for|with|from|of|program|programme|summer|winter|school|students?|online|edition|annual|для|программа|летняя|зимняя|школа|онлайн)$/i;
function feTitleWords(title) {
  const s = String(title || '').toLowerCase().replace(/ё/g, 'е').replace(/(19|20)\d{2}/g, ' ');
  const all = s.split(/[^a-zа-яәіңғүұқөһ0-9]+/).filter((w) => w.length >= 3 && !FE_STOP.test(w));
  const lat = all.filter((w) => /^[a-z0-9]+$/.test(w) && /[a-z]/.test(w));
  return lat.length ? lat : all;
}
function fePageHasTitle(title, text) {
  const words = feTitleWords(title);
  if (!words.length) return true;
  const t = String(text || '').toLowerCase().replace(/ё/g, 'е');
  const hit = words.filter((w) => t.includes(w)).length;
  return hit / words.length >= 0.6;
}
async function feOfficialFind(env, row) {
  const prompt = 'Найди официальный сайт программы/мероприятия для школьников.\n' +
    'Название: ' + row.title + '\nОрганизатор: ' + (row.organizer || '') + '\nОписание: ' + String(row.description || '').slice(0, 500) + '\n' +
    'Ответь только JSON: {"url":"https://..."} — адрес страницы этой программы на сайте самого организатора ' +
    '(не агрегатор, не соцсети, не Telegram). Если не уверен в адресе — {"url":""}. Не выдумывай.';
  let url = '';
  try { const r = await tgAi(env, prompt); const j = tgParseJson(r.text); url = j && typeof j.url === 'string' ? j.url.trim() : ''; } catch (e) { return ''; }
  if (!/^https?:\/\/[^/\s]+\.[a-z]{2,}/i.test(url) || tgSkipLink(url)) return '';
  try { if (row.apply_url && new URL(url).host.replace(/^www\./, '') === new URL(row.apply_url).host.replace(/^www\./, '')) return ''; } catch (e) { return ''; }
  const site = await tgFetchSite(url, 6000);
  if (!site || !fePageHasTitle(row.title, site.text)) return '';
  return site.url || url;
}
const FE_AGGR = ['jasa.dev'];
/* агрегатор: один и тот же сайт — ссылка у трёх и больше разных мероприятий (сайт организатора с одной программой не трогаем) */
async function feAggregatorHost(env, link) {
  let host = '';
  try { host = new URL(link).host.replace(/^www\./, '').toLowerCase(); } catch (e) { return false; }
  if (FE_AGGR.includes(host)) return true;
  const rows = (await env.DB.prepare("select title from feed_events where lower(apply_url) like ? and status in ('published','draft','expired','duplicate') limit 60").bind('%://%' + host + '/%').all()).results || [];
  const keys = [];
  for (const r of rows) if (!keys.some((k) => feSameTitle(k, r.title))) keys.push(r.title);
  return keys.length >= 3;
}
async function feOfficialFix(env, n) {
  const rows = (await env.DB.prepare("select * from feed_events where status in ('published','draft') and coalesce(org_id,'')='' and official_checked is null and created_by in ('tg-import','hub-import') order by status='published' desc, created_at desc limit ?").bind(n || 3).all()).results || [];
  let fixed = 0;
  for (const row of rows) {
    await env.DB.prepare('update feed_events set official_checked=? where id=?').bind(nowISO(), row.id).run();
    const link = String(row.apply_url || '');
    let need = false;
    if (!/^https?:\/\//i.test(link) || tgSkipLink(link)) need = true;
    else if (await feAggregatorHost(env, link)) {
      let known = false;
      try { known = FE_AGGR.includes(new URL(link).host.replace(/^www\./, '').toLowerCase()); } catch (e) { /* битая ссылка */ }
      const site = known ? null : await tgFetchSite(link, 6000);
      need = known || (!!site && !fePageHasTitle(row.title, site.text));
    }
    if (!need) continue;
    const off = await feOfficialFind(env, row);
    if (!off) continue;
    await env.DB.prepare('update feed_events set apply_url=?, cover_tried=null, updated_at=? where id=?').bind(off, nowISO(), row.id).run();
    try { await feEnrich(env, Object.assign({}, row, { apply_url: off })); } catch (e) { /* ссылка уже исправлена — детали дополнит следующий проход */ }
    fixed++;
  }
  return fixed;
}

async function feEnrich(env, row) {
  const site = await tgFetchSite(row.apply_url);
  if (!site || site.text.length < 200) return { ok: false, error: 'Сайт организатора не открылся или пустой — поправьте ссылку на подачу' };
  const card = ['Название: ' + row.title, 'Категория: ' + row.category, 'Кратко: ' + (row.short_pitch || ''),
    'Описание: ' + (row.description || ''), 'Дедлайн: ' + (row.deadline || ''), 'Организатор: ' + (row.organizer || ''),
    'Ссылка: ' + row.apply_url].join('\n');
  const today = new Date().toISOString().slice(0, 10);
  const r = await tgAi(env, tgPrompt({ text: card }, row.source_channel || '', today, [site], true));
  const parsed = tgParseJson(r.text);
  const it = parsed && Array.isArray(parsed.items) && parsed.items[0];
  if (!it) return { ok: false, error: 'ИИ не смог разобрать страницу' };
  const f = tgFieldsTiered(it);
  const sets = []; const args = [];
  Object.keys(f).forEach((k) => {
    if (!f[k] || f[k] === '[]') return;
    sets.push(k + '=?'); args.push(f[k]);
  });
  if (!row.cover_image) {
    const cover = await siteCover(env, site);
    if (cover) { sets.push('cover_image=?'); args.push(cover); }
  }
  sets.push('updated_at=?'); args.push(nowISO());
  args.push(row.id);
  await env.DB.prepare('update feed_events set ' + sets.join(',') + ' where id=?').bind(...args).run();
  return { ok: true };
}

async function pushDigest(env, opts) {
  const only = opts && opts.userId;
  const rows = only
    ? await env.DB.prepare('select * from push_subs where user_id=?').bind(only).all()
    : await env.DB.prepare('select * from push_subs limit 500').all();
  const subs = rows.results || [];
  if (!subs.length) return { ok: true, sent: 0 };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const until = new Date(today.getTime() + 2 * 86400000);
  let sent = 0;
  for (const sub of subs) {
    const slots = await env.DB.prepare(
      'select * from org_slots where student_id=? and done=0 order by date limit 60').bind(sub.user_id).all();
    const soon = (slots.results || []).filter((s) => {
      const d = new Date(String(s.date).slice(0, 10) + 'T00:00:00');
      return d >= today && d <= until;
    });
    if (!soon.length) continue;
    const first = soon[0];
    const payload = JSON.stringify({
      title: 'Knock knock · ' + (soon.length === 1 ? 'скоро: ' + first.title : soon.length + ' ' + (soon.length < 5 ? 'события' : 'событий') + ' в ближайшие 2 дня'),
      body: soon.length === 1
        ? 'Срок — ' + String(first.date).slice(0, 10).split('-').reverse().join('.') + (first.importance === 'high' ? ' · важное' : '')
        : 'Ближайшее: ' + first.title + ' · ' + first.date,
      url: './#/roadmap'
    });
    const r = await sendPush(env, sub, payload);
    if (r.ok) sent += 1;
  }
  return { ok: true, sent };
}

/* ───────────────────────── системные промты для ИИ ───────────────────────── */

/* ИИ: клиент присылает только ключ шаблона, сырой промпт не принимается.
   digest — сводка для админки, остальным ролям недоступна. */
const AI_DAILY_LIMIT = 50;
const AI_PROMPT_KEYS = ['plan', 'why', 'digest'];
const AI_ADMIN_ONLY_KEYS = ['digest'];
const AI_VAR_MAX = 2000;

/* +1 к счётчику пользователя за сегодня (UTC). true — лимит ещё не превышен. */
async function aiQuotaTake(env, userId) {
  const day = nowISO().slice(0, 10);
  const row = await env.DB.prepare(
    `insert into ai_usage (user_id, day, count) values (?, ?, 1)
     on conflict (user_id, day) do update set count = count + 1
     returning count`
  ).bind(userId, day).first();
  return !!row && row.count <= AI_DAILY_LIMIT;
}
const aiLimitResponse = (origin) => json({
  ok: false, error: 'Дневной лимит запросов к ИИ исчерпан (' + AI_DAILY_LIMIT + '). Попробуйте завтра.'
}, 429, origin);

const DEFAULT_PROMPTS = [
  {
    key: 'plan',
    title: 'План развития ученика',
    where: 'Роадмап → кнопка «Собрать план»',
    template: `Ты помогаешь школьнику составить план достижения цели.
Цель ученика: {{goal}}.
Класс: {{grade}}. Навыки: {{skills}}. Интересы: {{interests}}.
Составь ровно 5 конкретных шагов на пути к цели.
Каждый шаг — одна строка, до 60 символов, с глаголом действия, без нумерации.
Последняя строка — про ближайший месяц.`
  },
  {
    key: 'why',
    title: 'Почему событие подходит',
    where: 'Карточка события → «Почему это тебе»',
    template: `Ты честный помощник школьника. Обращайся на «ты».
Событие: {{event}}. Описание: {{description}}. Теги: {{tags}}.
Ученик: {{grade}}, навыки {{skills}}, интересы {{interests}}.
В 1–2 коротких предложениях скажи, насколько событие подходит именно ему. Связывай с навыком или интересом, только если связь прямая и очевидная по теме (Python — с программированием, а не с экономикой). Если прямой связи нет, так и скажи и назови, кому и чем событие полезно, — не притягивай интересы. Если класс не подходит под условия — скажи об этом. Простой текст без markdown: без звёздочек, решёток и списков.`
  },
  {
    key: 'digest',
    title: 'Сводка для администратора',
    where: 'Админка → Обзор → кнопка «ИИ-сводка»',
    template: `Ты аналитик школьной платформы.
Данные: {{stats}}.
Напиши короткую сводку: что происходит в школе и на что стоит обратить внимание.
3 предложения, по-русски, без списков.`
  }
];

/* ───────────────────────── инициализация ───────────────────────── */

let ready = false;

async function ensureReady(env) {
  if (ready) return;

  await env.DB.batch(TABLES.map((q) => env.DB.prepare(q)));

  const uniqTables = Array.from(new Set(COLUMNS.map(([t]) => t)));
  const infos = await env.DB.batch(uniqTables.map((t) => env.DB.prepare(`pragma table_info(${t})`)));
  const tableCols = {};
  uniqTables.forEach((t, idx) => {
    tableCols[t] = new Set(((infos[idx] && infos[idx].results) || []).map((c) => c.name));
  });
  const alters = [];
  for (const [table, column, type] of COLUMNS) {
    if (!tableCols[table] || !tableCols[table].has(column)) {
      alters.push(env.DB.prepare(`alter table ${table} add column ${column} ${type}`));
      if (tableCols[table]) tableCols[table].add(column);
    }
  }
  if (alters.length) await env.DB.batch(alters);

  await ensureRoot(env);
  await seedPrompts(env);

  const row = await env.DB.prepare('select count(*) as c from feed_events').first();
  /* v1.61: после «Удалить старые мероприятия» демо-ленту больше не досеиваем */
  const cleared = await env.DB.prepare("select value from meta where key='feed_demo_cleared'").first();
  if ((!row || row.c === 0) && !cleared) await seedDemo(env);
  await backfillLinks(env);
  await seedPlanDemo(env);
  await normalizeMentorsAndTeams(env);
  await backfillCreatedByOrg(env);
  await backfillUsernames(env);
  await backfillReadMarks(env);
  await fixTgRolling(env);
  /* v1.95: карточки со ссылкой на чужую подборку проверим на официальный сайт ещё раз */
  try {
    const af = await env.DB.prepare("select value from meta where key='aggr_recheck_v195'").first();
    if (!af) {
      await env.DB.prepare("update feed_events set official_checked=null where apply_url like '%jasa.dev/%'").run();
      await env.DB.prepare("insert or replace into meta (key,value) values ('aggr_recheck_v195','1')").run();
    }
  } catch (e) { /* проверим в другой раз */ }
  /* v1.70: уровень по фактам из текста — пересчитать у существующих */
  try {
    const rt = await env.DB.prepare("select value from meta where key='tier_facts_v170'").first();
    if (!rt) {
      const all = (await env.DB.prepare("select id, title, short_pitch, description, eligibility_notes, benefits, location, prestige_tier from feed_events where status in ('published','draft','expired')").all()).results || [];
      for (const r of all) {
        const t = feTierFromFacts(r, r.prestige_tier);
        if (t && t !== r.prestige_tier) await env.DB.prepare('update feed_events set prestige_tier=? where id=?').bind(t, r.id).run();
      }
      /* обложки без картинки — поискать ещё раз по новым правилам (тяжёлые картинки, CSS-шапки) */
      await env.DB.prepare("update feed_events set cover_tried=null where status='published' and coalesce(cover_image,'')=''").run();
      await env.DB.prepare("insert or replace into meta (key, value) values ('tier_facts_v170', ?)").bind(nowISO()).run();
    }
  } catch (e) { /* не критично */ }
  /* v1.67: обложки сайтов программ выбирались по старому правилу (могло попасть фото человека) — перевыбрать */
  try {
    const rc = await env.DB.prepare("select value from meta where key='cover_recheck_v167'").first();
    if (!rc) {
      const olds = (await env.DB.prepare("select id, cover_image from feed_events where created_by='web-import' and coalesce(cover_image,'')!=''").all()).results || [];
      for (const o of olds) await tgDropImage(env, o.cover_image);
      await env.DB.prepare("update feed_events set cover_image=null, cover_tried=null where created_by='web-import'").run();
      await env.DB.prepare('update web_sources set last_checked=null').run();
      await env.DB.prepare("insert or replace into meta (key, value) values ('cover_recheck_v167', ?)").bind(nowISO()).run();
    }
  } catch (e) { /* не критично */ }
  /* v1.65: сайты программ теперь дочитывают страницы с датами и берут баннер — один раз перепроверяем все */
  try {
    const rc = await env.DB.prepare("select value from meta where key='web_recheck_v165'").first();
    if (!rc) {
      await env.DB.prepare('update web_sources set last_checked=null').run();
      await env.DB.prepare("insert or replace into meta (key, value) values ('web_recheck_v165', ?)").bind(nowISO()).run();
    }
  } catch (e) { /* таблицы ещё нет — проверятся и так */ }

  ready = true;
}

/* Однократно: всё, что было до появления счётчиков, считаем прочитанным
   (иначе у всех разом всплыли бы сотни «непрочитанных»). */
async function backfillReadMarks(env) {
  try {
    const done = await env.DB.prepare("select value from meta where key='read_marks_backfill'").first();
    if (done) return;
    await env.DB.prepare('update chat_members set last_read_at=? where last_read_at is null').bind(nowISO()).run();
    await env.DB.prepare("insert or replace into meta (key,value) values ('read_marks_backfill',?)").bind(nowISO()).run();
  } catch (e) { console.error('read marks backfill', e && e.message); }
}

/* Однократно: юзернейм = логин (если он годится как @имя и свободен). */
async function backfillUsernames(env) {
  try {
    await env.DB.prepare('create unique index if not exists idx_users_username on users(username)').run();
    const done = await env.DB.prepare("select value from meta where key='username_backfill'").first();
    if (done) return;
    const rows = await env.DB.prepare(
      `select l.user_id, l.login from user_logins l join users u on u.id=l.user_id
        where u.username is null order by length(l.login), l.created_at`
    ).all();
    const taken = new Set(((await env.DB.prepare('select username from users where username is not null').all()).results || [])
      .map((r) => r.username));
    const pick = {};
    for (const r of rows.results || []) {
      const n = normUsername(r.login);
      if (pick[r.user_id] || !USERNAME_RE.test(n) || USERNAME_RESERVED.has(n) || taken.has(n)) continue;
      pick[r.user_id] = n; taken.add(n);
    }
    const stmts = Object.keys(pick).map((id) => env.DB.prepare('update users set username=? where id=? and username is null').bind(pick[id], id));
    for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50));
    await env.DB.prepare("insert or replace into meta (key,value) values ('username_backfill',?)").bind(nowISO()).run();
  } catch (e) { console.error('username backfill', e && e.message); }
}

/* Аудит 1.5: однократно проставить created_by_org_id аккаунтам, которые организация
   создала до появления флага. Источник — журнал аудита (action org.user.create). */
async function backfillCreatedByOrg(env) {
  try {
    const done = await env.DB.prepare("select value from meta where key='created_by_org_backfill'").first();
    if (done) return;
    await env.DB.prepare(
      `update users set created_by_org_id = org_id
        where created_by_org_id is null and org_id is not null
          and id in (select target from audit_log where action='org.user.create')`
    ).run();
    await env.DB.prepare("insert or replace into meta (key,value) values ('created_by_org_backfill',?)").bind(nowISO()).run();
  } catch (e) { /* не критично: без флага сброс пароля организацией просто недоступен */ }
}

/* Может ли текущий пользователь менять пароль target от имени организации org. */
const orgMayResetPassword = (me, target, org) =>
  me.role === 'admin' || me.role === 'root' ||
  (!!org && !!target.created_by_org_id && target.created_by_org_id === org.id);

async function normalizeMentorsAndTeams(env) {
  try {
    await env.DB.prepare("update users set role='org' where org_role='mentor' and role='student'").run();
  } catch (e) { /* ignore */ }
  try {
    const emptyTeams = await env.DB.prepare("select id from teams where invite_code is null or invite_code=''").all();
    for (const t of (emptyTeams.results || [])) {
      const code = (await sha256('kk_inv_' + t.id)).slice(0, 12);
      await env.DB.prepare('update teams set invite_code=? where id=?').bind(code, t.id).run();
    }
  } catch (e) { /* ignore */ }
  try {
    const org = await env.DB.prepare('select * from organizations order by created_at limit 1').first();
    if (org) {
      const mCount = await env.DB.prepare("select count(*) as c from users where org_id=? and org_role='mentor'").bind(org.id).first();
      if (!mCount || mCount.c === 0) {
        const salt = newSalt();
        const hash = await hashPassword('demo2026', salt);
        const demoMentors = [
          { id: 'u_kk_daniyar', name: 'Данияр Касымов', email: 'daniyar@agency.ru', color: 'mint', tags: ['сша'] },
          { id: 'u_kk_madina', name: 'Мадина Омарова', email: 'madina@agency.ru', color: 'sky', tags: ['италия'] }
        ];
        for (const dm of demoMentors) {
          await env.DB.prepare(
            `insert or ignore into users (id,name,email,pass_hash,salt,role,org_id,org_role,school,city,color,created_at)
             values (?,?,?,?,?,'org',?,'mentor',?,?,?,?)`
          ).bind(dm.id, dm.name, dm.email, hash, salt, org.id, org.name, org.city || 'Москва', dm.color, nowISO()).run();
          await env.DB.prepare('insert or replace into user_logins (login,user_id,created_at) values (?,?,?)')
            .bind(dm.email, dm.id, nowISO()).run();
          await env.DB.prepare(
            `insert or ignore into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
             values (?,null,?,'','','','','','','','','','plan',?)`
          ).bind(dm.id, JSON.stringify(dm.tags), nowISO()).run();
        }
        await env.DB.prepare("update org_students set mentor_id='u_kk_daniyar' where user_id in ('u_kk_aliya','u_kk_timura','u_kk_sanzhar')").run();
        await env.DB.prepare("update org_students set mentor_id='u_kk_madina' where user_id in ('u_kk_aruzhan','u_kk_erlan')").run();
      }
    }
  } catch (e) { /* ignore */ }
}

async function ensureRoot(env) {
  let salt = ROOT_SALT;
  let hash = ROOT_HASH;
  if (env.ROOT_PASSWORD) {
    salt = 'env' + ROOT_SALT.slice(0, 24);
    hash = await hashPassword(String(env.ROOT_PASSWORD), salt);
  }

  const existing = await env.DB.prepare('select * from users where id=?').bind(ROOT_ID).first();
  if (!existing) {
    await env.DB.prepare(
      `insert into users (id,name,email,pass_hash,salt,role,school,city,color,position,created_at)
       values (?,?,?,?,?,'root',?,?,?,?,?)`
    ).bind(ROOT_ID, 'Владелец школы', 'owner@school.ru', hash, salt, 'Школа №1520', 'Москва',
      'lavender', 'Владелец системы', nowISO()).run();
  } else {
    // секрет и повышение роли — независимые проверки, иначе одно блокирует другое
    if (env.ROOT_PASSWORD) {
      await env.DB.prepare('update users set pass_hash=?, salt=? where id=?').bind(hash, salt, ROOT_ID).run();
    }
    if (existing.role !== 'root') {
      await env.DB.prepare("update users set role='root' where id=?").bind(ROOT_ID).run();
    }
    // техническое «Root» в интерфейсе выглядит как отладка — даём человеческое имя
    if (!existing.name || /^root$/i.test(String(existing.name).trim())) {
      await env.DB.prepare("update users set name='Владелец школы' where id=?").bind(ROOT_ID).run();
    }
    if (/^root@/i.test(String(existing.email || ''))) {
      await env.DB.prepare("update users set email='owner@school.ru' where id=?").bind(ROOT_ID).run();
    }
  }

  for (const login of ROOT_LOGINS.concat(['root@school.ru'])) {
    await env.DB.prepare('insert or replace into user_logins (login,user_id,created_at) values (?,?,?)')
      .bind(login, ROOT_ID, nowISO()).run();
  }
}

/* ───────────────────────── демо-данные ───────────────────────── */

/* Демо-события из старых баз получают ссылку на сайт мероприятия. */
async function backfillLinks(env) {
  const missing = await env.DB.prepare("select count(*) as c from feed_events where apply_url is null or apply_url=''").first();
  if (!missing || !missing.c) return;
  const s = buildSeed(Date.now());
  for (const ev of s.events) {
    if (!ev.link) continue;
    await env.DB.prepare("update feed_events set apply_url=? where id=? and (apply_url is null or apply_url='')")
      .bind(ev.link, ev.id).run();
  }
}

async function seedPrompts(env) {
  for (const pr of DEFAULT_PROMPTS) {
    await env.DB.prepare(
      'insert or ignore into ai_prompts (key,title,where_used,template,updated_at) values (?,?,?,?,?)'
    ).bind(pr.key, pr.title, pr.where, pr.template, nowISO()).run();
  }
  /* v1.86: старый шаблон «почему подходит» заставлял модель притягивать любые интересы.
     Меняем, только если админ его не правил (текст совпадает со старым). */
  for (const up of PROMPT_UPGRADES) {
    const to = (DEFAULT_PROMPTS.find((x) => x.key === up.key) || {}).template;
    if (to) await env.DB.prepare('update ai_prompts set template=?, updated_at=? where key=? and template=?').bind(to, nowISO(), up.key, up.from).run();
  }
}
const PROMPT_UPGRADES = [{ key: 'why', from: "Ты карьерный помощник школьника.\nСобытие: {{event}}. Описание: {{description}}. Теги: {{tags}}.\nУченик: {{grade}}, навыки {{skills}}, интересы {{interests}}.\nОбъясни в 1–2 предложениях, почему это событие ему подходит. Без воды и общих слов. Простой текст без markdown: без звёздочек, решёток и списков." }];

async function seedDemo(env) {
  const s = buildSeed(Date.now());
  const st = [];

  for (const u of s.users) {
    const login = String(u.email || '').toLowerCase();
    if (!login) {
      st.push(env.DB.prepare(
        `insert or ignore into users (id,name,role,grade,school,city,color,skills,interests,admin_tags,admin_note,created_at)
         values (?,?,?,?,?,?,?,?,?,?,?,?)`
      ).bind(u.id, u.name, u.role || 'student', u.grade || null, u.school || null,
        u.city || null, u.color || 'sky', K(u.skills || []), K(u.interests || []),
        '["бот","сид"]', 'Системный демо-аккаунт (seedDemo)', nowISO()));
      continue;
    }
    const dup = await env.DB.prepare('select id from users where email=?').bind(login).first();
    if (dup) continue;

    const salt = newSalt();
    // пароли в сиде не храним (он попадает в клиентский бандл). Демо-ученики входят
    // с паролем 'demo', как раньше; демо-админу admin@school.ru — случайный пароль
    const pass = u.id === 'u_admin' ? hex(crypto.getRandomValues(new Uint8Array(16))) : 'demo';
    const hash = await hashPassword(pass, salt);
    const id = u.id === 'u_admin' ? 'u_admin_demo' : u.id;

    st.push(env.DB.prepare(
      `insert or ignore into users (id,name,email,pass_hash,salt,role,grade,school,city,color,position,rating,skills,interests,admin_tags,admin_note,created_at)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(id, u.name, login, hash, salt, u.role === 'admin' ? 'admin' : 'student',
      u.grade || null, u.school || null, u.city || null, u.color || 'sky',
      u.position || null, u.rating || 0, K(u.skills || []), K(u.interests || []),
      '["бот","сид"]', 'Системный демо-аккаунт (seedDemo)', nowISO()));

    st.push(env.DB.prepare('insert or replace into user_logins (login,user_id,created_at) values (?,?,?)')
      .bind(login, id, nowISO()));
  }

  /* сид пишет в единую таблицу feed_events (v1.25) */
  s.events.forEach((e, i) => {
    const f = legacyToFeed(Object.assign({}, e, { priority: Math.max(0, 10 - i) }));
    st.push(env.DB.prepare(
      `insert or ignore into feed_events (id,title,category,sub_tags,short_pitch,description,format,
        location,eligibility_grade,cost,deadline,apply_url,cover_image,status,organizer,priority,
        views,applicants,created_at,updated_at) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(e.id, f.title, f.category, JSON.stringify(f.subTags), f.shortPitch, f.description,
      f.format, f.location, f.eligibilityGrade, f.cost, f.deadline, f.applyUrl, f.coverImage,
      f.status, f.organizer, f.priority, f.views, f.applicants, nowISO(), nowISO()));
  });

  s.posts.forEach((p) => st.push(env.DB.prepare(
    `insert or ignore into posts (id,author_id,text,tag,status,likes,created_at) values (?,?,?,?,?,?,?)`
  ).bind(p.id, p.authorId, p.text, p.tag || '', p.status || 'published', p.likes || 0, p.createdAt)));

  s.teams.forEach((t) => {
    st.push(env.DB.prepare(
      `insert or ignore into teams (id,title,description,type,spots_open,lead_id,tags,status,created_at)
       values (?,?,?,?,?,?,?,?,?)`
    ).bind(t.id, t.title, t.description || '', t.type || '', t.spotsOpen || 1, t.leadId,
      K(t.tags || []), t.status || 'open', t.createdAt));
    (t.members || []).forEach((m) => st.push(env.DB.prepare(
      'insert or ignore into team_members (team_id,user_id,created_at) values (?,?,?)'
    ).bind(t.id, m, nowISO())));
  });

  s.chats.forEach((c) => {
    st.push(env.DB.prepare("insert or ignore into chats (id,title,kind,unread,last_at) values (?,?,'group',?,?)")
      .bind(c.id, c.title, c.unread || 0, c.lastAt));
    (c.memberIds || []).forEach((m) => st.push(env.DB.prepare(
      'insert or ignore into chat_members (chat_id,user_id) values (?,?)'
    ).bind(c.id, m)));
    (c.messages || []).forEach((m) => st.push(env.DB.prepare(
      'insert or ignore into messages (id,chat_id,author_id,text,created_at) values (?,?,?,?,?)'
    ).bind(m.id, c.id, m.authorId, m.text, m.at)));
  });

  s.goals.forEach((g) => st.push(env.DB.prepare(
    'insert or ignore into goals (id,user_id,title,created_at) values (?,?,?,?)'
  ).bind(g.id, g.userId, g.title, g.createdAt)));

  s.tasks.forEach((t) => st.push(env.DB.prepare(
    'insert or ignore into tasks (id,goal_id,user_id,title,date_label,status) values (?,?,?,?,?,?)'
  ).bind(t.id, t.goalId, t.userId, t.title, t.dateLabel || '', t.status || 'planned')));

  (s.applications || []).forEach((a) => st.push(env.DB.prepare(
    'insert or ignore into applications (id,event_id,user_id,status,created_at) values (?,?,?,?,?)'
  ).bind(a.id, a.eventId, a.userId, a.status || 'pending', a.createdAt)));

  await env.DB.batch(st);
  await env.DB.prepare("insert or replace into meta (key,value) values ('seeded_at',?)").bind(nowISO()).run();
}

/* Демо-роадмап: наполняем один раз (даже если база была засеяна раньше). */
async function seedPlanDemo(env) {
  const done = await env.DB.prepare("select value from meta where key='plan_seeded'").first();
  if (done) return;

  const s = buildSeed(Date.now());
  const rows = (s.plan || []).filter((p) => ['u1', 'u_me'].includes(p.userId));
  if (rows.length) {
    await env.DB.batch(rows.map((p) => env.DB.prepare(
      `insert or ignore into plan_items (id,user_id,kind,title,note,start_at,end_at,done,event_id,checklist,color,created_at,updated_at)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(p.id, p.userId, p.kind, p.title, p.note || '', p.startAt, p.endAt || '',
      p.done ? 1 : 0, p.eventId || '', JSON.stringify(p.checklist || []), p.color || 'sky',
      nowISO(), nowISO())));
  }
  await env.DB.prepare("insert or replace into meta (key,value) values ('plan_seeded',?)").bind(nowISO()).run();
}


/* ───────────────────────── тестовые данные (кнопка владельца) ───────────────────────── */

/* Дополняет базу демо-набором: люди, события, публикации, чаты и роадмап на 4 года.
   Идентификаторы постоянные, поэтому повторный запуск ничего не дублирует. */

/* ── демо-данные кабинета kk.: менторы, карточки, портфолио, шаблоны ── */
async function seedOrgDemo(env) {
  const org = await env.DB.prepare('select * from organizations order by created_at limit 1').first();
  if (!org) return;

  const day = (n) => {
    const d = new Date(Date.now() + n * 864e5);
    return d.toISOString().slice(0, 10);
  };
  const put = async (sql, ...args) => { try { await env.DB.prepare(sql).bind(...args).run(); } catch (e) { /* колонка уже есть */ } };

  const people = [
    { name: 'Алия Нурланова', email: 'aliya@agency.ru', grade: '10', tags: ['premium', 'сша', 'курс_sat'], gpa: '4.8', gpaNote: '10 класс, 1 четверть', sat: '1380', satNote: 'пробный · цель 1500', ielts: '7.0', ieltsNote: 'пробный · 28 окт', goal: 'США', goalNote: 'STEM · 12 класс' },
    { name: 'Тимур Ахметов', email: 'timur.a@agency.ru', grade: '10', tags: ['base', 'сша'], gpa: '4.1', gpaNote: '10 класс', sat: '1190', satNote: 'пробный', ielts: '', ieltsNote: '', goal: 'США', goalNote: 'инженерия' },
    { name: 'Аружан Сейтова', email: 'aruzhan@agency.ru', grade: '12', tags: ['premium', 'италия', 'курс_ielts'], gpa: '4.6', gpaNote: '12 класс', sat: '', satNote: '', ielts: '6.5', ieltsNote: 'цель 7.0', goal: 'Италия', goalNote: 'дизайн' },
    { name: 'Ерлан Жумабаев', email: 'erlan@agency.ru', grade: '11', tags: ['base', 'италия'], gpa: '4.3', gpaNote: '11 класс', sat: '', satNote: '', ielts: '6.0', ieltsNote: 'пробный', goal: 'Италия', goalNote: 'экономика' },
    { name: 'Дана Ким', email: 'dana.k@agency.ru', grade: '10', tags: ['premium', 'корея', 'курс_sat'], gpa: '4.9', gpaNote: '10 класс', sat: '1420', satNote: 'пробный · цель 1500', ielts: '7.5', ieltsNote: 'сдано', goal: 'Корея', goalNote: 'медицина' },
    { name: 'Санжар Оспанов', email: 'sanzhar@agency.ru', grade: '12', tags: ['premium', 'сша', 'курс_ielts'], gpa: '4.0', gpaNote: '12 класс', sat: '', satNote: 'нет результата', ielts: '6.0', ieltsNote: 'цель 7.0', goal: 'США', goalNote: 'CS' }
  ];

  const salt = newSalt();
  const hash = await hashPassword('demo2026', salt);
  const demoMentors = [
    { id: 'u_kk_daniyar', name: 'Данияр Касымов', email: 'daniyar@agency.ru', color: 'mint', tags: ['сша'] },
    { id: 'u_kk_madina', name: 'Мадина Омарова', email: 'madina@agency.ru', color: 'sky', tags: ['италия'] }
  ];
  for (const dm of demoMentors) {
    await put(
      `insert or ignore into users (id,name,email,pass_hash,salt,role,org_id,org_role,school,city,color,admin_tags,admin_note,created_at)
       values (?,?,?,?,?,'org',?,'mentor',?,?,?,?,?,?)`,
      dm.id, dm.name, dm.email, hash, salt, org.id, org.name, org.city || 'Москва', dm.color,
      '["бот","тест-макет"]', 'Тестовый ментор организации из макета kk. · создан автоматически', nowISO());
    await put('insert or replace into user_logins (login,user_id,created_at) values (?,?,?)', dm.email, dm.id, nowISO());
    await put(
      `insert or replace into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
       values (?,null,?,'','','','','','','','','','plan',?)`,
      dm.id, JSON.stringify(dm.tags), nowISO());
  }
  // главный админ организации — не ментор: учеников к нему не привязываем
  const mentorAssign = ['u_kk_daniyar', 'u_kk_daniyar', 'u_kk_madina', 'u_kk_madina', 'u_kk_daniyar', 'u_kk_daniyar'];
  const tplAssign = ['tpl_kk_usa_premium', 'tpl_kk_usa_base', 'tpl_kk_italy', 'tpl_kk_italy', 'tpl_kk_usa_premium', 'tpl_kk_usa_premium'];
  let pi = 0;
  for (const p of people) {
    const id = 'u_kk_' + p.email.split('@')[0].replace(/[^a-z0-9]/g, '');
    const idx = pi++;
    const assignedMentor = mentorAssign[idx] || null;
    await put(
      `insert or ignore into users (id,name,email,pass_hash,salt,role,grade,school,city,color,org_id,admin_tags,admin_note,created_at)
       values (?,?,?,?,?,'student',?,?,?,?,?,?,?,?)`,
      id, p.name, p.email, hash, salt, p.grade, org.name, org.city || 'Москва',
      ['pink', 'mint', 'sky', 'sun', 'lavender'][id.length % 5], org.id,
      '["бот","тест-макет"]', 'Тестовый ученик организации из макета kk. · создан автоматически', nowISO());
    await put('insert or replace into user_logins (login,user_id,created_at) values (?,?,?)', p.email, id, nowISO());
    await put(
      `insert or replace into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,template_id,updated_at)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      id, assignedMentor, JSON.stringify(p.tags), p.grade, p.gpa, p.gpaNote,
      p.sat, p.satNote, p.ielts, p.ieltsNote, p.goal, p.goalNote, 'plan', tplAssign[idx] || null, nowISO());
  }

  const nowDt = new Date();
  const sy0 = nowDt.getMonth() >= 8 ? nowDt.getFullYear() : nowDt.getFullYear() - 1;
  const sy1 = sy0 + 1;
  const ids = people.map((p) => 'u_kk_' + p.email.split('@')[0].replace(/[^a-z0-9]/g, ''));
  // Плотность 1-в-1 из макета 05_student_card_roadmap: длительные курсы + High/Middle/Low даты + проекты
  const richSlots = [
    [0, 'Марафон SAT', `${sy0}-10-01`, `${sy0}-12-10`, '', '#FF9F43', '', 'course', 'middle', 1, 0, 'Ежедневная практика Reading + Math'],
    [0, 'Проект MVP', `${sy0}-12-20`, `${sy1}-02-10`, '', '#8B8DF0', '', 'course', 'middle', 1, 0, 'Сборка прототипа и презентации'],
    [0, 'Буткемп', `${sy1}-01-10`, `${sy1}-01-31`, '', '#3CC9B5', '', 'course', 'middle', 1, 0, 'Зимний интенсив по STEM и олимпиадам'],
    [0, 'Стажировка', `${sy1}-06-15`, `${sy1}-08-20`, '', '#FF7AA8', '', 'course', 'middle', 1, 0, 'Летняя стажировка в лаборатории'],
    [0, 'Урок по SAT · диагностика', `${sy0}-10-12`, '', '', '', '', 'internal', 'low', 0, 1, 'Входной срез'],
    [0, 'Пробный IELTS', `${sy0}-10-28`, '', '', '', '', 'internal', 'middle', 1, 1, 'Результат 7.0'],
    [0, 'Урок по SAT', `${sy0}-11-09`, '', '', '', '', 'internal', 'low', 0, 1, 'Разбор ошибок Math'],
    [0, 'Созвон с ментором', `${sy0}-11-14`, '', '', '', '18:00', 'call', 'middle', 1, 1, 'Разбор пробного IELTS'],
    [0, 'Отборочный тур Хакатона', `${sy0}-11-20`, '', '', '', '', 'milestone', 'high', 1, 1, 'Командный этап пройден'],
    [0, 'Финал Хакатона STEM', day(6), '', '', '', '', 'milestone', 'high', 1, 0, 'Защита перед жюри'],
    [0, 'IELTS', `${sy0}-12-14`, '', '', '', '', 'milestone', 'high', 1, 0, 'Официальная сдача Academic'],
    [0, 'Ревью MVP с ментором', `${sy1}-01-15`, '', '', '', '18:00', 'call', 'middle', 1, 0, 'Проверка готовности'],
    [0, 'Zerde · научный конкурс', `${sy1}-02-20`, '', '', '', '', 'milestone', 'high', 1, 0, 'Республиканский этап'],
    [0, 'Подбор летних программ', `${sy1}-03-12`, '', '', '', '', 'internal', 'low', 0, 0, 'Шорт-лист стажировок'],
    [0, 'Пробный SAT · весенний срез', `${sy1}-04-05`, '', '', '', '', 'internal', 'middle', 1, 0, 'Цель 1460+'],
    [0, 'Сборка платы и калибровка сенсоров', `${sy0}-10-15`, `${sy0}-12-05`, 'Эко-датчик', '#3CC9B5', '', 'course', 'middle', 1, 0, 'Аппаратная часть'],
    [0, 'Демо школьному совету', `${sy0}-12-18`, '', 'Эко-датчик', '', '', 'milestone', 'high', 1, 0, 'Замеры в 4 кабинетах'],
    [0, 'Запись сезона №2 (выпуски 13–18)', `${sy0}-11-01`, `${sy1}-01-25`, 'Школьный подкаст', '#8B8DF0', '', 'course', 'middle', 1, 0, 'Интервью с выпускниками'],
    [1, 'Курс SAT Base', `${sy0}-10-01`, `${sy0}-12-10`, '', '#FF9F43', '', 'course', 'middle', 1, 0, 'Базовый поток'],
    [1, 'Курс IELTS Base', `${sy1}-01-15`, `${sy1}-03-25`, '', '#8B8DF0', '', 'course', 'middle', 1, 0, 'Подготовка на 6.5+'],
    [1, 'Эссе Common App · черновик', day(-3), '', '', '', '', 'internal', 'middle', 1, 0, 'Нужно дослать структуру'],
    [1, 'Созвон с ментором', day(5), '', '', '', '17:30', 'call', 'middle', 1, 0, 'Разбор эссе и плана'],
    [1, 'Пробный SAT', `${sy0}-12-12`, '', '', '', '', 'milestone', 'high', 1, 0, 'Полный тайминг'],
    [2, 'Интенсив IELTS Academic', `${sy0}-09-20`, `${sy0}-12-05`, '', '#8B8DF0', '', 'course', 'middle', 1, 0, 'Подготовка к сдаче'],
    [2, 'Подготовка портфолио для вузов Италии', `${sy0}-11-01`, `${sy1}-02-20`, '', '#FF9F43', '', 'course', 'middle', 1, 0, '12 проектов + описание'],
    [2, 'Мотивационное письмо · финал', day(-5), '', '', '', '', 'milestone', 'high', 1, 0, 'Требуется срочная вычитка'],
    [2, 'Подача документов (1-я волна)', day(9), '', '', '', '', 'milestone', 'high', 1, 0, 'Politecnico di Milano / NABA'],
    [3, 'Итальянский язык A2–B1', `${sy0}-10-05`, `${sy0}-12-22`, '', '#3CC9B5', '', 'course', 'middle', 1, 0, 'Разговорный и академический'],
    [3, 'Курс IELTS', `${sy1}-01-10`, `${sy1}-03-20`, '', '#8B8DF0', '', 'course', 'middle', 1, 0, 'Цель 6.5+'],
    [3, 'Созвон с ментором', day(7), '', '', '', '18:00', 'call', 'middle', 1, 0, 'Проверка плана на зиму'],
    [3, 'Сдача экзамена TOLC-E', `${sy1}-03-28`, '', '', '', '', 'milestone', 'high', 1, 0, 'Онлайн-сессия'],
    [4, 'SAT Math & Reading 1500+', `${sy0}-09-25`, `${sy0}-12-03`, '', '#FF9F43', '', 'course', 'middle', 1, 0, 'Продвинутая группа'],
    [4, 'Лабораторный практикум по биохимии', `${sy1}-01-12`, `${sy1}-03-30`, '', '#3CC9B5', '', 'course', 'middle', 1, 0, 'Исследовательский проект'],
    [4, 'Официальный SAT', `${sy0}-12-05`, '', '', '', '', 'milestone', 'high', 1, 0, 'Цель 1500+'],
    [4, 'Подача на летнюю школу KAIST', `${sy1}-02-15`, '', '', '', '', 'milestone', 'high', 1, 0, 'Пакет документов'],
    [5, 'Марафон эссе США (RD)', `${sy0}-10-10`, `${sy0}-12-25`, '', '#8B8DF0', '', 'course', 'middle', 1, 0, 'Supplemental Essays'],
    [5, 'Регистрация и результат SAT', day(-7), '', '', '', '', 'milestone', 'high', 1, 0, 'Нет загруженного сертификата'],
    [5, 'Созвон с ментором · антикризисный план', day(3), '', '', '', '19:00', 'call', 'middle', 1, 0, 'Пересборка списка вузов'],
    [5, 'Дедлайн Regular Decision', `${sy1}-01-03`, '', '', '', '', 'milestone', 'high', 1, 0, 'Отправка Common App']
  ];
  let si = 0;
  for (const [ui, title, dt, endDt, proj, col, stime, kind, imp, ntf, done, note] of richSlots) {
    await put(
      `insert or replace into org_slots (id,org_id,student_id,title,note,date,end_date,project,color,slot_time,kind,importance,notify,done,created_by,created_at)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      'slot_kk_v22_' + (si++), org.id, ids[ui], title, note, dt, endDt, proj, col, stime, kind, imp, ntf, done, org.manager_id, nowISO());
  }

  const pf = [
    [0, 'achievement', 'Республиканская олимпиада по математике', '3 место', '2026'],
    [0, 'achievement', 'NASA Space Apps Challenge', 'Финалист региона', '2025'],
    [0, 'achievement', 'Волонтёр STEM-клуба', '40 часов', '2025–26'],
    [0, 'project', 'Эко-датчик', 'Датчик качества воздуха для школы · команда из 3', '2026'],
    [0, 'project', 'Школьный подкаст', '12 выпусков · ведущая', '2025'],
    [0, 'certificate', 'Олимпиада, диплом.pdf', 'Загрузила ученица · сен 2026', '2026'],
    [0, 'certificate', 'Space Apps, сертификат.pdf', 'Загрузила ученица · окт 2025', '2025'],
    [0, 'certificate', 'Пробный IELTS, результат.pdf', 'Загрузил ментор · 29 окт', '2026'],
    [4, 'achievement', 'Олимпиада по химии', '2 место', '2026'],
    [4, 'project', 'Школьная лаборатория', 'Ремонт и запуск · 4 человека', '2026'],
    [2, 'project', 'Портфолио дизайнера', '12 работ', '2026']
  ];
  let n = 0;
  for (const [ui, kind, title, note, year] of pf) {
    await put('insert or replace into org_portfolio (id,user_id,kind,title,note,year,created_at) values (?,?,?,?,?,?,?)',
      'pf_kk_' + (n++), ids[ui], kind, title, note, year, nowISO());
  }

  // Шаблоны роадмапов 1-в-1 из доски 04_admin_templates.html
  const templates = [
    {
      id: 'tpl_kk_usa_premium', title: 'США · Premium', tags: ['сша', 'premium'], grade: '10–12',
      items: [
        { title: 'Курс SAT', grade: '10', month: 9, day: 1, endMonth: 11, endDay: 10, weeks: 10, kind: 'course', color: '#FF9F43', importance: 'middle', note: '10 кл · 1 окт – 10 дек' },
        { title: 'Пробный SAT', grade: '10', month: 11, day: 12, kind: 'date', importance: 'high', note: '10 кл · 2-я суббота декабря' },
        { title: 'Курс IELTS', grade: '10', month: 0, day: 10, endMonth: 2, endDay: 20, weeks: 10, kind: 'course', color: '#8B8DF0', importance: 'middle', note: '10 кл · 10 янв – 20 мар' },
        { title: 'Созвон с ментором', grade: '10', month: 8, day: 15, kind: 'call', calls: 8, importance: 'middle', note: 'каждые 2 недели' },
        { title: 'Хакатон / STEM-конкурс', grade: '10', month: 10, day: 20, kind: 'date', importance: 'middle', note: '10 кл · 20 ноября' },
        { title: 'Сдача IELTS', grade: '10', month: 2, day: 25, kind: 'date', importance: 'high', note: '10 кл · конец марта' },
        { title: 'Защита школьного проекта', grade: '10', month: 4, day: 10, kind: 'date', importance: 'high', note: '10 кл · 10 мая' },
        { title: 'Летняя стажировка / лагерь', grade: '10', month: 5, day: 15, endMonth: 7, endDay: 10, weeks: 8, kind: 'course', color: '#FF7AA8', importance: 'middle', note: '10 кл · 15 июн – 10 авг' },
        { title: 'Итоговый разбор 10 класса', grade: '10', month: 7, day: 20, kind: 'date', importance: 'low', note: '10 кл · 20 августа' },
        { title: 'SAT Intensive · 1500+', grade: '11', month: 8, day: 15, endMonth: 10, endDay: 30, weeks: 11, kind: 'course', color: '#FF9F43', importance: 'middle', note: '11 кл · 15 сен – 30 ноя' },
        { title: 'Официальный SAT', grade: '11', month: 11, day: 5, kind: 'date', importance: 'high', note: '11 кл · 1-я суббота декабря' },
        { title: 'Research / Проект MVP', grade: '11', month: 0, day: 12, endMonth: 3, endDay: 15, weeks: 13, kind: 'course', color: '#3CC9B5', importance: 'middle', note: '11 кл · 12 янв – 15 апр' },
        { title: 'Список вузов (College List)', grade: '11', month: 3, day: 20, kind: 'date', importance: 'middle', note: '11 кл · 20 апреля' },
        { title: 'AP / профильная олимпиада', grade: '11', month: 4, day: 8, kind: 'date', importance: 'high', note: '11 кл · май' },
        { title: 'Запрос рекомендательных писем', grade: '11', month: 4, day: 22, kind: 'date', importance: 'middle', note: '11 кл · конец мая' },
        { title: 'Черновик Personal Statement', grade: '11', month: 7, day: 15, kind: 'date', importance: 'high', note: '11 кл · 15 августа' },
        { title: 'Созвон с ментором', grade: '11', month: 8, day: 15, kind: 'call', calls: 8, importance: 'middle', note: 'каждые 2 недели' },
        { title: 'Марафон эссе Common App', grade: '12', month: 8, day: 1, endMonth: 9, endDay: 25, weeks: 8, kind: 'course', color: '#8B8DF0', importance: 'middle', note: '12 кл · 1 сен – 25 окт' },
        { title: 'Дедлайн Early Action / ED', grade: '12', month: 10, day: 1, kind: 'date', importance: 'high', note: '12 кл · 1 ноября' },
        { title: 'Финализация CSS Profile / FinAid', grade: '12', month: 10, day: 20, kind: 'date', importance: 'high', note: '12 кл · 20 ноября' },
        { title: 'Дедлайн Regular Decision', grade: '12', month: 0, day: 3, kind: 'date', importance: 'high', note: '12 кл · 3 января' },
        { title: 'Выбор оффера и виза F-1', grade: '12', month: 4, day: 1, kind: 'date', importance: 'high', note: '12 кл · 1 мая' },
        { title: 'Созвон с ментором', grade: '12', month: 8, day: 15, kind: 'call', calls: 8, importance: 'middle', note: 'каждые 2 недели' }
      ]
    },
    {
      id: 'tpl_kk_usa_base', title: 'США · Base', tags: ['сша', 'base'], grade: '10–12',
      items: [
        { title: 'Курс SAT', grade: '10', month: 9, day: 1, endMonth: 11, endDay: 10, weeks: 10, kind: 'course', color: '#FF9F43', importance: 'middle', note: '10 кл · 1 окт – 10 дек' },
        { title: 'Пробный SAT', grade: '10', month: 11, day: 12, kind: 'date', importance: 'high', note: '10 кл · 2-я суббота декабря' },
        { title: 'Диагностика IELTS', grade: '10', month: 1, day: 15, kind: 'date', importance: 'middle', note: '10 кл · 15 февраля' },
        { title: 'Летний план портфолио', grade: '10', month: 5, day: 10, kind: 'date', importance: 'low', note: '10 кл · 10 июня' },
        { title: 'Созвон с ментором', grade: '10', month: 8, day: 20, kind: 'call', calls: 3, importance: 'middle', note: 'раз в четверть' },
        { title: 'Курс IELTS', grade: '11', month: 0, day: 15, endMonth: 2, endDay: 25, weeks: 10, kind: 'course', color: '#8B8DF0', importance: 'middle', note: '11 кл · 15 янв – 25 мар' },
        { title: 'Официальный SAT', grade: '11', month: 2, day: 6, kind: 'date', importance: 'high', note: '11 кл · март' },
        { title: 'Сдача IELTS', grade: '11', month: 3, day: 18, kind: 'date', importance: 'high', note: '11 кл · апрель' },
        { title: 'Подбор вузов США', grade: '11', month: 4, day: 20, kind: 'date', importance: 'middle', note: '11 кл · 20 мая' },
        { title: 'Созвон с ментором', grade: '11', month: 8, day: 20, kind: 'call', calls: 3, importance: 'middle', note: 'раз в четверть' },
        { title: 'Практикум Common App', grade: '12', month: 8, day: 10, endMonth: 9, endDay: 25, weeks: 7, kind: 'course', color: '#3CC9B5', importance: 'middle', note: '12 кл · 10 сен – 25 окт' },
        { title: 'Дедлайн Early Action', grade: '12', month: 10, day: 1, kind: 'date', importance: 'high', note: '12 кл · 1 ноября' },
        { title: 'Вычитка эссе перед RD', grade: '12', month: 11, day: 10, kind: 'date', importance: 'middle', note: '12 кл · 10 декабря' },
        { title: 'Дедлайн Regular Decision', grade: '12', month: 0, day: 5, kind: 'date', importance: 'high', note: '12 кл · 5 января' },
        { title: 'Решение по офферам', grade: '12', month: 4, day: 1, kind: 'date', importance: 'high', note: '12 кл · 1 мая' },
        { title: 'Созвон с ментором', grade: '12', month: 9, day: 1, kind: 'call', calls: 2, importance: 'middle', note: 'перед дедлайнами' }
      ]
    },
    {
      id: 'tpl_kk_italy', title: 'Италия · Premium', tags: ['италия', 'premium'], grade: '11–12',
      items: [
        { title: 'Итальянский язык A1–A2', grade: '11', month: 9, day: 1, endMonth: 11, endDay: 20, weeks: 11, kind: 'course', color: '#FF9F43', importance: 'middle', note: '11 кл · 1 окт – 20 дек' },
        { title: 'Пробный IELTS', grade: '11', month: 11, day: 15, kind: 'date', importance: 'middle', note: '11 кл · 15 декабря' },
        { title: 'Курс IELTS', grade: '11', month: 0, day: 10, endMonth: 2, endDay: 20, weeks: 10, kind: 'course', color: '#8B8DF0', importance: 'middle', note: '11 кл · 10 янв – 20 мар' },
        { title: 'Сдача IELTS Academic', grade: '11', month: 2, day: 28, kind: 'date', importance: 'high', note: '11 кл · конец марта' },
        { title: 'Структура портфолио / CV', grade: '11', month: 4, day: 5, kind: 'date', importance: 'middle', note: '11 кл · 5 мая' },
        { title: 'Летний воркшоп по профилю', grade: '11', month: 5, day: 20, kind: 'date', importance: 'low', note: '11 кл · 20 июня' },
        { title: 'Созвон с ментором', grade: '11', month: 8, day: 15, kind: 'call', calls: 8, importance: 'middle', note: 'каждые 2 недели' },
        { title: 'Подготовка к TOLC / IMAT', grade: '12', month: 8, day: 15, endMonth: 10, endDay: 30, weeks: 11, kind: 'course', color: '#3CC9B5', importance: 'middle', note: '12 кл · 15 сен – 30 ноя' },
        { title: 'Сдача экзамена TOLC', grade: '12', month: 11, day: 10, kind: 'date', importance: 'high', note: '12 кл · 10 декабря' },
        { title: 'Оформление DSU и документов', grade: '12', month: 0, day: 15, endMonth: 2, endDay: 15, weeks: 9, kind: 'course', color: '#FF7AA8', importance: 'middle', note: '12 кл · 15 янв – 15 мар' },
        { title: 'Финал портфолио', grade: '12', month: 2, day: 5, kind: 'date', importance: 'high', note: '12 кл · до 5 марта' },
        { title: 'Предрегистрация Universitaly', grade: '12', month: 3, day: 25, kind: 'date', importance: 'high', note: '12 кл · 25 апреля' },
        { title: 'Подача документов и стипендия DSU', grade: '12', month: 4, day: 15, kind: 'date', importance: 'high', note: '12 кл · 15 мая' },
        { title: 'Подача на студвизу D', grade: '12', month: 6, day: 20, kind: 'date', importance: 'high', note: '12 кл · 20 июля' },
        { title: 'Созвон с ментором', grade: '12', month: 8, day: 15, kind: 'call', calls: 8, importance: 'middle', note: 'каждые 2 недели' }
      ]
    },
    {
      id: 'tpl_kk_sat_group', title: 'Группа SAT · интенсив', tags: ['группа_sat'], grade: '1 год',
      items: [
        { title: 'Входная диагностика SAT', grade: '10', month: 8, day: 28, kind: 'date', importance: 'middle', note: '28 сентября' },
        { title: 'Курс SAT Intensive', grade: '10', month: 9, day: 1, endMonth: 11, endDay: 15, weeks: 11, kind: 'course', color: '#FF9F43', importance: 'middle', note: '1 окт – 15 дек' },
        { title: 'Пробный SAT #1', grade: '10', month: 9, day: 26, kind: 'date', importance: 'middle', note: '4-я суббота октября' },
        { title: 'Пробный SAT #2', grade: '10', month: 10, day: 23, kind: 'date', importance: 'high', note: '4-я суббота ноября' },
        { title: 'Официальная сдача SAT', grade: '10', month: 11, day: 7, kind: 'date', importance: 'high', note: '1-я суббота декабря' },
        { title: 'Групповой разбор с ментором', grade: '10', month: 9, day: 5, kind: 'call', calls: 10, importance: 'middle', note: 'еженедельно · 10 встреч' }
      ]
    }
  ];
  for (const t of templates) {
    await put('insert or replace into roadmap_templates (id,org_id,title,tags,grade,items,created_at) values (?,?,?,?,?,?,?)',
      t.id, org.id, t.title, JSON.stringify(t.tags), t.grade, JSON.stringify(t.items), nowISO());
  }
}

async function seedOwnerDemo(env, ownerId) {
  const t = Date.now();
  const DAY = 864e5;
  const iso = (d) => new Date(d).toISOString();
  const inDays = (n) => iso(t + n * DAY);
  const at = (y, m, d) => new Date(y, m, d, 12, 0, 0).toISOString();
  const now = new Date();
  const sy = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;   // учебный год «сейчас»
  const base = sy - 2;                                                          // год, в котором был 9 класс

  const people = [
    { id: 'u_test_aigul', name: 'Айгуль Сафина', email: 'aigul@school.ru', grade: '9 класс', color: 'mint', skills: ['Химия', 'Биология'], interests: ['Наука'] },
    { id: 'u_test_mark', name: 'Марк Дорохов', email: 'mark@school.ru', grade: '10 класс', color: 'sky', skills: ['Python'], interests: ['Данные', 'Спорт'] },
    { id: 'u_test_lea', name: 'Лея Камалова', email: 'lea@school.ru', grade: '10 класс', color: 'blush', skills: ['Английский'], interests: ['Эссе', 'Театр'] },
    { id: 'u_test_denis', name: 'Денис Кузьмин', email: 'denis@school.ru', grade: '11 класс', color: 'lavender', skills: ['Физика'], interests: ['Инженерия'] }
  ];

  const st = [];
  for (const u of people) {
    const salt = newSalt();
    const hash = await hashPassword('demo2026', salt);
    st.push(env.DB.prepare(
      `insert or ignore into users (id,name,email,pass_hash,salt,role,grade,school,city,color,skills,interests,admin_tags,admin_note,created_at)
       values (?,?,?,?,?,'student',?,?,?,?,?,?,?,?,?)`
    ).bind(u.id, u.name, u.email, hash, salt, u.grade, 'Школа №1520', 'Москва', u.color,
      K(u.skills), K(u.interests), '["бот","сид"]', 'Демо-ученик ленты и команд · создан автоматически', nowISO()));
    st.push(env.DB.prepare('insert or replace into user_logins (login,user_id,created_at) values (?,?,?)')
      .bind(u.email, u.id, nowISO()));
  }

  const events = [
    { id: 'vt_e1', title: 'Олимпиада «Ломоносов» по математике', category: 'olympiad', organizer: 'МГУ · Факультет ВМК', deadline: inDays(12), format: 'Онлайн + очно', tags: ['Математика', '9–11 классы'], eligibility: '9–11 классы' },
    { id: 'vt_e2', title: 'Летняя школа по анализу данных', category: 'course', organizer: 'Яндекс · Образовательные проекты', deadline: inDays(26), format: 'Онлайн', tags: ['Python', 'Данные'], eligibility: '10–11 классы' },
    { id: 'vt_e3', title: 'Конкурс школьных стартапов', category: 'competition', organizer: 'Фонд «Талант»', deadline: inDays(40), format: 'Офлайн', tags: ['Стартап', 'Команда'], eligibility: '8–11 классы' },
    { id: 'vt_e4', title: 'Стажировка в IT-компании для школьников', category: 'internship', organizer: 'Яндекс · Образовательные проекты', deadline: inDays(18), format: 'Гибрид', tags: ['Офис', 'Ментор'], eligibility: '10–11 классы' },
    { id: 'vt_e5', title: 'Инженерный буткемп: роботы', category: 'course', organizer: 'Политехнический музей', deadline: inDays(33), format: 'Офлайн', tags: ['Робототехника', 'Проект'], eligibility: '7–11 классы' },
    { id: 'vt_e6', title: 'Стипендия «Талант» на обучение', category: 'fellowship', organizer: 'Образовательный фонд', deadline: inDays(55), format: 'Онлайн', tags: ['Стипендия', 'Портфолио'], eligibility: '9–11 классы' }
  ];
  events.forEach((ev, i) => {
    const f = legacyToFeed(Object.assign({}, ev, {
      deadlineDate: ev.deadline, isFree: true, priority: 5 - i,
      link: 'https://example.org/events/' + ev.id,
      applicants: 30 + i * 7, views: 120 + i * 40,
      description: 'Отбор в два этапа: заявка и короткое собеседование с куратором. Участие бесплатное, ' +
        'результаты приходят на почту в течение недели.'
    }));
    st.push(env.DB.prepare(
      `insert or ignore into feed_events (id,title,category,sub_tags,short_pitch,description,format,
        location,eligibility_grade,cost,deadline,apply_url,cover_image,status,organizer,priority,
        views,applicants,created_at,updated_at) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(ev.id, f.title, f.category, JSON.stringify(f.subTags), f.shortPitch, f.description,
      f.format, f.location, f.eligibilityGrade, f.cost, f.deadline, f.applyUrl, f.coverImage,
      f.status, f.organizer, f.priority, f.views, f.applicants, nowISO(), nowISO()));
  });

  const posts = [
    { id: 'vt_p1', author: 'u_test_aigul', text: 'Собираем команду на олимпиаду по химии: нужен человек на расчётные задачи.', tag: 'Команда' },
    { id: 'vt_p2', author: 'u_test_mark', text: 'Поделился конспектом по Python: разбирал списки и словари, внутри 12 задач с ответами.', tag: 'Материалы' },
    { id: 'vt_p3', author: 'u_test_lea', text: 'Кто писал мотивационное письмо на летнюю школу? Давайте вычитаем друг друга.', tag: 'Вопрос' },
    { id: 'vt_p4', author: 'u_test_denis', text: 'Собрали робота на 3D-принтере для школьной выставки — фото внутри.', tag: 'Проект' }
  ];
  posts.forEach((p, i) => st.push(env.DB.prepare(
    'insert or ignore into posts (id,author_id,text,tag,status,likes,created_at) values (?,?,?,?,\'published\',?,?)'
  ).bind(p.id, p.author, p.text, p.tag, 4 + i * 3, inDays(-(i + 1)))));

  const chats = [
    { id: 'vt_c1', title: 'Олимпиадная команда', members: ['u_test_aigul', 'u_test_mark', 'u_test_denis'],
      msgs: ['Привет! Созвон в среду в 18:00?', 'Да, я подготовлю задачи', 'Скиньте ссылку на разбор, пожалуйста'] },
    { id: 'vt_c2', title: 'Летняя школа · чат', members: ['u_test_lea', 'u_test_mark'],
      msgs: ['Кто уже отправил эссе?', 'Я дописываю последний абзац'] }
  ];
  chats.forEach((c, i) => {
    st.push(env.DB.prepare("insert or ignore into chats (id,title,kind,unread,last_at) values (?,?,'group',0,?)")
      .bind(c.id, c.title, inDays(-i)));
    c.members.forEach((m) => st.push(env.DB.prepare('insert or ignore into chat_members (chat_id,user_id) values (?,?)')
      .bind(c.id, m)));
    c.msgs.forEach((text, j) => st.push(env.DB.prepare(
      'insert or ignore into messages (id,chat_id,author_id,text,created_at) values (?,?,?,?,?)'
    ).bind(c.id + '_m' + j, c.id, c.members[j % c.members.length], text, inDays(-(j + 1)))));
  });

  /* роадмап владельца: по 2–3 пункта на каждый из четырёх лет, чтобы кольца были живыми */
  const plan = [
    { id: 'vt_r1', kind: 'track', title: 'Подготовка к ОГЭ', start: at(base, 9, 1), end: at(base + 1, 4, 31), color: 'mint', list: ['Диагностика', 'Пробный экзамен'] },
    { id: 'vt_r2', kind: 'milestone', title: 'Итоговое собеседование', start: at(base + 1, 1, 10), color: 'sky' },
    { id: 'vt_r3', kind: 'track', title: 'Летняя школа по Data Science', start: at(base + 1, 5, 1), end: at(base + 1, 6, 31), color: 'sky', list: ['Эссе', 'Тест'] },
    { id: 'vt_r4', kind: 'milestone', title: 'Выбор профиля и вузов', start: at(base + 2, 11, 20), color: 'lavender' },
    { id: 'vt_r5', kind: 'track', title: 'Марафон подготовки к SAT', start: at(base + 2, 9, 1), end: at(base + 2, 10, 30), color: 'sun', list: ['Диагностика', 'Неделя 1 · Reading', 'Неделя 2 · Math'] },
    { id: 'vt_r6', kind: 'milestone', title: 'Дедлайн подачи заявки', start: at(base + 2, 10, 21), color: 'blush' },
    { id: 'vt_r7', kind: 'milestone', title: 'Пробный экзамен', start: at(base + 3, 1, 15), color: 'sun' },
    { id: 'vt_r8', kind: 'track', title: 'Подача документов', start: at(base + 3, 4, 1), end: at(base + 3, 6, 31), color: 'lavender', list: ['Список вузов', 'Портфолио', 'Отправка'] },
    { id: 'vt_r9', kind: 'milestone', title: 'Выпускной', start: at(base + 3, 5, 25), color: 'mint' }
  ];
  plan.forEach((p) => st.push(env.DB.prepare(
    `insert or ignore into plan_items (id,user_id,kind,title,note,start_at,end_at,done,event_id,checklist,color,created_at,updated_at)
     values (?,?,?,?,'',?,?,0,'',?,?,?,?)`
  ).bind(p.id, ownerId, p.kind, p.title, p.start, p.end || '',
    JSON.stringify((p.list || []).map((text, i) => ({ id: 'c_' + p.id + '_' + i, text, done: false }))),
    p.color, nowISO(), nowISO())));

  await env.DB.batch(st);
}

/* сколько записей в основных таблицах */
async function tableCounts(db) {
  const names = ['users', 'events', 'posts', 'teams', 'chats', 'messages', 'plan_items'];
  const out = {};
  for (const n of names) {
    const r = await db.prepare('select count(*) as c from ' + n).first();
    out[n] = r ? r.c : 0;
  }
  return out;
}

/* ───────────────────────── маппинг ───────────────────────── */

const toPlan = (r) => ({
  id: r.id, userId: r.user_id, chatId: '', kind: r.kind || 'task',
  title: r.title, note: r.note || '',
  startAt: r.start_at, endAt: r.end_at || '', done: !!r.done, eventId: r.event_id || '',
  checklist: P(r.checklist, []), color: r.color || 'sky',
  importance: ['low', 'middle', 'high'].includes(r.importance) ? r.importance : '',
  notify: !!r.notify,
  schedule: cleanSchedule(P(r.schedule, null))
});

/* расписание марафона: дни недели 1=Пн … 7=Вс, время HH:MM, сдвиг часового пояса клиента */
function cleanSchedule(v) {
  if (!v || typeof v !== 'object') return null;
  const days = Array.isArray(v.days)
    ? [...new Set(v.days.map(Number).filter((d) => d >= 1 && d <= 7))].sort() : [];
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v.time || '')) ? String(v.time) : '';
  const tz = Number.isFinite(Number(v.tz)) ? Math.max(-840, Math.min(840, Math.round(Number(v.tz)))) : -300;
  return days.length && time ? { days, time, tz } : null;
}

const orgSlotToPlan = (s) => {
  const startDay = String(s.date || '').slice(0, 10);
  const endDay = String(s.end_date || '').slice(0, 10);
  const isSpan = !!(endDay && endDay > startDay);
  const isHigh = s.importance === 'high' || s.kind === 'milestone' || s.kind === 'external';
  const colorMap = { '#FF9F43': 'sun', '#8B8DF0': 'lavender', '#3CC9B5': 'mint', '#FF7AA8': 'blush' };
  const color = colorMap[s.color] || (isHigh ? 'blush' : (isSpan ? 'lavender' : (s.importance === 'low' ? 'sky' : 'sun')));
  return {
    id: 'orgslot_' + s.id,
    userId: s.student_id,
    chatId: '',
    kind: isSpan ? 'track' : (isHigh ? 'milestone' : 'task'),
    title: s.title + (s.slot_time ? ' · ' + s.slot_time : ''),
    note: [s.project ? 'Проект: ' + s.project : '', s.note || '', s.link ? 'Ссылка: ' + s.link : '', 'Сопровождение ментора'].filter(Boolean).join(' · '),
    startAt: startDay + (s.slot_time ? 'T' + s.slot_time + ':00' : ''),
    endAt: isSpan ? endDay : '',
    done: !!s.done,
    eventId: s.event_id || '',
    checklist: [],
    color,
    fromOrg: true
  };
};

/* v1.95.1: три уровня портфолио.
   full  — всё вместе с файлами: сам ученик, его ментор, админ агентства, админ платформы;
   staff — баллы без самих файлов (общий список у сотрудника, файл догружается при открытии);
   open  — всем остальным: только награды и занятия. Список полей белый: новое поле
           по умолчанию закрыто, а не открыто. Названия файлов тоже не отдаём. */
const pickFields = (arr, keys) => (Array.isArray(arr) ? arr : []).map((x) => {
  const out = {};
  keys.forEach((k) => { if (x && x[k] != null) out[k] = x[k]; });
  return out;
});
const portfolioFor = (pf, level) => {
  if (!pf || typeof pf !== 'object') return null;
  if (level === 'full') return pf;
  if (level === 'staff') {
    const noFile = (x) => (x && typeof x === 'object' ? Object.assign({}, x, { certData: '' }) : x);
    const out = Object.assign({}, pf);
    ['english', 'sat'].forEach((k) => { if (out[k]) out[k] = noFile(out[k]); });
    ['honors', 'extracurriculars'].forEach((k) => { if (Array.isArray(out[k])) out[k] = out[k].map(noFile); });
    if (Array.isArray(out.certificates)) out.certificates = out.certificates.map((c) => Object.assign({}, c, { fileData: '' }));
    return out;
  }
  return {
    honors: pickFields(pf.honors, ['id', 'title', 'level', 'place', 'year']),
    extracurriculars: pickFields(pf.extracurriculars, ['id', 'title', 'role', 'period', 'hours', 'description'])
  };
};

/* v1.95.2: что из профиля ученика видно в его карточке у ментора и агентства: баллы, награды,
   занятия, файлы. Считаем при открытии карточки и копий не храним, поэтому разойтись не может.
   Поля — ровно те, что пишет приложение (views-profile.js, portfolioOf). */
const txt = (v) => String(v == null ? '' : v).trim();
const pluralRu = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
function profileForCard(pf) {
  const p = pf && typeof pf === 'object' ? pf : {};
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
  const gpa = obj(p.gpa), en = obj(p.english), sat = obj(p.sat);
  const years = ['g8', 'g9', 'g10', 'g11', 'g12'].filter((k) => txt(gpa[k]));
  const nums = years.map((k) => parseFloat(txt(gpa[k]).replace(',', '.'))).filter((n) => n > 0);
  const avg = nums.length ? (nums.reduce((s, x) => s + x, 0) / nums.length).toFixed(2).replace(/\.00$/, '.0') : '';
  const enType = txt(en.type) || 'IELTS', enScore = txt(en.score), satTotal = txt(sat.total);
  const honors = list(p.honors), extra = list(p.extracurriculars);
  const files = [];
  const file = (id, title, x) => { if (txt(x.certData)) files.push({ id, title, file: txt(x.certName) || 'файл' }); };
  file('p:english', (enType + ' ' + enScore).trim(), en);
  file('p:sat', ('SAT ' + satTotal).trim(), sat);
  honors.forEach((h) => file('p:honors:' + h.id, txt(h.title), h));
  extra.forEach((h) => file('p:extracurriculars:' + h.id, txt(h.title), h));
  return {
    gpa: avg ? avg + ' / ' + (txt(p.gpaScale) || '5.0') : '',
    gpaNote: years.map((k) => k.slice(1) + ' кл ' + txt(gpa[k])).join(' · '),
    ielts: enScore ? (enType === 'IELTS' ? enScore : enType + ' ' + enScore) : '',
    ieltsNote: enScore ? txt(en.details) : '',
    sat: satTotal,
    satNote: satTotal ? [txt(sat.math) && 'Math ' + txt(sat.math), txt(sat.ebrw) && 'RW ' + txt(sat.ebrw)].filter(Boolean).join(' · ') : '',
    achievements: honors.filter((h) => txt(h.title)).map((h) => ({ id: 'p:honors:' + h.id, title: txt(h.title), note: [txt(h.level), txt(h.place)].filter(Boolean).join(' · '), year: txt(h.year) })),
    activities: extra.filter((h) => txt(h.title)).map((h) => ({ id: 'p:extracurriculars:' + h.id, title: txt(h.title), note: [txt(h.role), txt(h.period), txt(h.hours)].filter(Boolean).join(' · ') })),
    certificates: files
  };
}
/* показатель для карточки, отчёта и текста родителям: вписал ментор — берём его значение,
   не вписал — значение из профиля. alt — что в профиле, если оно отличается */
function cardMetrics(card, prof) {
  const out = {};
  ['gpa', 'sat', 'ielts'].forEach((k) => {
    const own = txt(card && card[k]), st = txt(prof[k]);
    out[k] = own
      ? { value: own, note: txt(card[k + 'Note']), from: 'mentor', alt: st && st !== own ? st : '' }
      : { value: st, note: txt((card && card[k + 'Note']) || '') || prof[k + 'Note'], from: st ? 'student' : '', alt: '' };
  });
  return out;
}

const toUser = (r) => ({
  id: r.id, name: r.name, email: r.email, role: r.role, grade: r.grade, school: r.school,
  city: r.city, color: r.color, position: r.position, rating: r.rating, avatar: r.avatar,
  blocked: !!r.blocked, skills: P(r.skills, []), interests: P(r.interests, []),
  portfolio: P(r.portfolio, null),
  orgId: r.org_id || null, orgRole: r.org_role || null, createdAt: r.created_at,
  username: r.username || '', privacy: r.privacy || null, consent: r.consent || null
});

/* сотрудник агентства: главный админ, админ или ментор (админы платформы — нет) */
const isStaffUser = (u) => !!u && u.role !== 'root' && u.role !== 'admin' && (u.role === 'org' || u.orgRole === 'mentor');
/* own — это сам человек: почта, настройки и портфолио целиком. Иначе портфолио по уровню level */
const publicUser = (u, own, level) => ({
  id: u.id, name: u.name, email: own ? (u.email || '') : undefined, username: u.username || '',
  privacy: own ? privacyOf(u) : undefined,
  consent: own ? consentOf(u) : undefined,
  role: u.role, grade: u.grade, school: u.school, city: u.city,
  color: u.color, position: u.position, rating: u.rating, avatar: u.avatar,
  skills: u.skills, interests: u.interests,
  portfolio: portfolioFor(u.portfolio, own ? 'full' : level),
  orgId: u.orgId || null, orgRole: u.orgRole || null
});

const adminUser = (u) => ({
  id: u.id, name: u.name, email: u.email, role: u.role, grade: u.grade, school: u.school,
  city: u.city, color: u.color, position: u.position, avatar: u.avatar, blocked: u.blocked,
  orgId: u.orgId || null, orgRole: u.orgRole || null, createdAt: u.createdAt
});

/* ─────────── единая сущность «мероприятие» (v1.25): feed_events ───────────
   Мастер-схема (бд.docx) + четыре поля из старой таблицы events
   (organizer, priority, views, applicants), чтобы не потерять сортировку,
   счётчики и «В тренде». Клиент по-прежнему получает привычную форму
   события (deadlineDate/isFree/tags…), но источник один — feed_events. */

const FE_LEGACY_CAT = {
  'Hackathon': 'hackathon', 'Olympiad': 'olympiad', 'Competition': 'competition',
  'Summer Program': 'summer', 'Course': 'course', 'Volunteering': 'volunteering',
  'Internship': 'internship', 'Conference': 'conference', 'Fellowship': 'fellowship'
};
const LEGACY_FE_CAT = {
  hackathon: 'Hackathon', olympiad: 'Olympiad', competition: 'Competition',
  summer: 'Summer Program', course: 'Course', volunteering: 'Volunteering',
  internship: 'Internship', conference: 'Conference', fellowship: 'Fellowship',
  event: 'Conference'
};
const FE_FMT_LEGACY = { 'Online': 'Онлайн', 'Offline': 'Офлайн', 'Hybrid': 'Гибрид' };
const LEGACY_FMT_FE = { 'Онлайн': 'Online', 'Офлайн': 'Offline', 'Гибрид': 'Hybrid', 'Онлайн + очно': 'Hybrid' };

/* v1.72: «популярно за неделю»: открыл карточку — 1, перешёл на сайт — 3, сохранил — 4;
   trendPeople — сколько разных людей это сделали за 7 дней */
async function feTrend(env, events) {
  try {
    const since = new Date(Date.now() - 7 * 864e5).toISOString();
    const [hits, saves] = await Promise.all([
      env.DB.prepare("select event_id, user_id, sum(case kind when 'visit' then 3 else 1 end) pts from feed_hits where day >= ? group by event_id, user_id").bind(since.slice(0, 10)).all(),
      env.DB.prepare('select event_id, user_id from saved_events where created_at >= ?').bind(since).all()
    ]);
    const score = {}, people = {};
    const add = (ev, user, pts) => {
      score[ev] = (score[ev] || 0) + pts;
      (people[ev] = people[ev] || new Set()).add(user);
    };
    (hits.results || []).forEach((r) => add(r.event_id, r.user_id, Number(r.pts) || 0));
    (saves.results || []).forEach((r) => add(r.event_id, r.user_id, 4));
    events.forEach((ev) => { ev.trend = score[ev.id] || 0; ev.trendPeople = people[ev.id] ? people[ev.id].size : 0; });
  } catch (e) { /* без тренда лента всё равно работает */ }
  return events;
}
/* v1.95: у курса «уровня» нет; местная программа без слова «международный» — не международная */
function feTierShown(r) {
  if (r.category === 'Course') return '';
  const t = r.prestige_tier || '', loc = String(r.location || '').toLowerCase();
  if (t !== 'Tier 1' || !/казахстан|kazakhstan/.test(loc) || /global|весь мир/.test(loc)) return t;
  return /международн|international|стран(ы|ах)? мира/i.test([r.title, r.short_pitch, r.description, r.sub_tags].join(' ')) ? t : 'Tier 2';
}
/* формат не указан — берём из места, а не пишем «Онлайн» всем подряд */
function feFormatShown(r) {
  if (r.format) return FE_FMT_LEGACY[r.format] || r.format;
  const loc = String(r.location || '');
  return /онлайн|online|global|весь мир/i.test(loc) ? 'Онлайн' : (loc.trim() ? 'Офлайн' : '');
}
/* даты прошлогодней смены не показываем */
function feDatesShown(r) {
  const end = feDatesEnd(r.event_dates);
  return end && end < new Date().toISOString().slice(0, 10) ? '' : (r.event_dates || '');
}
const feToEvent = (r) => ({
  id: r.id, title: r.title, category: FE_LEGACY_CAT[r.category] || 'event',
  organizer: r.organizer || '', description: r.description || '',
  deadlineDate: r.deadline || '', format: feFormatShown(r),
  eligibility: [r.eligibility_grade, r.eligibility_notes].filter(Boolean).join(' · '),
  location: r.location || '', isFree: r.cost === 'Free',
  image: r.cover_image || '', priority: r.priority || 0, link: r.apply_url || '',
  tags: P(r.sub_tags, []), status: r.status || 'draft',
  applicants: r.applicants || 0, views: r.views || 0,
  /* поля мастер-схемы, нужные карточке */
  shortPitch: r.short_pitch || '', cost: r.cost || '', priceDetails: r.price_details || '',
  eventDates: feDatesShown(r), benefits: r.benefits || '', prestigeTier: feTierShown(r),
  eligibilityGrade: r.eligibility_grade || '', eligibilityNotes: r.eligibility_notes || '',
  applyUrl: r.apply_url || '', coverImage: r.cover_image || '', extraDetails: r.extra_details || ''
});

/* старая форма события → поля feed_events (шим для /api/events и сидов) */
const legacyToFeed = (ev) => {
  const desc = String(ev.description || '');
  return {
    title: str(ev.title, 160) || 'Без названия',
    category: LEGACY_FE_CAT[ev.category] || 'Conference',
    subTags: ev.tags || [],
    shortPitch: str(ev.shortPitch || (desc ? desc.split(/(?<=\.)\s+/)[0] : ''), 140),
    description: desc,
    format: LEGACY_FMT_FE[ev.format] || (['Online', 'Offline', 'Hybrid'].includes(ev.format) ? ev.format : 'Online'),
    location: str(ev.location, 120),
    eligibilityGrade: str(ev.eligibility, 60),
    cost: ev.isFree === false ? 'Paid' : 'Free',
    deadline: str(ev.deadlineDate, 40),
    applyUrl: str(ev.link, 400),
    coverImage: str(ev.image, 400),
    status: ['draft', 'published', 'expired'].includes(ev.status) ? ev.status : 'published',
    organizer: str(ev.organizer, 120),
    priority: Number(ev.priority) || 0,
    views: Number(ev.views) || 0,
    applicants: Number(ev.applicants) || 0
  };
};

const toPost = (r) => ({
  id: r.id, authorId: r.author_id, text: r.text, tag: r.tag, status: r.status,
  likes: r.likes || 0, createdAt: r.created_at, resolvedAt: r.resolved_at || null
});

/* ───────────────────────── сессии и OTP ───────────────────────── */

const SESSION_DAYS = 30;
/* v1.39: сессия «скользящая» — пока человек заходит, срок отодвигается.
   Продлеваем не на каждом запросе (это лишняя запись в D1), а когда до конца
   осталось меньше SESSION_RENEW_BELOW — то есть примерно раз в 10 дней. */
const SESSION_RENEW_BELOW = (SESSION_DAYS - 10) * 864e5;

/* продлить сессию, если она подходит к концу; вернуть актуальный срок */
async function touchSession(env, sid, expiresAt) {
  const left = Date.parse(expiresAt) - Date.now();
  if (!Number.isFinite(left) || left >= SESSION_RENEW_BELOW) return expiresAt;
  const next = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  try {
    await env.DB.prepare('update sessions set expires_at=? where id=?').bind(next, sid).run();
  } catch (e) { /* продление не критично: сессия ещё жива */ }
  return next;
}

async function createSession(env, userId, ua) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  await env.DB.prepare('insert into sessions (id,user_id,created_at,expires_at,ua) values (?,?,?,?,?)')
    .bind(await sha256(token), userId, nowISO(), expires, str(ua, 120)).run();
  return { token, expires };
}

async function sessionRow(request, env) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const sid = await sha256(token);
  const row = await env.DB.prepare('select * from sessions where id=? and expires_at > ?')
    .bind(sid, nowISO()).first();
  if (!row) return null;
  /* v1.39: скользящий срок — активный пользователь не вылетает */
  row.expires_at = await touchSession(env, sid, row.expires_at);
  return row;
}

async function currentUser(request, env) {
  const row = await sessionRow(request, env);
  if (!row) return null;
  const user = await env.DB.prepare('select * from users where id=?').bind(row.user_id).first();
  if (!user || user.blocked) return null;
  return toUser(user);
}

async function audit(env, actorId, action, target, detail) {
  await env.DB.prepare('insert into audit_log (id,actor_id,action,target,detail,created_at) values (?,?,?,?,?,?)')
    .bind(uid('log'), actorId || null, action, target || null, detail || null, nowISO()).run();
}

/* ───────────────────────── вход / регистрация ───────────────────────── */

async function resolveLogin(env, login) {
  const key = str(login, 120).toLowerCase();
  if (!key) return null;
  const direct = await env.DB.prepare('select user_id from user_logins where login=?').bind(key).first();
  if (direct) return direct.user_id;
  const byEmail = await env.DB.prepare('select id from users where lower(email)=?').bind(key).first();
  return byEmail ? byEmail.id : null;
}

async function authLogin(request, env, origin, body) {
  const login = str(body.login, 120);
  const password = String(body.password || '');
  if (!login || !password) return json({ ok: false, error: 'Введите логин и пароль' }, 400, origin);

  const userId = await resolveLogin(env, login);
  if (!userId) return json({ ok: false, error: 'Неверный логин или пароль' }, 401, origin);

  const user = await env.DB.prepare('select * from users where id=?').bind(userId).first();
  if (!user) return json({ ok: false, error: 'Неверный логин или пароль' }, 401, origin);
  if (user.blocked) return json({ ok: false, error: 'Аккаунт заблокирован администратором' }, 403, origin);

  let ok = false;
  let viaOtp = false;

  if (user.pass_hash && user.salt) {
    ok = safeEqual(await hashPassword(password, user.salt), user.pass_hash);
  } else if (user.pass) {
    ok = safeEqual(password, user.pass);
  }

  // одноразовый пароль (24 часа, вход один раз)
  if (!ok) {
    const otps = await env.DB.prepare(
      'select * from otp_codes where user_id=? and used=0 and expires_at > ?'
    ).bind(userId, nowISO()).all();
    for (const row of otps.results || []) {
      if (safeEqual(await hashPassword(password.toUpperCase(), row.salt), row.code_hash)) {
        await env.DB.prepare('update otp_codes set used=1 where id=?').bind(row.id).run();
        ok = true;
        viaOtp = true;
        break;
      }
    }
  }

  if (!ok) return json({ ok: false, error: 'Неверный логин или пароль' }, 401, origin);

  const session = await createSession(env, user.id, request.headers.get('user-agent'));
  await audit(env, user.id, viaOtp ? 'login.otp' : 'login', user.id, user.name);
  return json({
    ok: true, token: session.token, expires: session.expires,
    user: publicUser(toUser(user), true), viaOtp
  }, 200, origin);
}

/* v1.91: стереть личные данные ученика. Сообщения в чужих чатах и комментарии остаются
   без имени (у собеседников не рвётся переписка); свои треды, роадмап, документы, подписки — удаляются. */
async function deleteOwnAccount(env, id) {
  const db = env.DB;
  const run = (sql, ...a) => db.prepare(sql).bind(...a).run().catch(() => {});
  const myPosts = await db.prepare('select id from posts where author_id=?').bind(id).all().catch(() => ({ results: [] }));
  for (const p of (myPosts.results || [])) {
    await run('delete from post_comments where post_id=?', p.id);
    await run('delete from post_likes where post_id=?', p.id);
  }
  await run('delete from posts where author_id=?', id);
  /* команды, где он лидер: передать следующему участнику или удалить пустую */
  const led = await db.prepare('select id from teams where lead_id=?').bind(id).all().catch(() => ({ results: [] }));
  for (const tm of (led.results || [])) {
    const next = await db.prepare('select user_id from team_members where team_id=? and user_id<>? limit 1').bind(tm.id, id).first().catch(() => null);
    if (next) await run('update teams set lead_id=? where id=?', next.user_id, tm.id);
    else await run('delete from teams where id=?', tm.id);
  }
  for (const tbl of ['sessions', 'user_logins', 'otp_codes', 'applications', 'feed_hits', 'saved_events', 'post_likes',
    'team_members', 'goals', 'tasks', 'plan_items', 'push_subs', 'notifications', 'ai_usage', 'org_students',
    'org_portfolio', 'org_sprints', 'org_reports']) {
    await run('delete from ' + tbl + ' where user_id=?', id);
  }
  await run('update org_call_slots set student_id=null where student_id=?', id);
  await run('update org_slots set student_id=null where student_id=?', id);
  /* из групп выходит, из личных чатов — нет: собеседник видит «Удалённый пользователь» */
  await run("delete from chat_members where user_id=? and chat_id in (select id from chats where coalesce(kind,'')<>'direct')", id);
  await run(`update users set name='Удалённый пользователь', email=null, pass=null, pass_hash=null, salt=null,
    grade=null, school=null, city=null, position=null, avatar=null, skills='[]', interests='[]', portfolio=null,
    org_id=null, org_role=null, username=null, privacy=null, admin_note=null, admin_tags='[]', blocked=1,
    deleted_at=? where id=?`, nowISO(), id);
}

async function authRegister(request, env, origin, body) {
  const name = str(body.name, 120);
  const login = str(body.login, 120).toLowerCase();
  const password = String(body.password || '');

  if (name.length < 2) return json({ ok: false, error: 'Введите имя' }, 400, origin);
  if (!/^[a-z0-9._@-]{3,40}$/.test(login)) {
    return json({ ok: false, error: 'Логин: 3–40 символов, латиница, цифры, . _ - @' }, 400, origin);
  }
  if (password.length < 6) return json({ ok: false, error: 'Пароль минимум 6 символов' }, 400, origin);
  /* v1.91: без согласия на обработку данных регистрации нет; младше 14 — только с родителем (пока недоступно) */
  const cs = body.consent && typeof body.consent === 'object' ? body.consent : {};
  if (!cs.age14) return json({ ok: false, error: 'Пока зарегистрироваться можно только с 14 лет. Регистрация с согласием родителя появится позже.' }, 400, origin);
  if (!cs.pd) return json({ ok: false, error: 'Нужно согласие на обработку персональных данных' }, 400, origin);
  if (await resolveLogin(env, login)) return json({ ok: false, error: 'Такой логин уже занят' }, 409, origin);

  const id = uid('u');
  const salt = newSalt();
  const hash = await hashPassword(password, salt);
  const colors = ['mint', 'sky', 'sun', 'blush', 'lavender'];
  const color = colors[Math.floor(Math.random() * colors.length)];

  await env.DB.prepare(
    `insert into users (id,name,email,pass_hash,salt,role,grade,school,city,color,created_at)
     values (?,?,?,?,?,'student',?,?,?,?,?)`
  ).bind(id, name, login.includes('@') ? login : null, hash, salt,
    str(body.grade, 40), str(body.school, 120), str(body.city, 60), color, nowISO()).run();  // аудит: без «Школа №1520 · Москва» по умолчанию

  await env.DB.prepare('insert into user_logins (login,user_id,created_at) values (?,?,?)')
    .bind(login, id, nowISO()).run();
  {
    const ua = request.headers.get('user-agent');
    await env.DB.prepare('update users set consent=? where id=?')
      .bind(JSON.stringify({ pd: CONSENT_VERSION, ai: !!cs.ai, at: nowISO() }), id).run();
    await consentLog(env, id, 'age14', true, ua);
    await consentLog(env, id, 'pd', true, ua);
    await consentLog(env, id, 'ai', !!cs.ai, ua);
  }
  if (USERNAME_RE.test(login) && !USERNAME_RESERVED.has(login)) {
    await env.DB.prepare('update users set username=? where id=? and not exists (select 1 from users where username=?)')
      .bind(login, id, login).run().catch(() => {});
  }

  const session = await createSession(env, id, request.headers.get('user-agent'));
  const user = await env.DB.prepare('select * from users where id=?').bind(id).first();
  await audit(env, id, 'register', id, name);
  return json({ ok: true, token: session.token, expires: session.expires, user: publicUser(toUser(user), true) }, 201, origin);
}

async function authLogout(request, env, origin, me) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (token) await env.DB.prepare('delete from sessions where id=?').bind(await sha256(token)).run();
  if (me && me.id) {
    try { await audit(env, me.id, 'logout', me.id, me.name); } catch (e) { /* ignore */ }
  }
  return json({ ok: true }, 200, origin);
}

/* ───────────────────────── снапшот ───────────────────────── */

async function bootstrap(env, origin, me) {
  const db = env.DB;
  const q = (sql) => db.prepare(sql).all();

  // ограничиваем объёмы: даже если база вырастет, ответ останется предсказуемым
  const saved = await db.prepare('select event_id from saved_events where user_id=?').bind(me.id).all();
  const aiKeys = await db.prepare('select count(*) as c from ai_keys where enabled=1').first();
  const aiEnabled = !!((aiKeys && aiKeys.c) || env.GEMINI_KEYS || env.GEMINI_KEY);

  // организации отдаём только управляющим/админам, не менторам
  const orgRows = (me && ['root', 'admin', 'org'].includes(me.role) && me.orgRole !== 'mentor')
    ? await db.prepare(
        `select o.*, u.name as manager_name,
           (select count(*) from users x where x.org_id=o.id and x.role='student' and coalesce(x.org_role,'')!='mentor') as students
         from organizations o left join users u on u.id=o.manager_id
         order by o.created_at`
      ).all()
    : { results: [] };

  const planRows = me
    ? await db.prepare('select * from plan_items where user_id=? order by start_at limit 600').bind(me.id).all()
    : { results: [] };

  const myOrgSlotRows = (me && me.role === 'student')
    ? await db.prepare('select * from org_slots where student_id=? order by date limit 300').bind(me.id).all()
    : { results: [] };

  // личное (чаты, сообщения, цели, задачи) — только своё: чужие переписки и планы не отдаём никому,
  // включая админов платформы (у них свои ручки в админке)
  const mine = (sql) => db.prepare(sql).bind(me.id).all();
  const MY_CHATS = 'select chat_id from chat_members where user_id=?';

  const [users, events, posts, goals, tasks, teams, members, chats, chatMembers, messages, comments, likes] =
    await Promise.all([
      q('select * from users order by created_at desc limit 500'),
      q("select * from feed_events where status='published' order by priority desc, case when deadline is null or deadline='' or deadline='Rolling' then 1 else 0 end, deadline asc limit 300"),
      q('select * from posts order by created_at desc limit 200'),
      mine('select * from goals where user_id=? limit 500'),
      mine('select * from tasks where user_id=? limit 2000'),
      q('select * from teams order by created_at desc limit 100'),
      q('select * from team_members'),
      mine(`select * from chats where id in (${MY_CHATS}) order by last_at desc`),
      mine(`select * from chat_members where chat_id in (${MY_CHATS})`),
      mine(`select * from messages where chat_id in (${MY_CHATS}) order by created_at desc limit 2000`),
      q('select * from post_comments order by created_at'),
      q('select * from post_likes')
    ]);

  /* v1.95: сотрудникам агентств треды и поиск команды не отдаём совсем (раньше их прятал только интерфейс) */
  if (isStaffUser(me)) {
    posts.results = []; comments.results = [];
    const inTeam = new Set(members.results.filter((x) => x.user_id === me.id).map((x) => x.team_id));
    teams.results = teams.results.filter((t) => t.lead_id === me.id || inTeam.has(t.id));
  }
  /* v1.95: людей в базе может быть больше 500: берём новых, а всех, кто нужен на экране
     (я, собеседники, авторы тредов и ответов, команды, своя организация), догружаем отдельно */
  {
    const have = new Set(users.results.map((u) => u.id));
    if (have.size >= 500) {
      const need = new Set([me.id]);
      chatMembers.results.forEach((x) => need.add(x.user_id));
      posts.results.forEach((p) => need.add(p.author_id));
      const shownPosts = new Set(posts.results.map((p) => p.id));
      comments.results.forEach((c) => { if (shownPosts.has(c.post_id)) need.add(c.author_id); });
      const shownTeams = new Set(teams.results.map((t) => { need.add(t.lead_id); return t.id; }));
      members.results.forEach((x) => { if (shownTeams.has(x.team_id)) need.add(x.user_id); });
      const miss = [...need].filter((id) => id && !have.has(id)).slice(0, 2000);
      const more = [];
      if (miss.length) more.push(...((await db.prepare('select * from users where id in (select value from json_each(?))').bind(JSON.stringify(miss)).all()).results || []));
      if (me.orgId) more.push(...((await db.prepare('select * from users where org_id=? limit 1000').bind(me.orgId).all()).results || []));
      more.forEach((u) => { if (!have.has(u.id)) { have.add(u.id); users.results.push(u); } });
    }
    users.results.sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
  }
  /* v1.95: сохранённые и добавленные в роадмап возможности отдаём и после дедлайна — раньше они молча исчезали */
  {
    const have = new Set(events.results.map((x) => x.id));
    const need = [...new Set((saved.results || []).map((r) => r.event_id)
      .concat((planRows.results || []).map((r) => r.event_id), (myOrgSlotRows.results || []).map((r) => r.event_id)))].filter((id) => id && !have.has(id));
    if (need.length) {
      const old = await db.prepare("select * from feed_events where status in ('published','expired') and id in (select value from json_each(?)) limit 300").bind(JSON.stringify(need)).all();
      events.results = events.results.concat(old.results || []);
    }
  }

  const byChat = {};
  messages.results.slice().reverse().forEach((m) => {
    (byChat[m.chat_id] = byChat[m.chat_id] || []).push({
      id: m.id, authorId: m.author_id, text: m.text, at: m.created_at,
      editedAt: m.edited_at || null, attachment: P(m.attachment, null),
      reactions: P(m.reactions, null)
    });
  });
  Object.keys(byChat).forEach((k) => { byChat[k] = byChat[k].slice(-150); });
  const byPost = {};
  comments.results.forEach((c) => {
    (byPost[c.post_id] = byPost[c.post_id] || []).push({
      id: c.id, postId: c.post_id, authorId: c.author_id, text: c.text,
      createdAt: c.created_at, editedAt: c.edited_at || null
    });
  });
  const memByTeam = {};
  members.results.forEach((m) => (memByTeam[m.team_id] = memByTeam[m.team_id] || []).push(m.user_id));
  const memByChat = {};
  chatMembers.results.forEach((m) => (memByChat[m.chat_id] = memByChat[m.chat_id] || []).push(m.user_id));
  const likesByPost = {};
  likes.results.forEach((l) => (likesByPost[l.post_id] = (likesByPost[l.post_id] || 0) + 1));

  const unread = me ? await unreadMap(db, me.id) : {};
  const contactSet = new Set();
  (chatMembers.results || []).forEach((r) => contactSet.add(r.user_id));
  const ownerByChat = {};
  const adminsByChat = {};
  (chatMembers.results || []).forEach((r) => {
    if (r.role === 'owner') ownerByChat[r.chat_id] = r.user_id;
    if (r.role === 'admin') (adminsByChat[r.chat_id] = adminsByChat[r.chat_id] || {})[r.user_id] = adminPermsOf(r);
  });
  (teams.results || []).forEach((t) => { if (t.lead_id) ownerByChat['chat_' + t.id] = t.lead_id; });
  const mutedSet = {};
  if (me) (chatMembers.results || []).forEach((r) => { if (r.user_id === me.id && r.muted) mutedSet[r.chat_id] = 1; });

  /* чьи баллы видит сотрудник: ментор — только своих учеников, админ агентства — всех учеников агентства */
  let myStudents = new Set();
  if (isStaffUser(me) && me.orgId) {
    const r = me.orgRole === 'mentor'
      ? await db.prepare("select s.user_id as id from org_students s join users u on u.id=s.user_id where s.mentor_id=? and u.org_id=? and u.role='student' and coalesce(u.org_role,'')!='mentor'").bind(me.id, me.orgId).all()
      : await db.prepare("select id from users where org_id=? and role='student' and coalesce(org_role,'')!='mentor'").bind(me.orgId).all();
    myStudents = new Set((r.results || []).map((x) => x.id));
  }

  return json({
    ok: true, source: 'cloud', serverTime: nowISO(), build: BUILD,
    me: me ? publicUser(me, true) : null,
    users: users.results.map((u) => {
      const tu = toUser(u);
      if (me && tu.id !== me.id && !profileVisible(me, u, contactSet.has(tu.id))) return hiddenUser(tu);
      return publicUser(tu, me && tu.id === me.id, myStudents.has(tu.id) ? 'staff' : 'open');
    }),
    events: await feTrend(env, events.results.map(feToEvent)),
    posts: posts.results.map((p) => Object.assign(toPost(p), {
      comments: byPost[p.id] || [], likedBy: likesByPost[p.id] || 0
    })),
    teams: teams.results.filter((t) => (t.visibility || 'public') !== 'private' ||
        (me && (t.lead_id === me.id || (memByTeam[t.id] || []).includes(me.id)))).map((t) => {
      const tMembers = memByTeam[t.id] || [];
      const canInvite = !!(me && (t.lead_id === me.id || tMembers.includes(me.id)));
      return {
        id: t.id, title: t.title, description: t.description, type: t.type,
        spotsOpen: t.spots_open, leadId: t.lead_id, tags: P(t.tags, []),
        roles: P(t.roles, []), city: t.city || '', eventId: t.event_id || '', listing: !!t.listing,
        status: t.status, createdAt: t.created_at, members: tMembers, visibility: t.visibility || 'public',
        inviteCode: canInvite ? (t.invite_code || '') : ''
      };
    }),
    chats: chats.results.map((c) => ({
      id: c.id, title: c.title, kind: c.kind || 'group', unread: unread[c.id] || 0,
      muted: !!mutedSet[c.id],
      avatar: c.avatar || null, description: c.description || '',
      memberPerms: memberPermsOf(c), ownerId: ownerByChat[c.id] || '', admins: adminsByChat[c.id] || {},
      lastAt: c.last_at, pinnedMsgId: c.pinned_msg_id || '',
      memberIds: memByChat[c.id] || [], messages: byChat[c.id] || []
    })),
    saved: (saved.results || []).map((r) => r.event_id),
    plan: (planRows.results || []).map(toPlan).concat((myOrgSlotRows.results || []).map(orgSlotToPlan)),
    goals: goals.results.map((g) => ({ id: g.id, userId: g.user_id, title: g.title, createdAt: g.created_at })),
    tasks: tasks.results.map((t) => ({
      id: t.id, goalId: t.goal_id, userId: t.user_id, title: t.title,
      dateLabel: t.date_label, status: t.status
    })),
    orgs: (orgRows.results || []).map((o) => ({
      id: o.id, name: o.name, plan: o.plan || 'agency', city: o.city || '', contact: o.contact || '',
      status: o.status || 'active', managerId: o.manager_id || null, managerName: o.manager_name || '',
      students: o.students || 0, createdAt: o.created_at
    })),
    aiEnabled,
    limits: { users: 500, events: 300, posts: 200, messagesPerChat: 150 }
  }, 200, origin);
}

/* ───────────────────────── Gemini ───────────────────────── */

const splitModels = (raw) => String(raw || '')
  .split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean)
  .map((x) => x.slice(0, 60))
  .filter((x) => /^[A-Za-z0-9._:\/-]+$/.test(x));

// отозванный инвайт/ссылка: срок в прошлом (а не «сейчас», иначе в ту же миллисекунду он ещё действует)
const INVITE_REVOKED_AT = '1970-01-01T00:00:00.000Z';
const AI_ATTEMPT_TIMEOUT_MS = 8000;    // аудит 2.8: одна модель/ключ — 8 с, дольше считаем «не ответила»
/* Аудит 2.8: ключ, который только что упал (таймаут, 5xx, сеть), пропускаем 10 минут,
   если есть другие ключи, — чтобы мёртвый первый ключ не съедал время каждого запроса.
   Память на уровне изолята воркера: после перезапуска ключ пробуется снова. */
const AI_KEY_COOLDOWN_MS = 10 * 60 * 1000;
const aiKeyDownUntil = new Map();
const DEFAULT_AI_MODEL = 'gemini-flash-latest';  // актуальное имя: старые gemini-2.0-flash у Google отключены

/* Порядок моделей задаёт админ: сначала первая, при ошибке/лимите — следующая.
   Источники по приоритету: meta.ai_models (админка) → секрет GEMINI_MODELS → модель из запроса. */
async function resolveAiModels(env, modelFallback) {
  try {
    const row = await env.DB.prepare("select value from meta where key='ai_models'").first();
    const list = row && row.value ? splitModels(row.value) : [];
    if (list.length) return list;
  } catch (e) { /* базы может не быть — не критично */ }
  const envList = splitModels(env.GEMINI_MODELS);
  if (envList.length) return envList;
  return [modelFallback || DEFAULT_AI_MODEL];
}

async function callGemini(env, prompt, model, keyOverride, endpointOverride, modelsOverride, opts) {
  const maxTok = (opts && opts.maxTokens) || 900;
  const temp = opts && typeof opts.temperature === 'number' ? opts.temperature : 0.7;
  const attemptMs = (opts && opts.timeoutMs) || AI_ATTEMPT_TIMEOUT_MS;
  let rows = [];
  if (keyOverride) {
    rows = [{ secret: keyOverride, endpoint: endpointOverride || '', models: Array.isArray(modelsOverride) ? modelsOverride.join(',') : (modelsOverride || '') }];
  } else {
    const fromDb = await env.DB.prepare('select secret,endpoint,models from ai_keys where enabled=1 order by created_at').all();
    rows = fromDb.results || [];
    if (!rows.length) {
      rows = String(env.GEMINI_KEYS || env.GEMINI_KEY || '').split(',').map((k) => k.trim()).filter(Boolean)
        .map((secret) => ({ secret, endpoint: '', models: '' }));
    }
  }

  const globalModels = await resolveAiModels(env, model);
  if (!rows.length) {
    throw new Error('Нет доступных ключей: добавьте в админке или задайте GEMINI_KEYS (модели: ' + globalModels.join(' → ') + ')');
  }

  const errors = [];
  const attempts = [];

  /* Ключи идут в порядке добавления, внутри ключа — его собственные модели,
     а если у ключа список пуст — модели по умолчанию из админки. */
  const nowMs = Date.now();
  const hasHealthy = rows.some((r) => !(aiKeyDownUntil.get(r.secret) > nowMs));
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!keyOverride && hasHealthy && aiKeyDownUntil.get(row.secret) > nowMs) {
      attempts.push({ key: i + 1, model: '-', error: 'пропущен: недавно не отвечал' });
      continue;
    }
    let keyFailedHard = false;
    const own = keyOverride ? splitModels(Array.isArray(modelsOverride) ? modelsOverride.join(',') : modelsOverride) : splitModels(row.models);
    const models = own.length ? own : globalModels;
    const secret = row.secret;
    const endpoint = (row.endpoint || 'https://generativelanguage.googleapis.com/v1beta').trim();
    const openai = /\/chat\/completions|\/v1\/completions/.test(endpoint);

    for (let mi = 0; mi < models.length; mi++) {
      const chosen = models[mi];
      let url = endpoint
        .replace(/\{key\}/g, encodeURIComponent(secret))
        .replace(/\{model\}/g, encodeURIComponent(chosen));
      const headers = { 'content-type': 'application/json' };
      let payload;
      if (openai) {
        if (!/\{key\}/.test(endpoint)) headers.authorization = 'Bearer ' + secret;
        payload = { model: chosen, messages: [{ role: 'user', content: prompt }], max_tokens: maxTok, temperature: temp };
      } else {
        if (!/\{key\}/.test(endpoint)) {
          url = endpoint.replace(/\/$/, '') + `/models/${chosen}:generateContent?key=${encodeURIComponent(secret)}`;
        }
        payload = {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: temp, maxOutputTokens: maxTok }
        };
      }

      try {
        // одна попытка не должна висеть: иначе фолбэк не успевает дойти до рабочей модели
        const signal = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout)
          ? AbortSignal.timeout(attemptMs)
          : undefined;
        const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload), signal });
        const raw = await res.text();
        const fail = (why) => {
          errors.push('ключ #' + (i + 1) + ' ' + chosen + ': ' + why);
          attempts.push({ key: i + 1, model: chosen, error: why });
        };
        if (res.status === 429 || res.status === 403) { fail('лимит'); continue; }
        if (!res.ok) { fail(String(res.status) + ' ' + raw.slice(0, 120)); continue; }
        let data = {};
        try { data = JSON.parse(raw); } catch (e) { fail('не JSON'); continue; }
        const text = openai
          ? ((data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '')
          : ((data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [])
              .map((p) => p.text).join('');
        if (!text) { fail('пустой ответ'); continue; }
        aiKeyDownUntil.delete(secret);
        return { text, model: chosen, key: i + 1, raw, status: res.status, attempts };
      } catch (e) {
        const why = (e && e.name === 'TimeoutError') ? 'таймаут ' + Math.round(AI_ATTEMPT_TIMEOUT_MS / 1000) + 'с' : String(e.message || e);
        errors.push('ключ #' + (i + 1) + ' ' + chosen + ': ' + why);
        attempts.push({ key: i + 1, model: chosen, error: why });
        keyFailedHard = true;
      }
    }
    if (keyFailedHard && !keyOverride) aiKeyDownUntil.set(secret, Date.now() + AI_KEY_COOLDOWN_MS);
  }

  const err = new Error('Все ключи и модели недоступны: ' + errors.join('; '));
  err.raw = errors.join('\n');
  err.attempts = attempts;
  throw err;
}

/* ───────────────────────── ОСНОВНОЙ РОУТЕР ───────────────────────── */

let apiOriginSaved = '';
async function api(request, env, url, origin, ctx) {
  await ensureReady(env);

  // id приходят из encodeURIComponent — декодируем, иначе кириллица в id не найдётся
  let path = url.pathname.replace(/^\/api/, '');
  try { path = decodeURIComponent(path); } catch (e) { /* уже декодировано */ }
  const method = request.method;
  const body = ['POST', 'PATCH', 'PUT'].includes(method) ? await request.json().catch(() => ({})) : {};
  const db = env.DB;
  /* v1.61: картинки возможностей — публично, с долгим кэшем */
  const imgM = path.match(/^\/img\/([A-Za-z0-9_-]+)$/);
  if (imgM && method === 'GET') {
    const r = await db.prepare('select mime, data from fe_images where id=?').bind(imgM[1]).first();
    if (!r) return json({ ok: false, error: 'Нет картинки' }, 404, origin);
    const bin = atob(r.data); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Response(bytes, { status: 200, headers: Object.assign({}, CORS(origin), { 'content-type': r.mime, 'cache-control': 'public, max-age=31536000, immutable' }) });
  }
  if (apiOriginSaved !== url.origin) {
    apiOriginSaved = url.origin;
    await db.prepare("insert or replace into meta (key, value) values ('api_origin', ?)").bind(url.origin).run().catch(() => {});
  }
  const me = await currentUser(request, env);

  const notAuth = () => json({ ok: false, error: 'Нужен вход' }, 401, origin);
  const notAdmin = () => (me.role === 'admin' || me.role === 'root'
    ? null
    : json({ ok: false, error: 'Только для администратора' }, 403, origin));
  const notRoot = () => (me.role === 'root' ? null : json({ ok: false, error: 'Только для владельца' }, 403, origin));

  /* ── служебное: только по ключу ── */
  if (path === '/health' || path === '/ping') {
    // аудит, волна 3: клиент проверяет /api/health без ключа — отдаём только «жив» и сборку,
    // подробности (счётчики, ключи ИИ) — по-прежнему только с ключом
    if (!keyOk(url)) return json({ ok: true, service: 'student-hub-api', build: BUILD, time: nowISO() }, 200, origin);
    const [e, u, a, k] = await Promise.all([
      db.prepare('select count(*) as c from feed_events').first(),
      db.prepare('select count(*) as c from users').first(),
      db.prepare('select count(*) as c from ai_keys where enabled=1').first(),
      db.prepare('select count(*) as c from ai_prompts').first()
    ]);
    return json({
      ok: true, service: 'student-hub-api', build: BUILD, db: true,
      events: e ? e.c : 0, users: u ? u.c : 0,
      aiKeys: a ? a.c : 0, prompts: k ? k.c : 0,
      ai: !!((a && a.c) || env.GEMINI_KEYS || env.GEMINI_KEY), time: nowISO()
    }, 200, origin);
  }

  /* ── авторизация ── */
  if (path === '/auth/login' && method === 'POST') return authLogin(request, env, origin, body);
  if (path === '/auth/register' && method === 'POST') return authRegister(request, env, origin, body);
  if (path === '/auth/logout' && method === 'POST') return authLogout(request, env, origin, me);

  /* аудит 2.6: первый вход по одноразовой ссылке — ученик сам задаёт пароль */
  const mSetup = path.match(/^\/auth\/setup\/([a-f0-9]{32,80})$/);
  if (mSetup && (method === 'GET' || method === 'POST')) {
    const inv = await db.prepare("select * from org_invites where id=? and kind='setup'").bind(await sha256(mSetup[1])).first();
    if (!inv || inv.used_at || String(inv.expires_at) < nowISO()) {
      return json({ ok: false, error: 'Ссылка недействительна или уже использована. Попросите новую у организации.' }, 410, origin);
    }
    const u = await db.prepare('select * from users where id=?').bind(inv.user_id).first();
    if (!u || u.blocked) return json({ ok: false, error: 'Аккаунт недоступен' }, 410, origin);
    const lg = await db.prepare('select login from user_logins where user_id=? order by created_at limit 1').bind(u.id).first();
    if (method === 'GET') {
      return json({ ok: true, name: u.name, login: (lg && lg.login) || u.email || '' }, 200, origin);
    }
    const pwd = String(body.password || '');
    if (pwd.length < 8) return json({ ok: false, error: 'Пароль — минимум 8 символов' }, 400, origin);
    const salt = newSalt();
    await db.batch([
      db.prepare('update users set pass_hash=?, salt=? where id=?').bind(await hashPassword(pwd, salt), salt, u.id),
      db.prepare('update org_invites set used_at=?, used_by=?, uses=uses+1 where id=?').bind(nowISO(), u.id, inv.id),
      db.prepare('delete from sessions where user_id=?').bind(u.id)
    ]);
    const session = await createSession(env, u.id, request.headers.get('user-agent'));
    await audit(env, u.id, 'auth.setup', u.id, u.name);
    return json({ ok: true, token: session.token, expires: session.expires, user: publicUser(toUser(u), true) }, 200, origin);
  }

  /* v1.91: согласия. pd — обработка данных (обязательно), ai — передача текста в Google Gemini (по желанию) */
  if (path === '/auth/consent' && method === 'POST') {
    if (!me) return notAuth();
    const cur = consentOf(me);
    const ua = request.headers.get('user-agent');
    const next = Object.assign({}, cur);
    if (body.pd === true) {
      if (!body.age14) return json({ ok: false, error: 'Пока пользоваться kk. можно только с 14 лет. Вариант с согласием родителя появится позже.' }, 400, origin);
      next.pd = CONSENT_VERSION;
      await consentLog(env, me.id, 'age14', true, ua);
      await consentLog(env, me.id, 'pd', true, ua);
    }
    if (typeof body.ai === 'boolean' && body.ai !== cur.ai) {
      next.ai = body.ai;
      await consentLog(env, me.id, 'ai', body.ai, ua);
    }
    next.at = nowISO();
    await db.prepare('update users set consent=? where id=?').bind(JSON.stringify(next), me.id).run();
    return json({ ok: true, consent: { pd: next.pd, ai: next.ai, at: next.at }, version: CONSENT_VERSION }, 200, origin);
  }
  if (path === '/auth/consent' && method === 'GET') {
    if (!me) return notAuth();
    const r = await db.prepare('select kind, version, value, created_at from consents where user_id=? order by created_at desc limit 100').bind(me.id).all();
    return json({ ok: true, version: CONSENT_VERSION, consent: consentOf(me),
      log: (r.results || []).map((x) => ({ kind: x.kind, version: x.version, value: !!x.value, at: x.created_at })) }, 200, origin);
  }

  /* v1.91: ученик сам удаляет аккаунт. Личные данные стираются; запись остаётся пустой
     «Удалённый пользователь», чтобы у остальных не рвались чаты и обсуждения. */
  if (path === '/auth/account/delete' && method === 'POST') {
    if (!me) return notAuth();
    if (str(body.confirm, 20) !== 'УДАЛИТЬ') return json({ ok: false, error: 'Для подтверждения введите УДАЛИТЬ' }, 400, origin);
    if (me.role === 'root' || me.role === 'admin') return json({ ok: false, error: 'Аккаунт администратора удаляет владелец платформы' }, 403, origin);
    if (me.role === 'org' && me.orgRole !== 'mentor') return json({ ok: false, error: 'Главный админ организации удаляется через поддержку kk., чтобы не потерять организацию' }, 403, origin);
    await deleteOwnAccount(env, me.id);
    await audit(env, me.id, 'user.self-delete', me.id, '');
    return json({ ok: true }, 200, origin);
  }

  if (path === '/auth/me') {
    if (!me) return json({ ok: false, error: 'Сессия истекла' }, 401, origin);
    const sess = await sessionRow(request, env).catch(() => null);
    const daysLeft = sess && sess.expires_at
      ? Math.max(0, Math.round((Date.parse(sess.expires_at) - Date.now()) / 864e5))
      : null;
    return json({ ok: true, user: publicUser(me, true),
      session: { expiresAt: (sess && sess.expires_at) || null, daysLeft } }, 200, origin);
  }

  if (path === '/auth/password/send-code' && method === 'POST') {
    if (!me) return notAuth();
    const row = await db.prepare('select * from users where id=?').bind(me.id).first();
    if (!row) return notAuth();

    let targetEmail = str(body.email, 160).toLowerCase() || String(row.email || '').toLowerCase();
    if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      return json({ ok: false, error: 'Укажите корректную почту для получения кода' }, 400, origin);
    }
    if (!row.email && targetEmail) {
      await db.prepare('update users set email=? where id=?').bind(targetEmail, me.id).run();
    }

    const codeNum = 100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
    const code = String(codeNum);
    const salt = newSalt();
    const codeHash = await hashPassword(code, salt);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await db.prepare("update otp_codes set used=1 where user_id=? and used=0 and id like 'pwc_%'").bind(me.id).run();
    await db.prepare('insert into otp_codes (id,user_id,code_hash,salt,expires_at,used) values (?,?,?,?,?,0)')
      .bind(uid('pwc'), me.id, codeHash, salt, expiresAt).run();

    let deliveredByEmail = false;
    const htmlMail =
      '<div style="font-family:-apple-system,Segoe UI,sans-serif;max-width:440px;margin:0 auto;padding:28px;background:#faf8f5;border-radius:18px">' +
        '<div style="font-size:13px;font-weight:700;letter-spacing:.04em;color:#6E59F7;margin-bottom:8px">kk.</div>' +
        '<h2 style="margin:0 0 10px;font-size:20px;color:#14151a">Код подтверждения смены пароля</h2>' +
        '<p style="margin:0 0 18px;font-size:14px;color:#525866;line-height:1.5">Введите этот 6-значный код в приложении, чтобы установить новый пароль. Код действует 10 минут.</p>' +
        '<div style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;padding:16px;background:#fff;border-radius:14px;color:#14151a;border:1px solid #e6e8ee">' + code + '</div>' +
      '</div>';

    if (env.RESEND_API_KEY) {
      try {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + env.RESEND_API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: env.MAIL_FROM || 'kk. <onboarding@resend.dev>',
            to: [targetEmail],
            subject: code + ' — код смены пароля kk.',
            html: htmlMail
          })
        });
        if (r.ok) deliveredByEmail = true;
      } catch (e) { /* ignore */ }
    }

    if (!deliveredByEmail && env.MAILCHANNELS_ENABLED === '1') {
      try {
        const r = await fetch('https://api.mailchannels.net/tx/v1/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: targetEmail, name: row.name || 'Пользователь' }] }],
            from: { email: env.MAIL_FROM_ADDRESS || 'noreply@studenthub.app', name: 'kk.' },
            subject: code + ' — код смены пароля kk.',
            content: [{ type: 'text/html', value: htmlMail }]
          })
        });
        if (r.ok) deliveredByEmail = true;
      } catch (e) { /* ignore */ }
    }

    // Дублируем код в Web Push на подписанные устройства пользователя
    try {
      const subs = await db.prepare('select * from push_subs where user_id=?').bind(me.id).all();
      const payload = JSON.stringify({
        title: 'Код подтверждения: ' + code,
        body: 'Код для смены пароля в kk. (' + targetEmail + ')',
        url: './#/profile'
      });
      for (const sub of (subs.results || [])) {
        await sendPush(env, sub, payload);
      }
    } catch (e) { /* ignore */ }

    await audit(env, me.id, 'password.code_sent', me.id, targetEmail);
    return json({
      ok: true,
      email: targetEmail,
      deliveredByEmail,
      // Для демо-стенда без внешнего платного SMTP возвращаем код для входящего баннера
      previewCode: deliveredByEmail ? undefined : code,
      expiresInSec: 600
    }, 200, origin);
  }

  if (path === '/auth/password/confirm' && method === 'POST') {
    if (!me) return notAuth();
    const code = String(body.code || '').replace(/\D+/g, '');
    const next = String(body.next || '');
    if (code.length !== 6) return json({ ok: false, error: 'Введите 6-значный код из письма' }, 400, origin);
    if (next.length < 6) return json({ ok: false, error: 'Новый пароль минимум 6 символов' }, 400, origin);

    const rows = await db.prepare(
      "select * from otp_codes where user_id=? and used=0 and id like 'pwc_%' and expires_at > ? order by expires_at desc"
    ).bind(me.id, nowISO()).all();

    let matchedId = null;
    for (const r of rows.results || []) {
      if (safeEqual(await hashPassword(code, r.salt), r.code_hash)) {
        matchedId = r.id;
        break;
      }
    }
    if (!matchedId) {
      return json({ ok: false, error: 'Неверный или истёкший код подтверждения' }, 400, origin);
    }

    await db.prepare('update otp_codes set used=1 where id=?').bind(matchedId).run();
    const salt = newSalt();
    await db.prepare('update users set pass_hash=?, salt=?, pass=null where id=?')
      .bind(await hashPassword(next, salt), salt, me.id).run();
    await audit(env, me.id, 'password.change.code', me.id);
    return json({ ok: true }, 200, origin);
  }

  if (path === '/auth/password' && method === 'POST') {
    if (!me) return notAuth();
    const row = await db.prepare('select * from users where id=?').bind(me.id).first();
    const current = String(body.current || '');
    let ok = false;
    if (row.pass_hash && row.salt) ok = safeEqual(await hashPassword(current, row.salt), row.pass_hash);
    else if (row.pass) ok = safeEqual(current, row.pass);
    if (!ok) return json({ ok: false, error: 'Текущий пароль неверный' }, 400, origin);

    const next = String(body.next || '');
    if (next.length < 6) return json({ ok: false, error: 'Новый пароль минимум 6 символов' }, 400, origin);

    const salt = newSalt();
    await db.prepare('update users set pass_hash=?, salt=?, pass=null where id=?')
      .bind(await hashPassword(next, salt), salt, me.id).run();
    await audit(env, me.id, 'password.change', me.id);
    return json({ ok: true }, 200, origin);
  }

  if (path === '/auth/profile' && method === 'PATCH') {
    if (!me) return notAuth();
    if (body.privacy !== undefined) {
      const cur = privacyOf(me);
      const inp = body.privacy && typeof body.privacy === 'object' ? body.privacy : {};
      Object.keys(PRIVACY_VALUES).forEach((k) => { if (PRIVACY_VALUES[k].includes(inp[k])) cur[k] = inp[k]; });
      await db.prepare('update users set privacy=? where id=?').bind(JSON.stringify(cur), me.id).run();
      if (Object.keys(body).length === 1) return json({ ok: true, privacy: cur }, 200, origin);
    }
    if (body.username !== undefined) {
      const un = normUsername(body.username);
      if (!USERNAME_RE.test(un)) return json({ ok: false, error: 'Юзернейм: 3–24 символа, латиница, цифры, точка и _' }, 400, origin);
      if (USERNAME_RESERVED.has(un)) return json({ ok: false, error: 'Этот юзернейм занят' }, 409, origin);
      const busy = await db.prepare('select id from users where username=? and id<>?').bind(un, me.id).first();
      if (busy) return json({ ok: false, error: 'Юзернейм @' + un + ' уже занят' }, 409, origin);
      await db.prepare('update users set username=? where id=?').bind(un, me.id).run();
      if (Object.keys(body).length === 1) {
        const upd = await db.prepare('select * from users where id=?').bind(me.id).first();
        return json({ ok: true, user: publicUser(toUser(upd), true) }, 200, origin);
      }
    }
    const name = body.name != null ? (str(body.name, 120) || me.name) : me.name;
    const grade = body.grade != null ? str(body.grade, 40) : (me.grade || '');
    const school = body.school != null ? str(body.school, 120) : (me.school || '');
    const city = body.city != null ? str(body.city, 60) : (me.city || '');
    const skills = body.skills != null ? body.skills : (me.skills || []);
    const interests = body.interests != null ? body.interests : (me.interests || []);
    const color = body.color != null ? (str(body.color, 24) || 'sun') : (me.color || 'sun');
    const avatar = body.avatar !== undefined ? (str(body.avatar, 350000) || null) : (me.avatar || null);
    const pf = body.portfolio !== undefined
      ? (body.portfolio && typeof body.portfolio === 'object' ? str(JSON.stringify(body.portfolio), 1800000) : null)
      : (me.portfolio ? JSON.stringify(me.portfolio) : null);
    await db.prepare('update users set name=?,grade=?,school=?,city=?,color=?,skills=?,interests=?,avatar=?,portfolio=? where id=?')
      .bind(name, grade, school, city, color, K(skills), K(interests), avatar, pf, me.id).run();
    /* v1.95.2: ученик перешёл в другой класс — в карточке агентства класс меняется тоже.
       Баллы не копируем: карточка читает их прямо из профиля (profileForCard) */
    if (me.orgId && grade && grade !== (me.grade || '')) {
      await db.prepare('update org_students set grade=?, updated_at=? where user_id=?').bind(grade, nowISO(), me.id).run();
    }
    const updated = await db.prepare('select * from users where id=?').bind(me.id).first();
    return json({ ok: true, user: updated ? publicUser(toUser(updated), true) : null }, 200, origin);
  }

  /* ── публичное: ключ для push-подписки нужен до входа ── */
  if (path === '/push/key' && method === 'GET') {
    return json({ ok: true, key: vapidPublicKey(env) }, 200, origin);
  }

  /* v1.69: гостевой режим — лента без входа (только опубликованные мероприятия) */
  if (path === '/public/feed' && method === 'GET') {
    const rows = await db.prepare("select * from feed_events where status='published' order by priority desc, case when deadline is null or deadline='' or deadline='Rolling' then 1 else 0 end, deadline asc limit 300").all();
    return new Response(JSON.stringify({ ok: true, events: await feTrend(env, (rows.results || []).map(feToEvent)) }),
      { status: 200, headers: Object.assign({}, CORS(origin), { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=120' }) });
  }

  /* v1.84: гость видит сообщество (только чтение): опубликованные треды с ответами и открытые
     объявления о поиске команды. Приватные группы, участники и контакты не отдаются.
     У авторов — только имя (с v1.91 без фамилии и фото), профили гостю не открываются. */
  if (path === '/public/community' && method === 'GET') {
    const [pRows, tRows] = await Promise.all([
      db.prepare("select * from posts where status='published' order by created_at desc limit 100").all(),
      db.prepare("select * from teams where coalesce(visibility,'public')<>'private' and coalesce(status,'open')='open' order by created_at desc limit 60").all()
    ]);
    const posts = pRows.results || [];
    const ids = posts.map((p) => p.id);
    const byPost = {}; const likesBy = {};
    if (ids.length) {
      const qs = ids.map(() => '?').join(',');
      const [cRows, lRows] = await Promise.all([
        db.prepare('select * from post_comments where post_id in (' + qs + ') order by created_at').bind(...ids).all(),
        db.prepare('select post_id, count(*) as n from post_likes where post_id in (' + qs + ') group by post_id').bind(...ids).all()
      ]);
      (cRows.results || []).forEach((c) => (byPost[c.post_id] = byPost[c.post_id] || []).push({
        id: c.id, postId: c.post_id, authorId: c.author_id, text: c.text, createdAt: c.created_at, editedAt: c.edited_at || null }));
      (lRows.results || []).forEach((l) => { likesBy[l.post_id] = l.n; });
    }
    const teams = tRows.results || [];
    const authorIds = new Set();
    posts.forEach((p) => authorIds.add(p.author_id));
    Object.values(byPost).forEach((list) => list.forEach((c) => authorIds.add(c.authorId)));
    teams.forEach((t) => { if (t.lead_id) authorIds.add(t.lead_id); });
    let authors = [];
    const aIds = [...authorIds].filter(Boolean).slice(0, 400);
    if (aIds.length) {
      const r = await db.prepare('select id, name, color, avatar from users where id in (' + aIds.map(() => '?').join(',') + ')').bind(...aIds).all();
      /* v1.91: гостю — только имя, без фамилии и фото (правовое заключение, п. о публичности данных) */
      authors = (r.results || []).map((u) => ({ id: u.id, name: firstNameOnly(u.name), color: u.color, avatar: null, role: 'student', hidden: true, skills: [], interests: [] }));
    }
    const body = {
      ok: true,
      users: authors,
      posts: posts.map((p) => Object.assign(toPost(p), { comments: byPost[p.id] || [], likedBy: likesBy[p.id] || 0 })),
      teams: teams.map((t) => ({
        id: t.id, title: t.title, description: t.description, type: t.type, spotsOpen: t.spots_open, leadId: t.lead_id,
        tags: P(t.tags, []), roles: P(t.roles, []), city: t.city || '', eventId: t.event_id || '', listing: !!t.listing,
        status: t.status, createdAt: t.created_at, members: [], visibility: t.visibility || 'public', inviteCode: ''
      }))
    };
    return new Response(JSON.stringify(body),
      { status: 200, headers: Object.assign({}, CORS(origin), { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' }) });
  }

  /* ── дальше только со входом: ни одна ручка не отвечает без токена ── */
  if (!me) return notAuth();

  if (path === '/bootstrap' || path === '/') {
    return bootstrap(env, origin, me);
  }

  /* ── события: чтение публичное ── */
  /* ── БД мероприятий для ленты (единый мастер-шаблон столбцов) ── */
  const FE_CATS = ['Hackathon', 'Olympiad', 'Competition', 'Summer Program', 'Course', 'Volunteering', 'Internship', 'Conference', 'Fellowship'];
  const feTags = (v) => (Array.isArray(v) ? v : String(v || '').split(','))
    .map((t) => str(t, 40).trim().replace(/^#/, '')).filter(Boolean).slice(0, 12);
  const feOut = (r) => ({
    id: r.id, title: r.title, category: r.category,
    subTags: (function () { try { return JSON.parse(r.sub_tags || '[]'); } catch (e) { return []; } })(),
    shortPitch: r.short_pitch || '', description: r.description || '',
    format: r.format || '', location: r.location || '',
    eligibilityGrade: r.eligibility_grade || '', eligibilityNotes: r.eligibility_notes || '',
    cost: r.cost || '', priceDetails: r.price_details || '',
    deadline: r.deadline || '', eventDates: r.event_dates || '',
    benefits: r.benefits || '', prestigeTier: r.prestige_tier || '',
    applyUrl: r.apply_url || '', coverImage: r.cover_image || '',
    status: r.status || 'draft', extraDetails: r.extra_details || '',
    organizer: r.organizer || '', priority: r.priority || 0,
    views: r.views || 0, applicants: r.applicants || 0,
    orgId: r.org_id || '', pinnedUntil: r.pinned_until || '', promoDays: r.promo_days || 0,
    sourceUrl: r.source_url || '', sourceChannel: r.source_channel || '',
    createdAt: r.created_at, updatedAt: r.updated_at
  });

  /* ── v1.60: каналы-источники Telegram (только админ платформы) ── */
  if (path === '/admin/tg-sources' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    await tgSeedSources(env);
    const rows = await db.prepare('select * from tg_sources order by added_at').all();
    const stats = await db.prepare('select source, verdict, count(*) n from tg_seen group by source, verdict').all();
    const by = {};
    (stats.results || []).forEach((r) => { (by[r.source] = by[r.source] || {})[r.verdict] = r.n; });
    const recent = await db.prepare('select * from tg_seen order by created_at desc limit 40').all();
    const autopublish = (await tgSetting(env, 'tg_autopublish', '1')) === '1';
    return json({ ok: true, autopublish, recent: (recent.results || []).map((r) => ({
      source: r.source, postId: r.post_id, verdict: r.verdict, reason: r.reason || '', at: r.created_at
    })), sources: (rows.results || []).map((r) => ({
      username: r.username, title: r.title || '', enabled: !!r.enabled, lastPostId: r.last_post_id || 0,
      lastChecked: r.last_checked || '', lastError: r.last_error || '', found: r.found || 0, stats: by[r.username] || {},
      bfDone: !!r.bf_done, bfOldest: r.bf_oldest || ''
    })) }, 200, origin);
  }
  if (path === '/admin/tg-sources' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const u = tgUsername(body.username || body.url);
    if (!u) return json({ ok: false, error: 'Нужна ссылка вида t.me/имя или @имя' }, 400, origin);
    await db.prepare('insert or ignore into tg_sources (username, enabled, last_post_id, added_at) values (?,1,0,?)').bind(u, nowISO()).run();
    await audit(env, me.id, 'admin.tg.add', u, u);
    return json({ ok: true, username: u }, 201, origin);
  }
  const tgM = path.match(/^\/admin\/tg-sources\/([A-Za-z0-9_]+)$/);
  if (tgM && method === 'PATCH') {
    const g = notAdmin(); if (g) return g;
    await db.prepare('update tg_sources set enabled=? where username=?').bind(body.enabled ? 1 : 0, tgM[1]).run();
    return json({ ok: true }, 200, origin);
  }
  if (tgM && method === 'DELETE') {
    const g = notAdmin(); if (g) return g;
    await db.prepare('delete from tg_sources where username=?').bind(tgM[1]).run();
    await audit(env, me.id, 'admin.tg.del', tgM[1], tgM[1]);
    return json({ ok: true }, 200, origin);
  }
  /* ── v1.63: сайты ежегодных программ ── */
  if (path === '/admin/web-sources' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    await webSeedSources(env);
    const rows = await db.prepare('select w.*, f.status as ev_status, f.deadline as ev_deadline from web_sources w left join feed_events f on f.id=w.event_id order by w.added_at, w.url').all();
    return json({ ok: true, sources: (rows.results || []).map((r) => ({
      url: r.url, hint: r.hint || '', title: r.title || '', enabled: !!r.enabled, lastChecked: r.last_checked || '',
      lastError: r.last_error || '', cycle: r.last_cycle || '', eventId: r.event_id || '',
      eventStatus: r.ev_status || '', deadline: r.ev_deadline || ''
    })) }, 200, origin);
  }
  if (path === '/admin/web-sources' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const u = str(body.url, 400);
    if (!/^https?:\/\/[^\s]+$/i.test(u)) return json({ ok: false, error: 'Нужна ссылка на официальную страницу программы' }, 400, origin);
    await db.prepare('insert or ignore into web_sources (url, hint, enabled, added_at) values (?,?,1,?)').bind(u, str(body.hint, 300), nowISO()).run();
    await audit(env, me.id, 'admin.web.add', u, u);
    return json({ ok: true }, 201, origin);
  }
  if (path === '/admin/web-sources/delete' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    await db.prepare('delete from web_sources where url=?').bind(str(body.url, 400)).run();
    return json({ ok: true }, 200, origin);
  }
  /* v1.66: стикеры */
  if (path === '/admin/stickers' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const rows = await db.prepare("select * from sticker_packs where system=1 and source is not null order by created_at desc").all();
    let bot = '';
    const token = await stkToken(env);
    if (token) { try { bot = (await stkBot(token, 'getMe')).username || ''; } catch (e) { bot = ''; } }
    return json({ ok: true, hasToken: !!token, envToken: !!env.TG_BOT_TOKEN, bot, packs: (rows.results || []).map(stkOut) }, 200, origin);
  }
  if (path === '/admin/stickers/token' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const token = str(body.token, 120).trim();
    if (!token) {
      await db.prepare("delete from meta where key='tg_bot_token'").run();
      return json({ ok: true }, 200, origin);
    }
    if (!/^\d{5,}:[A-Za-z0-9_-]{30,}$/.test(token)) return json({ ok: false, error: 'Не похоже на токен бота: он выглядит как 123456:ABC…' }, 400, origin);
    let me2;
    try { me2 = await stkBot(token, 'getMe'); } catch (e) { return json({ ok: false, error: 'Telegram не принял токен: ' + e.message }, 400, origin); }
    await db.prepare("insert or replace into meta (key, value) values ('tg_bot_token', ?)").bind(token).run();
    await audit(env, me.id, 'admin.stickers.token', '', '@' + (me2.username || ''));
    return json({ ok: true, bot: me2.username || '' }, 200, origin);
  }
  if (path === '/admin/stickers/import' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    let out;
    try { out = await stkImport(env, me, body.link); } catch (e) { return json({ ok: false, error: String(e.message || e) }, 502, origin); }
    if (out.error) return json({ ok: false, error: out.error }, 400, origin);
    if (out.done) await audit(env, me.id, 'admin.stickers.import', out.id, out.title + ' · ' + out.count);
    return json(Object.assign({ ok: true }, out), 200, origin);
  }
  if (path === '/admin/stickers/upload' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const files = Array.isArray(body.files) ? body.files.slice(0, 6) : [];
    let id = str(body.packId, 80);
    let row = id ? await db.prepare('select * from sticker_packs where id=? and system=1').bind(id).first() : null;
    if (!row) {
      id = uid('sp');
      await db.prepare('insert into sticker_packs (id,owner_id,title,emoji,atlas,items,cols,rows,system,created_at,source,total) values (?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(id, me.id, str(body.title, 60).trim() || 'Мемы', '🙂', null, '[]', 4, 1, 1, nowISO(), 'upload', 0).run();
      row = await db.prepare('select * from sticker_packs where id=?').bind(id).first();
    }
    const items = P(row.items, []);
    let added = 0;
    for (const f of files) {
      const mime = String(f && f.mime || '').toLowerCase();
      if (!/^(image\/(webp|png|gif|jpeg)|video\/webm)$/.test(mime)) continue;
      let buf;
      try { const bin = atob(String(f.data || '')); buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i); } catch (e) { continue; }
      if (buf.length < 100 || buf.length > STK_MAX) continue;
      const img = await stkSaveBytes(env, buf, mime);
      items.push({ e: str(f.emoji, 8) || '🙂', label: str(f.label, 40), img, video: mime === 'video/webm' });
      added++;
    }
    await db.prepare('update sticker_packs set items=?, total=?, rows=? where id=?')
      .bind(JSON.stringify(items), items.length, Math.max(1, Math.ceil(items.length / 4)), id).run();
    return json({ ok: true, id, added, count: items.length }, 200, origin);
  }
  if (path === '/admin/stickers/delete' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const row = await db.prepare('select * from sticker_packs where id=? and source is not null').bind(str(body.id, 80)).first();
    if (!row) return json({ ok: false, error: 'Пак не найден' }, 404, origin);
    for (const it of P(row.items, [])) if (it.img) await tgDropImage(env, it.img);
    await db.prepare('delete from sticker_packs where id=?').bind(row.id).run();
    await audit(env, me.id, 'admin.stickers.delete', row.id, row.title || '');
    return json({ ok: true }, 200, origin);
  }
  if (path === '/admin/hub' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const st = await db.prepare('select verdict, count(*) n from hub_seen group by verdict').all();
    const by = {}; (st.results || []).forEach((r) => { by[r.verdict] = r.n; });
    const recent = await db.prepare('select * from hub_seen order by created_at desc limit 30').all();
    return json({ ok: true, stats: by, recent: (recent.results || []).map((r) => ({ url: r.url, verdict: r.verdict, reason: r.reason || '', at: r.created_at })) }, 200, origin);
  }
  if (path === '/admin/hub/run' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    let out;
    try { out = await hubImport(env, { n: 6 }); } catch (e) { return json({ ok: false, error: String(e.message || e) }, 502, origin); }
    return json(Object.assign({ ok: true }, out), 200, origin);
  }
  if (path === '/admin/web-sources/run' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const out = await webCheck(env, { n: 4, force: true });
    return json(Object.assign({ ok: true }, out), 200, origin);
  }
  if (path === '/admin/tg-settings' && method === 'PATCH') {
    const g = notAdmin(); if (g) return g;
    await db.prepare("insert or replace into meta (key, value) values ('tg_autopublish', ?)").bind(body.autopublish ? '1' : '0').run();
    await audit(env, me.id, 'admin.tg.autopublish', '', body.autopublish ? 'on' : 'off');
    return json({ ok: true }, 200, origin);
  }
  /* v1.61: старые (не из Telegram и не от организаций) мероприятия — посмотреть список и удалить */
  if (path === '/admin/feed-events/cleanup' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const rows = await db.prepare("select id, title, cover_image from feed_events where coalesce(source_channel,'')='' and coalesce(org_id,'')='' order by title").all();
    const list = rows.results || [];
    if (!body.confirm) return json({ ok: true, count: list.length, titles: list.map((r) => r.title) }, 200, origin);
    for (const r of list) {
      await db.prepare('delete from feed_events where id=?').bind(r.id).run();
      await tgDropImage(env, r.cover_image);
    }
    await db.prepare("insert or replace into meta (key, value) values ('feed_demo_cleared', ?)").bind(nowISO()).run();
    await audit(env, me.id, 'admin.feedevent.cleanup', '', String(list.length));
    return json({ ok: true, deleted: list.length }, 200, origin);
  }
  if (path === '/admin/tg-import/run' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const out = await tgImport(env, { sources: Math.min(5, Number(body.sources) || 4), ai: 3, parallel: 3 });
    const bf = await tgBackfill(env, { sources: 2, ai: 6, parallel: 3 });
    ['drafts', 'published', 'skipped', 'dups'].forEach((k) => { out[k] = (out[k] || 0) + (bf[k] || 0); });
    out.errors = (out.errors || []).concat(bf.errors || []);
    out.history = bf.pages;
    await audit(env, me.id, 'admin.tg.run', '', JSON.stringify(out).slice(0, 200));
    return json(Object.assign({ ok: true }, out), 200, origin);
  }

  if (path === '/feed-events' && method === 'GET') {
    /* v1.32: закреплённые (priority) события идут первыми, дальше — по дедлайну */
    const rows = await db.prepare("select * from feed_events where status='published' order by priority desc, case when deadline is null or deadline='' or deadline='Rolling' then 1 else 0 end, deadline asc, created_at desc limit 200").all();
    return json({ ok: true, events: (rows.results || []).map(feOut) }, 200, origin);
  }

  if (path === '/admin/feed-events' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const rows = await db.prepare('select * from feed_events order by coalesce(updated_at, created_at) desc limit 500').all();
    return json({ ok: true, events: (rows.results || []).map(feOut) }, 200, origin);
  }

  if (path === '/admin/feed-events' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const title = str(body.title, 70).trim();
    const category = str(body.category, 40).trim();
    if (!title) return json({ ok: false, error: 'Укажите название' }, 400, origin);
    if (!FE_CATS.includes(category)) return json({ ok: false, error: 'Выберите категорию из списка' }, 400, origin);
    const status = ['draft', 'published', 'expired'].includes(str(body.status, 20)) ? str(body.status, 20) : 'draft';
    const id = uid('fe');
    await db.prepare('insert into feed_events (id,title,category,sub_tags,short_pitch,description,format,location,eligibility_grade,eligibility_notes,cost,price_details,deadline,event_dates,benefits,prestige_tier,apply_url,cover_image,status,extra_details,organizer,priority,views,applicants,created_by,created_at,updated_at) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, title, category,
        JSON.stringify(feTags(body.subTags)), str(body.shortPitch, 140), str(body.description, 4000),
        str(body.format, 20), str(body.location, 120), str(body.eligibilityGrade, 60), str(body.eligibilityNotes, 300),
        str(body.cost, 20), str(body.priceDetails, 120), str(body.deadline, 40), str(body.eventDates, 60),
        str(body.benefits, 300), str(body.prestigeTier, 20), str(body.applyUrl, 400), str(body.coverImage, 400),
        status, str(body.extraDetails, 600), str(body.organizer, 120), Number(body.priority) || 0,
        Number(body.views) || 0, Number(body.applicants) || 0, me.id, nowISO(), nowISO()).run();
    await audit(env, me.id, 'admin.feedevent.add', id, title);
    return json({ ok: true, id }, 201, origin);
  }

  const feM = path.match(/^\/admin\/feed-events\/([^/]+)$/);
  if (feM && method === 'PATCH') {
    const g = notAdmin(); if (g) return g;
    const row = await db.prepare('select * from feed_events where id=?').bind(feM[1]).first();
    if (!row) return json({ ok: false, error: 'Мероприятие не найдено' }, 404, origin);
    const title = body.title !== undefined ? str(body.title, 70).trim() : row.title;
    const category = body.category !== undefined ? str(body.category, 40).trim() : row.category;
    if (!title) return json({ ok: false, error: 'Укажите название' }, 400, origin);
    if (!FE_CATS.includes(category)) return json({ ok: false, error: 'Выберите категорию из списка' }, 400, origin);
    const F = {
      title: [title, 'title'], category: [category, 'category'],
      shortPitch: [(v) => str(v, 140), 'short_pitch'], description: [(v) => str(v, 4000), 'description'],
      format: [(v) => str(v, 20), 'format'], location: [(v) => str(v, 120), 'location'],
      eligibilityGrade: [(v) => str(v, 60), 'eligibility_grade'], eligibilityNotes: [(v) => str(v, 300), 'eligibility_notes'],
      cost: [(v) => str(v, 20), 'cost'], priceDetails: [(v) => str(v, 120), 'price_details'],
      deadline: [(v) => str(v, 40), 'deadline'], eventDates: [(v) => str(v, 60), 'event_dates'],
      benefits: [(v) => str(v, 300), 'benefits'], prestigeTier: [(v) => str(v, 20), 'prestige_tier'],
      applyUrl: [(v) => str(v, 400), 'apply_url'], coverImage: [(v) => str(v, 400), 'cover_image'],
      status: [(v) => (['draft', 'published', 'expired'].includes(str(v, 20)) ? str(v, 20) : 'draft'), 'status'],
      extraDetails: [(v) => str(v, 600), 'extra_details'],
      organizer: [(v) => str(v, 120), 'organizer'], priority: [(v) => Number(v) || 0, 'priority'],
      views: [(v) => Number(v) || 0, 'views'], applicants: [(v) => Number(v) || 0, 'applicants']
    };
    const sets = []; const args = [];
    const put = (col, val) => { sets.push(col + '=?'); args.push(val); };
    put('title', title); put('category', category);
    Object.keys(F).forEach((k) => {
      if (k === 'title' || k === 'category') return;
      if (body[k] !== undefined) put(F[k][1], F[k][0](body[k]));
    });
    if (body.subTags !== undefined) put('sub_tags', JSON.stringify(feTags(body.subTags)));
    put('updated_at', nowISO());
    args.push(row.id);
    await db.prepare('update feed_events set ' + sets.join(',') + ' where id=?').bind(...args).run();
    await audit(env, me.id, 'admin.feedevent.update', row.id, title);
    return json({ ok: true }, 200, origin);
  }
  const feEnM = path.match(/^\/admin\/feed-events\/([^/]+)\/enrich$/);
  if (feEnM && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const row = await db.prepare('select * from feed_events where id=?').bind(feEnM[1]).first();
    if (!row) return json({ ok: false, error: 'Мероприятие не найдено' }, 404, origin);
    if (!/^https?:\/\//i.test(row.apply_url || '') || /^https?:\/\/t\.me\//i.test(row.apply_url)) return json({ ok: false, error: 'Нет ссылки на сайт организатора' }, 400, origin);
    let out;
    try { out = await feEnrich(env, row); } catch (e) { out = { ok: false, error: 'ИИ сейчас недоступен' }; }
    if (out.ok) await audit(env, me.id, 'admin.feedevent.enrich', row.id, row.title);
    return json(out, out.ok ? 200 : 400, origin);
  }
  if (feM && method === 'DELETE') {
    const g = notAdmin(); if (g) return g;
    const row = await db.prepare('select * from feed_events where id=?').bind(feM[1]).first();
    if (!row) return json({ ok: false, error: 'Мероприятие не найдено' }, 404, origin);
    await db.prepare('delete from feed_events where id=?').bind(row.id).run();
    await tgDropImage(env, row.cover_image);
    await audit(env, me.id, 'admin.feedevent.del', row.id, row.title);
    return json({ ok: true }, 200, origin);
  }

  if (path === '/events' && method === 'GET') {
    if (!me) return notAuth();
    const list = await db.prepare("select * from feed_events where status='published' order by priority desc, case when deadline is null or deadline='' or deadline='Rolling' then 1 else 0 end, deadline asc limit 300").all();
    return json({ ok: true, events: await feTrend(env, list.results.map(feToEvent)) }, 200, origin);
  }

  /* шим старого контракта: пишем в feed_events (единая сущность с v1.25) */
  if (path === '/events' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const id = body.id || uid('fe');
    const f = legacyToFeed(body);
    await db.prepare(
      `insert into feed_events (id,title,category,sub_tags,short_pitch,description,format,location,
        eligibility_grade,cost,deadline,apply_url,cover_image,status,organizer,priority,views,applicants,
        created_by,created_at,updated_at) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(id, f.title, f.category, JSON.stringify(f.subTags), f.shortPitch, f.description,
      f.format, f.location, f.eligibilityGrade, f.cost, f.deadline, f.applyUrl, f.coverImage,
      f.status, f.organizer, f.priority, f.views, f.applicants, me.id, nowISO(), nowISO()).run();
    await audit(env, me.id, 'event.create', id, f.title);
    return json({ ok: true, id }, 201, origin);
  }

  let m = path.match(/^\/events\/([^/]+)$/);
  if (m && (method === 'PATCH' || method === 'DELETE')) {
    const g = notAdmin(); if (g) return g;
    const cur = await db.prepare('select * from feed_events where id=?').bind(m[1]).first();
    if (method === 'DELETE') {
      await db.prepare('delete from feed_events where id=?').bind(m[1]).run();
      await audit(env, me.id, 'event.delete', m[1], cur ? cur.title : null);
      return json({ ok: true }, 200, origin);
    }
    if (!cur) return json({ error: 'not found' }, 404, origin);
    const f = legacyToFeed(Object.assign(feToEvent(cur), body));
    await db.prepare(
      `update feed_events set title=?,category=?,sub_tags=?,short_pitch=?,description=?,format=?,
        location=?,eligibility_grade=?,cost=?,deadline=?,apply_url=?,cover_image=?,status=?,
        organizer=?,priority=?,views=?,applicants=?,updated_at=? where id=?`
    ).bind(f.title, f.category, JSON.stringify(f.subTags), f.shortPitch, f.description, f.format,
      f.location, f.eligibilityGrade, f.cost, f.deadline, f.applyUrl, f.coverImage, f.status,
      f.organizer, f.priority, f.views, f.applicants, nowISO(), m[1]).run();
    await audit(env, me.id, 'event.update', m[1], f.title);
    return json({ ok: true }, 200, origin);
  }

  /* ── переход на сайт мероприятия: считаем клики ── */
  m = path.match(/^\/events\/([^/]+)\/visit$/);
  if (m && method === 'POST') {
    /* v1.95: переход на сайт — не второй просмотр, он идёт только в «В тренде» */
    if (me && !isStaffUser(me)) await db.prepare("insert or ignore into feed_hits (event_id, user_id, kind, day) values (?,?,'visit',?)").bind(m[1], me.id, nowISO().slice(0, 10)).run();
    return json({ ok: true }, 200, origin);
  }

  /* ── закладки на события (вместо заявок) ── */
  m = path.match(/^\/saved\/([^/]+)$/);
  if (m && method === 'POST') {
    const evId = m[1];
    const exists = await db.prepare('select 1 from saved_events where user_id=? and event_id=?')
      .bind(me.id, evId).first();
    if (exists) {
      await db.prepare('delete from saved_events where user_id=? and event_id=?').bind(me.id, evId).run();
      return json({ ok: true, saved: false }, 200, origin);
    }
    if (!(await db.prepare('select 1 from feed_events where id=?').bind(evId).first())) {
      return json({ ok: false, error: 'Событие не найдено' }, 404, origin);
    }
    await db.prepare('insert or ignore into saved_events (user_id,event_id,created_at) values (?,?,?)')
      .bind(me.id, evId, nowISO()).run();
    return json({ ok: true, saved: true }, 200, origin);
  }

  /* ── заявки ── */
  /* ── заявки убраны: платформа — агрегатор, заявки подаются на сайте мероприятия ── */
  if (path.startsWith('/applications') || path.startsWith('/admin/applications')) {
    return json({ ok: false, error: 'Заявки отключены: переходите на сайт мероприятия' }, 410, origin);
  }

  /* ── публикации ── */
  /* v1.95: сообщество — только для учеников: ни писать, ни отвечать, ни лайкать менторы и агентства не могут */
  if (method !== 'GET' && isStaffUser(me) && /^\/(posts|comments)(\/|$)/.test(path)) {
    return json({ ok: false, error: 'Сообщество доступно только ученикам' }, 403, origin);
  }
  if (path === '/posts' && method === 'POST') {
    if (!me) return notAuth();
    const id = body.id || uid('p');
    await db.prepare("insert into posts (id,author_id,text,tag,status,likes,created_at) values (?,?,?,?,'published',0,?)")
      .bind(id, me.id, str(body.text, 3000), str(body.tag, 40), nowISO()).run();
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/posts\/([^/]+)(\/like)?$/);
  if (m) {
    if (m[2] && method === 'POST') {
      if (!me) return notAuth();
      const liked = await db.prepare('select 1 from post_likes where post_id=? and user_id=?').bind(m[1], me.id).first();
      if (liked) {
        await db.prepare('delete from post_likes where post_id=? and user_id=?').bind(m[1], me.id).run();
      } else {
        await db.prepare('insert or ignore into post_likes (post_id,user_id) values (?,?)').bind(m[1], me.id).run();
      }
      await db.prepare('update posts set likes=(select count(*) from post_likes where post_id=?) where id=?')
        .bind(m[1], m[1]).run();
      return json({ ok: true, liked: !liked }, 200, origin);
    }
    if (method === 'PATCH' || method === 'DELETE') {
      const g = notAdmin(); if (g) return g;
      if (method === 'DELETE' || body.status === 'delete') {
        await db.prepare('delete from post_comments where post_id=?').bind(m[1]).run();
        await db.prepare('delete from posts where id=?').bind(m[1]).run();
      } else {
        await db.prepare('update posts set status=?, resolved_at=? where id=?')
          .bind(body.status, body.status === 'published' ? nowISO() : null, m[1]).run();
      }
      await audit(env, me.id, 'post.moderate', m[1], body.status || 'delete');
      return json({ ok: true }, 200, origin);
    }
  }

  /* ── комментарии к постам ── */
  if (path === '/comments' && method === 'POST') {
    if (!me) return notAuth();
    const id = uid('cm');
    await db.prepare('insert into post_comments (id,post_id,author_id,text,created_at) values (?,?,?,?,?)')
      .bind(id, body.postId, me.id, str(body.text, 1500), nowISO()).run();
    const c = await db.prepare('select * from post_comments where id=?').bind(id).first();
    return json({
      ok: true,
      comment: {
        id: c.id, postId: c.post_id, authorId: c.author_id, text: c.text,
        createdAt: c.created_at, editedAt: null
      }
    }, 201, origin);
  }

  m = path.match(/^\/comments\/([^/]+)$/);
  if (m && method === 'PATCH') {
    if (!me) return notAuth();
    const cur = await db.prepare('select * from post_comments where id=?').bind(m[1]).first();
    if (!cur) return json({ error: 'not found' }, 404, origin);
    /* v1.84.1: править чужой комментарий не может никто, даже ментор или модератор */
    if (cur.author_id !== me.id) {
      return json({ ok: false, error: 'Можно менять только свой комментарий' }, 403, origin);
    }
    await db.prepare('update post_comments set text=?, edited_at=? where id=?')
      .bind(str(body.text, 1500), nowISO(), m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  if (m && method === 'DELETE') {
    if (!me) return notAuth();
    const cur = await db.prepare('select * from post_comments where id=?').bind(m[1]).first();
    if (!cur) return json({ ok: true }, 200, origin);
    /* v1.84.1: удалить чужой — только модерация платформы (раньше мог любой ментор) */
    if (cur.author_id !== me.id && !['admin', 'root'].includes(me.role)) {
      return json({ ok: false, error: 'Можно удалять только свой комментарий' }, 403, origin);
    }
    await db.prepare('delete from post_comments where id=?').bind(m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  /* ── команды ── */
  if (path === '/teams' && method === 'POST') {
    if (!me) return notAuth();
    const title = str(body.title, 160);
    if (!title) return json({ ok: false, error: 'Назовите команду' }, 400, origin);
    const id = uid('tm');
    const inviteCode = hex(crypto.getRandomValues(new Uint8Array(6)));
    // команда из друзей (кнопка в чатах) — закрытая: не публикуется в «Найти команду»
    const isPrivate = !!body.private;
    const at = nowISO();
    if (isPrivate) {
      // группа из друзей без друзей — это баг (раньше создавалась, если поиск никого не нашёл)
      const want = [...new Set((Array.isArray(body.members) ? body.members : []).map(String))].filter((x) => x && x !== me.id);
      let valid = 0;
      for (const x of want.slice(0, 30)) {
        if (await db.prepare("select 1 from users where id=? and coalesce(blocked,0)=0 and role in ('student','org')").bind(x).first()) valid++;
      }
      if (!valid) return json({ ok: false, error: 'Добавьте хотя бы одного участника' }, 400, origin);
    }
    await db.prepare(
      "insert into teams (id,title,description,type,spots_open,lead_id,tags,status,invite_code,created_at,visibility,roles,city,event_id,listing) values (?,?,?,?,?,?,?,'open',?,?,?,?,?,?,?)"
    ).bind(id, title, str(body.description, 2000), str(body.type, 60) || (isPrivate ? 'Проект' : ''),
      isPrivate ? 0 : (Number(body.spotsOpen) || 1), me.id, K(body.tags || []), inviteCode, at,
      isPrivate ? 'private' : 'public',
      K((Array.isArray(body.roles) ? body.roles : []).map((r) => str(r, 40)).filter(Boolean).slice(0, 8)),
      str(body.city, 60), str(body.eventId, 60), isPrivate ? 0 : 1).run();
    /* v1.77: заявка «ищу команду» — просто пост. Группа не создаётся: кандидаты пишут
       автору в личку, а он добавляет их в свою группу из личного чата. */
    if (!isPrivate) return json({ ok: true, id, inviteCode: '', chatId: '', members: [], listing: true }, 201, origin);
    await db.prepare('insert or ignore into team_members (team_id,user_id,created_at) values (?,?,?)')
      .bind(id, me.id, at).run();
    await db.prepare("insert or ignore into chats (id,title,kind,unread,last_at) values (?,?,'team',0,?)")
      .bind('chat_' + id, title, at).run();
    await db.prepare('insert or ignore into chat_members (chat_id,user_id) values (?,?)')
      .bind('chat_' + id, me.id).run();
    const memberIds = [...new Set((Array.isArray(body.members) ? body.members : []).map(String))]
      .filter((x) => x && x !== me.id).slice(0, 30);
    const added = [];
    for (const uidM of memberIds) {
      const u = await db.prepare("select id from users where id=? and coalesce(blocked,0)=0 and role in ('student','org')").bind(uidM).first();
      if (!u) continue;
      await db.prepare('insert or ignore into team_members (team_id,user_id,created_at) values (?,?,?)').bind(id, u.id, at).run();
      await db.prepare('insert or ignore into chat_members (chat_id,user_id) values (?,?)').bind('chat_' + id, u.id).run();
      added.push(u.id);
    }
    if (isPrivate) {
      await db.prepare('insert into messages (id,chat_id,author_id,text,created_at) values (?,?,?,?,?)')
        .bind(uid('m'), 'chat_' + id, me.id, '👋 ' + me.name + ' создал(а) команду «' + title + '»', at).run();
      for (const uidM of added) await pushToUser(env, uidM, { title: 'Новая команда', body: me.name + ' добавил(а) тебя в «' + title + '»', url: '#/chat/chat_' + id }).catch(() => {});
    }
    return json({ ok: true, id, inviteCode, chatId: 'chat_' + id, members: [me.id].concat(added) }, 201, origin);
  }

  /* автор закрывает набор по заявке */
  m = path.match(/^\/teams\/([^/]+)\/close$/);
  if (m && method === 'POST') {
    if (!me) return notAuth();
    const team = await db.prepare('select lead_id from teams where id=?').bind(m[1]).first();
    if (!team) return json({ ok: false, error: 'Заявка не найдена' }, 404, origin);
    if (team.lead_id !== me.id) return json({ ok: false, error: 'Закрыть может только автор' }, 403, origin);
    await db.prepare("update teams set status='closed' where id=?").bind(m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  /* проверка ссылки-приглашения в команду */
  m = path.match(/^\/teams\/([^/]+)\/invite$/);
  if (m && method === 'GET') {
    if (!me) return notAuth();
    const team = await db.prepare('select * from teams where id=?').bind(m[1]).first();
    if (!team) return json({ ok: false, error: 'Команда не найдена' }, 404, origin);
    const code = String(url.searchParams.get('code') || '').trim();
    let expected = team.invite_code || '';
    if (!expected) {
      expected = (await sha256('kk_inv_' + team.id)).slice(0, 12);
      await db.prepare('update teams set invite_code=? where id=?').bind(expected, team.id).run();
    }
    const members = await db.prepare('select user_id from team_members where team_id=?').bind(m[1]).all();
    const mIds = (members.results || []).map((r) => r.user_id);
    const isMember = team.lead_id === me.id || mIds.includes(me.id);
    return json({
      ok: true,
      valid: isMember || (!!code && code === expected),
      inviteCode: isMember ? expected : '',
      team: {
        id: team.id, title: team.title, description: team.description, type: team.type,
        spotsOpen: team.spots_open, leadId: team.lead_id, tags: P(team.tags, []), members: mIds
      }
    }, 200, origin);
  }

  /* вступление в команду: только по ссылке-приглашению (code) или если уже участник */
  m = path.match(/^\/teams\/([^/]+)\/join$/);
  if (m && method === 'POST') {
    if (!me) return notAuth();
    const team = await db.prepare('select * from teams where id=?').bind(m[1]).first();
    if (!team) return json({ ok: false, error: 'Команда не найдена' }, 404, origin);
    let expected = team.invite_code || '';
    if (!expected) {
      expected = (await sha256('kk_inv_' + team.id)).slice(0, 12);
      await db.prepare('update teams set invite_code=? where id=?').bind(expected, team.id).run();
    }

    const already = await db.prepare('select 1 from team_members where team_id=? and user_id=?').bind(m[1], me.id).first();
    if (!already && team.lead_id !== me.id) {
      const code = String(body.code || '').trim();
      if (!code || code !== expected) {
        return json({ ok: false, error: 'Вступить в команду можно только по ссылке-приглашению от автора поста' }, 403, origin);
      }
      await db.prepare('insert into team_members (team_id,user_id,created_at) values (?,?,?)')
        .bind(m[1], me.id, nowISO()).run();
      await db.prepare('update teams set spots_open = max(0, spots_open - 1) where id=?').bind(m[1]).run();
    }

    // чат команды
    let chat = await db.prepare("select * from chats where id=?").bind('chat_' + m[1]).first();
    if (!chat) {
      await db.prepare("insert into chats (id,title,kind,unread,last_at) values (?,?,'team',0,?)")
        .bind('chat_' + m[1], team.title, nowISO()).run();
      await db.prepare('insert or ignore into chat_members (chat_id,user_id) values (?,?)')
        .bind('chat_' + m[1], team.lead_id).run();
      const members = await db.prepare('select user_id from team_members where team_id=?').bind(m[1]).all();
      for (const row of members.results || []) {
        await db.prepare('insert or ignore into chat_members (chat_id,user_id) values (?,?)')
          .bind('chat_' + m[1], row.user_id).run();
      }
    } else {
      // вступивший видит историю, но она не валится ему «непрочитанными»
      await db.prepare('insert or ignore into chat_members (chat_id,user_id,last_read_at) values (?,?,?)')
        .bind('chat_' + m[1], me.id, nowISO()).run();
    }

    if (!already && team.lead_id !== me.id) {
      const joinAt = nowISO();
      await db.prepare('insert into messages (id,chat_id,author_id,text,created_at) values (?,?,?,?,?)')
        .bind(uid('m'), 'chat_' + m[1], me.id, '👋 Присоединился(ась) к команде по приглашению!', joinAt).run();
      await db.prepare('update chats set last_at=? where id=?').bind(joinAt, 'chat_' + m[1]).run();
    }

    const members = await db.prepare('select user_id from team_members where team_id=?').bind(m[1]).all();
    return json({
      ok: true, chatId: 'chat_' + m[1],
      title: team.title,
      inviteCode: expected,
      members: (members.results || []).map((r) => r.user_id)
    }, 200, origin);
  }

  /* ── чаты ── */
  const attSummary = (att) => {
    if (!att || typeof att !== 'object') return '';
    if (att.kind === 'sticker') return '🎭 Стикер' + (att.label ? ' · ' + att.label : '');
    if (att.kind === 'image') return '🖼 Фотография';
    if (att.kind === 'file') return '📎 ' + (att.name || 'Документ');
    if (att.kind === 'invite') return '🤝 Приглашение в команду';
    return '';
  };

  if (path === '/chats/direct' && method === 'POST') {
    if (!me) return notAuth();
    const other = await db.prepare('select * from users where id=?').bind(body.userId).first();
    if (!other) return json({ ok: false, error: 'Пользователь не найден' }, 404, origin);
    if (other.id === me.id) return json({ ok: false, error: 'Нельзя написать самому себе' }, 400, origin);
    if (privacyOf(other).messages === 'contacts' && me.role !== 'admin' && me.role !== 'root' &&
        !(me.role === 'org' && me.orgId && me.orgId === other.org_id) && !(await isContact(db, me.id, other.id))) {
      return json({ ok: false, error: other.name.split(' ')[0] + ' принимает сообщения только от знакомых' }, 403, origin);
    }

    const existing = await db.prepare(
      `select c.id from chats c
       join chat_members a on a.chat_id=c.id and a.user_id=?
       join chat_members b on b.chat_id=c.id and b.user_id=?
       where c.kind='direct' limit 1`
    ).bind(me.id, other.id).first();
    if (existing) return json({ ok: true, chatId: existing.id, existing: true }, 200, origin);

    const id = uid('chat');
    await db.prepare("insert into chats (id,title,kind,unread,last_at) values (?,?,'direct',0,?)")
      .bind(id, other.name, nowISO()).run();
    await db.prepare('insert into chat_members (chat_id,user_id) values (?,?)').bind(id, me.id).run();
    await db.prepare('insert into chat_members (chat_id,user_id) values (?,?)').bind(id, other.id).run();
    return json({ ok: true, chatId: id, existing: false }, 201, origin);
  }

  /* ── список чатов: лёгкий ответ для синхронизации ── */
  if (path === '/chats' && method === 'GET') {
    if (!me) return notAuth();
    const rows = await db.prepare(
      `select c.id, c.title, c.kind, c.unread, c.last_at, cm.muted,
              (select m.text from messages m where m.chat_id=c.id order by m.created_at desc limit 1) as last_text,
              (select m.attachment from messages m where m.chat_id=c.id order by m.created_at desc limit 1) as last_att,
              (select m.author_id from messages m where m.chat_id=c.id order by m.created_at desc limit 1) as last_author
         from chats c
         join chat_members cm on cm.chat_id=c.id and cm.user_id=?
        order by c.last_at desc
        limit 60`
    ).bind(me.id).all();

    const list = rows.results || [];
    const byChat = {};
    if (list.length) {
      const ph = list.map(() => '?').join(',');
      const mm = await db.prepare(
        `select chat_id, user_id from chat_members where chat_id in (${ph})`
      ).bind(...list.map((r) => r.id)).all();
      (mm.results || []).forEach((r) => {
        (byChat[r.chat_id] = byChat[r.chat_id] || []).push(r.user_id);
      });
    }

    const unread = await unreadMap(db, me.id);
    return json({ ok: true, chats: list.map((r) => ({
      id: r.id, title: r.title, kind: r.kind || 'group',
      unread: unread[r.id] || 0, lastAt: r.last_at, muted: !!r.muted,
      memberIds: byChat[r.id] || [],
      lastText: r.last_text || attSummary(P(r.last_att, null)) || '',
      lastAuthorId: r.last_author || ''
    })) }, 200, origin);
  }

  /* ── новые сообщения чата (его опрашивает открытый экран) ── */
  m = path.match(/^\/chats\/([^/]+)\/messages$/);
  if (m && method === 'GET') {
    if (!me) return notAuth();
    const member = await db.prepare('select 1 from chat_members where chat_id=? and user_id=?')
      .bind(m[1], me.id).first();
    if (!member) return json({ ok: false, error: 'Нет доступа к чату' }, 403, origin);

    const after = url.searchParams.get('after') || '';
    const before = url.searchParams.get('before') || '';  // аудит, волна 3: подгрузка более ранних
    /* v1.39: раньше отдавались ПЕРВЫЕ 100 сообщений — в длинном чате новые
       не доезжали. Теперь без ?after берём последние N (по умолчанию 200),
       с ?after — инкремент, и в обоих случаях отдаём total. */
    const mTotal = await db.prepare('select count(*) as n from messages where chat_id=?').bind(m[1]).first();
    const mLimit = Math.min(500, Math.max(20, Number(url.searchParams.get('limit')) || 200));
    let rows;
    if (before) {
      rows = await db.prepare(
        `select * from (
           select id, chat_id, author_id, text, attachment, reactions, created_at, edited_at, updated_at from messages
             where chat_id=? and created_at < ? order by created_at desc limit ?)
         order by created_at asc`
      ).bind(m[1], before, mLimit).all();
    } else if (after) {
      rows = await db.prepare(
        `select id, chat_id, author_id, text, attachment, reactions, created_at, edited_at, updated_at from messages
          where chat_id=? and (created_at>=? or coalesce(edited_at,'')>=? or coalesce(updated_at,'')>=?)
          order by created_at asc limit ?`
      ).bind(m[1], after, after, after, mLimit).all();
    } else {
      rows = await db.prepare(
        `select * from (
           select id, chat_id, author_id, text, attachment, reactions, created_at, edited_at, updated_at from messages
             where chat_id=? order by created_at desc limit ?)
         order by created_at asc`
      ).bind(m[1], mLimit).all();
    }

    return json({ ok: true, total: (mTotal && mTotal.n) || 0, limit: mLimit, messages: (rows.results || []).map((r) => ({
      id: r.id, chatId: r.chat_id, authorId: r.author_id, text: r.text,
      attachment: P(r.attachment, null),
      reactions: P(r.reactions, null),
      at: r.created_at, editedAt: r.edited_at || '', updatedAt: r.updated_at || ''
    })) }, 200, origin);
  }

  m = path.match(/^\/chats\/([^/]+)\/messages$/);
  if (m && method === 'POST') {
    if (!me) return notAuth();
    const member = await db.prepare('select 1 from chat_members where chat_id=? and user_id=?').bind(m[1], me.id).first();
    if (!member) return json({ ok: false, error: 'Нет доступа к чату' }, 403, origin);
    const id = body.id || uid('m');
    const at = nowISO();
    const attJson = body.attachment && typeof body.attachment === 'object'
      ? str(JSON.stringify(body.attachment), 700000) : null;
    const textVal = str(body.text, 3000);
    if (!textVal.trim() && !attJson) {
      return json({ ok: false, error: 'Пустое сообщение' }, 400, origin);
    }
    await db.prepare('insert into messages (id,chat_id,author_id,text,attachment,created_at) values (?,?,?,?,?,?)')
      .bind(id, m[1], me.id, textVal, attJson, at).run();
    await db.prepare('update chats set last_at=? where id=?').bind(at, m[1]).run();
    await db.prepare('update chat_members set last_read_at=? where chat_id=? and user_id=?').bind(at, m[1], me.id).run();
    // push остальным участникам (кроме тех, кто выключил звук у чата)
    const pushJob = (async () => {
      const chat = await db.prepare('select title, kind from chats where id=?').bind(m[1]).first();
      const others = await db.prepare('select user_id from chat_members where chat_id=? and user_id<>? and coalesce(muted,0)=0').bind(m[1], me.id).all();
      const preview = textVal.trim() ? textVal.trim().slice(0, 120) : (attSummary(body.attachment) || 'Вложение');
      const direct = chat && chat.kind === 'direct';
      for (const r of (others.results || []).slice(0, 50)) {
        await pushToUser(env, r.user_id, {
          title: direct ? me.name : ((chat && chat.title) || 'Чат'),
          body: direct ? preview : me.name.split(' ')[0] + ': ' + preview,
          url: '#/chat/' + m[1], tag: 'chat-' + m[1]
        }).catch(() => {});
      }
    })().catch(() => {});
    if (ctx && ctx.waitUntil) ctx.waitUntil(pushJob); else await pushJob;
    return json({ ok: true, id, at }, 201, origin);
  }

  m = path.match(/^\/messages\/([^/]+)\/react$/);
  if (m && method === 'POST') {
    if (!me) return notAuth();
    const cur = await db.prepare('select * from messages where id=?').bind(m[1]).first();
    if (!cur) return json({ error: 'not found' }, 404, origin);
    const member = await db.prepare('select 1 from chat_members where chat_id=? and user_id=?')
      .bind(cur.chat_id, me.id).first();
    if (!member) return json({ ok: false, error: 'Нет доступа к чату' }, 403, origin);

    const emoji = str(body.emoji, 16);
    if (!emoji) return json({ ok: false, error: 'Пустая реакция' }, 400, origin);
    const reactions = P(cur.reactions, {}) || {};
    const had = Array.isArray(reactions[emoji]) && reactions[emoji].includes(me.id);
    // как в Telegram (базовый режим): одна активная реакция от пользователя на сообщение
    Object.keys(reactions).forEach((k) => {
      reactions[k] = (reactions[k] || []).filter((uid) => uid !== me.id);
      if (!reactions[k].length) delete reactions[k];
    });
    if (!had) {
      reactions[emoji] = (reactions[emoji] || []).concat(me.id);
    }
    await db.prepare('update messages set reactions=?, updated_at=? where id=?')
      .bind(Object.keys(reactions).length ? K(reactions) : null, nowISO(), m[1]).run();
    return json({ ok: true, reactions }, 200, origin);
  }

  m = path.match(/^\/chats\/([^/]+)\/pin$/);
  if (m && method === 'POST') {
    if (!me) return notAuth();
    const member = await db.prepare('select 1 from chat_members where chat_id=? and user_id=?')
      .bind(m[1], me.id).first();
    if (!member) return json({ ok: false, error: 'Нет доступа к чату' }, 403, origin);
    const pinChat = await db.prepare('select * from chats where id=?').bind(m[1]).first();
    if (pinChat && (pinChat.kind || 'group') !== 'direct') {
      const r = await chatRoleOf(db, pinChat, me.id);
      if (!r || !r.perms.pin) return json({ ok: false, error: 'Закреплять могут только администраторы' }, 403, origin);
    }
    const msgId = str(body.messageId, 64) || null;
    await db.prepare('update chats set pinned_msg_id=? where id=?').bind(msgId, m[1]).run();
    return json({ ok: true, pinnedMsgId: msgId || '' }, 200, origin);
  }

  m = path.match(/^\/messages\/([^/]+)$/);
  if (m && method === 'PATCH') {
    if (!me) return notAuth();
    const cur = await db.prepare('select * from messages where id=?').bind(m[1]).first();
    if (!cur) return json({ error: 'not found' }, 404, origin);
    if (cur.author_id !== me.id) return json({ ok: false, error: 'Можно менять только свои сообщения' }, 403, origin);
    const ts = nowISO();
    await db.prepare('update messages set text=?, edited_at=?, updated_at=? where id=?')
      .bind(str(body.text, 3000), ts, ts, m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  if (m && method === 'DELETE') {
    if (!me) return notAuth();
    const cur = await db.prepare('select * from messages where id=?').bind(m[1]).first();
    if (!cur) return json({ ok: true }, 200, origin);
    if (cur.author_id !== me.id && me.role !== 'root' && me.role !== 'admin') {
      return json({ ok: false, error: 'Можно удалять только свои сообщения' }, 403, origin);
    }
    await db.prepare('delete from messages where id=?').bind(m[1]).run();
    await db.prepare('update chats set pinned_msg_id=null where id=? and pinned_msg_id=?').bind(cur.chat_id, m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  m = path.match(/^\/chats\/([^/]+)\/read$/);
  if (m && method === 'POST') {
    if (!me) return notAuth();
    await db.prepare('update chat_members set last_read_at=? where chat_id=? and user_id=?').bind(nowISO(), m[1], me.id).run();
    return json({ ok: true }, 200, origin);
  }

  /* ── управление чатом: участники, выход, название, без звука ── */
  m = path.match(/^\/chats\/([^/]+)\/(members|leave|mute|title|profile|admin|kick|memberperms)$/);
  if (m && method === 'POST') {
    if (!me) return notAuth();
    const chatId = m[1], act = m[2];
    const chat = await db.prepare('select * from chats where id=?').bind(chatId).first();
    const member = chat && await db.prepare('select 1 from chat_members where chat_id=? and user_id=?').bind(chatId, me.id).first();
    if (!chat || !member) return json({ ok: false, error: 'Нет доступа к чату' }, 403, origin);
    const isGroup = (chat.kind || 'group') !== 'direct';
    const teamId = chatId.startsWith('chat_tm') ? chatId.slice(5) : '';
    const sys = async (text) => {
      const at = nowISO();
      await db.prepare('insert into messages (id,chat_id,author_id,text,created_at) values (?,?,?,?,?)').bind(uid('m'), chatId, me.id, text, at).run();
      await db.prepare('update chats set last_at=? where id=?').bind(at, chatId).run();
    };
    if (act === 'mute') {
      await db.prepare('update chat_members set muted=? where chat_id=? and user_id=?').bind(body.muted ? 1 : 0, chatId, me.id).run();
      return json({ ok: true, muted: !!body.muted }, 200, origin);
    }
    if (!isGroup) return json({ ok: false, error: 'Это личный чат' }, 400, origin);
    const myRole = await chatRoleOf(db, chat, me.id);
    const deny = (txt) => json({ ok: false, error: txt || 'Недостаточно прав' }, 403, origin);
    if (act === 'profile') {
      if (!myRole.perms.info) return deny('Менять группу могут только администраторы');
      const out = {};
      if (body.title !== undefined) {
        const title = str(body.title, 160).trim();
        if (!title) return json({ ok: false, error: 'Пустое название' }, 400, origin);
        if (title !== chat.title) {
          await db.prepare('update chats set title=? where id=?').bind(title, chatId).run();
          if (teamId) await db.prepare('update teams set title=? where id=?').bind(title, teamId).run();
          await sys('✏️ ' + me.name.split(' ')[0] + ' переименовал(а) группу в «' + title + '»');
        }
        out.title = title;
      }
      if (body.description !== undefined) {
        out.description = str(body.description, 500).trim();
        await db.prepare('update chats set description=? where id=?').bind(out.description, chatId).run();
      }
      if (body.avatar !== undefined) {
        const av = body.avatar ? str(body.avatar, 350000) : '';
        if (av && !/^data:image\/(png|jpe?g|webp|gif);base64,/.test(av)) return json({ ok: false, error: 'Нужна картинка' }, 400, origin);
        out.avatar = av || null;
        await db.prepare('update chats set avatar=? where id=?').bind(out.avatar, chatId).run();
        if (av) await sys('🖼 ' + me.name.split(' ')[0] + ' обновил(а) фото группы');
      }
      return json(Object.assign({ ok: true }, out), 200, origin);
    }
    if (act === 'memberperms') {
      if (myRole.role !== 'owner' && !myRole.perms.admins) return deny();
      const cur = memberPermsOf(chat);
      Object.keys(MEMBER_PERMS_DEFAULT).forEach((k) => { if (typeof body[k] === 'boolean') cur[k] = body[k]; });
      await db.prepare('update chats set member_perms=? where id=?').bind(JSON.stringify(cur), chatId).run();
      return json({ ok: true, memberPerms: cur }, 200, origin);
    }
    if (act === 'admin' || act === 'kick') {
      const targetId = str(body.userId, 64);
      const target = await chatRoleOf(db, chat, targetId);
      if (!target) return json({ ok: false, error: 'Этого человека нет в группе' }, 404, origin);
      if (target.role === 'owner' || targetId === me.id) return deny('Владельца изменить нельзя');
      // админа может трогать только владелец (как в Telegram — тот, кто его назначил; у нас владелец)
      if (target.role === 'admin' && myRole.role !== 'owner') return deny('Администраторов меняет владелец');
      const tu = await db.prepare('select name from users where id=?').bind(targetId).first();
      const tName = (tu && tu.name) || 'участник';
      if (act === 'kick') {
        if (!myRole.perms.kick) return deny('Удалять участников могут только администраторы');
        await db.prepare('delete from chat_members where chat_id=? and user_id=?').bind(chatId, targetId).run();
        if (teamId) await db.prepare('delete from team_members where team_id=? and user_id=?').bind(teamId, targetId).run();
        await sys('🚪 ' + me.name.split(' ')[0] + ' удалил(а) ' + tName + ' из группы');
        return json({ ok: true }, 200, origin);
      }
      if (!myRole.perms.admins) return deny('Назначать администраторов может владелец');
      if (body.perms === null || body.perms === false) {
        await db.prepare("update chat_members set role=null, perms=null where chat_id=? and user_id=?").bind(chatId, targetId).run();
        return json({ ok: true, admin: null }, 200, origin);
      }
      // нельзя выдать больше прав, чем есть у самого
      const want = {};
      ADMIN_PERMS.forEach((k) => { want[k] = !!(body.perms && body.perms[k]) && !!myRole.perms[k]; });
      const was = target.role === 'admin';
      await db.prepare("update chat_members set role='admin', perms=? where chat_id=? and user_id=?").bind(JSON.stringify(want), chatId, targetId).run();
      if (!was) await sys('⭐ ' + me.name.split(' ')[0] + ' назначил(а) администратором: ' + tName);
      return json({ ok: true, admin: want }, 200, origin);
    }
    if (act === 'title') {
      if (!myRole.perms.info) return deny('Менять название могут только администраторы');
      const title = str(body.title, 160).trim();
      if (!title) return json({ ok: false, error: 'Пустое название' }, 400, origin);
      await db.prepare('update chats set title=? where id=?').bind(title, chatId).run();
      if (teamId) await db.prepare('update teams set title=? where id=?').bind(title, teamId).run();
      await sys('✏️ ' + me.name.split(' ')[0] + ' переименовал(а) чат в «' + title + '»');
      return json({ ok: true, title }, 200, origin);
    }
    if (act === 'members') {
      if (!myRole.perms.invite) return deny('Добавлять участников могут только администраторы');
      const ids = [...new Set((Array.isArray(body.userIds) ? body.userIds : []).map(String))].slice(0, 30);
      const added = [];
      for (const id of ids) {
        const u = await db.prepare("select id, name from users where id=? and coalesce(blocked,0)=0 and role in ('student','org')").bind(id).first();
        if (!u) continue;
        const r = await db.prepare('insert or ignore into chat_members (chat_id,user_id,last_read_at) values (?,?,?)').bind(chatId, u.id, nowISO()).run();
        if (teamId) await db.prepare('insert or ignore into team_members (team_id,user_id,created_at) values (?,?,?)').bind(teamId, u.id, nowISO()).run();
        if (r.meta && r.meta.changes) added.push(u);
      }
      if (added.length) {
        await sys('➕ ' + me.name.split(' ')[0] + ' добавил(а): ' + added.map((u) => u.name).join(', '));
        for (const u of added) await pushToUser(env, u.id, { title: chat.title, body: me.name + ' добавил(а) тебя в чат', url: '#/chat/' + chatId }).catch(() => {});
      }
      return json({ ok: true, added: added.map((u) => u.id) }, 200, origin);
    }
    if (act === 'leave') {
      await sys('🚪 ' + me.name + ' вышел(а) из чата');
      await db.prepare('delete from chat_members where chat_id=? and user_id=?').bind(chatId, me.id).run();
      if (teamId) {
        await db.prepare('delete from team_members where team_id=? and user_id=?').bind(teamId, me.id).run();
        const t = await db.prepare('select lead_id from teams where id=?').bind(teamId).first();
        if (t && t.lead_id === me.id) {
          const next = await db.prepare('select user_id from team_members where team_id=? order by created_at limit 1').bind(teamId).first();
          if (next) await db.prepare('update teams set lead_id=? where id=?').bind(next.user_id, teamId).run();
        }
      }
      return json({ ok: true }, 200, origin);
    }
  }

  /* ── роадмап: только личный. v1.93: общий роадмап команд убран. Старые записи с chat_id не удаляем:
     они остаются у автора, у остальных участников чата больше не видны. ── */
  if (path === '/plan' && method === 'GET') {
    if (!me) return notAuth();
    const [rows, orgRows2] = await Promise.all([
      db.prepare('select * from plan_items where user_id=? order by start_at limit 600').bind(me.id).all(),
      me.role === 'student'
        ? db.prepare('select * from org_slots where student_id=? order by date limit 300').bind(me.id).all()
        : Promise.resolve({ results: [] })
    ]);
    return json({ ok: true, items: (rows.results || []).map(toPlan).concat((orgRows2.results || []).map(orgSlotToPlan)) }, 200, origin);
  }

  if (path === '/plan/items' && method === 'POST') {
    if (!me) return notAuth();
    const kind = ['milestone', 'track', 'task'].includes(body.kind) ? body.kind : 'task';
    // старая версия приложения ещё может прислать chatId — событие всё равно личное
    const id = str(body.id, 60) || uid('p');
    const taken = await db.prepare('select user_id from plan_items where id=?').bind(id).first();
    if (taken && taken.user_id !== me.id) return json({ ok: false, error: 'Пункт не найден' }, 404, origin);
    const start = str(body.startAt, 40) || nowISO();
    const title = str(body.title, 200);
    await db.prepare(
      `insert or replace into plan_items (id,user_id,chat_id,kind,title,note,start_at,end_at,done,event_id,checklist,color,importance,notify,notified_at,schedule,created_at,updated_at)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,null,?,?,?)`
    ).bind(id, me.id, null, kind, title, str(body.note, 600), start,
      str(body.endAt, 40), body.done ? 1 : 0, str(body.eventId, 60),
      JSON.stringify(Array.isArray(body.checklist) ? body.checklist.slice(0, 40) : []),
      str(body.color, 20) || 'sky',
      ['low', 'middle', 'high'].includes(body.importance) ? body.importance : null,
      body.notify ? 1 : 0,
      kind === 'track' && cleanSchedule(body.schedule) ? JSON.stringify(cleanSchedule(body.schedule)) : null,
      nowISO(), nowISO()).run();
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/plan\/items\/([^/]+)$/);
  if (m && method === 'PATCH') {
    if (!me) return notAuth();
    if (m[1].startsWith('orgslot_')) {
      const rawSlotId = m[1].slice(8);
      const osRow = await db.prepare('select * from org_slots where id=? and student_id=?').bind(rawSlotId, me.id).first();
      if (!osRow) return json({ ok: false, error: 'Пункт не найден' }, 404, origin);
      const nextDone = body.done === undefined ? osRow.done : (body.done ? 1 : 0);
      await db.prepare('update org_slots set done=? where id=?').bind(nextDone, rawSlotId).run();
      return json({ ok: true }, 200, origin);
    }
    const row = await db.prepare('select * from plan_items where id=?').bind(m[1]).first();
    if (!row || row.user_id !== me.id) return json({ ok: false, error: 'Пункт не найден' }, 404, origin);
    const pick = (key, col, max) => (body[key] === undefined ? row[col] : (body[key] === null ? '' : str(body[key], max)));
    const nextTitle = pick('title', 'title', 200);
    const nextStart = pick('startAt', 'start_at', 40);
    const nextDone = body.done === undefined ? row.done : (body.done ? 1 : 0);
    const nextImp = body.importance === undefined ? (row.importance || null)
      : (['low', 'middle', 'high'].includes(body.importance) ? body.importance : null);
    const nextNotify = body.notify === undefined ? (row.notify ? 1 : 0) : (body.notify ? 1 : 0);
    /* время сдвинули или напоминание включили заново — напомним ещё раз */
    const resetNotified = (body.startAt !== undefined && nextStart !== row.start_at) || (nextNotify && !row.notify);
    await db.prepare(
      `update plan_items set title=?, note=?, start_at=?, end_at=?, done=?, checklist=?, color=?, importance=?, notify=?,
         notified_at=?, schedule=?, updated_at=?
       where id=?`
    ).bind(
      nextTitle, pick('note', 'note', 600), nextStart,
      pick('endAt', 'end_at', 40), nextDone,
      body.checklist === undefined ? row.checklist : JSON.stringify((body.checklist || []).slice(0, 40)),
      pick('color', 'color', 20) || 'sky', nextImp, nextNotify,
      resetNotified ? null : (row.notified_at || null),
      body.schedule === undefined ? (row.schedule || null)
        : (row.kind === 'track' && cleanSchedule(body.schedule) ? JSON.stringify(cleanSchedule(body.schedule)) : null),
      nowISO(), m[1]
    ).run();
    return json({ ok: true }, 200, origin);
  }

  if (m && method === 'DELETE') {
    if (!me) return notAuth();
    if (m[1].startsWith('orgslot_')) {
      return json({ ok: false, error: 'Событие назначено ментором — его можно отметить выполненным' }, 403, origin);
    }
    const row = await db.prepare('select * from plan_items where id=?').bind(m[1]).first();
    if (!row) return json({ ok: true }, 200, origin);
    if (row.user_id !== me.id) return json({ ok: false, error: 'Пункт не найден' }, 404, origin);
    await db.prepare('delete from plan_items where id=?').bind(m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  /* ── цели и задачи ── */
  if (path === '/goals' && method === 'POST') {
    if (!me) return notAuth();
    const id = uid('g');
    await db.prepare('insert into goals (id,user_id,title,created_at) values (?,?,?,?)')
      .bind(id, me.id, str(body.title, 200), nowISO()).run();
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/goals\/([^/]+)$/);
  if (m && method === 'DELETE') {
    if (!me) return notAuth();
    await db.prepare('delete from tasks where goal_id=? and user_id=?').bind(m[1], me.id).run();
    await db.prepare('delete from goals where id=? and user_id=?').bind(m[1], me.id).run();
    return json({ ok: true }, 200, origin);
  }

  if (path === '/tasks' && method === 'POST') {
    if (!me) return notAuth();
    const id = uid('tk');
    await db.prepare('insert into tasks (id,goal_id,user_id,title,date_label,status) values (?,?,?,?,?,?)')
      .bind(id, body.goalId, me.id, str(body.title, 200), str(body.dateLabel, 60), body.status || 'planned').run();
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/tasks\/([^/]+)$/);
  if (m && method === 'PATCH') {
    if (!me) return notAuth();
    await db.prepare('update tasks set status=? where id=? and user_id=?').bind(body.status, m[1], me.id).run();
    return json({ ok: true }, 200, origin);
  }

  m = path.match(/^\/goals\/([^/]+)\/plan$/);
  if (m && method === 'PUT') {
    if (!me) return notAuth();
    await db.prepare('delete from tasks where goal_id=? and user_id=?').bind(m[1], me.id).run();
    const list = Array.isArray(body.tasks) ? body.tasks : [];
    if (list.length) {
      await db.batch(list.map((t, i) => db.prepare(
        'insert into tasks (id,goal_id,user_id,title,date_label,status) values (?,?,?,?,?,?)'
      ).bind(uid('tk'), m[1], me.id, str(t.title, 200), str(t.dateLabel, 60), i === 0 ? 'current' : 'planned')));
    }
    return json({ ok: true }, 200, origin);
  }

  /* ═════════════════ АДМИНКА ═════════════════ */

  /* ── пользователи ── */
  /* ─────────────────── организации (B2B) ─────────────────── */

  const toOrg = (r) => ({
    id: r.id, name: r.name, plan: r.plan || 'agency', city: r.city || '', contact: r.contact || '',
    status: r.status || 'active', managerId: r.manager_id || null, managerName: r.manager_name || '',
    note: r.note || '', createdAt: r.created_at,
    students: r.students != null ? r.students : undefined,
    openTasks: r.open_tasks != null ? r.open_tasks : undefined
  });

  /* организация текущего сотрудника: её нельзя подменить параметром запроса */
  const isMentor = () => !!(me && me.orgRole === 'mentor');
  const isOrgAdmin = () => !!(me && ((me.role === 'org' && me.orgRole !== 'mentor') || me.role === 'admin' || me.role === 'root'));

  async function myOrgRow() {
    if (me.role === 'org' || isMentor()) {
      if (!me.orgId) return null;
      return await db.prepare('select * from organizations where id=?').bind(me.orgId).first();
    }
    const wanted = url.searchParams.get('org') || (body && body.orgId ? String(body.orgId) : '');
    if (wanted) return await db.prepare('select * from organizations where id=?').bind(wanted).first();
    return await db.prepare('select * from organizations order by created_at limit 1').first();
  }

  if (path === '/admin/orgs' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const [list, staffRows] = await Promise.all([
      db.prepare(
        `select o.*, u.name as manager_name,
           (select count(*) from users x where x.org_id=o.id and x.role='student' and coalesce(x.org_role,'')!='mentor') as students,
           (select count(*) from org_slots s where s.org_id=o.id and s.done=0) as open_tasks
         from organizations o left join users u on u.id=o.manager_id
         order by o.created_at desc`
      ).all(),
      db.prepare("select id, name, org_id, role, org_role from users where org_id is not null and (role='org' or org_role='mentor') order by name").all()
    ]);
    const mentorsByOrg = {};
    for (const s of (staffRows.results || [])) {
      (mentorsByOrg[s.org_id] = mentorsByOrg[s.org_id] || []).push({ id: s.id, name: s.name });
    }
    return json({
      ok: true,
      orgs: list.results.map((r) => Object.assign(toOrg(r), {
        mentors: (mentorsByOrg[r.id] || []).map((m) => ({
          id: m.id,
          name: m.name,
          isManager: m.id === r.manager_id
        }))
      }))
    }, 200, origin);
  }

  if (path === '/admin/orgs' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const name = str(body.name, 120);
    if (name.trim().length < 2) return json({ ok: false, error: 'Название организации обязательно' }, 400, origin);

    const login = str(body.managerLogin, 120).toLowerCase();
    if (login) {
      if (!/^[a-z0-9._@-]{3,40}$/.test(login)) {
        return json({ ok: false, error: 'Логин управляющего: 3–40 символов, латиница, цифры, . _ - @' }, 400, origin);
      }
      if (await resolveLogin(env, login)) return json({ ok: false, error: 'Логин занят' }, 409, origin);
    }

    const id = uid('org');
    await db.prepare(
      'insert into organizations (id,name,plan,city,contact,status,note,created_at) values (?,?,?,?,?,?,?,?)'
    ).bind(id, name.trim(), body.plan === 'school' ? 'school' : 'agency',
      str(body.city, 60), str(body.contact, 120), 'active', str(body.note, 300), nowISO()).run();

    let manager = null;
    if (login) {
      const password = String(body.managerPassword || '') || makeOtp();
      const salt = newSalt();
      const mid = uid('u');
      await db.prepare(
        `insert into users (id,name,email,pass_hash,salt,role,org_id,color,created_at)
         values (?,?,?,?,?,'org',?,?,?)`
      ).bind(mid, str(body.managerName, 120) || 'Управляющий', login.includes('@') ? login : null,
        await hashPassword(password, salt), salt, id, 'lavender', nowISO()).run();
      await db.prepare('insert into user_logins (login,user_id,created_at) values (?,?,?)')
        .bind(login, mid, nowISO()).run();
      await db.prepare('update organizations set manager_id=? where id=?').bind(mid, id).run();
      manager = { id: mid, login, password };
      await audit(env, me.id, 'org.manager.create', mid, login + ' / ' + name.trim());
    }

    await audit(env, me.id, 'org.create', id, name.trim());
    return json({ ok: true, id, manager }, 201, origin);
  }

  m = path.match(/^\/admin\/orgs\/([^/]+)$/);
  if (m) {
    const g = notAdmin(); if (g) return g;
    const org = await db.prepare('select * from organizations where id=?').bind(m[1]).first();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 404, origin);

    if (method === 'PATCH') {
      const name = body.name != null ? str(body.name, 120) : org.name;
      if (String(name).trim().length < 2) return json({ ok: false, error: 'Название слишком короткое' }, 400, origin);
      const status = ['active', 'paused', 'archived'].includes(body.status) ? body.status : (org.status || 'active');
      await db.prepare('update organizations set name=?,plan=?,city=?,contact=?,status=?,note=? where id=?')
        .bind(String(name).trim(), body.plan == null ? org.plan : (body.plan === 'school' ? 'school' : 'agency'),
          body.city == null ? org.city : str(body.city, 60),
          body.contact == null ? org.contact : str(body.contact, 120),
          status,
          body.note == null ? org.note : str(body.note, 300), org.id).run();
      await audit(env, me.id, 'org.update', org.id, String(name).trim());
      const row = await db.prepare('select * from organizations where id=?').bind(org.id).first();
      return json({ ok: true, org: toOrg(row) }, 200, origin);
    }

    if (method === 'DELETE') {
      const gr = notRoot(); if (gr) return gr;
      await db.prepare('update users set org_id=null where org_id=?').bind(org.id).run();
      await db.prepare('delete from org_call_slots where org_id=?').bind(org.id).run();
      await db.prepare('delete from org_slots where org_id=?').bind(org.id).run();
      await db.prepare('delete from organizations where id=?').bind(org.id).run();
      await audit(env, me.id, 'org.delete', org.id, org.name);
      return json({ ok: true }, 200, origin);
    }
  }

  /* прикрепление существующих сторонних учеников к организации (для админа и владельца) */
  m = path.match(/^\/admin\/orgs\/([^/]+)\/attach-students$/);
  if (m && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const org = await db.prepare('select * from organizations where id=?').bind(m[1]).first();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 404, origin);

    const rawIds = Array.isArray(body.userIds)
      ? body.userIds
      : (body.userId ? [body.userId] : []);
    const ids = Array.from(new Set(rawIds.map((x) => String(x || '').trim()).filter(Boolean))).slice(0, 200);
    if (!ids.length) return json({ ok: false, error: 'Выберите хотя бы одного ученика' }, 400, origin);

    let mentor = null;
    if (body.mentorId) {
      mentor = await db.prepare("select id, name from users where id=? and org_id=? and (role='org' or org_role='mentor')")
        .bind(String(body.mentorId), org.id).first();
      if (!mentor) return json({ ok: false, error: 'Выбранный ментор не найден в этой организации' }, 400, origin);
    }
    const chosenMentorId = body.mentorId !== undefined
      ? (mentor ? mentor.id : null)
      : null;

    const cleanTags = (Array.isArray(body.tags) ? body.tags : String(body.tags || '').split(','))
      .map((t) => str(t, 40).trim().replace(/^#/, '')).filter(Boolean).slice(0, 20);

    let attached = 0;
    for (const uidItem of ids) {
      const target = await db.prepare("select * from users where id=? and role='student' and coalesce(org_role,'')!='mentor'").bind(uidItem).first();
      if (!target) continue;
      await db.prepare('update users set org_id=?, org_role=null where id=?').bind(org.id, target.id).run();
      const was = await db.prepare('select mentor_id from org_students where user_id=?').bind(target.id).first();
      if (was && was.mentor_id && was.mentor_id !== chosenMentorId) await releaseCalls(env, { studentId: target.id, mentorId: was.mentor_id, why: NEW_MENTOR_WHY });
      await db.prepare(
        `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
         values (?,?,?,?,'','','','','','','','','plan',?)
         on conflict(user_id) do update set
           mentor_id=excluded.mentor_id,
           tags=case when excluded.tags != '[]' then excluded.tags else org_students.tags end,
           grade=case when org_students.grade != '' then org_students.grade else excluded.grade end,
           updated_at=excluded.updated_at`
      ).bind(target.id, chosenMentorId, JSON.stringify(cleanTags), str(target.grade, 40), nowISO()).run();
      await audit(env, me.id, 'org.student.attach', target.id, org.name + (mentor ? ' · ментор: ' + mentor.name : ''));
      attached++;
    }
    if (!attached) return json({ ok: false, error: 'Не найдено подходящих аккаунтов учеников' }, 400, origin);
    return json({ ok: true, attached }, 200, origin);
  }

  /* кабинет управляющего организацией (только админ организации) */
  if (path === '/org/overview' && method === 'GET') {
    if (!isOrgAdmin()) {
      return json({ ok: false, error: 'Доступно только администратору организации' }, 403, origin);
    }
    const org = await myOrgRow();
    if (!org) return json({ ok: true, org: null, students: [], slots: [], deadlines: [], kpi: null }, 200, origin);

    const [students, slots, deadlines, manager] = await Promise.all([
      db.prepare("select * from users where org_id=? order by role desc, name limit 500").bind(org.id).all(),
      db.prepare('select * from org_slots where org_id=? order by date limit 500').bind(org.id).all(),
      db.prepare(
        `select e.id, e.title, e.deadline as deadline_date, e.format, e.apply_url as link, s.user_id
           from saved_events s
           join feed_events e on e.id = s.event_id
           join users u on u.id = s.user_id
          where u.org_id = ? and e.deadline >= ?
          order by e.deadline limit 200`
      ).bind(org.id, new Date(Date.now() - 7 * 864e5).toISOString()).all(),
      org.manager_id ? db.prepare('select id,name from users where id=?').bind(org.manager_id).first() : null
    ]);

    const now = nowISO();
    const rows = slots.results || [];
    const kpi = {
      students: students.results.filter((u) => u.role === 'student' && u.org_role !== 'mentor').length,
      staff: students.results.filter((u) => u.role !== 'student' || u.org_role === 'mentor').length,
      open: rows.filter((s) => !s.done).length,
      overdue: rows.filter((s) => !s.done && String(s.date) < now).length,
      weekDeadlines: (deadlines.results || []).filter((d) => String(d.deadline_date) < new Date(Date.now() + 7 * 864e5).toISOString()).length
    };

    return json({
      ok: true,
      org: toOrg(Object.assign({}, org, { manager_name: manager ? manager.name : '' })),
      manager: manager ? { id: manager.id, name: manager.name } : null,
      students: students.results.map((u) => adminUser(toUser(u))),
      slots: rows.map((s) => ({
        id: s.id, orgId: s.org_id, studentId: s.student_id, title: s.title, note: s.note || '',
        date: s.date, kind: s.kind || 'internal', done: !!s.done, createdBy: s.created_by
      })),
      deadlines: (deadlines.results || []).map((d) => ({
        eventId: d.id, title: d.title, date: d.deadline_date, format: d.format, link: d.link || '', studentId: d.user_id
      })),
      kpi
    }, 200, origin);
  }

  /* v1.93: логин из имени — «Алия Нурланова» → aliya.nurlanova; занят — aliya.nurlanova2 и дальше */
  const TRANSLIT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
    н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
    э: 'e', ю: 'yu', я: 'ya', ә: 'a', ғ: 'g', қ: 'q', ң: 'n', ө: 'o', ұ: 'u', ү: 'u', һ: 'h', і: 'i' };
  const loginBase = (name) => {
    const t = Array.from(String(name || '').toLowerCase()).map((ch) => (TRANSLIT[ch] !== undefined ? TRANSLIT[ch] : ch)).join('')
      .replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 30).replace(/\.+$/, '');
    return t.length >= 3 ? t : 'student';
  };
  const loginOptions = (name) => { const b = loginBase(name); return [b].concat(Array.from({ length: 40 }, (_, i) => b + (i + 2))); };
  async function busyLogins(list) {
    const j = JSON.stringify(Array.from(new Set(list)));
    const [a, b] = await Promise.all([
      db.prepare('select login from user_logins where login in (select value from json_each(?))').bind(j).all(),
      db.prepare('select lower(email) as login from users where lower(email) in (select value from json_each(?))').bind(j).all()
    ]);
    return new Set((a.results || []).concat(b.results || []).map((x) => x.login));
  }
  const pickLogin = (name, busy) => loginOptions(name).find((l) => !busy.has(l))
    || loginBase(name) + '.' + hex(crypto.getRandomValues(new Uint8Array(3)));

  /* v1.93: ученики списком. Всё одной транзакцией и парой запросов: 100 учеников не упираются в лимиты. */
  if (path === '/org/users/bulk' && method === 'POST') {
    if (!isOrgAdmin()) return json({ ok: false, error: 'Добавлять учеников может только администратор организации' }, 403, origin);
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const input = Array.isArray(body.students) ? body.students : [];
    if (!input.length) return json({ ok: false, error: 'Список пуст' }, 400, origin);
    if (input.length > 100) return json({ ok: false, error: 'За один раз — не больше 100 учеников' }, 400, origin);
    const mentorRows = await db.prepare("select id, name from users where org_id=? and (role='org' or org_role='mentor')").bind(org.id).all();
    const mentorName = {}; (mentorRows.results || []).forEach((x) => { mentorName[x.id] = x.name; });
    const tags = JSON.stringify((Array.isArray(body.tags) ? body.tags : []).slice(0, 20).map((t) => str(t, 40).replace(/^#/, '')).filter(Boolean));

    const list = input.map((x) => ({
      name: str(x && x.name, 120).trim().replace(/\s+/g, ' '),
      grade: String((x && x.grade) || '').trim(),
      login: str(x && x.login, 120).trim().toLowerCase(),
      mentorId: String((x && x.mentorId) || '')
    }));
    const busy = await busyLogins(list.reduce((acc, x) => acc.concat(x.login ? [x.login] : loginOptions(x.name)), []));
    const errors = [];
    const rows = [];
    list.forEach((x, i) => {
      const bad = (error) => errors.push({ row: i + 1, name: x.name, error });
      if (!x.name) return bad('нет имени');
      if (!['9', '10', '11', '12'].includes(x.grade)) return bad('класс должен быть от 9 до 12');
      if (x.mentorId && !mentorName[x.mentorId]) return bad('ментор не найден');
      if (x.login && !/^[a-z0-9._@-]{3,40}$/.test(x.login)) return bad('логин: латиница, цифры, . _ - @');
      if (x.login && busy.has(x.login)) return bad('логин ' + x.login + ' занят');
      rows.push(x);
    });
    // сначала бронируем логины, указанные явно, потом подбираем остальным
    const good = [];
    rows.filter((x) => x.login).forEach((x) => {
      if (busy.has(x.login)) { errors.push({ row: list.indexOf(x) + 1, name: x.name, error: 'логин ' + x.login + ' повторяется в списке' }); return; }
      busy.add(x.login); good.push(x);
    });
    rows.filter((x) => !x.login).forEach((x) => { x.login = pickLogin(x.name, busy); busy.add(x.login); good.push(x); });
    good.sort((a, b) => list.indexOf(a) - list.indexOf(b));
    errors.sort((a, b) => a.row - b.row);
    if (!good.length) return json({ ok: false, error: 'Никого не добавили: ' + errors[0].error, errors }, 400, origin);

    // случайный пароль, который никто не знает: ученик задаёт свой по ссылке
    const salt = newSalt();
    const hash = await hashPassword(hex(crypto.getRandomValues(new Uint8Array(32))), salt);
    const colors = ['mint', 'sky', 'sun', 'blush', 'lavender'];
    const expires = new Date(Date.now() + 7 * 864e5).toISOString();
    for (const x of good) {
      x.id = uid('u');
      x.email = x.login.includes('@') ? x.login : null;
      x.color = colors[Math.floor(Math.random() * colors.length)];
      x.token = hex(crypto.getRandomValues(new Uint8Array(24)));
      x.inv = await sha256(x.token);
      x.mentorId = x.mentorId || null;
    }
    const j = JSON.stringify(good.map((x) => ({ id: x.id, name: x.name, email: x.email, grade: x.grade, color: x.color, login: x.login, mentor: x.mentorId, inv: x.inv })));
    const at = nowISO();
    const f = (k) => "json_extract(value,'$." + k + "')";
    await db.batch([
      db.prepare(`insert into users (id,name,email,pass_hash,salt,role,grade,color,org_id,school,city,created_by_org_id,created_at)
        select ${f('id')},${f('name')},${f('email')},?,?,'student',${f('grade')},${f('color')},?,?,?,?,? from json_each(?)`)
        .bind(hash, salt, org.id, org.name, org.city || '', org.id, at, j),
      db.prepare(`insert into user_logins (login,user_id,created_at) select ${f('login')},${f('id')},? from json_each(?)`).bind(at, j),
      db.prepare(`insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
        select ${f('id')},${f('mentor')},?,${f('grade')},'','','','','','','','','plan',? from json_each(?)`).bind(tags, at, j),
      db.prepare(`insert into org_invites (id,kind,org_id,user_id,created_by,created_at,expires_at,max_uses)
        select ${f('inv')},'setup',?,${f('id')},?,?,?,1 from json_each(?)`).bind(org.id, me.id, at, expires, j)
    ]);
    await audit(env, me.id, 'org.users.bulk', org.id, 'добавлено учеников: ' + good.length);
    return json({ ok: true, setupExpires: expires, errors,
      created: good.map((x) => ({ id: x.id, name: x.name, grade: x.grade, login: x.login, setupToken: x.token,
        mentorName: x.mentorId ? mentorName[x.mentorId] : '' })) }, 201, origin);
  }

  if (path === '/org/users' && method === 'POST') {
    if (!isOrgAdmin()) {
      return json({ ok: false, error: 'Создавать учеников и менторов может только администратор организации' }, 403, origin);
    }
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);

    // v1.93: логин можно не заполнять — подберём из имени
    if (!str(body.name, 120).trim()) return json({ ok: false, error: 'Нужны имя и фамилия' }, 400, origin);
    const login = str(body.login, 120).trim().toLowerCase()
      || pickLogin(body.name, await busyLogins(loginOptions(body.name)));
    if (!/^[a-z0-9._@-]{3,40}$/.test(login)) {
      return json({ ok: false, error: 'Логин: 3–40 символов, латиница, цифры, . _ - @' }, 400, origin);
    }
    if (await resolveLogin(env, login)) return json({ ok: false, error: 'Логин занят' }, 409, origin);

    // аудит 2.6: пароль не придумываем и не возвращаем — ученик задаёт его сам по одноразовой ссылке.
    // Если админ всё же ввёл пароль в форме, ставим его (админ его и так знает), но в ответ не отдаём.
    const password = String(body.password || '') || hex(crypto.getRandomValues(new Uint8Array(24)));
    const salt = newSalt();
    const id = uid('u');
    const mentor = !!body.mentor || body.orgRole === 'mentor';
    const colors = ['mint', 'sky', 'sun', 'blush', 'lavender'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    await db.prepare(
      `insert into users (id,name,email,pass_hash,salt,role,org_id,grade,school,city,color,org_role,created_by_org_id,created_at)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(id, str(body.name, 120) || 'Без имени', login.includes('@') ? login : null,
      await hashPassword(password, salt), salt, mentor ? 'org' : 'student', org.id, str(body.grade, 40),
      str(body.school, 120) || org.name, str(body.city, 60) || org.city || '', color,
      mentor ? 'mentor' : null, org.id, nowISO()).run();
    await db.prepare('insert into user_logins (login,user_id,created_at) values (?,?,?)')
      .bind(login, id, nowISO()).run();
    const cleanTags = Array.isArray(body.tags)
      ? body.tags.slice(0, 20).map((t) => str(t, 40).replace(/^#/, '')).filter(Boolean)
      : [];
    let chosenMentor = null;
    let chosenMentorName = '';
    if (!mentor) {
      if (body.mentorId !== undefined) {
        if (body.mentorId) {
          const mRow = await db.prepare("select id, name from users where id=? and org_id=? and (role='org' or org_role='mentor')")
            .bind(String(body.mentorId), org.id).first();
          if (!mRow) return json({ ok: false, error: 'Выбранный ментор не найден в организации' }, 400, origin);
          chosenMentor = mRow.id;
          chosenMentorName = mRow.name;
        } else {
          chosenMentor = null;
        }
      } else {
        // по умолчанию ментор — сам создающий, только если он ментор; админ организации ментором не становится
        chosenMentor = me.orgRole === 'mentor' ? me.id : null;
      }
    }
    await db.prepare(
      `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,template_id,updated_at)
       values (?,?,?,?,'','','','','','','','','plan',?,?)
       on conflict(user_id) do update set tags=excluded.tags, mentor_id=excluded.mentor_id, template_id=excluded.template_id`
    ).bind(id, chosenMentor, JSON.stringify(cleanTags), str(body.grade, 40),
      !mentor && body.templateId ? String(body.templateId) : null, nowISO()).run();

    // если при создании ученика сразу выбран шаблон роадмапа — разворачиваем его события
    if (!mentor && body.templateId) {
      const tpl = await db.prepare('select * from roadmap_templates where id=? and org_id=?')
        .bind(String(body.templateId), org.id).first();
      if (tpl) {
        const items = P(tpl.items, []);
        const now = new Date();
        for (const it of items) {
          const d = new Date(now.getFullYear(), Number(it.month) || 0, Number(it.day) || 1);
          if (d < now) d.setFullYear(d.getFullYear() + 1);
          await db.prepare('insert into org_slots (id,org_id,student_id,title,note,date,kind,done,created_by,created_at) values (?,?,?,?,?,?,?,0,?,?)')
            .bind(uid('slot'), org.id, id, str(it.title, 160), str(it.note, 200),
              d.toISOString().slice(0, 10), it.kind === 'course' ? 'milestone' : 'internal', me.id, nowISO()).run();
        }
      }
    }

    await audit(env, me.id, 'org.user.create', id, login + ' / ' + org.name);
    if (!mentor && chosenMentor && chosenMentorName) {
      await audit(env, me.id, 'org.student.mentor', id, chosenMentorName);
    }
    const setup = await issueSetupLink(id, org.id);
    return json({ ok: true, id, login, setupToken: setup.token, setupExpires: setup.expires,
      mentorId: chosenMentor, mentorName: chosenMentorName }, 201, origin);
  }

  /* ── аудит 2.5/2.6: инвайты в организацию и ссылки первого входа ── */
  async function issueSetupLink(userId, orgId) {
    const SETUP_DAYS = 7;  // объявлено внутри: функция вызывается из /org/users, который стоит выше по коду
    const token = hex(crypto.getRandomValues(new Uint8Array(24)));
    const expires = new Date(Date.now() + SETUP_DAYS * 864e5).toISOString();
    // старые неиспользованные ссылки этого пользователя гасим: действует только последняя
    await db.prepare("update org_invites set expires_at=? where kind='setup' and user_id=? and used_at is null").bind(INVITE_REVOKED_AT, userId).run();
    await db.prepare(
      "insert into org_invites (id,kind,org_id,user_id,created_by,created_at,expires_at,max_uses) values (?,'setup',?,?,?,?,?,1)"
    ).bind(await sha256(token), orgId, userId, me.id, nowISO(), expires).run();
    return { token, expires };
  }
  const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const newInviteCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => INVITE_ALPHABET[b % 32]).join('');
  const normCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);

  m = path.match(/^\/org\/users\/([^/]+)\/setup-link$/);
  if (m && method === 'POST') {
    if (!isOrgAdmin()) return json({ ok: false, error: 'Доступно главному админу организации' }, 403, origin);
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const target = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!target || !orgMayResetPassword(me, target, org)) {
      return json({ ok: false, error: 'Ссылку можно выдать только аккаунту, который создала ваша организация' }, 403, origin);
    }
    const setup = await issueSetupLink(target.id, org.id);
    await audit(env, me.id, 'org.user.setup_link', target.id, target.name);
    return json({ ok: true, setupToken: setup.token, setupExpires: setup.expires }, 200, origin);
  }

  if (path === '/org/invites' && method === 'GET') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const rows = await db.prepare(
      `select i.*, u.name as mentor_name from org_invites i left join users u on u.id=i.mentor_id
        where i.kind='join' and i.org_id=? and i.expires_at > ? ${isMentor() ? 'and i.mentor_id=?' : ''}
        order by i.created_at desc limit 50`
    ).bind(...(isMentor() ? [org.id, nowISO(), me.id] : [org.id, nowISO()])).all();
    return json({ ok: true, invites: (rows.results || []).map((r) => ({
      code: r.code, mentorId: r.mentor_id || null, mentorName: r.mentor_name || '',
      uses: r.uses || 0, maxUses: r.max_uses || 0, expiresAt: r.expires_at, createdAt: r.created_at
    })) }, 200, origin);
  }
  if (path === '/org/invites' && method === 'POST') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    let mentorId = null;
    if (isMentor()) mentorId = me.id;
    else if (body.mentorId) {
      const mRow = await db.prepare("select id from users where id=? and org_id=? and org_role='mentor'").bind(String(body.mentorId), org.id).first();
      if (!mRow) return json({ ok: false, error: 'Ментор не найден в организации' }, 400, origin);
      mentorId = mRow.id;
    }
    const days = Math.min(60, Math.max(1, Number(body.days) || 14));
    const maxUses = Math.min(500, Math.max(1, Number(body.maxUses) || 30));
    const code = newInviteCode();
    const expires = new Date(Date.now() + days * 864e5).toISOString();
    await db.prepare(
      "insert into org_invites (id,kind,code,org_id,mentor_id,created_by,created_at,expires_at,max_uses) values (?,'join',?,?,?,?,?,?,?)"
    ).bind(uid('inv'), code, org.id, mentorId, me.id, nowISO(), expires, maxUses).run();
    await audit(env, me.id, 'org.invite.create', code, org.name);
    return json({ ok: true, code, expiresAt: expires, maxUses }, 201, origin);
  }
  m = path.match(/^\/org\/invites\/([A-Za-z0-9-]+)$/);
  if (m && method === 'DELETE') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    await db.prepare(`update org_invites set expires_at=? where kind='join' and org_id=? and code=? ${isMentor() ? 'and mentor_id=?' : ''}`)
      .bind(...(isMentor() ? [INVITE_REVOKED_AT, org.id, normCode(m[1]), me.id] : [INVITE_REVOKED_AT, org.id, normCode(m[1])])).run();
    await audit(env, me.id, 'org.invite.revoke', normCode(m[1]), org.name);
    return json({ ok: true }, 200, origin);
  }

  // ученик: посмотреть и принять приглашение
  m = path.match(/^\/invites\/([A-Za-z0-9-]+)(\/accept)?$/);
  if (m && ((method === 'GET' && !m[2]) || (method === 'POST' && m[2]))) {
    if (!me) return notAuth();
    const inv = await db.prepare(
      `select i.*, o.name as org_name, u.name as mentor_name from org_invites i
         join organizations o on o.id=i.org_id left join users u on u.id=i.mentor_id
        where i.kind='join' and i.code=?`
    ).bind(normCode(m[1])).first();
    if (!inv || String(inv.expires_at) < nowISO() || (inv.uses || 0) >= (inv.max_uses || 1)) {
      return json({ ok: false, error: 'Код недействителен или срок приглашения истёк' }, 404, origin);
    }
    if (method === 'GET') {
      return json({ ok: true, orgName: inv.org_name, mentorName: inv.mentor_name || '', alreadyMember: me.orgId === inv.org_id }, 200, origin);
    }
    if (me.role !== 'student' || me.orgRole === 'mentor') {
      return json({ ok: false, error: 'Принять приглашение может только аккаунт ученика' }, 403, origin);
    }
    if (me.orgId && me.orgId !== inv.org_id) {
      return json({ ok: false, error: 'Вы уже подключены к другой организации. Сначала попросите её открепить вас.' }, 409, origin);
    }
    const was = await db.prepare('select mentor_id from org_students where user_id=?').bind(me.id).first();
    if (was && was.mentor_id && inv.mentor_id && was.mentor_id !== inv.mentor_id) await releaseCalls(env, { studentId: me.id, mentorId: was.mentor_id, why: NEW_MENTOR_WHY });
    await db.batch([
      db.prepare('update users set org_id=? where id=?').bind(inv.org_id, me.id),
      db.prepare(
        `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
         values (?,?,'[]',?,'','','','','','','','','plan',?)
         on conflict(user_id) do update set mentor_id=coalesce(excluded.mentor_id, org_students.mentor_id)`
      ).bind(me.id, inv.mentor_id || null, me.grade || '', nowISO()),
      db.prepare('update org_invites set uses=uses+1 where id=?').bind(inv.id)
    ]);
    await audit(env, me.id, 'org.invite.accept', inv.org_id, inv.code);
    return json({ ok: true, orgId: inv.org_id, orgName: inv.org_name, mentorName: inv.mentor_name || '' }, 200, origin);
  }

  /* v1.88: админ организации больше НЕ читает переписки «ментор ↔ ученик» (было с аудита 2.1).
     Агентство видит роадмапы и карточки учеников, но не их чаты. */
  if (/^\/org\/chats(\/[^/]+)?$/.test(path) && method === 'GET') {
    return json({ ok: false, error: 'Организация не видит переписки учеников' }, 410, origin);
  }

  /* управление доступом (просмотр логина, сброс пароля, одноразовый код) внутри организации — строго для админа организации */
  m = path.match(/^\/org\/users\/([^/]+)\/(password|otp)$/);
  if (m && method === 'POST') {
    if (!isOrgAdmin()) {
      return json({ ok: false, error: 'Сбрасывать пароли может только администратор организации' }, 403, origin);
    }
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const target = await db.prepare('select * from users where id=? and org_id=?').bind(m[1], org.id).first();
    if (!target) return json({ ok: false, error: 'Участник не найден в вашей организации' }, 404, origin);
    if (target.role === 'root' || target.role === 'admin') {
      return json({ ok: false, error: 'Недостаточно прав для смены пароля администратора платформы' }, 403, origin);
    }
    // одноразовый вход под чужим аккаунтом — только админ платформы
    if (m[2] === 'otp' && me.role !== 'admin' && me.role !== 'root') {
      return json({ ok: false, error: 'Одноразовый код входа выдаёт только администратор платформы' }, 403, origin);
    }
    // сброс пароля — только аккаунтам, которые создала сама организация
    if (m[2] === 'password' && !orgMayResetPassword(me, target, org)) {
      return json({ ok: false, error: 'Сбросить пароль можно только аккаунту, который создала ваша организация' }, 403, origin);
    }
    const loginRow = await db.prepare('select login from user_logins where user_id=? order by created_at limit 1').bind(target.id).first();
    const resolvedLogin = (loginRow && loginRow.login) || target.email || target.id;

    if (m[2] === 'password') {
      const password = String(body.password || '').trim() || makeOtp();
      if (password.length < 4) return json({ ok: false, error: 'Пароль минимум 4 символа' }, 400, origin);
      const salt = newSalt();
      await db.prepare('update users set pass_hash=?, salt=?, pass=null where id=?')
        .bind(await hashPassword(password, salt), salt, target.id).run();
      if (target.id !== me.id) {
        await db.prepare('delete from sessions where user_id=?').bind(target.id).run();
      }
      await audit(env, me.id, 'user.password', target.id, target.name);
      return json({ ok: true, login: resolvedLogin, password }, 200, origin);
    }

    if (m[2] === 'otp') {
      const code = makeOtp();
      const salt = newSalt();
      const expires = new Date(Date.now() + 24 * 3600e3).toISOString();
      await db.prepare(
        'insert into otp_codes (id,user_id,code_hash,salt,expires_at,used,created_by,created_at) values (?,?,?,?,?,0,?,?)'
      ).bind(uid('otp'), target.id, await hashPassword(code, salt), salt, expires, me.id, nowISO()).run();
      await audit(env, me.id, 'user.otp', target.id, target.name);
      return json({ ok: true, login: resolvedLogin, code, expires }, 200, origin);
    }
  }

  /* управление карточкой ментора — строго только для главного админа организации */
  m = path.match(/^\/org\/mentors\/([^/]+)$/);
  if (m) {
    if (!isOrgAdmin()) {
      return json({ ok: false, error: 'Управлять менторами может только администратор организации' }, 403, origin);
    }
    const org = await myOrgRow();
    const target = org ? await db.prepare('select * from users where id=? and org_id=?').bind(m[1], org.id).first() : null;
    if (!target) return json({ ok: false, error: 'Ментор не найден' }, 404, origin);
    if (method === 'PATCH') {
      if (body.name != null && String(body.name).trim().length >= 2) {
        await db.prepare('update users set name=? where id=?').bind(str(body.name, 120).trim(), target.id).run();
      }
      if (body.tags != null) {
        const clean = (Array.isArray(body.tags) ? body.tags : []).slice(0, 20).map((t) => str(t, 40).replace(/^#/, '')).filter(Boolean);
        await db.prepare(
          `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
           values (?,null,?,'','','','','','','','','','plan',?)
           on conflict(user_id) do update set tags=excluded.tags, updated_at=excluded.updated_at`
        ).bind(target.id, JSON.stringify(clean), nowISO()).run();
      }
      const nextMentorName = (body.name != null && String(body.name).trim().length >= 2)
        ? str(body.name, 120).trim()
        : target.name;
      if (body.password != null && String(body.password).trim().length > 0) {
        const pw = String(body.password).trim();
        if (pw.length < 4) return json({ ok: false, error: 'Пароль минимум 4 символа' }, 400, origin);
        if (target.role === 'root' || target.role === 'admin') {
          return json({ ok: false, error: 'Недостаточно прав для смены пароля администратора' }, 403, origin);
        }
        if (!orgMayResetPassword(me, target, org)) {
          return json({ ok: false, error: 'Сменить пароль можно только аккаунту, который создала ваша организация' }, 403, origin);
        }
        const salt = newSalt();
        await db.prepare('update users set pass_hash=?, salt=?, pass=null where id=?')
          .bind(await hashPassword(pw, salt), salt, target.id).run();
        if (target.id !== me.id) {
          await db.prepare('delete from sessions where user_id=?').bind(target.id).run();
        }
        await audit(env, me.id, 'user.password', target.id, nextMentorName);
      }
      await audit(env, me.id, 'org.mentor.update', target.id, nextMentorName);
      return json({ ok: true }, 200, origin);
    }
    if (method === 'DELETE') {
      if (target.id === org.manager_id) {
        return json({ ok: false, error: 'Нельзя удалить главного управляющего организации' }, 400, origin);
      }
      const attached = await db.prepare(
        "select count(*) as c from org_students s join users u on u.id=s.user_id where u.org_id=? and u.role='student' and coalesce(u.org_role,'')!='mentor' and s.mentor_id=?"
      ).bind(org.id, target.id).first();
      if (attached && attached.c > 0) {
        return json({ ok: false, error: 'Сначала переведите учеников этого ментора другому ментору (' + attached.c + ')' }, 400, origin);
      }
      const cancelledCalls = await releaseCalls(env, { mentorId: target.id, dropOpen: true, why: 'ментор больше не работает в агентстве' });
      await db.prepare('delete from org_students where user_id=?').bind(target.id).run();
      const nextRole = target.role === 'org' ? 'student' : target.role;
      await db.prepare('update users set role=?, org_id=null, org_role=null where id=?')
        .bind(nextRole, target.id).run();
      await audit(env, me.id, 'org.mentor.remove', target.id, target.name);
      return json({ ok: true, detached: true, cancelledCalls }, 200, origin);
    }
  }

  /* ─────────────────── кабинет организации: карточки kk. ─────────────────── */

  function orgGuard(adminOnly) {
    if (adminOnly && !isOrgAdmin()) {
      return json({ ok: false, error: 'Доступно только администратору организации' }, 403, origin);
    }
    if (!isOrgAdmin() && !isMentor()) {
      return json({ ok: false, error: 'Только для сотрудников организации' }, 403, origin);
    }
    return null;
  }
  async function canSeeStudent(org, userId) {
    if (!org || !userId) return null;
    const u = await db.prepare("select id from users where id=? and org_id=? and role='student' and coalesce(org_role,'')!='mentor'")
      .bind(userId, org.id).first();
    if (!u) return null;
    if (isMentor()) {
      const c = await db.prepare('select mentor_id from org_students where user_id=?').bind(userId).first();
      if (!c || c.mentor_id !== me.id) return null;
    }
    return u;
  }
  const P2 = (v, def) => P(v, def);

  /* v1.95: ментор или админ ставит возможность из ленты в роадмап своих учеников.
     items — что именно ставим: дедлайн и/или само мероприятие. Уже поставленное второй раз не дублируем. */
  if (path === '/org/events/assign' && method === 'POST') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const ev = await db.prepare("select id, title from feed_events where id=? and status='published'").bind(String(body.eventId || '')).first();
    if (!ev) return json({ ok: false, error: 'Возможность не найдена или набор закрыт' }, 404, origin);
    const ids = [...new Set((Array.isArray(body.studentIds) ? body.studentIds : []).map(String))].filter(Boolean).slice(0, 100);
    if (!ids.length) return json({ ok: false, error: 'Выберите учеников' }, 400, origin);
    const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '').slice(0, 10)) ? String(v).slice(0, 10) : '');
    const items = (Array.isArray(body.items) ? body.items : []).slice(0, 3)
      .map((x) => ({ title: str(x && x.title, 160).trim() || ev.title, date: day(x && x.date), end: day(x && x.endDate) }))
      .filter((x) => x.date).map((x) => Object.assign(x, { end: x.end > x.date ? x.end : '' }));
    if (!items.length) return json({ ok: false, error: 'Нужна дата' }, 400, origin);
    const okRows = await db.prepare(
      `select u.id from users u left join org_students s on s.user_id=u.id
        where u.org_id=? and u.role='student' and coalesce(u.org_role,'')!='mentor'` + (isMentor() ? ' and s.mentor_id=?' : ''))
      .bind(...(isMentor() ? [org.id, me.id] : [org.id])).all();
    const mine = new Set((okRows.results || []).map((r) => r.id));
    if (ids.some((id) => !mine.has(id))) return json({ ok: false, error: 'Можно добавлять только своим ученикам' }, 403, origin);
    const was = await db.prepare('select student_id, date from org_slots where org_id=? and event_id=?').bind(org.id, ev.id).all();
    const has = new Set((was.results || []).map((r) => r.student_id + '|' + r.date));
    const note = str(body.note, 400).trim();
    const importance = body.importance === 'high' ? 'high' : 'middle';
    const stmts = []; const touched = new Set(); let skipped = 0;
    for (const id of ids) for (const it of items) {
      if (has.has(id + '|' + it.date)) { skipped++; continue; }
      touched.add(id);
      stmts.push(db.prepare(
        `insert into org_slots (id,org_id,student_id,title,note,date,end_date,project,color,slot_time,link,kind,importance,notify,done,created_by,created_at,event_id)
         values (?,?,?,?,?,?,?,'','','','',?,?,?,0,?,?,?)`)
        .bind(uid('slot'), org.id, id, it.title, note, it.date, it.end, it.end ? 'course' : 'internal', importance, body.notify ? 1 : 0, me.id, nowISO(), ev.id));
    }
    for (let i = 0; i < stmts.length; i += 50) await db.batch(stmts.slice(i, i + 50));
    if (stmts.length) await audit(env, me.id, 'org.event.assign', ev.id, ev.title + ' · учеников: ' + touched.size);
    if (body.notify) {
      for (const id of touched) {
        await pushToUser(env, id, { title: 'Ментор советует: ' + ev.title.slice(0, 80), body: 'Уже в твоём роадмапе · ' + items[0].date.split('-').reverse().slice(0, 2).join('.'), url: './#/event/' + ev.id });
      }
    }
    return json({ ok: true, students: touched.size, created: stmts.length, skipped }, 201, origin);
  }

  if (path === '/org/slots' && method === 'POST') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const sid = body.studentId ? String(body.studentId) : null;
    if (isMentor() && (!sid || !(await canSeeStudent(org, sid)))) {
      return json({ ok: false, error: 'Ментор может добавлять события только своим ученикам' }, 403, origin);
    }
    const title = str(body.title, 160);
    if (!title.trim()) return json({ ok: false, error: 'Название события обязательно' }, 400, origin);
    const date = String(body.date || '').slice(0, 24);
    if (!/^\d{4}-\d{2}-\d{2}/.test(date)) return json({ ok: false, error: 'Нужна дата' }, 400, origin);
    const kind = ['internal', 'milestone', 'external', 'course', 'call'].includes(body.kind) ? body.kind : 'internal';
    const endDateRaw = String(body.endDate || '').slice(0, 10);
    const endDate = /^\d{4}-\d{2}-\d{2}$/.test(endDateRaw) ? endDateRaw : '';
    const project = str(body.project, 120).trim();
    const color = str(body.color, 20).trim();
    const slotTime = str(body.slotTime, 10).trim();
    const link = str(body.link, 300).trim();

    const id = uid('slot');
    const importance = ['high', 'middle', 'low'].includes(body.importance) ? body.importance : 'middle';
    await db.prepare(
      'insert into org_slots (id,org_id,student_id,title,note,date,end_date,project,color,slot_time,link,kind,importance,notify,done,created_by,created_at) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,?,?)'
    ).bind(id, org.id, sid, title.trim(),
      str(body.note, 400), date.slice(0, 10), endDate, project, color, slotTime, link, kind, importance, body.notify ? 1 : 0, me.id, nowISO()).run();

    // Если назначен прямой созвон ученику — отражаем его и в таблице слотов/броней календаря ментора
    if (kind === 'call' && sid) {
      const stCard = await db.prepare('select mentor_id from org_students where user_id=?').bind(sid).first();
      const targetMentorId = isMentor() ? me.id : ((stCard && stCard.mentor_id) || me.id);
      const csId = uid('cs');
      await db.prepare(
        'insert into org_call_slots (id,org_id,mentor_id,slot_date,slot_time,duration,link,student_id,topic,importance,org_slot_id,created_at,booked_at) values (?,?,?,?,?,?,?,?,?,?,?,?,?)'
      ).bind(csId, org.id, targetMentorId, date.slice(0, 10), slotTime || '18:00', Number(body.duration) || 60,
        link, sid, title.trim(), importance, id, nowISO(), nowISO()).run();
    }

    await audit(env, me.id, 'org.slot.create', id, title.trim());
    // галочка «Уведомить ученика»: push на его устройства
    if (body.notify && sid) {
      await pushToUser(env, sid, { title: 'Ментор добавил в роадмап: ' + title.trim().slice(0, 80),
        body: 'Дата — ' + date.slice(0, 10) + (importance === 'high' ? ' · высокий приоритет' : ''), url: './#/roadmap' });
    }
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/org\/slots\/([^/]+)$/);
  if (m) {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    const row = await db.prepare('select * from org_slots where id=?').bind(m[1]).first();
    if (!row) return json({ ok: false, error: 'Задача не найдена' }, 404, origin);
    if (!org || row.org_id !== org.id) {
      return json({ ok: false, error: 'Это задача другой организации' }, 403, origin);
    }
    if (isMentor() && (!row.student_id || !(await canSeeStudent(org, row.student_id)))) {
      return json({ ok: false, error: 'Нет доступа к чужому ученику' }, 403, origin);
    }

    if (method === 'PATCH') {
      const date = body.date != null ? String(body.date).slice(0, 24) : row.date;
      if (body.date != null && !/^\d{4}-\d{2}-\d{2}/.test(date)) {
        return json({ ok: false, error: 'Нужна дата' }, 400, origin);
      }
      const kind = ['internal', 'milestone', 'external', 'course', 'call'].includes(body.kind) ? body.kind : row.kind;
      const endDate = body.endDate !== undefined
        ? (/^\d{4}-\d{2}-\d{2}$/.test(String(body.endDate || '').slice(0, 10)) ? String(body.endDate).slice(0, 10) : '')
        : (row.end_date || '');
      const project = body.project !== undefined ? str(body.project, 120).trim() : (row.project || '');
      const color = body.color !== undefined ? str(body.color, 20).trim() : (row.color || '');
      const slotTime = body.slotTime !== undefined ? str(body.slotTime, 10).trim() : (row.slot_time || '');
      const link = body.link !== undefined ? str(body.link, 300).trim() : (row.link || '');
      await db.prepare('update org_slots set title=?,note=?,date=?,end_date=?,project=?,color=?,slot_time=?,link=?,kind=?,done=?,student_id=?,importance=?,notify=? where id=?')
        .bind(body.title != null ? str(body.title, 160) : row.title,
          body.note != null ? str(body.note, 400) : row.note,
          date.slice(0, 10), endDate, project, color, slotTime, link, kind,
          body.done == null ? row.done : (body.done ? 1 : 0),
          isMentor() ? row.student_id : (body.studentId !== undefined ? (body.studentId ? String(body.studentId) : null) : row.student_id),
          ['high', 'middle', 'low'].includes(body.importance) ? body.importance : (row.importance || 'middle'),
          body.notify == null ? (row.notify || 0) : (body.notify ? 1 : 0),
          row.id).run();
      await audit(env, me.id, 'org.slot.update', row.id, date.slice(0, 10));
      if (body.notify && row.student_id && body.done == null) {
        await pushToUser(env, row.student_id, { title: 'Ментор изменил событие: ' + String(body.title != null ? body.title : row.title).slice(0, 80),
          body: 'Дата — ' + date.slice(0, 10), url: './#/roadmap' });
      }
      return json({ ok: true }, 200, origin);
    }

    if (method === 'DELETE') {
      await db.prepare('delete from org_call_slots where org_slot_id=?').bind(row.id).run();
      await db.prepare('delete from org_slots where id=?').bind(row.id).run();
      await audit(env, me.id, 'org.slot.delete', row.id, row.title);
      return json({ ok: true }, 200, origin);
    }
  }

  /* ── Календарь слотов созвона ментора и бронирования учеников ── */
  /* v1.93: ментор узнаёт о записи и отмене, ученик — об отмене. Имён в пуше нет: его видно на заблокированном экране. */
  const callWhen = (r) => String(r.slot_date || '').slice(0, 10).split('-').reverse().slice(0, 2).join('.') + ' в ' + (r.slot_time || '17:00');
  const pushCall = (userId, title, r, url) => pushToUser(env, userId, { title, body: callWhen(r), url });
  function mapCallSlot(cs, userMap) {
    const st = cs.student_id && userMap ? userMap[cs.student_id] : null;
    const mn = cs.mentor_id && userMap ? userMap[cs.mentor_id] : null;
    return {
      id: cs.id,
      orgId: cs.org_id,
      mentorId: cs.mentor_id,
      mentorName: mn ? mn.name : '',
      date: cs.slot_date,
      time: cs.slot_time || '17:00',
      duration: Number(cs.duration) || 60,
      link: cs.link || '',
      studentId: cs.student_id || null,
      studentName: st ? st.name : '',
      studentGrade: st ? (st.grade || '') : '',
      studentColor: st ? (st.color || '') : '',
      topic: cs.topic || '',
      importance: cs.importance || 'middle',
      orgSlotId: cs.org_slot_id || null,
      bookedAt: cs.booked_at || null
    };
  }

  if (path === '/org/call-slots' && method === 'GET') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: true, slots: [] }, 200, origin);
    const qMentor = url.searchParams.get('mentor') || '';
    const rows = isMentor()
      ? await db.prepare('select * from org_call_slots where org_id=? and mentor_id=? and slot_date>=date(\'now\',\'-100 days\') order by slot_date, slot_time limit 5000').bind(org.id, me.id).all()
      : (qMentor
          ? await db.prepare('select * from org_call_slots where org_id=? and mentor_id=? and slot_date>=date(\'now\',\'-100 days\') order by slot_date, slot_time limit 5000').bind(org.id, qMentor).all()
          : await db.prepare('select * from org_call_slots where org_id=? and slot_date>=date(\'now\',\'-100 days\') order by slot_date, slot_time limit 5000').bind(org.id).all());
    const uRows = await db.prepare('select id,name,grade,color from users where org_id=?').bind(org.id).all();
    const uMap = {};
    (uRows.results || []).forEach((u) => { uMap[u.id] = u; });
    return json({ ok: true, slots: (rows.results || []).map((r) => mapCallSlot(r, uMap)) }, 200, origin);
  }

  if (path === '/org/call-slots' && method === 'POST') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const date = String(body.date || '').slice(0, 10);
    const time = String(body.time || '17:00').trim().slice(0, 5);
    const duration = [30, 45, 60, 90].includes(Number(body.duration)) ? Number(body.duration) : 60;
    const link = str(body.link, 300).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ ok: false, error: 'Укажите дату слота' }, 400, origin);
    if (!/^\d{2}:\d{2}$/.test(time)) return json({ ok: false, error: 'Укажите время слота (ЧЧ:ММ)' }, 400, origin);
    const targetMentorId = isMentor() ? me.id : String(body.mentorId || me.id);

    /* v1.93: сразу несколько слотов подряд (count) и повтор по неделям (weeks). То, что пересекается
       с уже открытыми слотами ментора, пропускаем. */
    const count = Math.max(1, Math.min(8, Math.floor(Number(body.count)) || 1));
    const weeks = Math.max(1, Math.min(12, Math.floor(Number(body.weeks)) || 1));
    const mins = (t) => { const p = String(t || '17:00').split(':').map(Number); return (p[0] || 0) * 60 + (p[1] || 0); };
    const hhmm = (n) => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
    const base = Date.parse(date + 'T00:00:00Z');
    if (isNaN(base) || mins(time) >= 1440) return json({ ok: false, error: 'Проверьте дату и время слота' }, 400, origin);
    const lastDay = new Date(base + (weeks - 1) * 7 * 864e5).toISOString().slice(0, 10);
    const busyRows = await db.prepare('select slot_date, slot_time, duration from org_call_slots where org_id=? and mentor_id=? and slot_date>=? and slot_date<=?')
      .bind(org.id, targetMentorId, date, lastDay).all();
    const taken = (busyRows.results || []).map((x) => ({ d: x.slot_date, a: mins(x.slot_time), b: mins(x.slot_time) + (Number(x.duration) || 60) }));
    const fresh = [];
    let skipped = 0, past = 0;
    for (let w = 0; w < weeks; w++) {
      const d = new Date(base + w * 7 * 864e5).toISOString().slice(0, 10);
      for (let i = 0; i < count; i++) {
        const from = mins(time) + i * duration;
        if (from + duration > 1440 && i > 0) { skipped += 1; continue; }
        /* v1.95: окно в прошлом не открываем */
        if (callMs({ slot_date: d, slot_time: hhmm(from) }) <= Date.now()) { past += 1; skipped += 1; continue; }
        if (taken.some((t) => t.d === d && from < t.b && from + duration > t.a)) { skipped += 1; continue; }
        fresh.push({ id: uid('cs'), d, t: hhmm(from) });
      }
    }
    if (!fresh.length) return json({ ok: false, error: past ? 'Это время уже прошло' : 'На это время слот уже открыт' }, past ? 400 : 409, origin);
    await db.prepare(
      `insert into org_call_slots (id,org_id,mentor_id,slot_date,slot_time,duration,link,student_id,topic,importance,org_slot_id,created_at,booked_at)
       select json_extract(value,'$.id'),?,?,json_extract(value,'$.d'),json_extract(value,'$.t'),?,?,null,null,'middle',null,?,null from json_each(?)`
    ).bind(org.id, targetMentorId, duration, link, nowISO(), JSON.stringify(fresh)).run();
    await audit(env, me.id, 'org.callslot.open', fresh[0].id, date + ' ' + time + ' · ' + duration + ' мин' + (fresh.length > 1 ? ' · слотов: ' + fresh.length : ''));
    return json({ ok: true, id: fresh[0].id, created: fresh.length, skipped }, 201, origin);
  }

  m = path.match(/^\/org\/call-slots\/([^/]+)(\/cancel)?$/);
  if (m) {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    const row = await db.prepare('select * from org_call_slots where id=?').bind(m[1]).first();
    if (!row || !org || row.org_id !== org.id) return json({ ok: false, error: 'Слот не найден' }, 404, origin);
    if (isMentor() && row.mentor_id !== me.id) return json({ ok: false, error: 'Чужой слот' }, 403, origin);

    if (m[2] === '/cancel' && method === 'POST') {
      if (row.org_slot_id) await db.prepare('delete from org_slots where id=?').bind(row.org_slot_id).run();
      await db.prepare('update org_call_slots set student_id=null, topic=null, org_slot_id=null, booked_at=null where id=?').bind(row.id).run();
      await audit(env, me.id, 'org.callslot.cancel', row.id, row.slot_date + ' ' + row.slot_time + (row.topic ? ' · ' + row.topic : ''));
      if (row.student_id) await pushCall(row.student_id, 'Созвон с ментором отменён', row, './#/roadmap');
      return json({ ok: true }, 200, origin);
    }

    if (!m[2] && method === 'DELETE') {
      if (row.org_slot_id) await db.prepare('delete from org_slots where id=?').bind(row.org_slot_id).run();
      await db.prepare('delete from org_call_slots where id=?').bind(row.id).run();
      await audit(env, me.id, row.student_id ? 'org.callslot.cancel' : 'org.callslot.delete', row.id, row.slot_date + ' ' + row.slot_time);
      if (row.student_id) await pushCall(row.student_id, 'Созвон с ментором отменён', row, './#/roadmap');
      return json({ ok: true }, 200, origin);
    }
  }

  /* статус ученика: по плану / отстаёт / в зоне риска */
  /* Аудит 2.4: формула статуса.
     - нет ни одного события → 'empty' («Нет событий»), а не «по плану»;
     - просрочка = событие не отмечено «Сделано», а его дата (или конец курса) прошла.
       Учитываем только просрочки за последние 30 дней: более старые — забытые хвосты, а не текущий риск;
     - 'risk': ≥2 просроченных High, или одно High просрочено больше чем на 7 дней;
     - 'lag': есть любая другая просрочка;
     - иначе 'plan'. */
  const RISK_WINDOW_DAYS = 30;
  const RISK_HIGH_LATE_DAYS = 7;
  /* v1.92: для радара нужны только незакрытые события: будущие и просроченные не больше месяца.
     Раньше брали первые 1000–2000 событий организации от самых старых, и у большого агентства
     свежие просрочки в выборку не попадали: все ученики были «по плану». */
  async function radarSlots(orgId) {
    const from = new Date(Date.now() - (RISK_WINDOW_DAYS + 1) * 864e5).toISOString().slice(0, 10);
    const [open, any] = await Promise.all([
      db.prepare(`select id,student_id,title,note,date,end_date,slot_time,link,kind,importance,notify,done from org_slots
        where org_id=? and coalesce(done,0)=0 and (date>=? or coalesce(end_date,'')>=?) order by date`).bind(orgId, from, from).all(),
      db.prepare('select distinct student_id from org_slots where org_id=?').bind(orgId).all()
    ]);
    const by = {};
    (any.results || []).forEach((r) => { if (r.student_id) by[r.student_id] = []; });
    (open.results || []).forEach((s) => { if (by[s.student_id]) by[s.student_id].push(s); });
    return { results: open.results || [], by };
  }
  // нет ни одного события — «Нет событий»; события были, но все закрыты или давние — «По плану»
  const radarStatus = (radar, id) => (radar.by[id] ? studentStatus(radar.by[id], true) : studentStatus([]));

  function studentStatus(slots, hasAny) {
    if (!slots.length && !hasAny) return { status: 'empty', overdue: 0, worst: '', days: 0 };
    const todayMs = Date.parse(nowISO().slice(0, 10) + 'T00:00:00Z');
    const lateDays = (s) => Math.round((todayMs - Date.parse(String(s.end_date || s.date || '').slice(0, 10) + 'T00:00:00Z')) / 864e5);
    const isHigh = (s) => s.importance === 'high' || s.kind === 'milestone';
    const overdue = slots.filter((s) => {
      if (s.done) return false;
      const d = lateDays(s);
      return d >= 1 && d <= RISK_WINDOW_DAYS;
    });
    if (!overdue.length) return { status: 'plan', overdue: 0, worst: '', days: 0 };
    const worst = overdue.reduce((a, b) => (lateDays(a) >= lateDays(b) ? a : b));
    const days = lateDays(worst);
    const high = overdue.filter(isHigh);
    const risk = high.length >= 2 || high.some((s) => lateDays(s) > RISK_HIGH_LATE_DAYS);
    return { status: risk ? 'risk' : 'lag', overdue: overdue.length, worst: worst.title, days };
  }
  const isTrouble = (status) => status === 'risk' || status === 'lag';

  function cardOf(row) {
    return {
      userId: row.user_id, mentorId: row.mentor_id || null, tags: P2(row.tags, []),
      grade: row.grade || '', gpa: row.gpa || '', gpaNote: row.gpa_note || '',
      sat: row.sat || '', satNote: row.sat_note || '',
      ielts: row.ielts || '', ieltsNote: row.ielts_note || '',
      goal: row.goal || '', goalNote: row.goal_note || '',
      status: row.status || 'plan', templateId: row.template_id || null,
      updatedAt: row.updated_at || ''
    };
  }


  /* ── ученик видит, что заполнил ментор + свободные слоты созвона ── */
  /* ── push-подписки ── */

  if (path === '/push/subscribe' && method === 'POST') {
    const sub = body.subscription || {};
    if (!sub.endpoint || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) {
      return json({ ok: false, error: 'Нужна push-подписка браузера' }, 400, origin);
    }
    const exists = await db.prepare('select id from push_subs where endpoint=?').bind(str(sub.endpoint, 400)).first();
    if (exists) {
      await db.prepare('update push_subs set user_id=?,p256dh=?,auth=? where id=?')
        .bind(me.id, str(sub.keys.p256dh, 200), str(sub.keys.auth, 100), exists.id).run();
      return json({ ok: true, updated: true }, 200, origin);
    }
    const id = uid('psub');
    await db.prepare('insert into push_subs (id,user_id,endpoint,p256dh,auth,created_at) values (?,?,?,?,?,?)')
      .bind(id, me.id, str(sub.endpoint, 400), str(sub.keys.p256dh, 200), str(sub.keys.auth, 100), nowISO()).run();
    return json({ ok: true, id }, 201, origin);
  }

  if (path === '/push/subscribe' && method === 'DELETE') {
    const endpoint = str((body.subscription || {}).endpoint, 400);
    if (endpoint) await db.prepare('delete from push_subs where endpoint=?').bind(endpoint).run();
    else await db.prepare('delete from push_subs where user_id=?').bind(me.id).run();
    return json({ ok: true }, 200, origin);
  }

  /* v1.78: «Проверить» — настоящий пробный пуш, а не сводка (её могло не быть) */
  if (path === '/push/test' && method === 'POST') {
    const subs = await db.prepare('select * from push_subs where user_id=?').bind(me.id).all();
    const payload = JSON.stringify({ title: 'Knock knock — уведомления работают', body: 'Так будут стучаться напоминания и сообщения', url: './#/profile', tag: 'kk-test' });
    let sent = 0; const errors = [];
    for (const s of (subs.results || [])) {
      const r = await sendPush(env, s, payload);
      if (r && r.ok) sent += 1;
      else errors.push({ host: (r && r.host) || '', status: (r && r.status) || 0, reason: (r && (r.reason || r.error)) || (r && r.gone ? 'подписка удалена сервисом' : '') });
    }
    return json({ ok: true, sent, devices: (subs.results || []).length, errors }, 200, origin);
  }

  /* ── админ: разослать напоминания вручную ── */
  if (path === '/admin/push-digest' && method === 'POST') {
    if (me.role !== 'root') return json({ ok: false, error: 'Только владелец' }, 403, origin);
    const r = await pushDigest(env, {});
    return json(Object.assign({ ok: true }, r), 200, origin);
  }

  if (path === '/me/mentor-card' && method === 'GET') {
    const row = await db.prepare('select * from org_students where user_id=?').bind(me.id).first();
    const org = me.orgId ? await db.prepare('select id,name,manager_id from organizations where id=?').bind(me.orgId).first() : null;
    if (!row && !org) return json({ ok: true, card: null, openSlots: [], myBookings: [] }, 200, origin);
    const mentorId = (row && row.mentor_id) || null;
    const mentor = mentorId ? await db.prepare('select id,name,color from users where id=?').bind(mentorId).first() : null;
    const todayStr = nowISO().slice(0, 10);
    let openSlots = [];
    let myBookings = [];
    if (mentorId) {
      const csRows = await db.prepare('select * from org_call_slots where mentor_id=? and slot_date >= ? order by slot_date, slot_time limit 200')
        .bind(mentorId, todayStr).all();
      const allCs = csRows.results || [];
      openSlots = allCs.filter((x) => !x.student_id && callMs(x) > Date.now()).map((x) => ({
        id: x.id, date: x.slot_date, time: x.slot_time || '17:00', duration: Number(x.duration) || 60
      }));
    }
    /* v1.95: свои записи — у любого ментора, а не только у нынешнего: иначе старый созвон не отменить */
    const myRows = await db.prepare(
      `select c.*, u.name as mentor_name from org_call_slots c left join users u on u.id=c.mentor_id
        where c.student_id=? and c.slot_date>=? order by c.slot_date, c.slot_time limit 50`).bind(me.id, todayStr).all();
    myBookings = (myRows.results || []).map((x) => ({
      id: x.id, date: x.slot_date, time: x.slot_time || '17:00', duration: Number(x.duration) || 60,
      topic: x.topic || 'Созвон с ментором', importance: x.importance || 'middle', link: x.link || '',
      mentorName: x.mentor_id !== mentorId ? (x.mentor_name || '') : ''
    }));
    return json({
      ok: true,
      card: row ? cardOf(row) : { userId: me.id, mentorId, tags: [], gpa: '', sat: '', ielts: '', goal: '', status: 'plan' },
      mentor: mentor ? { id: mentor.id, name: mentor.name, color: mentor.color || 'mint' } : null,
      org: org ? { id: org.id, name: org.name } : null,
      openSlots,
      myBookings,
      updatedBy: 'ментор'
    }, 200, origin);
  }

  m = path.match(/^\/me\/call-slots\/([^/]+)\/(book|cancel)$/);
  if (m && method === 'POST') {
    const slotRow = await db.prepare('select * from org_call_slots where id=?').bind(m[1]).first();
    if (!slotRow) return json({ ok: false, error: 'Слот не найден' }, 404, origin);

    if (m[2] === 'cancel') {
      if (slotRow.student_id !== me.id) return json({ ok: false, error: 'Это не ваша запись' }, 403, origin);
      if (slotRow.org_slot_id) await db.prepare('delete from org_slots where id=?').bind(slotRow.org_slot_id).run();
      await db.prepare('update org_call_slots set student_id=null, topic=null, org_slot_id=null, booked_at=null where id=?').bind(slotRow.id).run();
      await audit(env, me.id, 'org.callslot.cancel', slotRow.id, slotRow.slot_date + ' ' + slotRow.slot_time);
      await pushCall(slotRow.mentor_id, 'Ученик отменил созвон', slotRow, './#/org/calendar');
      return json({ ok: true }, 200, origin);
    }

    // book
    if (!me.orgId || me.orgId !== slotRow.org_id) {
      return json({ ok: false, error: 'Слот принадлежит другой организации' }, 403, origin);
    }
    const stCard = await db.prepare('select mentor_id from org_students where user_id=?').bind(me.id).first();
    const allowedMentor = (stCard && stCard.mentor_id) || null;
    if (allowedMentor && slotRow.mentor_id !== allowedMentor) {
      return json({ ok: false, error: 'Этот слот открыт другим ментором' }, 403, origin);
    }
    if (slotRow.student_id) {
      return json({ ok: false, error: 'Этот слот уже занят — выберите другое время' }, 409, origin);
    }
    if (!(callMs(slotRow) > Date.now())) {
      return json({ ok: false, error: 'Это время уже прошло — выберите другое' }, 409, origin);
    }
    const topic = str(body.topic, 160).trim() || 'Созвон с ментором';
    const importance = ['high', 'middle', 'low'].includes(body.importance) ? body.importance : 'middle';
    const orgSlotId = uid('slot');
    const slotTitle = /^созвон/i.test(topic) ? topic : 'Созвон с ментором · ' + topic;

    const upd = await db.prepare(
      'update org_call_slots set student_id=?, topic=?, importance=?, org_slot_id=?, booked_at=? where id=? and (student_id is null or student_id=\'\')'
    ).bind(me.id, topic, importance, orgSlotId, nowISO(), slotRow.id).run();
    if (upd && upd.meta && upd.meta.changes === 0) {
      return json({ ok: false, error: 'Слот только что заняли — выберите другое окно' }, 409, origin);
    }

    await db.prepare(
      'insert into org_slots (id,org_id,student_id,title,note,date,end_date,project,color,slot_time,link,kind,importance,notify,done,created_by,created_at) values (?,?,?,?,?,?,?, ?,?,?,?,?,?,1,0,?,?)'
    ).bind(orgSlotId, slotRow.org_id, me.id, slotTitle, 'Забронировано учеником (' + (slotRow.duration || 60) + ' мин)',
      slotRow.slot_date, '', '', '', slotRow.slot_time || '17:00', slotRow.link || '', 'call', importance, me.id, nowISO()).run();

    await audit(env, me.id, 'org.callslot.book', slotRow.id, slotRow.slot_date + ' ' + (slotRow.slot_time || '') + ' · ' + topic);
    await pushCall(slotRow.mentor_id, 'Новая запись на созвон', slotRow, './#/org/calendar');
    return json({ ok: true, id: slotRow.id, orgSlotId }, 200, origin);
  }

  if (path === '/org/crm' && method === 'GET') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: true, org: null, mentors: [], students: [], templates: [], callSlots: [], kpi: null }, 200, origin);

    const [members, cards, slots, templates, tagGroups, orgLogins, callSlotRows] = await Promise.all([
      db.prepare('select * from users where org_id=? order by name limit 500').bind(org.id).all(),
      db.prepare('select * from org_students').all(),
      radarSlots(org.id),
      db.prepare('select * from roadmap_templates where org_id=? order by created_at desc limit 100').bind(org.id).all(),
      db.prepare('select * from org_tag_groups where org_id=? order by created_at asc').bind(org.id).all(),
      isOrgAdmin()
        ? db.prepare('select ul.user_id, ul.login from user_logins ul join users u on u.id=ul.user_id where u.org_id=?').bind(org.id).all()
        : Promise.resolve({ results: [] }),
      isMentor()
        ? db.prepare('select * from org_call_slots where org_id=? and mentor_id=? and slot_date>=date(\'now\',\'-100 days\') order by slot_date, slot_time limit 5000').bind(org.id, me.id).all()
        : db.prepare('select * from org_call_slots where org_id=? and slot_date>=date(\'now\',\'-100 days\') order by slot_date, slot_time limit 5000').bind(org.id).all()
    ]);

    const loginMap = {};
    (orgLogins.results || []).forEach((l) => { if (!loginMap[l.user_id]) loginMap[l.user_id] = l.login; });
    const withOrgLogin = (obj) => isOrgAdmin()
      ? Object.assign(obj, { login: loginMap[obj.id] || obj.email || '' })
      : obj;

    const cardMap = {};
    (cards.results || []).forEach((c) => { cardMap[c.user_id] = c; });
    const rows = members.results || [];
    const uMap = {};
    rows.forEach((u) => { uMap[u.id] = u; });
    const mappedCallSlots = (callSlotRows.results || []).map((cs) => mapCallSlot(cs, uMap));
    // аудит 2.7: менторы — только org_role mentor. Главный админ в список менторов не попадает,
    // а «висячий» mentorId (ментора нет в организации или он не ментор) считается «без ментора».
    const mentors = rows.filter((u) => u.org_role === 'mentor').map((u) => withOrgLogin(adminUser(toUser(u))));
    const mentorIds = new Set(mentors.map((m) => m.id));
    const students = rows.filter((u) => u.role === 'student' && u.org_role !== 'mentor');

    Object.keys(cardMap).forEach((k) => {
      if (cardMap[k].mentor_id && !mentorIds.has(cardMap[k].mentor_id)) cardMap[k] = Object.assign({}, cardMap[k], { mentor_id: null });
    });

    const fullList = students.map((u) => {
      const mine = slots.by[u.id] || [];
      const st = radarStatus(slots, u.id);
      const card = cardMap[u.id] ? cardOf(cardMap[u.id]) : { userId: u.id, tags: [], status: st.status };
      const todayIso = nowISO().slice(0, 10);
      const upcomingPoint = mine.filter((s) => !s.done && String(s.date || '').slice(0, 10) >= todayIso)
        .sort((a, b) => String(a.date).localeCompare(String(b.date)))[0];
      const ongoingCourse = mine.filter((s) => !s.done && s.end_date && String(s.end_date).slice(0, 10) >= todayIso)
        .sort((a, b) => String(a.end_date).localeCompare(String(b.end_date)))[0];
      const next = upcomingPoint || ongoingCourse || null;
      const mentor = mentors.find((m) => m.id === card.mentorId);
      return withOrgLogin(Object.assign({}, adminUser(toUser(u)), {
        tags: card.tags && card.tags.length ? card.tags : [],
        mentorId: card.mentorId || null,
        mentorName: mentor ? mentor.name.split(' ')[0] + (mentor.name.split(' ')[1] ? ' ' + mentor.name.split(' ')[1].charAt(0) + '.' : '') : '',
        mentorFullName: mentor ? mentor.name : '',
        status: st.status, overdue: st.overdue, worst: st.worst, days: st.days || 0,
        nextTitle: next ? next.title : (st.overdue ? st.worst : ''),
        nextDate: next ? next.date : '',
        nextEndDate: next ? (next.end_date || '') : '',
        overdueTitle: st.overdue ? st.worst : '',
        goal: card.goal || '', grade: card.grade || u.grade || ''
      }));
    });

    // аудит 2.7: созвоны, которые ментор поставил прямо в роадмап ученика (не через слоты Календаря),
    // показываем в Календаре рядом с бронями
    const linkedSlotIds = new Set((callSlotRows.results || []).map((cs) => cs.org_slot_id).filter(Boolean));
    const studentById = {}; fullList.forEach((s) => { studentById[s.id] = s; });
    const roadmapCalls = (slots.results || [])
      .filter((s) => !s.done && studentById[s.student_id] && !linkedSlotIds.has(s.id)
        && (s.kind === 'call' || /созвон/i.test(s.title || '')) && String(s.date) >= nowISO().slice(0, 10))
      .filter((s) => !isMentor() || studentById[s.student_id].mentorId === me.id)
      .map((s) => ({
        id: s.id, title: s.title, date: String(s.date).slice(0, 10), time: s.slot_time || '', link: s.link || '',
        importance: s.importance || 'middle', studentId: s.student_id, studentName: studentById[s.student_id].name || '',
        mentorName: studentById[s.student_id].mentorName || ''
      }))
      .sort((a, b) => String(a.date + a.time).localeCompare(String(b.date + b.time)))
      .slice(0, 100);

    /* МЕНТОР: видит строго ТОЛЬКО свою группу учеников и ближайшие созвоны — никаких чужих менторов, шаблонов и статистики! */
    if (isMentor()) {
      const myList = fullList.filter((s) => s.mentorId === me.id);
      const myStudentIds = new Set(myList.map((s) => s.id));
      const bookedAsCalls = mappedCallSlots
        .filter((cs) => cs.studentId && String(cs.date) >= nowISO().slice(0, 10))
        .map((cs) => ({
          id: cs.orgSlotId || cs.id, callSlotId: cs.id, title: cs.topic || 'Созвон с ментором',
          date: cs.date, time: cs.time || '', duration: cs.duration || 60, link: cs.link || '',
          importance: cs.importance || 'middle',
          studentId: cs.studentId, studentName: cs.studentName || ''
        }));
      const slotCalls = (slots.results || [])
        .filter((s) => !s.done && myStudentIds.has(s.student_id) && (s.kind === 'call' || /созвон/i.test(s.title || '')) && String(s.date) >= nowISO().slice(0, 10))
        .filter((s) => !bookedAsCalls.some((b) => b.id === s.id))
        .map((s) => ({
          id: s.id, title: s.title, date: s.date, time: s.slot_time || '', link: s.link || '', note: s.note || '',
          importance: s.importance || 'middle',
          studentId: s.student_id,
          studentName: (myList.find((u) => u.id === s.student_id) || {}).name || ''
        }));
      const myCalls = bookedAsCalls.concat(slotCalls)
        .sort((a, b) => String(a.date + ' ' + (a.time || '')).localeCompare(String(b.date + ' ' + (b.time || ''))))
        .slice(0, 20);
      const myTags = cardMap[me.id] ? cardOf(cardMap[me.id]).tags : [];
      return json({
        ok: true,
        myRole: 'mentor',
        org: { id: org.id, name: org.name, city: org.city || '' },
        meMentor: { id: me.id, name: me.name, color: me.color || 'mint', tags: myTags },
        mentors: [],
        mentorStats: [],
        students: myList,
        myCalls,
        roadmapCalls,
        callSlots: mappedCallSlots,
        templates: [],
        tagGroups: [],
        kpi: {
          students: myList.length,
          onPlan: myList.filter((s) => s.status === 'plan').length,
          onPlanPct: myList.length ? Math.round((myList.filter((s) => s.status === 'plan').length / myList.length) * 100) : 0,
          lag: myList.filter((s) => s.status === 'lag').length,
          risk: myList.filter((s) => s.status === 'risk').length,
          empty: myList.filter((s) => s.status === 'empty').length,
          mentors: 0
        }
      }, 200, origin);
    }

    const total = fullList.length;
    const byPlan = fullList.filter((s) => s.status === 'plan').length;
    const lag = fullList.filter((s) => s.status === 'lag').length;
    const risk = fullList.filter((s) => s.status === 'risk').length;
    const empty = fullList.filter((s) => s.status === 'empty').length;

    const mentorStats = mentors.map((m) => {
      const mine = fullList.filter((s) => s.mentorId === m.id);
      const ok = mine.filter((s) => s.status === 'plan').length;
      return {
        id: m.id, name: m.name, color: m.color || 'lavender',
        login: m.login || m.email || '',
        email: m.email || '',
        isManager: m.id === org.manager_id,
        createdAt: m.createdAt || '',
        tags: (cardMap[m.id] ? cardOf(cardMap[m.id]).tags : (m.tags || [])),
        students: mine.length, onPlan: mine.length ? Math.round((ok / mine.length) * 100) : 0,
        risk: mine.filter((s) => isTrouble(s.status)).length,
        lag: mine.filter((s) => s.status === 'lag').length,
        empty: mine.filter((s) => s.status === 'empty').length,
        updated: 'сегодня'
      };
    });

    return json({
      ok: true,
      myRole: 'admin',
      org: toOrg(Object.assign({}, org, { manager_name: (mentors.find((m) => m.id === org.manager_id) || {}).name || '' })),
      mentors, mentorStats, students: fullList,
      callSlots: mappedCallSlots,
      roadmapCalls,
      templates: (templates.results || []).map((t) => ({
        id: t.id, title: t.title, tags: P2(t.tags, []), grade: t.grade || '', items: P2(t.items, []),
        assigned: fullList.filter((s) => (cardMap[s.id] || {}).template_id === t.id).length, createdAt: t.created_at
      })),
      tagGroups: (tagGroups.results || []).map((t) => ({ id: t.id, title: t.title, tags: P2(t.tags, []) })),
      kpi: { students: total, onPlan: byPlan, onPlanPct: total ? Math.round((byPlan / total) * 100) : 0, lag, risk, empty, mentors: mentors.length }
    }, 200, origin);
  }

  if (path === '/org/student' && method === 'GET') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const id = url.searchParams.get('id') || '';
    if (!(await canSeeStudent(org, id))) return json({ ok: false, error: 'Нет доступа к карточке ученика' }, 403, origin);

    const [row, cardRow, portfolio, slots, events, plans, reports, sprints, stLoginRow] = await Promise.all([
      db.prepare('select * from users where id=?').bind(id).first(),
      db.prepare('select * from org_students where user_id=?').bind(id).first(),
      db.prepare('select * from org_portfolio where user_id=? order by created_at desc limit 200').bind(id).all(),
      db.prepare('select * from org_slots where org_id=? and student_id=? order by date limit 500').bind(org.id, id).all(),
      db.prepare('select * from feed_events where id in (select event_id from saved_events where user_id=?) limit 100').bind(id).all(),
      db.prepare('select * from plan_items where user_id=? order by start_at limit 300').bind(id).all(),
      db.prepare(`select r.*, a.name as author_name from org_reports r left join users a on a.id=r.created_by
        where r.user_id=? and (r.org_id=? or (r.org_id is null and a.org_id=?))
        order by r.created_at desc limit 30`).bind(id, org.id, org.id).all(),
      db.prepare('select * from org_sprints where org_id=? and user_id=? order by start_date limit 60').bind(org.id, id).all(),
      isOrgAdmin()
        ? db.prepare('select login from user_logins where user_id=? order by created_at limit 1').bind(id).first()
        : Promise.resolve(null)
    ]);

    const st = studentStatus(slots.results || []);
    const pf = portfolio.results || [];
    const tu = toUser(row);
    const mentorRow = (cardRow && cardRow.mentor_id)
      ? await db.prepare('select id,name from users where id=?').bind(cardRow.mentor_id).first()
      : null;  // нет ментора — так и показываем, админ организации ментором не подставляется
    const userPayload = Object.assign(adminUser(tu), { portfolio: tu.portfolio || null });
    const prof = profileForCard(tu.portfolio);
    if (isOrgAdmin()) {
      userPayload.login = (stLoginRow && stLoginRow.login) || tu.email || '';
    }
    return json({
      ok: true,
      user: userPayload,
      mentorName: mentorRow ? mentorRow.name : '',
      card: cardRow ? cardOf(cardRow) : { userId: id, tags: [], status: st.status },
      metrics: cardMetrics(cardRow ? cardOf(cardRow) : null, prof),
      fromProfile: { achievements: prof.achievements, activities: prof.activities, certificates: prof.certificates },
      status: st.status, overdue: st.overdue, days: st.days || 0,
      achievements: pf.filter((x) => x.kind === 'achievement').map((x) => ({ id: x.id, title: x.title, note: x.note || '', year: x.year || '', file: x.file_name || '', size: x.file_size || 0, fileData: x.file_data || '' })),
      projects: pf.filter((x) => x.kind === 'project').map((x) => ({ id: x.id, title: x.title, note: x.note || '', year: x.year || '', file: x.file_name || '', size: x.file_size || 0, fileData: x.file_data || '' })),
      certificates: pf.filter((x) => x.kind === 'certificate').map((x) => ({ id: x.id, title: x.title, note: x.note || '', year: x.year || '', file: x.file_name || '', size: x.file_size || 0, fileData: x.file_data || '' })),
      slots: (slots.results || []).map((s) => ({
        id: s.id, title: s.title, note: s.note || '', date: s.date,
        endDate: s.end_date || '', project: s.project || '', color: s.color || '',
        slotTime: s.slot_time || '', link: s.link || '',
        kind: s.kind, done: !!s.done,
        studentId: s.student_id, importance: s.importance || 'middle', notify: !!s.notify
      })),
      events: (events.results || []).map((x) => ({ id: x.id, title: x.title, date: x.deadline, category: FE_LEGACY_CAT[x.category] || 'event' })),
      sprints: (sprints.results || []).map((x) => ({
        id: x.id, title: x.title, project: x.project || '', startDate: x.start_date, endDate: x.end_date,
        status: x.status || 'plan'
      })),
      plan: (plans.results || []).map(toPlan),
      reports: (reports.results || []).map((r) => ({
        id: r.id, period: r.period, comment: r.comment || '', createdAt: r.created_at, author: r.author_name || '', payload: P2(r.payload, null)
      }))
    }, 200, origin);
  }

  if (path === '/org/student' && method === 'PATCH') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const id = String(body.userId || '');
    if (!(await canSeeStudent(org, id))) return json({ ok: false, error: 'Нет доступа к карточке ученика' }, 403, origin);

    const cur = await db.prepare('select * from org_students where user_id=?').bind(id).first();
    const base = cur ? cardOf(cur) : { tags: [], gpa: '', sat: '', ielts: '', goal: '', mentorId: null };
    const pick = (k, cur2) => (body[k] != null ? str(body[k], 200) : cur2);
    const tags = body.tags != null ? JSON.stringify((Array.isArray(body.tags) ? body.tags : []).slice(0, 20).map((t) => str(t, 40))) : JSON.stringify(base.tags);
    const nextMentorId = isMentor() ? base.mentorId : (body.mentorId !== undefined ? (body.mentorId || null) : base.mentorId);
    const nextTplId = isMentor() ? (base.templateId || null) : (body.templateId !== undefined ? (body.templateId || null) : (base.templateId || null));

    await db.prepare(
      `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,template_id,updated_at)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
       on conflict(user_id) do update set mentor_id=excluded.mentor_id,tags=excluded.tags,grade=excluded.grade,
         gpa=excluded.gpa,gpa_note=excluded.gpa_note,sat=excluded.sat,sat_note=excluded.sat_note,
         ielts=excluded.ielts,ielts_note=excluded.ielts_note,goal=excluded.goal,goal_note=excluded.goal_note,
         template_id=excluded.template_id,updated_at=excluded.updated_at`
    ).bind(id, nextMentorId, tags,
      pick('grade', base.grade || ''),
      pick('gpa', base.gpa), pick('gpaNote', base.gpaNote),
      pick('sat', base.sat), pick('satNote', base.satNote),
      pick('ielts', base.ielts), pick('ieltsNote', base.ieltsNote),
      pick('goal', base.goal), pick('goalNote', base.goalNote),
      body.status || base.status || 'plan',
      nextTplId, nowISO()).run();

    let cancelledCalls = 0;
    if (base.mentorId && base.mentorId !== nextMentorId) cancelledCalls = await releaseCalls(env, { studentId: id, mentorId: base.mentorId, why: NEW_MENTOR_WHY });
    await audit(env, me.id, 'org.student.update', id, 'карточка ученика');
    return json({ ok: true, cancelledCalls }, 200, origin);
  }

  if (path === '/org/portfolio' && method === 'POST') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const id = String(body.userId || '');
    if (!(await canSeeStudent(org, id))) return json({ ok: false, error: 'Нет доступа к карточке ученика' }, 403, origin);
    const kind = ['achievement', 'project', 'certificate'].includes(body.kind) ? body.kind : 'achievement';
    const title = str(body.title, 160).trim();
    if (!title) return json({ ok: false, error: 'Нужно название' }, 400, origin);
    const pid = uid('pf');
    await db.prepare('insert into org_portfolio (id,user_id,kind,title,note,year,file_name,file_size,file_data,created_at) values (?,?,?,?,?,?,?,?,?,?)')
      .bind(pid, id, kind, title, str(body.note, 400), str(body.year, 40),
        str(body.fileName, 160), Number(body.fileSize) || 0, str(body.fileData, 700000) || null, nowISO()).run();
    await audit(env, me.id, 'org.portfolio.add', pid, kind + ': ' + title);
    return json({ ok: true, id: pid }, 201, origin);
  }

  m = path.match(/^\/org\/portfolio\/([^/]+)$/);
  if (m) {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    const row = await db.prepare('select * from org_portfolio where id=?').bind(m[1]).first();
    if (!row || !(await canSeeStudent(org, row.user_id))) return json({ ok: false, error: 'Запись не найдена' }, 404, origin);
    if (method === 'DELETE') {
      await db.prepare('delete from org_portfolio where id=?').bind(row.id).run();
      return json({ ok: true }, 200, origin);
    }
    if (method === 'PATCH') {
      await db.prepare('update org_portfolio set title=?,note=?,year=? where id=?')
        .bind(body.title != null ? str(body.title, 160) : row.title,
          body.note != null ? str(body.note, 400) : row.note,
          body.year != null ? str(body.year, 40) : row.year, row.id).run();
      return json({ ok: true }, 200, origin);
    }
  }


  /* ── прикрепить / перевести ученика, удалить карточку ── */

  m = path.match(/^\/org\/students\/([^/]+)\/(mentor|remove)$/);
  if (m) {
    const g = orgGuard(true); if (g) return g;
    const org = await myOrgRow();
    if (!(await canSeeStudent(org, m[1]))) return json({ ok: false, error: 'Ученик не из этой организации' }, 404, origin);

    if (m[2] === 'mentor' && method === 'POST') {
      const mentorId = String(body.mentorId || '');
      const mentor = mentorId
        ? await db.prepare("select * from users where id=? and org_id=? and (role='org' or org_role='mentor')").bind(mentorId, org.id).first()
        : null;
      if (mentorId && !mentor) return json({ ok: false, error: 'Ментор не найден в организации' }, 404, origin);
      const prevCard = await db.prepare('select mentor_id from org_students where user_id=?').bind(m[1]).first();
      const nextMentorId = mentor ? mentor.id : null;
      await db.prepare(
        `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
         values (?,?,'[]','','','','','','','','','','plan',?)
         on conflict(user_id) do update set mentor_id=excluded.mentor_id, updated_at=excluded.updated_at`
      ).bind(m[1], nextMentorId, nowISO()).run();
      let cancelledCalls = 0;
      if (!prevCard || (prevCard.mentor_id || null) !== nextMentorId) {
        if (prevCard) cancelledCalls = await releaseCalls(env, { studentId: m[1], mentorId: prevCard.mentor_id, why: NEW_MENTOR_WHY });
        await audit(env, me.id, 'org.student.mentor', m[1], mentor ? mentor.name : 'без ментора');
      }
      return json({ ok: true, mentorId: nextMentorId, cancelledCalls }, 200, origin);
    }

    if (m[2] === 'remove' && method === 'POST') {
      const stUser = await db.prepare('select name from users where id=?').bind(m[1]).first();
      await db.prepare('update org_call_slots set student_id=null, topic=null, org_slot_id=null, booked_at=null where org_id=? and student_id=?').bind(org.id, m[1]).run();
      await db.prepare('delete from org_portfolio where user_id=?').bind(m[1]).run();
      await db.prepare('delete from org_students where user_id=?').bind(m[1]).run();
      await db.prepare('delete from org_slots where org_id=? and student_id=?').bind(org.id, m[1]).run();
      await db.prepare('update users set org_id=null, org_role=null where id=?').bind(m[1]).run();
      await audit(env, me.id, 'org.student.remove', m[1], stUser ? stUser.name : 'карточка откреплена');
      return json({ ok: true }, 200, origin);
    }
  }

  /* ── шаблон из роадмапа ученика ── */
  if (path === '/org/templates/from-student' && method === 'POST') {
    const g = orgGuard(true); if (g) return g;
    const org = await myOrgRow();
    const id = String(body.userId || '');
    if (!(await canSeeStudent(org, id))) return json({ ok: false, error: 'Ученик не найден' }, 404, origin);
    const [user, stCard, slots] = await Promise.all([
      db.prepare('select * from users where id=?').bind(id).first(),
      db.prepare('select * from org_students where user_id=?').bind(id).first(),
      db.prepare('select * from org_slots where org_id=? and student_id=? and (project is null or project=\'\') order by date').bind(org.id, id).all()
    ]);
    const nowDt = new Date();
    const baseSchoolYear = nowDt.getMonth() >= 8 ? nowDt.getFullYear() : nowDt.getFullYear() - 1;
    const rawGrade = parseInt(String((stCard && stCard.grade) || (user && user.grade) || '10'), 10);
    const stuGrade = [9, 10, 11, 12].includes(rawGrade) ? rawGrade : 10;
    const items = (slots.results || []).map((s) => {
      const d = new Date(String(s.date).slice(0, 10) + 'T12:00:00Z');
      const sy = d.getUTCMonth() >= 8 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
      const gNum = Math.max(9, Math.min(12, stuGrade + (sy - baseSchoolYear)));
      const isCourse = s.kind === 'course' || (s.end_date && s.end_date > s.date);
      const isCall = s.kind === 'call' || /созвон/i.test(s.title || '');
      const ed = isCourse && s.end_date ? new Date(String(s.end_date).slice(0, 10) + 'T12:00:00Z') : null;
      return {
        title: s.title,
        month: d.getUTCMonth(),
        day: d.getUTCDate(),
        endMonth: ed ? ed.getUTCMonth() : null,
        endDay: ed ? ed.getUTCDate() : null,
        kind: isCourse ? 'course' : (isCall ? 'call' : 'date'),
        grade: String(gNum),
        importance: ['high', 'middle', 'low'].includes(s.importance) ? s.importance : (isCourse || isCall ? 'middle' : 'high'),
        color: s.color || '',
        calls: isCall ? 1 : 0,
        note: s.note || ''
      };
    });
    const tid = uid('tpl');
    const gSet = Array.from(new Set(items.map((x) => Number(x.grade)).filter(Boolean))).sort((a, b) => a - b);
    const gradeRange = gSet.length > 1 ? (gSet[0] + '–' + gSet[gSet.length - 1]) : String(gSet[0] || stuGrade);
    const tagsJson = stCard && stCard.tags ? stCard.tags : '[]';
    await db.prepare('insert into roadmap_templates (id,org_id,title,tags,grade,items,created_at) values (?,?,?,?,?,?,?)')
      .bind(tid, org.id, 'Из роадмапа · ' + (user ? user.name.split(' ')[0] : ''), tagsJson,
        gradeRange, JSON.stringify(items), nowISO()).run();
    await audit(env, me.id, 'org.template.fromStudent', tid, id);
    return json({ ok: true, id: tid, items: items.length }, 201, origin);
  }

  /* ── группы тегов для шаблонов («+ Новая группа тегов») ── */

  if (path === '/org/tag-groups' && method === 'POST') {
    const g = orgGuard(true); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const title = str(body.title, 120).trim();
    if (!title) return json({ ok: false, error: 'Нужно название группы' }, 400, origin);
    const tags = (Array.isArray(body.tags) ? body.tags : String(body.tags || '').split(','))
      .map((t) => str(t, 30).trim().replace(/^#/, '')).filter(Boolean).slice(0, 12);
    if (!tags.length) return json({ ok: false, error: 'Добавьте хотя бы один тег' }, 400, origin);
    const id = uid('tg');
    await db.prepare('insert into org_tag_groups (id,org_id,title,tags,created_at) values (?,?,?,?,?)')
      .bind(id, org.id, title, JSON.stringify(tags), nowISO()).run();
    await audit(env, me.id, 'org.taggroup.add', id, title + ': ' + tags.join(', '));
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/org\/tag-groups\/([^/]+)$/);
  if (m && method === 'DELETE') {
    const g = orgGuard(true); if (g) return g;
    const org = await myOrgRow();
    const row = await db.prepare('select * from org_tag_groups where id=?').bind(m[1]).first();
    if (!row || !org || row.org_id !== org.id) return json({ ok: false, error: 'Группа не найдена' }, 404, origin);
    await db.prepare('delete from org_tag_groups where id=?').bind(row.id).run();
    return json({ ok: true }, 200, origin);
  }

  if (m && method === 'PATCH') {
    const g = orgGuard(true); if (g) return g;
    const org = await myOrgRow();
    const row = await db.prepare('select * from org_tag_groups where id=?').bind(m[1]).first();
    if (!row || !org || row.org_id !== org.id) return json({ ok: false, error: 'Группа не найдена' }, 404, origin);
    const tags = (Array.isArray(body.tags) ? body.tags : String(body.tags || '').split(','))
      .map((t) => str(t, 30).trim().replace(/^#/, '')).filter(Boolean).slice(0, 60);
    await db.prepare('update org_tag_groups set tags=? where id=?').bind(JSON.stringify(tags), row.id).run();
    await audit(env, me.id, 'org.taggroup.update', row.id, row.title + ': ' + tags.join(', '));
    return json({ ok: true }, 200, origin);
  }

  if (path === '/org/templates' && method === 'POST') {
    const g = orgGuard(true); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const title = str(body.title, 120).trim();
    if (!title) return json({ ok: false, error: 'Нужно название шаблона' }, 400, origin);
    const id = body.id ? String(body.id) : uid('tpl');
    const items = JSON.stringify((Array.isArray(body.items) ? body.items : []).slice(0, 200).map((it) => ({
      title: str(it.title, 160),
      month: Math.max(0, Math.min(11, Number(it.month) || 0)),
      day: Math.max(1, Math.min(28, Number(it.day) || 1)),
      endMonth: (it.endMonth === null || it.endMonth === undefined || it.endMonth === '') ? null
        : Math.max(0, Math.min(11, Number(it.endMonth) || 0)),
      endDay: (it.endDay === null || it.endDay === undefined || it.endDay === '') ? null
        : Math.max(1, Math.min(28, Number(it.endDay) || 1)),
      kind: ['course', 'call', 'date'].includes(it.kind) ? it.kind : 'date',
      importance: ['high', 'middle', 'low'].includes(it.importance) ? it.importance : (it.kind === 'course' || it.kind === 'call' ? 'middle' : 'high'),
      color: str(it.color || '', 20),
      calls: Math.max(0, Math.min(52, Number(it.calls) || 0)),
      grade: str(it.grade || '', 10),
      note: str(it.note, 200),
      offset: (it.offset === null || it.offset === undefined || it.offset === '') ? null
        : Math.max(-365, Math.min(1460, Number(it.offset) || 0)),
      weeks: Math.max(0, Math.min(60, Number(it.weeks) || 0))
    })));
    const exists = await db.prepare('select id from roadmap_templates where id=? and org_id=?').bind(id, org.id).first();
    if (exists) {
      await db.prepare('update roadmap_templates set title=?,tags=?,grade=?,items=? where id=?')
        .bind(title, JSON.stringify((body.tags || []).slice(0, 12).map((t) => str(t, 30))), str(body.grade, 20), items, id).run();
    } else {
      await db.prepare('insert into roadmap_templates (id,org_id,title,tags,grade,items,created_at) values (?,?,?,?,?,?,?)')
        .bind(id, org.id, title, JSON.stringify((body.tags || []).slice(0, 12).map((t) => str(t, 30))), str(body.grade, 20), items, nowISO()).run();
    }
    await audit(env, me.id, 'org.template.save', id, title);
    return json({ ok: true, id }, exists ? 200 : 201, origin);
  }

  m = path.match(/^\/org\/templates\/([^/]+)(\/assign)?$/);
  if (m) {
    const g = orgGuard(true); if (g) return g;
    const org = await myOrgRow();
    const row = await db.prepare('select * from roadmap_templates where id=? and org_id=?').bind(m[1], org.id).first();
    if (!row) return json({ ok: false, error: 'Шаблон не найден' }, 404, origin);

    if (m[2] === '/assign' && method === 'POST') {
      const wanted = Array.isArray(body.userIds) ? Array.from(new Set(body.userIds.map(String))).slice(0, 200) : [];
      const items = P2(row.items, []);
      const now = new Date();
      const baseSchoolYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
      const todayIso = nowISO().slice(0, 10);
      // дата старта потока: от неё считаются относительные слоты (offset)
      const startRaw = String(body.startDate || '').slice(0, 10);
      const startDate = /^\d{4}-\d{2}-\d{2}$/.test(startRaw)
        ? new Date(startRaw + 'T09:00:00') : new Date(now.getFullYear(), now.getMonth(), now.getDate());

      /* v1.92: список учеников и их события берём одним запросом на всех, вставляем одним запросом
         через json_each. Раньше было по запросу на каждое событие — на большом потоке это упирается
         в лимит запросов Cloudflare. */
      const [stuRows, haveRows] = await Promise.all([
        db.prepare(
          `select u.id, u.grade as ugrade, c.grade as cgrade from users u left join org_students c on c.user_id=u.id
            where u.org_id=? and u.role='student' and coalesce(u.org_role,'')!='mentor'
              and u.id in (select value from json_each(?))`).bind(org.id, JSON.stringify(wanted)).all(),
        db.prepare(
          `select student_id, title, date, tpl_key from org_slots
            where org_id=? and student_id in (select value from json_each(?))`).bind(org.id, JSON.stringify(wanted)).all()
      ]);
      const have = new Set();
      for (const h of (haveRows.results || [])) {
        if (h.tpl_key) have.add(h.student_id + '|k|' + h.tpl_key);
        have.add(h.student_id + '|d|' + h.title + '|' + String(h.date || '').slice(0, 10));
      }

      const COURSE_PALETTE = ['#FF9F43', '#8B8DF0', '#3CC9B5', '#FF7AA8'];
      const pad2 = (n) => String(n).padStart(2, '0');
      const createdAt = nowISO();
      const fresh = [];
      const cardsNew = [];
      let skippedPast = 0;
      let skippedDup = 0;
      for (const stu of (stuRows.results || [])) {
        const sid = stu.id;
        const parsedStuGrade = parseInt(String(stu.cgrade || stu.ugrade || '10'), 10);
        const stuGrade = [9, 10, 11, 12].includes(parsedStuGrade) ? parsedStuGrade : 10;
        cardsNew.push({ id: sid, grade: String(stuGrade) });
        let cIdx = 0;
        const seenTitle = {};
        /* Прошедшие пункты не создаём: ученик их не выполнял, а раньше они сразу помечались
           «сделано» и попадали в отчёт родителям. Уже назначенные пункты не дублируем: узнаём их
           по tpl_key (даже если ментор сдвинул дату), старые записи — по названию и дате. */
        const add = (key, s) => {
          if ((s.end || s.date) < todayIso) { skippedPast += 1; return; }
          if (have.has(sid + '|k|' + key) || have.has(sid + '|d|' + s.title + '|' + s.date)) { skippedDup += 1; return; }
          fresh.push(Object.assign({ id: uid('slot'), sid, key }, s));
        };
        for (const it of items) {
          const itemGradeNum = parseInt(String(it.grade || ''), 10);
          // Если у шаблона несколько классов (10, 11, 12), не дублируем уже прошедшие младшие классы
          if ([9, 10, 11, 12].includes(itemGradeNum) && itemGradeNum < stuGrade) continue;
          const itemSchoolYear = [9, 10, 11, 12].includes(itemGradeNum)
            ? baseSchoolYear + (itemGradeNum - stuGrade)
            : baseSchoolYear;
          const isCourse = it.kind === 'course';
          const isCall = it.kind === 'call';
          const title = String(it.title || '');
          const nameKey = itemSchoolYear + '|' + (it.kind || 'date') + '|' + title;
          seenTitle[nameKey] = (seenTitle[nameKey] || 0) + 1;
          const key = row.id + '|' + nameKey + '|' + seenTitle[nameKey];

          const monthIdx = Math.max(0, Math.min(11, Number(it.month) || 0));
          const dayNum = Math.max(1, Math.min(28, Number(it.day) || 1));
          let startIso;
          if (it.offset !== null && it.offset !== undefined && it.offset !== '') {
            const dOff = new Date(Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + Number(it.offset)));
            startIso = dOff.toISOString().slice(0, 10);
          } else {
            const calY = monthIdx >= 8 ? itemSchoolYear : itemSchoolYear + 1;
            startIso = calY + '-' + pad2(monthIdx + 1) + '-' + pad2(dayNum);
          }

          if (isCall && Number(it.calls) > 1) {
            const totalCalls = Math.min(12, Number(it.calls) || 4);
            const stepDays = Math.max(7, Math.round(240 / totalCalls));
            const baseUtc = new Date(startIso + 'T12:00:00Z');
            for (let ci = 0; ci < totalCalls; ci++) {
              const cd = new Date(baseUtc.getTime() + ci * stepDays * 864e5).toISOString().slice(0, 10);
              add(key + '|' + ci, { title, note: it.note || '', date: cd, end: '', color: '', time: '18:00', kind: 'call',
                imp: it.importance || 'middle' });
            }
            continue;
          }

          let endD = '';
          if (isCourse) {
            if (it.endMonth !== null && it.endMonth !== undefined && it.endMonth !== '') {
              const em = Math.max(0, Math.min(11, Number(it.endMonth) || 0));
              const ed = Math.max(1, Math.min(28, Number(it.endDay) || 15));
              let endY = em >= 8 ? itemSchoolYear : itemSchoolYear + 1;
              const cand = endY + '-' + pad2(em + 1) + '-' + pad2(ed);
              if (cand < startIso) endY += 1;
              endD = endY + '-' + pad2(em + 1) + '-' + pad2(ed);
            } else {
              const weeks = Number(it.weeks) > 0 ? Number(it.weeks) : 8;
              endD = new Date(new Date(startIso + 'T12:00:00Z').getTime() + weeks * 7 * 864e5).toISOString().slice(0, 10);
            }
          }
          const imp = ['high', 'middle', 'low'].includes(it.importance) ? it.importance : (isCourse || isCall ? 'middle' : 'high');
          add(key, { title, note: it.note || '', date: startIso, end: endD,
            color: isCourse ? (it.color || COURSE_PALETTE[(cIdx++) % COURSE_PALETTE.length]) : '',
            time: isCall ? '18:00' : '',
            kind: isCourse ? 'course' : (isCall ? 'call' : (imp === 'high' ? 'milestone' : 'internal')), imp });
        }
      }

      if (cardsNew.length) {
        await db.prepare(
          `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,template_id,updated_at)
           select json_extract(value,'$.id'),null,'[]',json_extract(value,'$.grade'),'','','','','','','','','plan',?,? from json_each(?) where true
           on conflict(user_id) do update set template_id=excluded.template_id, updated_at=excluded.updated_at`
        ).bind(row.id, createdAt, JSON.stringify(cardsNew)).run();
      }
      for (let i = 0; i < fresh.length; i += 500) {
        await db.prepare(
          `insert into org_slots (id,org_id,student_id,title,note,date,end_date,color,slot_time,kind,importance,notify,done,created_by,created_at,tpl_key)
           select json_extract(value,'$.id'),?,json_extract(value,'$.sid'),json_extract(value,'$.title'),json_extract(value,'$.note'),
             json_extract(value,'$.date'),json_extract(value,'$.end'),json_extract(value,'$.color'),json_extract(value,'$.time'),
             json_extract(value,'$.kind'),json_extract(value,'$.imp'),1,0,?,?,json_extract(value,'$.key')
             from json_each(?)`
        ).bind(org.id, me.id, createdAt, JSON.stringify(fresh.slice(i, i + 500))).run();
      }
      await audit(env, me.id, 'org.template.assign', row.id, cardsNew.length + ' ученикам с ' + startDate.toISOString().slice(0, 10));
      return json({ ok: true, assigned: cardsNew.length, created: fresh.length, skippedPast, skippedDup,
        startDate: startDate.toISOString().slice(0, 10) }, 200, origin);
    }
    if (method === 'DELETE') {
      await db.prepare('delete from roadmap_templates where id=?').bind(row.id).run();
      return json({ ok: true }, 200, origin);
    }
  }

  /* ── спринты проектов: подкалендарь команды ── */

  if (path === '/org/sprints' && method === 'POST') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const sid = String(body.userId || '');
    if (!(await canSeeStudent(org, sid))) return json({ ok: false, error: 'Нет доступа к ученику' }, 403, origin);
    const title = str(body.title, 160).trim();
    const start = String(body.startDate || '').slice(0, 10);
    const end = String(body.endDate || '').slice(0, 10) || start;
    if (!title) return json({ ok: false, error: 'Нужно название спринта' }, 400, origin);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return json({ ok: false, error: 'Нужна дата начала' }, 400, origin);
    const id = uid('spr');
    await db.prepare('insert into org_sprints (id,org_id,user_id,project,title,start_date,end_date,status,created_at) values (?,?,?,?,?,?,?,?,?)')
      .bind(id, org.id, sid, str(body.project, 160), title, start, end,
        ['plan', 'active', 'done'].includes(body.status) ? body.status : 'plan', nowISO()).run();
    await audit(env, me.id, 'org.sprint.add', id, title);
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/org\/sprints\/([^/]+)$/);
  if (m) {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    const row = await db.prepare('select * from org_sprints where id=?').bind(m[1]).first();
    if (!row || !org || row.org_id !== org.id || !(await canSeeStudent(org, row.user_id))) {
      return json({ ok: false, error: 'Спринт не найден' }, 404, origin);
    }
    if (method === 'DELETE') {
      await db.prepare('delete from org_sprints where id=?').bind(row.id).run();
      return json({ ok: true }, 200, origin);
    }
    if (method === 'PATCH') {
      await db.prepare('update org_sprints set title=?,start_date=?,end_date=?,status=? where id=?')
        .bind(str(body.title, 160) || row.title,
          String(body.startDate || row.start_date).slice(0, 10),
          String(body.endDate || row.end_date).slice(0, 10),
          ['plan', 'active', 'done'].includes(body.status) ? body.status : row.status, row.id).run();
      return json({ ok: true }, 200, origin);
    }
  }

  /* ── алерты кабинета: что горит в ближайшие 48 часов ── */

  if (path === '/org/alerts' && method === 'GET') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: true, soon: [], overdue: [] }, 200, origin);
    const [members, slots, cards] = await Promise.all([
      db.prepare('select * from users where org_id=? limit 500').bind(org.id).all(),
      radarSlots(org.id),
      db.prepare('select * from org_students').all()
    ]);
    const cardMap = {}; (cards.results || []).forEach((c) => { cardMap[c.user_id] = c; });
    const mentorFlag = isMentor();
    const visible = (members.results || []).filter((u) => u.role === 'student' && u.org_role !== 'mentor' &&
      (!mentorFlag ? true : (cardMap[u.id] || {}).mentor_id === me.id));
    const visibleIds = new Set(visible.map((u) => u.id));
    const nameOf = {}; visible.forEach((u) => { nameOf[u.id] = u.name; });

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const in48 = new Date(today.getTime() + 2 * 86400000);
    const soon = [], overdue = [];
    for (const s of (slots.results || [])) {
      if (!visibleIds.has(s.student_id)) continue;
      const d = new Date(String(s.date).slice(0, 10) + 'T00:00:00');
      const base = { id: s.id, title: s.title, date: s.date, studentId: s.student_id, student: nameOf[s.student_id] || '',
        importance: s.importance || 'middle', notify: !!s.notify };
      if (s.done) continue;
      // марафон просрочен, когда закончился, а не когда начался
      const fin = new Date(String(s.end_date || s.date).slice(0, 10) + 'T00:00:00');
      if (fin < today) {
        const late = Math.round((today - fin) / 86400000);
        if (late <= RISK_WINDOW_DAYS) overdue.push(Object.assign(base, { date: s.end_date || s.date, days: late }));
      } else if (d < today) continue;
      else if (d <= in48) soon.push(Object.assign(base, { days: Math.round((d - today) / 86400000) }));
    }
    soon.sort((a, b) => a.date.localeCompare(b.date));
    overdue.sort((a, b) => a.date.localeCompare(b.date));
    return json({ ok: true, soon: soon.slice(0, 50), overdue: overdue.slice(0, 50),
      counts: { soon: soon.length, overdue: overdue.length } }, 200, origin);
  }

  /* ── дайджест родителю: готовый текст по ученику ── */

  if (path === '/org/digest' && method === 'GET') {
    const g = orgGuard(); if (g) return g;
    const org = await myOrgRow();
    const id = url.searchParams.get('user') || '';
    if (!org || !(await canSeeStudent(org, id))) return json({ ok: false, error: 'Ученик не найден' }, 404, origin);
    const [u, cardRow, slots, pf] = await Promise.all([
      db.prepare('select * from users where id=?').bind(id).first(),
      db.prepare('select * from org_students where user_id=?').bind(id).first(),
      db.prepare('select * from org_slots where org_id=? and student_id=? order by date limit 400').bind(org.id, id).all(),
      db.prepare('select * from org_portfolio where user_id=? order by created_at desc limit 100').bind(id).all()
    ]);
    const st = studentStatus(slots.results || []);
    const all = (slots.results || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const done = all.filter((s) => s.done).slice(-4);
    const next = all.filter((s) => !s.done && new Date(String(s.date).slice(0, 10) + 'T00:00:00') >= today).slice(0, 4);
    const late = all.filter((s) => !s.done && new Date(String(s.end_date || s.date).slice(0, 10) + 'T00:00:00') < today);
    const pfAll = pf.results || [];
    const fmt = (d) => { const x = new Date(String(d).slice(0, 10) + 'T00:00:00'); return x.getDate() + ' ' + MONTHS_RU[x.getMonth()]; };
    const prof = profileForCard(u ? P(u.portfolio, null) : null);
    const mt = cardMetrics(cardRow ? cardOf(cardRow) : null, prof);
    const gr = txt((cardRow && cardRow.grade) || (u && u.grade));
    const lines = [];
    lines.push('Дайджест для родителей · ' + (u ? u.name : '') + (gr ? ', ' + (/^\d+$/.test(gr) ? gr + ' класс' : gr) : ''));
    lines.push('Организация: ' + org.name + ' · ' + fmt(new Date()) + ' ' + new Date().getFullYear());
    lines.push('');
    lines.push('Статус: ' + ({ plan: 'идёт по плану', lag: 'есть отставание', risk: 'нужно внимание', empty: 'событий в плане пока нет' }[st.status] || 'по плану') +
      (st.status === 'empty' ? '.' : late.length ? '. Просрочено событий: ' + late.length + '.' : '. Просрочек нет.'));
    if (done.length) { lines.push(''); lines.push('Сделано:'); done.forEach((s) => lines.push('• ' + s.title + ' — ' + fmt(s.date))); }
    if (next.length) { lines.push(''); lines.push('Впереди:'); next.forEach((s) => lines.push('• ' + fmt(s.date) + ' — ' + s.title)); }
    const cnt = (kind) => pfAll.filter((x) => x.kind === kind).length;
    const nA = cnt('achievement') + prof.achievements.length, nP = cnt('project'), nC = cnt('certificate') + prof.certificates.length;
    if (nA || nP || nC) {
      lines.push('');
      lines.push('Портфолио: ' + [nA && nA + ' ' + pluralRu(nA, 'достижение', 'достижения', 'достижений'),
        nP && nP + ' ' + pluralRu(nP, 'проект', 'проекта', 'проектов'),
        nC && nC + ' ' + pluralRu(nC, 'сертификат', 'сертификата', 'сертификатов')].filter(Boolean).join(', ') + '.');
    }
    const shown = [mt.gpa.value && ('GPA ' + mt.gpa.value), mt.sat.value && ('SAT ' + mt.sat.value),
      mt.ielts.value && ((/^\d/.test(mt.ielts.value) ? 'IELTS ' : '') + mt.ielts.value)].filter(Boolean);
    if (shown.length) lines.push('Показатели: ' + shown.join(' · '));
    lines.push('');
    lines.push('Написать ментору можно в чате приложения.');
    return json({ ok: true, text: lines.join('\n'), status: st.status }, 200, origin);
  }

  /* ── балансировка нагрузки менторов ── */

  if (path === '/org/balance' && method === 'GET') {
    const g = orgGuard(true); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const [members, cards, slots] = await Promise.all([
      db.prepare('select * from users where org_id=? limit 500').bind(org.id).all(),
      db.prepare('select * from org_students').all(),
      radarSlots(org.id)
    ]);
    // главный админ организации — не ментор: в балансе нагрузки только org_role mentor
    const mentors = (members.results || []).filter((u) => u.org_role === 'mentor');
    const cardMap = {}; (cards.results || []).forEach((c) => { cardMap[c.user_id] = c; });
    // те же правила, что и в /org/crm: ученик — это роль student без роли ментора
    const students = (members.results || []).filter((u) => u.role === 'student' && u.org_role !== 'mentor');
    const load = {};
    mentors.forEach((m) => { load[m.id] = { id: m.id, name: m.name, students: 0, risky: 0 }; });
    students.forEach((s) => {
      const mid = cardMap[s.id] ? cardOf(cardMap[s.id]).mentorId : null;
      if (!mid || !load[mid]) return;
      load[mid].students += 1;
      if (isTrouble(radarStatus(slots, s.id).status)) load[mid].risky += 1;
    });
    const arr = Object.values(load);
    const avg = arr.length ? arr.reduce((a, b) => a + b.students, 0) / arr.length : 0;
    const suggestions = [];
    // считаем «как будет после передачи» отдельно — фактические цифры не меняем
    const plan = {};
    arr.forEach((m) => { plan[m.id] = m.students; });
    const heavy = arr.filter((m) => m.students > Math.ceil(avg) && m.students > 1).sort((a, b) => b.students - a.students);
    const light = arr.filter((m) => m.students < Math.floor(avg) || (m.students === 0 && arr.length > 1)).sort((a, b) => a.students - b.students);
    for (const h of heavy) {
      const target = light.find((l) => plan[l.id] < plan[h.id] - 1);
      if (!target) continue;
      // переводим учеников со статусом не «по плану», начиная с самых проблемных
      const pool = students.filter((s) => (cardMap[s.id] ? cardOf(cardMap[s.id]).mentorId : null) === h.id)
        .map((s) => ({ id: s.id, name: s.name, status: radarStatus(slots, s.id).status }))
        .filter((s) => isTrouble(s.status));
      const move = pool.slice(0, Math.max(1, Math.floor((plan[h.id] - plan[target.id]) / 2)));
      if (move.length) {
        suggestions.push({
          from: { id: h.id, name: h.name, students: plan[h.id] },
          to: { id: target.id, name: target.name, students: plan[target.id] },
          students: move
        });
        plan[h.id] -= move.length;
        plan[target.id] += move.length;
      }
    }
    return json({ ok: true, load: arr, avg: Math.round(avg * 10) / 10, suggestions }, 200, origin);
  }

  if (path === '/org/report' && method === 'GET') {
    const g = orgGuard(); if (g) return g;
    const org = await myOrgRow();
    const id = url.searchParams.get('user') || '';
    if (!(await canSeeStudent(org, id))) return json({ ok: false, error: 'Ученик не найден' }, 404, origin);
    const period = ['month', 'quarter', 'year'].includes(url.searchParams.get('period'))
      ? url.searchParams.get('period') : 'month';
    const days = period === 'month' ? 30 : period === 'quarter' ? 92 : 365;
    const from = new Date(Date.now() - days * 864e5);

    const [user, cardRow, slots, pf] = await Promise.all([
      db.prepare('select * from users where id=?').bind(id).first(),
      db.prepare('select * from org_students where user_id=?').bind(id).first(),
      db.prepare('select * from org_slots where org_id=? and student_id=? order by date').bind(org.id, id).all(),
      db.prepare('select * from org_portfolio where user_id=?').bind(id).all()
    ]);
    const all = slots.results || [];
    /* v1.92: «Выполнено X из Y» — только события, чей срок уже наступил в этом периоде
       (плюс закрытые раньше срока). Раньше в Y попадало и всё будущее. */
    const todayIso = nowISO().slice(0, 10);
    const fromIso = from.toISOString().slice(0, 10);
    const endOf = (s) => String(s.end_date || s.date || '').slice(0, 10);
    const inRange = all.filter((s) => endOf(s) >= fromIso && (s.done || endOf(s) < todayIso));
    const done = inRange.filter((s) => s.done);
    const future = all.filter((s) => !s.done && String(s.date || '').slice(0, 10) >= todayIso).slice(0, 6);
    const st = studentStatus(all);
    const prof = profileForCard(P(user.portfolio, null));
    return json({
      ok: true,
      report: {
        user: { id: user.id, name: user.name, grade: (cardRow && cardRow.grade) || user.grade, color: user.color },
        period, from: from.toISOString(), to: nowISO(),
        status: st.status,
        doneCount: done.length, totalCount: inRange.length,
        done: done.slice(0, 8).map((s) => s.title),
        next: future.map((s) => ({ title: s.title, date: s.date })),
        achievements: (pf.results || []).filter((x) => x.kind === 'achievement').concat(prof.achievements).slice(0, 10).map((x) => x.title),
        projects: (pf.results || []).filter((x) => x.kind === 'project').slice(0, 5).map((x) => x.title),
        certificates: (pf.results || []).filter((x) => x.kind === 'certificate').concat(prof.certificates).slice(0, 10).map((x) => x.title)
      }
    }, 200, origin);
  }

  if (path === '/org/report' && method === 'POST') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    const id = String(body.userId || '');
    if (!(await canSeeStudent(org, id))) return json({ ok: false, error: 'Ученик не найден' }, 404, origin);
    const stUser = await db.prepare('select name from users where id=?').bind(id).first();
    const rid = uid('rep');
    await db.prepare('insert into org_reports (id,user_id,period,comment,payload,created_by,created_at,org_id) values (?,?,?,?,?,?,?,?)')
      .bind(rid, id, str(body.period || 'month', 20), str(body.comment, 2000),
        JSON.stringify(body.payload || null), me.id, nowISO(), org.id).run();
    await audit(env, me.id, 'org.report.create', rid, stUser ? stUser.name : id);
    return json({ ok: true, id: rid }, 201, origin);
  }

  const normalizeAdminTags = (raw) => {
    const arr = Array.isArray(raw) ? raw : String(raw || '').split(',');
    const out = [];
    for (const item of arr) {
      const clean = str(item, 40).toLowerCase().replace(/^#+/, '').replace(/\s+/g, '_').trim();
      if (clean && !out.includes(clean)) out.push(clean);
      if (out.length >= 16) break;
    }
    return out;
  };

  const formatAdminMetaDiff = (prevTags, nextTags, prevNote, nextNote) => {
    const parts = [];
    if (JSON.stringify(prevTags) !== JSON.stringify(nextTags)) {
      const p = prevTags.length ? prevTags.map((t) => '#' + t).join(', ') : 'нет';
      const n = nextTags.length ? nextTags.map((t) => '#' + t).join(', ') : 'нет';
      parts.push('теги: ' + p + ' → ' + n);
    }
    if (prevNote !== nextNote) {
      parts.push('заметка: ' + (nextNote ? '«' + nextNote.slice(0, 120) + (nextNote.length > 120 ? '…' : '') + '»' : 'очищена'));
    }
    return parts.join(' · ');
  };

  if (path === '/admin/users' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    // админ не видит root; root видит всех
    const sql = me.role === 'root'
      ? 'select * from users order by role, created_at'
      : "select * from users where role != 'root' order by role, created_at";
    const [list, logins, cards] = await Promise.all([
      db.prepare(sql).all(),
      db.prepare('select user_id, login from user_logins order by created_at').all(),
      db.prepare('select user_id, mentor_id from org_students').all()
    ]);
    const loginMap = {};
    for (const l of (logins.results || [])) {
      if (!loginMap[l.user_id]) loginMap[l.user_id] = l.login;
    }
    const mentorMap = {};
    for (const c of (cards.results || [])) {
      mentorMap[c.user_id] = c.mentor_id || null;
    }
    // Строгая приватность: adminTags и adminNote отдаются ТОЛЬКО здесь под notAdmin() (root и admin платформы)
    return json({
      ok: true,
      users: list.results.map((u) => Object.assign(adminUser(toUser(u)), {
        login: loginMap[u.id] || u.email || '',
        mentorId: mentorMap[u.id] || null,
        adminTags: P(u.admin_tags, []),
        adminNote: u.admin_note || ''
      }))
    }, 200, origin);
  }

  /* ── приватные админ-теги и заметки («для себя») с обязательной записью в audit_log ── */
  m = path.match(/^\/admin\/users\/([^/]+)\/admin-meta$/);
  if (m && method === 'PATCH') {
    const g = notAdmin(); if (g) return g;
    const target = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!target) return json({ ok: false, error: 'Пользователь не найден' }, 404, origin);
    if (target.role === 'root' && me.role !== 'root') {
      return json({ ok: false, error: 'Недостаточно прав' }, 403, origin);
    }

    const prevTags = P(target.admin_tags, []);
    const prevNote = String(target.admin_note || '');
    const nextTags = body.adminTags !== undefined ? normalizeAdminTags(body.adminTags) : prevTags;
    const nextNote = body.adminNote !== undefined ? str(body.adminNote, 500) : prevNote;

    await db.prepare('update users set admin_tags=?, admin_note=? where id=?')
      .bind(JSON.stringify(nextTags), nextNote || null, target.id).run();

    const diff = formatAdminMetaDiff(prevTags, nextTags, prevNote, nextNote);
    await audit(env, me.id, 'user.admin_meta', target.id, diff || 'обновлены метки');
    return json({ ok: true, id: target.id, adminTags: nextTags, adminNote: nextNote }, 200, origin);
  }

  if (path === '/admin/users' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const reqRole = ['student', 'admin', 'org', 'mentor'].includes(body.role) ? body.role : 'student';
    const role = reqRole === 'mentor' ? 'org' : reqRole;
    const orgRole = (reqRole === 'mentor' || body.orgRole === 'mentor') ? 'mentor' : null;
    if (role === 'admin') {
      const gr = notRoot(); if (gr) return json({ ok: false, error: 'Админов назначает только владелец' }, 403, origin);
    }
    let orgId = body.orgId ? String(body.orgId) : null;
    let orgRow = null;
    if (orgId) {
      orgRow = await db.prepare('select * from organizations where id=?').bind(orgId).first();
      if (!orgRow) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    } else if (role === 'org') {
      return json({ ok: false, error: orgRole === 'mentor' ? 'Для ментора выберите организацию' : 'Для админа компании выберите организацию' }, 400, origin);
    }

    const login = str(body.login, 120).toLowerCase();
    if (!/^[a-z0-9._@-]{3,40}$/.test(login)) {
      return json({ ok: false, error: 'Логин: 3–40 символов, латиница, цифры, . _ - @' }, 400, origin);
    }
    if (await resolveLogin(env, login)) return json({ ok: false, error: 'Логин занят' }, 409, origin);

    const password = String(body.password || '') || makeOtp();
    const salt = newSalt();
    const id = uid('u');
    const initAdminTags = body.adminTags !== undefined ? normalizeAdminTags(body.adminTags) : [];
    const initAdminNote = body.adminNote !== undefined ? str(body.adminNote, 500) : '';
    await db.prepare(
      `insert into users (id,name,email,pass_hash,salt,role,org_id,org_role,grade,school,city,color,admin_tags,admin_note,created_at)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(id, str(body.name, 120) || 'Без имени', login.includes('@') ? login : null,
      await hashPassword(password, salt), salt, role, orgId, orgRole, str(body.grade, 40),
      str(body.school, 120) || (orgRow ? orgRow.name : ''), (orgRow && orgRow.city) || '', 'sky',
      JSON.stringify(initAdminTags), initAdminNote || null, nowISO()).run();
    await db.prepare('insert into user_logins (login,user_id,created_at) values (?,?,?)')
      .bind(login, id, nowISO()).run();

    if (role === 'student' && orgId && orgRow) {
      let chosenMentorId = null;
      let chosenMentorName = '';
      if (body.mentorId !== undefined) {
        if (body.mentorId) {
          const mRow = await db.prepare("select id, name from users where id=? and org_id=? and (role='org' or org_role='mentor')")
            .bind(String(body.mentorId), orgId).first();
          if (mRow) { chosenMentorId = mRow.id; chosenMentorName = mRow.name; }
        } else {
          chosenMentorId = null;
        }
      }
      await db.prepare(
        `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
         values (?,?,'[]',?,'','','','','','','','','plan',?)`
      ).bind(id, chosenMentorId, str(body.grade, 40), nowISO()).run();
      if (chosenMentorName) {
        await audit(env, me.id, 'org.student.mentor', id, chosenMentorName);
      }
    }

    await audit(env, me.id, 'user.create', id, login + ' / ' + (orgRole === 'mentor' ? 'mentor' : role) + (orgRow ? ' / ' + orgRow.name : ''));
    if (initAdminTags.length || initAdminNote) {
      const diff = formatAdminMetaDiff([], initAdminTags, '', initAdminNote);
      await audit(env, me.id, 'user.admin_meta', id, diff);
    }

    return json({ ok: true, id, login, password }, 201, origin);
  }

  m = path.match(/^\/admin\/users\/((?!bulk-delete$)[^/]+)$/);
  if (m) {
    const g = notAdmin(); if (g) return g;
    const target = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!target) return json({ ok: false, error: 'Пользователь не найден' }, 404, origin);

    // root неприкосновенен для всех, кроме себя
    if (target.role === 'root' && me.role !== 'root') {
      return json({ ok: false, error: 'Недостаточно прав' }, 403, origin);
    }
    // админ не может удалять/менять админов, кроме себя
    if (me.role === 'admin' && target.role === 'admin' && target.id !== me.id) {
      return json({ ok: false, error: 'Другого админа может менять только владелец' }, 403, origin);
    }

    if (method === 'DELETE') {
      if (target.role === 'root') return json({ ok: false, error: 'Владельца удалить нельзя' }, 403, origin);
      await db.prepare('delete from sessions where user_id=?').bind(m[1]).run();
      await db.prepare('delete from user_logins where user_id=?').bind(m[1]).run();
      await db.prepare('delete from chat_members where user_id=?').bind(m[1]).run();
      await releaseUserCalls(env, m[1]);
      await db.prepare('delete from users where id=?').bind(m[1]).run();
      await audit(env, me.id, 'user.delete', m[1], target.name);
      return json({ ok: true }, 200, origin);
    }

    if (method === 'PATCH') {
      const login = body.login !== undefined ? str(body.login, 120).toLowerCase() : null;
      if (login) {
        if (!/^[a-z0-9._@-]{3,40}$/.test(login)) {
          return json({ ok: false, error: 'Логин: 3–40 символов, латиница, цифры, . _ - @' }, 400, origin);
        }
        const taken = await db.prepare('select user_id from user_logins where login=?').bind(login).first();
        if (taken && taken.user_id !== target.id) {
          return json({ ok: false, error: 'Логин занят' }, 409, origin);
        }
        const old = await db.prepare('select login from user_logins where user_id=?').bind(target.id).all();
        for (const row of old.results || []) {
          if (row.login !== login) await db.prepare('delete from user_logins where login=?').bind(row.login).run();
        }
        await db.prepare('insert or replace into user_logins (login,user_id,created_at) values (?,?,?)')
          .bind(login, target.id, nowISO()).run();
        await db.prepare('update users set email=? where id=?')
          .bind(login.includes('@') ? login : null, target.id).run();
      }

      const reqRole = body.role;
      let finalDbRole = target.role;
      let finalDbOrgRole = target.org_role || null;
      if (reqRole) {
        if (!['student', 'admin', 'org', 'mentor'].includes(reqRole)) {
          return json({ ok: false, error: 'Неизвестная роль' }, 400, origin);
        }
        const nextDbRole = reqRole === 'mentor' ? 'org' : reqRole;
        const nextDbOrgRole = reqRole === 'mentor' ? 'mentor' : (body.orgRole === 'mentor' ? 'mentor' : null);
        if (nextDbRole !== target.role || nextDbOrgRole !== (target.org_role || null)) {
          const gr = notRoot(); if (gr) return json({ ok: false, error: 'Роли меняет только владелец' }, 403, origin);
          if (target.role === 'root') return json({ ok: false, error: 'Роль владельца неизменна' }, 403, origin);
          await db.prepare('update users set role=?, org_role=? where id=?').bind(nextDbRole, nextDbOrgRole, target.id).run();
          await audit(env, me.id, 'user.role', target.id, nextDbOrgRole === 'mentor' ? 'mentor' : nextDbRole);
          finalDbRole = nextDbRole;
          finalDbOrgRole = nextDbOrgRole;
        }
      }

      // привязка к организации: у админа компании и ментора она обязательна
      if (body.orgId !== undefined || body.mentorId !== undefined) {
        const nextOrg = body.orgId !== undefined ? (body.orgId ? String(body.orgId) : null) : target.org_id;
        let orgRow = null;
        if (nextOrg) {
          orgRow = await db.prepare('select * from organizations where id=?').bind(nextOrg).first();
          if (!orgRow) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
        } else if (finalDbRole === 'org') {
          return json({ ok: false, error: 'Сотрудник организации должен быть привязан к организации' }, 400, origin);
        }
        if (body.orgId !== undefined && nextOrg !== target.org_id) {
          await db.prepare('update users set org_id=? where id=?').bind(nextOrg, target.id).run();
          await audit(env, me.id, 'user.org', target.id, nextOrg || '—');
        }
        if (finalDbRole === 'student' && finalDbOrgRole !== 'mentor') {
          if (nextOrg && orgRow) {
            let chosenMentorId = null;
            let chosenMentorName = '';
            if (body.mentorId !== undefined) {
              if (body.mentorId) {
                const mRow = await db.prepare("select id, name from users where id=? and org_id=? and (role='org' or org_role='mentor')")
                  .bind(String(body.mentorId), nextOrg).first();
                if (mRow) { chosenMentorId = mRow.id; chosenMentorName = mRow.name; }
              } else {
                chosenMentorId = null;
              }
            } else {
              const curCard = await db.prepare('select mentor_id from org_students where user_id=?').bind(target.id).first();
              if (curCard && curCard.mentor_id && nextOrg === target.org_id) chosenMentorId = curCard.mentor_id;
            }
            const wasCard = await db.prepare('select mentor_id from org_students where user_id=?').bind(target.id).first();
            if (wasCard && wasCard.mentor_id && wasCard.mentor_id !== chosenMentorId) await releaseCalls(env, { studentId: target.id, mentorId: wasCard.mentor_id, why: NEW_MENTOR_WHY });
            await db.prepare(
              `insert into org_students (user_id,mentor_id,tags,grade,gpa,gpa_note,sat,sat_note,ielts,ielts_note,goal,goal_note,status,updated_at)
               values (?,?,'[]',?,'','','','','','','','','plan',?)
               on conflict(user_id) do update set mentor_id=excluded.mentor_id, updated_at=excluded.updated_at`
            ).bind(target.id, chosenMentorId, str(body.grade !== undefined ? body.grade : target.grade, 40), nowISO()).run();
            if (body.mentorId !== undefined) {
              await audit(env, me.id, 'org.student.mentor', target.id, chosenMentorName || 'без ментора');
            }
          } else if (!nextOrg) {
            const wasCard = await db.prepare('select mentor_id from org_students where user_id=?').bind(target.id).first();
            if (wasCard && wasCard.mentor_id) await releaseCalls(env, { studentId: target.id, mentorId: wasCard.mentor_id });
            await db.prepare('delete from org_students where user_id=?').bind(target.id).run();
          }
        }
      }

      // приватные админ-теги и заметка (если переданы вместе с формой редактирования)
      let metaChanged = false;
      if (body.adminTags !== undefined || body.adminNote !== undefined) {
        const prevTags = P(target.admin_tags, []);
        const prevNote = String(target.admin_note || '');
        const nextTags = body.adminTags !== undefined ? normalizeAdminTags(body.adminTags) : prevTags;
        const nextNote = body.adminNote !== undefined ? str(body.adminNote, 500) : prevNote;
        const diff = formatAdminMetaDiff(prevTags, nextTags, prevNote, nextNote);
        if (diff) {
          await db.prepare('update users set admin_tags=?, admin_note=? where id=?')
            .bind(JSON.stringify(nextTags), nextNote || null, target.id).run();
          await audit(env, me.id, 'user.admin_meta', target.id, diff);
          metaChanged = true;
        }
      }

      // меняем только присланные поля — остальное не затираем
      const fields = [], vals = [];
      const put = (col, val) => { fields.push(col + '=?'); vals.push(val); };
      if (body.name !== undefined) put('name', str(body.name, 120) || target.name);
      if (body.grade !== undefined) put('grade', str(body.grade, 40));
      if (body.school !== undefined) put('school', str(body.school, 120));
      if (body.city !== undefined) put('city', str(body.city, 60));
      if (body.position !== undefined) put('position', str(body.position, 120));
      if (body.blocked !== undefined) put('blocked', body.blocked ? 1 : 0);
      if (fields.length) {
        const stmt = db.prepare('update users set ' + fields.join(', ') + ' where id=?');
        await stmt.bind(...vals, target.id).run();
      }

      if (body.blocked) await db.prepare('delete from sessions where user_id=?').bind(target.id).run();
      if (fields.length || login || !metaChanged) {
        await audit(env, me.id, 'user.update', target.id, target.name);
      }
      return json({ ok: true }, 200, origin);
    }
  }

  /* сброс пароля пользователю */
  m = path.match(/^\/admin\/users\/([^/]+)\/password$/);
  if (m && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const target = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!target) return json({ ok: false, error: 'Пользователь не найден' }, 404, origin);
    if (target.role === 'root' && me.role !== 'root') return json({ ok: false, error: 'Недостаточно прав' }, 403, origin);
    if (me.role === 'admin' && target.role === 'admin' && target.id !== me.id) {
      return json({ ok: false, error: 'Пароль другому админу меняет только владелец' }, 403, origin);
    }
    const password = String(body.password || '') || makeOtp();
    if (password.length < 6) return json({ ok: false, error: 'Пароль минимум 6 символов' }, 400, origin);
    const salt = newSalt();
    await db.prepare('update users set pass_hash=?, salt=?, pass=null where id=?')
      .bind(await hashPassword(password, salt), salt, target.id).run();
    await db.prepare('delete from sessions where user_id=?').bind(target.id).run();
    await audit(env, me.id, 'user.password', target.id, target.name);
    return json({ ok: true, password }, 200, origin);
  }

  /* одноразовый пароль на 24 часа */
  m = path.match(/^\/admin\/users\/([^/]+)\/otp$/);
  if (m && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const target = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!target) return json({ ok: false, error: 'Пользователь не найден' }, 404, origin);
    if (target.role === 'root' && me.role !== 'root') return json({ ok: false, error: 'Недостаточно прав' }, 403, origin);
    if (me.role === 'admin' && target.role === 'admin' && target.id !== me.id) {
      return json({ ok: false, error: 'Ключ другому админу выдаёт только владелец' }, 403, origin);
    }

    const code = makeOtp();
    const salt = newSalt();
    const expires = new Date(Date.now() + 24 * 3600e3).toISOString();
    await db.prepare(
      'insert into otp_codes (id,user_id,code_hash,salt,expires_at,used,created_by,created_at) values (?,?,?,?,?,0,?,?)'
    ).bind(uid('otp'), target.id, await hashPassword(code, salt), salt, expires, me.id, nowISO()).run();
    const loginRow = await db.prepare('select login from user_logins where user_id=? order by created_at limit 1').bind(target.id).first();
    await audit(env, me.id, 'user.otp', target.id, target.name);
    return json({ ok: true, code, expires, login: (loginRow && loginRow.login) || target.email || target.id }, 200, origin);
  }

  /* снять все сессии пользователя */
  m = path.match(/^\/admin\/users\/([^/]+)\/sessions$/);
  if (m && method === 'DELETE') {
    const g = notAdmin(); if (g) return g;
    const target = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!target) return json({ ok: false, error: 'Не найдено' }, 404, origin);
    if (target.role === 'root' && me.role !== 'root') return json({ ok: false, error: 'Недостаточно прав' }, 403, origin);
    const res = await db.prepare('delete from sessions where user_id=?').bind(m[1]).run();
    return json({ ok: true, removed: res.meta ? res.meta.changes : 0 }, 200, origin);
  }

  /* ── аудит, волна 3: жалобы ── */
  if (path === '/reports' && method === 'POST') {
    if (!me) return notAuth();
    const kind = ['post', 'comment', 'message'].includes(body.kind) ? body.kind : '';
    const targetId = str(body.targetId, 80);
    if (!kind || !targetId) return json({ ok: false, error: 'Не указано, на что жалоба' }, 400, origin);
    let target = null; let chatId = null; let postId = null;
    if (kind === 'post') {
      target = await db.prepare('select id, author_id, text from posts where id=?').bind(targetId).first();
      postId = targetId;
    } else if (kind === 'comment') {
      target = await db.prepare('select id, author_id, text, post_id from post_comments where id=?').bind(targetId).first();
      postId = target ? target.post_id : null;
    } else {
      target = await db.prepare('select id, author_id, text, chat_id from messages where id=?').bind(targetId).first();
      chatId = target ? target.chat_id : null;
      // пожаловаться на сообщение может только участник этого чата
      const mem = target ? await db.prepare('select 1 from chat_members where chat_id=? and user_id=?').bind(chatId, me.id).first() : null;
      if (!mem) target = null;
    }
    if (!target) return json({ ok: false, error: 'Не найдено' }, 404, origin);
    if (target.author_id === me.id) return json({ ok: false, error: 'На своё нельзя пожаловаться' }, 400, origin);
    const dup = await db.prepare("select id from content_reports where kind=? and target_id=? and reporter_id=? and status='open'")
      .bind(kind, targetId, me.id).first();
    if (dup) return json({ ok: true, id: dup.id, duplicate: true }, 200, origin);
    const id = uid('rep');
    await db.prepare(
      `insert into content_reports (id,kind,target_id,chat_id,post_id,reporter_id,author_id,reason,excerpt,status,created_at)
       values (?,?,?,?,?,?,?,?,?,'open',?)`
    ).bind(id, kind, targetId, chatId, postId, me.id, target.author_id, str(body.reason, 300),
      // модератор не читает чаты, поэтому сохраняем сам текст, на который пожаловались
      String(target.text || '').slice(0, 600), nowISO()).run();
    await audit(env, me.id, 'report.create', targetId, kind);
    return json({ ok: true, id }, 201, origin);
  }
  if (path === '/admin/reports' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const rows = await db.prepare(
      `select r.*, a.name as author_name, p.name as reporter_name from content_reports r
         left join users a on a.id=r.author_id left join users p on p.id=r.reporter_id
        order by case when r.status='open' then 0 else 1 end, r.created_at desc limit 200`
    ).all();
    return json({ ok: true, reports: (rows.results || []).map((r) => ({
      id: r.id, kind: r.kind, targetId: r.target_id, postId: r.post_id || '', chatId: r.chat_id || '',
      authorId: r.author_id, authorName: r.author_name || '', reporterName: r.reporter_name || '',
      reason: r.reason || '', excerpt: r.excerpt || '', status: r.status, createdAt: r.created_at
    })) }, 200, origin);
  }
  m = path.match(/^\/admin\/reports\/([^/]+)$/);
  if (m && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const r = await db.prepare('select * from content_reports where id=?').bind(m[1]).first();
    if (!r) return json({ ok: false, error: 'Жалоба не найдена' }, 404, origin);
    const action = body.action === 'remove' ? 'remove' : 'dismiss';
    if (action === 'remove') {
      if (r.kind === 'post') await db.prepare("update posts set status='removed' where id=?").bind(r.target_id).run();
      else if (r.kind === 'comment') await db.prepare('delete from post_comments where id=?').bind(r.target_id).run();
      else await db.prepare('delete from messages where id=?').bind(r.target_id).run();
    }
    // все открытые жалобы на тот же объект закрываем одним решением
    await db.prepare("update content_reports set status=?, resolved_by=?, resolved_at=? where kind=? and target_id=? and status='open'")
      .bind(action === 'remove' ? 'removed' : 'dismissed', me.id, nowISO(), r.kind, r.target_id).run();
    await audit(env, me.id, 'report.' + action, r.target_id, r.kind);
    return json({ ok: true }, 200, origin);
  }

  /* ── модерация ── */
  if (path === '/admin/moderation' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const list = await db.prepare('select * from posts order by created_at desc').all();
    return json({ ok: true, posts: list.results.map(toPost) }, 200, origin);
  }

  if (path === '/admin/moderation/cleanup' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const days = Math.max(1, Number(body.days) || 30);
    const before = new Date(Date.now() - days * 864e5).toISOString();
    const res = await db.prepare(
      "delete from posts where status != 'published' and created_at < ?"
    ).bind(before).run();
    await db.prepare("delete from posts where status='removed'").run();
    await audit(env, me.id, 'moderation.cleanup', null, days + ' дней');
    return json({ ok: true, removed: res.meta ? res.meta.changes : 0, days }, 200, origin);
  }

  /* ── ИИ-ключи ── */
  if (path === '/admin/ai-keys' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const list = await db.prepare('select * from ai_keys order by created_at').all();
    return json({
      ok: true,
      keys: list.results.map((k) => ({
        id: k.id, label: k.label, endpoint: k.endpoint || '',
        masked: '••••' + String(k.secret || '').slice(-4),
        lastResponse: k.last_response || null,
        enabled: !!k.enabled, lastStatus: k.last_status || null,
        lastChecked: k.last_checked || null, usedCount: k.used_count || 0,
        models: splitModels(k.models),
        createdAt: k.created_at
      })),
      envKeys: String(env.GEMINI_KEYS || '').split(',').filter(Boolean).length,
      models: await resolveAiModels(env),
      envModels: String(env.GEMINI_MODELS || '').split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean),
      defaultModel: DEFAULT_AI_MODEL
    }, 200, origin);
  }

  if (path === '/admin/ai-models' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const row = await db.prepare("select value from meta where key='ai_models'").first();
    const saved = row && row.value ? String(row.value) : '';
    const models = await resolveAiModels(env);
    return json({
      ok: true, models,
      saved: saved.split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean),
      envModels: String(env.GEMINI_MODELS || '').split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean),
      defaultModel: DEFAULT_AI_MODEL
    }, 200, origin);
  }

  if (path === '/admin/ai-models' && (method === 'PUT' || method === 'POST')) {
    const g = notAdmin(); if (g) return g;
    const raw = Array.isArray(body.models) ? body.models.join(',') : String(body.models || '');
    const list = raw.split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean)
      .map((x) => x.slice(0, 60))
      .filter((x) => /^[A-Za-z0-9._:\/-]+$/.test(x));
    if (raw.trim() && !list.length) {
      return json({ ok: false, error: 'Названия моделей — латиницей, через запятую (например: gemini-flash-latest, gemini-flash-lite-latest)' }, 400, origin);
    }
    if (list.length > 8) return json({ ok: false, error: 'Максимум 8 моделей в списке' }, 400, origin);
    const value = list.join(', ');
    await db.prepare("insert or replace into meta (key,value) values ('ai_models',?)").bind(value).run();
    await audit(env, me.id, 'ai.models', null, value || 'по умолчанию');
    return json({ ok: true, models: await resolveAiModels(env), saved: list }, 200, origin);
  }

  if (path === '/admin/ai-keys' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const key = str(body.key, 200);
    if (key.length < 10) return json({ ok: false, error: 'Ключ слишком короткий' }, 400, origin);
    const endpoint = str(body.endpoint, 400).trim();
    if (!/^https:\/\/[^\s]+$/i.test(endpoint)) {
      return json({ ok: false, error: 'Укажите ссылку на эндпоинт модели (https://…)' }, 400, origin);
    }
    const models = splitModels(Array.isArray(body.models) ? body.models.join(',') : body.models);
    const id = uid('key');
    await db.prepare('insert into ai_keys (id,label,secret,endpoint,enabled,models,created_at) values (?,?,?,?,1,?,?)')
      .bind(id, str(body.label, 60) || 'Gemini', key, endpoint, models.join(', '), nowISO()).run();
    await audit(env, me.id, 'ai.add', id);
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/admin\/ai-keys\/([^/]+)$/);
  if (m) {
    const g = notAdmin(); if (g) return g;
    if (method === 'PATCH') {
      const cur = await db.prepare('select * from ai_keys where id=?').bind(m[1]).first();
      if (!cur) return json({ ok: false, error: 'Ключ не найден' }, 404, origin);
      /* новый секрет — необязателен: пустое поле значит «оставить прежний» */
      const newSecret = String(body.key || body.secret || '').trim();
      if (newSecret) {
        if (newSecret.length < 10) return json({ ok: false, error: 'Ключ слишком короткий' }, 400, origin);
        await db.prepare('update ai_keys set secret=? where id=?').bind(newSecret, m[1]).run();
      }
      if (typeof body.models !== 'undefined') {
        const models = splitModels(Array.isArray(body.models) ? body.models.join(',') : body.models);
        await db.prepare('update ai_keys set models=? where id=?').bind(models.join(', '), m[1]).run();
      }
      if (typeof body.endpoint === 'string') {
        const endpoint = body.endpoint.trim();
        if (!/^https:\/\/[^\s]+$/i.test(endpoint)) {
          return json({ ok: false, error: 'Некорректная ссылка на эндпоинт' }, 400, origin);
        }
        await db.prepare('update ai_keys set endpoint=? where id=?').bind(endpoint, m[1]).run();
      }
      if (typeof body.label === 'string' && body.label.trim()) {
        await db.prepare('update ai_keys set label=? where id=?').bind(str(body.label, 60), m[1]).run();
      }
      if (typeof body.enabled !== 'undefined') {
        await db.prepare('update ai_keys set enabled=? where id=?').bind(body.enabled ? 1 : 0, m[1]).run();
      }
      return json({ ok: true }, 200, origin);
    }
    if (method === 'DELETE') {
      await db.prepare('delete from ai_keys where id=?').bind(m[1]).run();
      await audit(env, me.id, 'ai.delete', m[1]);
      return json({ ok: true }, 200, origin);
    }
  }

  m = path.match(/^\/admin\/ai-keys\/([^/]+)\/test$/);
  if (m && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const row = await db.prepare('select * from ai_keys where id=?').bind(m[1]).first();
    if (!row) return json({ ok: false, error: 'Ключ не найден' }, 404, origin);
    const started = Date.now();
    try {
      const ownModels = splitModels(row.models);
      const models = ownModels.length ? ownModels : await resolveAiModels(env);
      const out = await callGemini(env, 'Ответь одним словом: работает', null, row.secret, row.endpoint, models);
      const ms = Date.now() - started;
      const raw = String(out.raw || '').slice(0, 2000);
      await db.prepare("update ai_keys set last_status='ok', last_checked=?, last_response=?, used_count=used_count+1 where id=?")
        .bind(nowISO(), raw, m[1]).run();
      return json({ ok: true, status: 'ok', model: out.model, models, httpStatus: out.status, ms, sample: out.text.slice(0, 200), raw }, 200, origin);
    } catch (e) {
      const ms = Date.now() - started;
      const raw = String(e.raw || '').slice(0, 2000);
      await db.prepare('update ai_keys set last_status=?, last_checked=?, last_response=? where id=?')
        .bind('error: ' + str(e.message, 120), nowISO(), raw || String(e.message || e), m[1]).run();
      return json({ ok: false, error: String(e.message || e), ms, raw }, 200, origin);
    }
  }

  /* ── вход в аккаунт ученика (поддержка) ── */
  m = path.match(/^\/admin\/users\/([^/]+)\/impersonate$/);
  if (m && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const target = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!target) return json({ ok: false, error: 'Пользователь не найден' }, 404, origin);
    if (target.role === 'root' && me.role !== 'root') {
      return json({ ok: false, error: 'Недостаточно прав' }, 403, origin);
    }
    if (target.role !== 'student' && target.id !== me.id && me.role !== 'root') {
      return json({ ok: false, error: 'Администратора может открыть только владелец' }, 403, origin);
    }
    if (target.blocked) return json({ ok: false, error: 'Аккаунт заблокирован' }, 403, origin);

    const sess = await createSession(env, target.id, request.headers.get('user-agent') || 'support');
    await audit(env, me.id, 'user.impersonate', target.id, target.name);
    return json({ ok: true, token: sess.token, user: publicUser(toUser(target), true) }, 200, origin);
  }

  /* ── пакетное удаление ── */
  if (path === '/admin/users/bulk-delete' && method === 'POST') {
    const g = notRoot(); if (g) return g;
    const ids = (Array.isArray(body.ids) ? body.ids : []).filter((id) => id && id !== ROOT_ID);
    if (!ids.length) return json({ ok: false, error: 'Никого не выбрано' }, 400, origin);
    let removed = 0;
    for (const id of ids) {
      await releaseUserCalls(env, id);
      const r = await db.prepare('delete from users where id=? and role != ?').bind(id, 'root').run();
      removed += r.meta ? r.meta.changes : 0;
      await db.prepare('delete from sessions where user_id=?').bind(id).run();
      await db.prepare('delete from user_logins where user_id=?').bind(id).run();
      await db.prepare('delete from chat_members where user_id=?').bind(id).run();
      await db.prepare('delete from team_members where user_id=?').bind(id).run();
    }
    await audit(env, me.id, 'user.bulk-delete', null, String(removed));
    return json({ ok: true, removed }, 200, origin);
  }

  if (path === '/admin/events/bulk-delete' && method === 'POST') {
    const g = notAdmin(); if (g) return g;
    const ids = (Array.isArray(body.ids) ? body.ids : []).filter(Boolean);
    if (!ids.length) return json({ ok: false, error: 'Ничего не выбрано' }, 400, origin);
    let removed = 0;
    for (const id of ids) {
      const r = await db.prepare('delete from feed_events where id=?').bind(id).run();
      removed += r.meta ? r.meta.changes : 0;
    }
    await audit(env, me.id, 'event.bulk-delete', null, String(removed));
    return json({ ok: true, removed }, 200, origin);
  }

  /* ── полный бэкап базы (только владелец) ── */
  if (path === '/admin/backup' && method === 'GET') {
    const g = notRoot(); if (g) return g;
    const data = { version: 1, at: nowISO(), build: BUILD, tables: {} };
    for (const t of BACKUP_TABLES) {
      const rows = await db.prepare('select * from ' + t).all();
      data.tables[t] = rows.results || [];
    }
    return json({ ok: true, data }, 200, origin);
  }

  /* Наполнить тестовыми данными — только владелец */
  if (path === '/admin/seed' && method === 'POST') {
    const g = notRoot(); if (g) return g;
    const before = await tableCounts(db);
    await seedDemo(env);          // базовый набор: люди, события, команды, чаты
    await seedPrompts(env);
    await seedPlanDemo(env);
    await seedOwnerDemo(env, me.id);   // дополнительный набор + роадмап на 4 года
    await seedOrgDemo(env);            // кабинет kk.: менторы, карточки, портфолио, шаблоны
    const totals = await tableCounts(db);
    const added = {};
    Object.keys(totals).forEach((k) => { added[k] = Math.max(0, totals[k] - before[k]); });
    await audit(env, me.id, 'db.seed', null, JSON.stringify(added).slice(0, 400));
    return json({ ok: true, added, totals }, 200, origin);
  }

  if (path === '/admin/restore' && method === 'POST') {
    const g = notRoot(); if (g) return g;
    const data = body && body.data;
    if (!data || !data.tables || typeof data.tables !== 'object') {
      return json({ ok: false, error: 'Файл не похож на резервную копию' }, 400, origin);
    }
    const report = {};
    for (const t of BACKUP_TABLES) {
      const rows = Array.isArray(data.tables[t]) ? data.tables[t] : [];
      const info = await db.prepare(`pragma table_info(${t})`).all();
      const cols = (info.results || []).map((c) => c.name);
      await db.prepare('delete from ' + t).run();
      let n = 0;
      for (const row of rows) {
        const keys = cols.filter((c) => Object.prototype.hasOwnProperty.call(row, c));
        if (!keys.length) continue;
        const sql = `insert or replace into ${t} (${keys.join(',')}) values (${keys.map(() => '?').join(',')})`;
        await db.prepare(sql).bind(...keys.map((k) => row[k])).run();
        n++;
      }
      report[t] = n;
    }
    await ensureRoot(env);
    await seedPrompts(env);
    await audit(env, me.id, 'db.restore', null, JSON.stringify(report).slice(0, 400));
    return json({ ok: true, restored: report }, 200, origin);
  }

  /* ── системные промты ── */
  if (path === '/admin/prompts' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    const list = await db.prepare('select * from ai_prompts order by key').all();
    const defaults = {};
    DEFAULT_PROMPTS.forEach((d) => { defaults[d.key] = d.template; });
    return json({
      ok: true,
      prompts: (list.results || []).map((r) => ({
        key: r.key, title: r.title, whereUsed: r.where_used,
        template: r.template, updatedAt: r.updated_at,
        isDefault: r.template === defaults[r.key],
        defaultTemplate: defaults[r.key] || ''
      }))
    }, 200, origin);
  }

  m = path.match(/^\/admin\/prompts\/([^/]+)$/);
  if (m && method === 'PATCH') {
    const g = notAdmin(); if (g) return g;
    const cur = await db.prepare('select * from ai_prompts where key=?').bind(m[1]).first();
    if (!cur) return json({ ok: false, error: 'Промт не найден' }, 404, origin);
    const template = str(body.template, 4000);
    if (template.length < 10) return json({ ok: false, error: 'Слишком короткий промт' }, 400, origin);
    await db.prepare('update ai_prompts set template=?, updated_at=? where key=?')
      .bind(template, nowISO(), m[1]).run();
    await audit(env, me.id, 'prompt.update', m[1]);
    return json({ ok: true }, 200, origin);
  }

  /* ── журнал ── */
  if (path === '/admin/audit' && method === 'GET') {
    const g = notAdmin(); if (g) return g;
    /* v1.38: журнал отдаём страницами — 1000 записей одним ответом вешали админку на телефоне */
    const jLimit = Math.min(500, Math.max(20, Number(url.searchParams.get('limit')) || 300));
    const jOffset = Math.max(0, Number(url.searchParams.get('offset')) || 0);
    const safeQ = (sql) => db.prepare(sql).all().catch(() => ({ results: [] }));
    const [
      list, histNames, userRows, orgRows, eventRows, tplRows, slotRows, pfRows, promptRows, postRows
    ] = await Promise.all([
      db.prepare('select * from audit_log order by created_at desc, id desc limit ? offset ?').bind(jLimit, jOffset).all(),
      safeQ("select target, detail from audit_log where target is not null and detail is not null and action in ('register','login','login.otp','logout','user.delete','org.mentor.delete','org.mentor.remove','user.update','user.password','user.impersonate')"),
      safeQ('select id, name, email, role, org_role, org_id from users'),
      safeQ('select id, name from organizations'),
      safeQ('select id, title from feed_events'),
      safeQ('select id, title from roadmap_templates'),
      safeQ('select id, title, student_id from org_slots'),
      safeQ('select id, user_id, title from org_portfolio'),
      safeQ('select key, title from ai_prompts'),
      safeQ('select id, text from posts')
    ]);

    const usersMap = {};
    let rootId = null;
    for (const u of (userRows.results || [])) {
      usersMap[u.id] = u;
      if (u.role === 'root') rootId = u.id;
    }
    const deletedUserNames = {};
    for (const h of (histNames.results || [])) {
      if (h.target && h.detail && !deletedUserNames[h.target]) {
        deletedUserNames[h.target] = h.detail;
      }
    }
    const orgsMap = {};
    for (const o of (orgRows.results || [])) orgsMap[o.id] = o.name;
    const eventsMap = {};
    for (const ev of (eventRows.results || [])) eventsMap[ev.id] = ev.title;
    const tplMap = {};
    for (const t of (tplRows.results || [])) tplMap[t.id] = t.title;
    const slotMap = {};
    for (const s of (slotRows.results || [])) slotMap[s.id] = s;
    const pfMap = {};
    for (const p of (pfRows.results || [])) pfMap[p.id] = p;
    const promptMap = {};
    for (const pr of (promptRows.results || [])) promptMap[pr.key] = pr.title;
    const postMap = {};
    for (const po of (postRows.results || [])) {
      const snippet = String(po.text || '').replace(/\s+/g, ' ').trim().slice(0, 48);
      postMap[po.id] = snippet ? (snippet + (String(po.text || '').length > 48 ? '…' : '')) : '';
    }

    const roleRu = (u) => {
      if (!u) return '';
      if (u.role === 'root') return 'Владелец';
      if (u.role === 'admin') return 'Администратор';
      if (u.role === 'org') return u.org_role === 'mentor' ? 'Ментор' : 'Админ компании';
      if (u.org_role === 'mentor') return 'Ментор';
      return 'Ученик';
    };
    const roleCodeRu = (code) => {
      if (code === 'root') return 'Владелец';
      if (code === 'admin') return 'Администратор';
      if (code === 'org') return 'Админ компании';
      if (code === 'mentor') return 'Ментор';
      if (code === 'student') return 'Ученик';
      return code || '';
    };
    const resolvePersonName = (id, fallback) => {
      if (!id) return fallback || '';
      if (usersMap[id] && usersMap[id].name) return usersMap[id].name;
      if (deletedUserNames[id]) return deletedUserNames[id];
      return fallback || '';
    };

    const isoToRuNum = (strVal) => String(strVal || '').replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, '$3.$2.$1');

    const log = (list.results || []).map((raw) => {
      const hideRoot = me.role !== 'root' && rootId && raw.actor_id === rootId;
      const actorObj = (!hideRoot && raw.actor_id) ? usersMap[raw.actor_id] : null;
      const actorName = hideRoot
        ? 'Администрация платформы'
        : (resolvePersonName(raw.actor_id) || (raw.action === 'db.seed' ? 'Система' : 'Пользователь'));
      const actorRole = hideRoot
        ? 'Система'
        : (actorObj ? roleRu(actorObj) : (raw.actor_id ? 'Удалённый аккаунт' : 'Система'));
      const actorEmail = (!hideRoot && actorObj && actorObj.email) ? actorObj.email : '';
      const whoPhrase = hideRoot || (!raw.actor_id && raw.action === 'db.seed')
        ? actorName
        : 'Пользователь «' + actorName + '»';

      const act = String(raw.action || '');
      const t = raw.target ? String(raw.target) : '';
      const d = raw.detail != null ? String(raw.detail) : '';

      let category = 'other';
      let tone = 'sky';
      let human = '';
      const targetPeople = [];
      const addTargetPerson = (nm) => {
        if (nm && nm !== 'ученик' && nm !== 'ментор' && nm !== 'пользователь' && nm !== 'без имени' && nm !== 'удалённый аккаунт') {
          if (!targetPeople.includes(nm)) targetPeople.push(nm);
        }
      };

      if (act === 'login') {
        category = 'auth'; tone = 'mint';
        human = whoPhrase + ' вошёл в систему';
      } else if (act === 'login.otp') {
        category = 'auth'; tone = 'mint';
        human = whoPhrase + ' вошёл в систему по одноразовому коду';
      } else if (act === 'logout') {
        category = 'auth'; tone = 'sky';
        human = whoPhrase + ' вышел из системы';
      } else if (act === 'register') {
        category = 'auth'; tone = 'mint';
        addTargetPerson(d || actorName);
        human = 'Пользователь «' + (d || actorName) + '» зарегистрировался в системе';
      } else if (act === 'password.code_sent') {
        category = 'auth'; tone = 'sun';
        human = whoPhrase + ' запросил код подтверждения для смены пароля' + (d ? ' (' + d + ')' : '');
      } else if (act === 'password.change' || act === 'password.change.code') {
        category = 'auth'; tone = 'sun';
        human = whoPhrase + ' сменил свой пароль';
      } else if (act === 'user.create') {
        category = 'users'; tone = 'mint';
        const createdName = resolvePersonName(t);
        addTargetPerson(createdName);
        const cleanDetail = d.replace(/\/\s*(student|org|mentor|admin)/i, (_, rc) => '· роль: ' + roleCodeRu(rc.toLowerCase()));
        human = whoPhrase + ' создал нового пользователя' +
          (createdName ? ' «' + createdName + '»' : '') +
          (cleanDetail ? ' (' + cleanDetail + ')' : '');
      } else if (act === 'user.admin_meta') {
        category = 'users'; tone = 'lav';
        const uname = resolvePersonName(t) || 'пользователь';
        addTargetPerson(uname);
        human = whoPhrase + ' изменил приватные админ-метки пользователя «' + uname + '»' + (d ? ' (' + d + ')' : '');
      } else if (act === 'user.update') {
        category = 'users'; tone = 'sky';
        const uname = resolvePersonName(t, d) || 'без имени';
        addTargetPerson(uname);
        human = whoPhrase + ' изменил профиль пользователя «' + uname + '»';
      } else if (act === 'user.delete') {
        category = 'users'; tone = 'danger';
        const uname = d || resolvePersonName(t) || 'удалённый аккаунт';
        addTargetPerson(uname);
        human = whoPhrase + ' удалил пользователя «' + uname + '» из системы';
      } else if (act === 'user.bulk-delete') {
        category = 'users'; tone = 'danger';
        human = whoPhrase + ' удалил выбранных пользователей из системы' + (d ? ' (количество: ' + d + ')' : '');
      } else if (act === 'user.role') {
        category = 'users'; tone = 'lav';
        const uname = resolvePersonName(t) || 'пользователь';
        addTargetPerson(uname);
        human = whoPhrase + ' назначил пользователю «' + uname + '» роль «' + roleCodeRu(d) + '»';
      } else if (act === 'user.org') {
        category = 'users'; tone = 'lav';
        const uname = resolvePersonName(t) || 'пользователь';
        addTargetPerson(uname);
        if (!d || d === '—') {
          human = whoPhrase + ' открепил пользователя «' + uname + '» от организации';
        } else {
          const oname = orgsMap[d] || d;
          human = whoPhrase + ' привязал пользователя «' + uname + '» к организации «' + oname + '»';
        }
      } else if (act === 'user.password') {
        category = 'users'; tone = 'sun';
        const uname = resolvePersonName(t, d) || 'пользователь';
        addTargetPerson(uname);
        human = whoPhrase + ' установил новый пароль пользователю «' + uname + '»';
      } else if (act === 'user.otp') {
        category = 'users'; tone = 'sun';
        const uname = resolvePersonName(t, d) || 'пользователь';
        addTargetPerson(uname);
        human = whoPhrase + ' сгенерировал одноразовый код входа для пользователя «' + uname + '»';
      } else if (act === 'user.impersonate') {
        category = 'users'; tone = 'lav';
        const uname = resolvePersonName(t, d) || 'пользователь';
        addTargetPerson(uname);
        human = whoPhrase + ' открыл сессию от имени пользователя «' + uname + '» (режим проверки)';
      } else if (act === 'org.create') {
        category = 'org'; tone = 'mint';
        const oname = d || orgsMap[t] || 'организация';
        human = whoPhrase + ' создал организацию «' + oname + '»';
      } else if (act === 'org.update') {
        category = 'org'; tone = 'sky';
        const oname = d || orgsMap[t] || 'организация';
        human = whoPhrase + ' обновил данные организации «' + oname + '»';
      } else if (act === 'org.delete') {
        category = 'org'; tone = 'danger';
        const oname = d || orgsMap[t] || 'организация';
        human = whoPhrase + ' удалил организацию «' + oname + '» из системы';
      } else if (act === 'org.manager.create') {
        category = 'org'; tone = 'mint';
        const mname = resolvePersonName(t);
        addTargetPerson(mname);
        human = whoPhrase + ' создал аккаунт руководителя организации' +
          (mname ? ' «' + mname + '»' : '') + (d ? ' (' + d + ')' : '');
      } else if (act === 'org.user.create') {
        category = 'org'; tone = 'mint';
        const uname = resolvePersonName(t);
        addTargetPerson(uname);
        human = whoPhrase + ' добавил участника' +
          (uname ? ' «' + uname + '»' : '') + ' в организацию' + (d ? ' (' + d + ')' : '');
      } else if (act === 'org.users.bulk') {
        category = 'org'; tone = 'mint';
        human = whoPhrase + ' добавил учеников списком' + (d ? ' (' + d + ')' : '');
      } else if (act === 'org.student.attach') {
        category = 'org'; tone = 'mint';
        const uname = resolvePersonName(t) || 'ученик';
        addTargetPerson(uname);
        human = whoPhrase + ' прикрепил стороннего ученика «' + uname + '» к организации' + (d ? ' (' + d + ')' : '');
      } else if (act === 'org.mentor.update') {
        category = 'org'; tone = 'sky';
        const mname = resolvePersonName(t, d) || 'ментор';
        addTargetPerson(mname);
        human = whoPhrase + ' обновил профиль ментора «' + mname + '»';
      } else if (act === 'org.mentor.remove') {
        category = 'org'; tone = 'sun';
        const mname = d || resolvePersonName(t) || 'ментор';
        addTargetPerson(mname);
        human = whoPhrase + ' снял права ментора у пользователя «' + mname + '» и открепил его от организации';
      } else if (act === 'org.mentor.delete') {
        category = 'org'; tone = 'danger';
        const mname = d || resolvePersonName(t) || 'ментор';
        addTargetPerson(mname);
        human = whoPhrase + ' удалил ментора «' + mname + '» из системы';
      } else if (act === 'org.student.mentor') {
        category = 'org'; tone = 'lav';
        const sname = resolvePersonName(t) || 'ученик';
        addTargetPerson(sname);
        if (!d || d === 'без ментора') {
          human = whoPhrase + ' снял назначенного ментора у ученика «' + sname + '»';
        } else {
          addTargetPerson(d);
          human = whoPhrase + ' назначил ученику «' + sname + '» ментора «' + d + '»';
        }
      } else if (act === 'org.student.update') {
        category = 'org'; tone = 'sky';
        const sname = resolvePersonName(t) || 'ученик';
        addTargetPerson(sname);
        human = whoPhrase + ' обновил карточку сопровождения ученика «' + sname + '»';
      } else if (act === 'org.student.remove') {
        category = 'org'; tone = 'danger';
        const sname = resolvePersonName(t, d && d !== 'карточка откреплена' ? d : '') || 'ученик';
        addTargetPerson(sname);
        human = whoPhrase + ' открепил ученика «' + sname + '» от организации';
      } else if (act === 'org.portfolio.add') {
        category = 'org'; tone = 'mint';
        const pf = pfMap[t];
        const sname = pf ? resolvePersonName(pf.user_id) : '';
        addTargetPerson(sname);
        const cleanItem = d
          .replace(/^achievement:\s*/i, 'достижение «')
          .replace(/^project:\s*/i, 'проект «')
          .replace(/^certificate:\s*/i, 'сертификат «')
          .replace(/^exam:\s*/i, 'экзамен «');
        const itemText = cleanItem !== d ? (cleanItem + '»') : (d ? '«' + d + '»' : 'запись');
        human = whoPhrase + ' добавил в портфолио' + (sname ? ' ученика «' + sname + '» ' : ' ') + itemText;
      } else if (act === 'org.template.save' || act === 'org.template.fromStudent') {
        category = 'org'; tone = 'mint';
        const tname = d || tplMap[t] || 'шаблон';
        human = whoPhrase + ' сохранил шаблон дорожной карты «' + tname + '»';
      } else if (act === 'org.template.assign') {
        category = 'org'; tone = 'lav';
        const tname = tplMap[t] || 'дорожная карта';
        human = whoPhrase + ' назначил шаблон плана «' + tname + '»' + (d ? ' (' + isoToRuNum(d) + ')' : '');
      } else if (act === 'org.sprint.add') {
        category = 'org'; tone = 'mint';
        human = whoPhrase + ' добавил спринт' + (d ? ' «' + d + '»' : '') + ' в план подготовки';
      } else if (act === 'org.slot.create') {
        category = 'org'; tone = 'mint';
        const sl = slotMap[t];
        const sname = sl ? resolvePersonName(sl.student_id) : '';
        addTargetPerson(sname);
        const title = d || (sl && sl.title) || 'этап';
        human = whoPhrase + ' добавил дедлайн «' + title + '»' + (sname ? ' для ученика «' + sname + '»' : '');
      } else if (act === 'org.slot.update') {
        category = 'org'; tone = 'sky';
        const sl = slotMap[t];
        const sname = sl ? resolvePersonName(sl.student_id) : '';
        addTargetPerson(sname);
        const title = (sl && sl.title) ? '«' + sl.title + '»' : 'этап плана';
        human = whoPhrase + ' изменил ' + title +
          (sname ? ' у ученика «' + sname + '»' : '') +
          (d ? ' (срок: ' + isoToRuNum(d) + ')' : '');
      } else if (act === 'org.slot.delete') {
        category = 'org'; tone = 'danger';
        const title = d || (slotMap[t] && slotMap[t].title) || 'этап плана';
        human = whoPhrase + ' удалил дедлайн «' + title + '» из плана ученика';
      } else if (act === 'org.report.create') {
        category = 'org'; tone = 'mint';
        const sname = resolvePersonName(d, d) || 'ученик';
        addTargetPerson(sname);
        human = whoPhrase + ' сформировал отчёт для родителей по ученику «' + sname + '»';
      } else if (act === 'org.taggroup.add') {
        category = 'org'; tone = 'sky';
        human = whoPhrase + ' добавил набор тегов в организации' + (d ? ' (' + d + ')' : '');
      } else if (act === 'event.create') {
        category = 'content'; tone = 'mint';
        const etitle = d || eventsMap[t] || 'без названия';
        human = whoPhrase + ' опубликовал новое мероприятие «' + etitle + '»';
      } else if (act === 'event.update') {
        category = 'content'; tone = 'sky';
        const etitle = d || eventsMap[t] || 'мероприятие';
        human = whoPhrase + ' отредактировал мероприятие «' + etitle + '»';
      } else if (act === 'event.delete') {
        category = 'content'; tone = 'danger';
        const etitle = d || eventsMap[t] || 'мероприятие';
        human = whoPhrase + ' удалил мероприятие «' + etitle + '»';
      } else if (act === 'event.bulk-delete') {
        category = 'content'; tone = 'danger';
        human = whoPhrase + ' удалил выбранные мероприятия' + (d ? ' (количество: ' + d + ')' : '');
      } else if (act === 'post.moderate') {
        category = 'content'; tone = d === 'published' ? 'mint' : 'danger';
        const snip = postMap[t];
        const postLabel = snip ? ' «' + snip + '»' : '';
        if (d === 'hidden') human = whoPhrase + ' скрыл публикацию в ленте сообщества' + postLabel;
        else if (d === 'published') human = whoPhrase + ' восстановил публикацию в ленте сообщества' + postLabel;
        else human = whoPhrase + ' удалил публикацию из ленты сообщества' + postLabel;
      } else if (act === 'moderation.cleanup') {
        category = 'content'; tone = 'danger';
        human = whoPhrase + ' очистил архив удалённых публикаций';
      } else if (act === 'ai.add') {
        category = 'system'; tone = 'mint';
        human = whoPhrase + ' подключил новый API-ключ нейросети' + (d ? ' (' + d + ')' : '');
      } else if (act === 'ai.delete') {
        category = 'system'; tone = 'danger';
        human = whoPhrase + ' удалил API-ключ нейросети';
      } else if (act === 'prompt.update') {
        category = 'system'; tone = 'sky';
        const ptitle = promptMap[t] || t || 'системный промт';
        human = whoPhrase + ' обновил системную инструкцию ИИ «' + ptitle + '»';
      } else if (act === 'db.seed') {
        category = 'system'; tone = 'sky';
        human = 'Система проверила и обновила базовые демо-данные платформы';
      } else if (act === 'db.restore') {
        category = 'system'; tone = 'sun';
        human = whoPhrase + ' восстановил базу данных из резервной копии';
      } else {
        category = 'system'; tone = 'sky';
        human = whoPhrase + ' выполнил действие «' + act + '»' + (d ? ' (' + isoToRuNum(d) + ')' : '');
      }

      return {
        id: raw.id,
        actor_id: hideRoot ? null : raw.actor_id,
        actor_name: actorName,
        actor_role: actorRole,
        actor_email: actorEmail,
        target_people: hideRoot ? [] : targetPeople,
        action: raw.action,
        target: hideRoot ? null : raw.target,
        detail: hideRoot ? 'Администрация' : raw.detail,
        category,
        tone,
        human_text: isoToRuNum(human),
        created_at: raw.created_at
      };
    });

    const totalRow = await db.prepare('select count(*) as n from audit_log').first().catch(() => ({ n: 0 }));
    return json({ ok: true, log, total: (totalRow && totalRow.n) || 0, limit: jLimit, offset: jOffset, shuffled: false }, 200, origin);
  }

  /* ── глобальный поиск людей по @юзернейму и имени (для чатов и команд) ── */
  if (path === '/users/search' && method === 'GET') {
    if (!me) return notAuth();
    const raw = String(url.searchParams.get('q') || '').trim();
    const qn = raw.toLowerCase().replace(/^@+/, '');
    if (qn.length < 2) return json({ ok: true, users: [] }, 200, origin);
    // имя — кириллица: SQLite lower() её не понимает, поэтому фильтруем в JS
    const rows = await db.prepare(
      `select id, name, username, grade, school, city, color, role, org_role, privacy, org_id,
              case when length(coalesce(avatar,'')) < 60000 then avatar else null end as avatar
         from users where coalesce(blocked,0)=0 and id<>? and role in ('student','org') limit 5000`
    ).bind(me.id).all();
    const byUser = raw.startsWith('@');
    const scored = [];
    for (const r of rows.results || []) {
      const un = r.username || '';
      const nm = String(r.name || '').toLowerCase();
      let score = 0;
      const hiddenFromSearch = privacyOf(r).search === 'nobody';
      if (un === qn) score = 100;                       // точный @юзернейм находит всегда, как в Telegram
      else if (hiddenFromSearch) score = 0;
      else if (un.startsWith(qn)) score = 80;
      else if (!byUser && nm.split(/\s+/).some((w) => w.startsWith(qn))) score = 60;
      else if (!byUser && nm.includes(qn)) score = 40;
      else if (un.includes(qn)) score = 30;
      if (score) scored.push([score, r]);
    }
    scored.sort((a, b) => b[0] - a[0] || String(a[1].name).localeCompare(String(b[1].name), 'ru'));
    const top = scored.slice(0, 20);
    const out = [];
    for (const [, r] of top) {
      const vis = profileVisible(me, r, privacyOf(r).profile === 'contacts' ? await isContact(db, me.id, r.id) : false);
      out.push({
        id: r.id, name: r.name, username: r.username || '', color: r.color, avatar: r.avatar || null,
        grade: vis ? (r.grade || '') : '', school: vis ? (r.school || '') : '', city: vis ? (r.city || '') : '',
        role: r.role, orgRole: r.org_role || null, hidden: !vis
      });
    }
    return json({ ok: true, users: out }, 200, origin);
  }

  /* ── профиль пользователя (чтение с сертификатами / редактирование) ── */
  m = path.match(/^\/users\/([^/]+)$/);
  if (m && method === 'GET') {
    if (!me) return notAuth();
    const cur = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!cur) return json({ ok: false, error: 'not found' }, 404, origin);
    // email видят только сам пользователь, сотрудники его организации и админы платформы
    const sameOrgStaff = me.role === 'org' && !!me.orgId && me.orgId === cur.org_id;
    const canSeeEmail = me.id === cur.id || sameOrgStaff || me.role === 'admin' || me.role === 'root';
    if (!profileVisible(me, cur, await isContact(db, me.id, cur.id))) {
      return json({ ok: true, user: hiddenUser(toUser(cur)) }, 200, origin);
    }
    /* v1.95.1: баллы и файлы — самому ученику, его ментору, админу его агентства и админу платформы */
    const own = me.id === cur.id;
    const staff = !own && (isOrgAdmin() || isMentor()) && !!(await canSeeStudent(await myOrgRow(), cur.id));
    const user = publicUser(toUser(cur), own, (staff || me.role === 'admin' || me.role === 'root') ? 'full' : 'open');
    if (!own && canSeeEmail) user.email = cur.email || '';
    return json({ ok: true, user }, 200, origin);
  }
  if (m && method === 'PATCH') {
    if (!me) return notAuth();
    /* v1.84.1: раньше чужой профиль запрещали менять только ученикам — ментор или сотрудник
       любой организации мог переписать профиль кого угодно. Теперь только сам человек или админ
       платформы. Приложение этот адрес не использует (свой профиль — /auth/profile, админка —
       /admin/users, карточка ученика в дашборде — /org/student). */
    if (me.id !== m[1] && !['admin', 'root'].includes(me.role)) {
      return json({ ok: false, error: 'Можно менять только свой профиль' }, 403, origin);
    }
    const cur = await db.prepare('select * from users where id=?').bind(m[1]).first();
    if (!cur) return json({ error: 'not found' }, 404, origin);
    const u = Object.assign(toUser(cur), body);
    const col = body.color !== undefined ? (str(body.color, 24) || 'sun') : (cur.color || 'sun');
    const av = body.avatar !== undefined ? (str(body.avatar, 350000) || null) : (cur.avatar || null);
    const pf = body.portfolio !== undefined
      ? (body.portfolio && typeof body.portfolio === 'object' ? str(JSON.stringify(body.portfolio), 1800000) : null)
      : cur.portfolio;
    await db.prepare('update users set name=?,grade=?,school=?,city=?,color=?,avatar=?,skills=?,interests=?,portfolio=? where id=?')
      .bind(u.name, u.grade, u.school, u.city, col, av, K(u.skills), K(u.interests), pf, m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  /* v1.94: ИИ-бота в чатах больше нет — переписка никуда не уходит.
     Адреса отвечают понятной ошибкой старым версиям приложения. */
  if (method === 'POST' && /^\/chats\/[^/]+\/ai(\/apply)?$/.test(path)) {
    if (!me) return notAuth();
    return json({ ok: false, error: 'ИИ в чатах больше нет. Событие можно добавить в роадмапе кнопкой «+».' }, 410, origin);
  }

  /* ═══════════════ v1.30.0 — стикеры и гифки ═══════════════ */

  const SYSTEM_PACKS = [
    { id: 'sp_system_faces', title: 'kk. Эмоции', emoji: '😀', items: [
      { e: '😀', label: 'улыбка' }, { e: '😎', label: 'уверенность' }, { e: '🤔', label: 'думаю' },
      { e: '🔥', label: 'жара' }, { e: '👏', label: 'молодец' }, { e: '💪', label: 'сила' },
      { e: '🎯', label: 'в цель' }, { e: '😴', label: 'сплю' }] },
    { id: 'sp_system_study', title: 'kk. Учёба', emoji: '📚', items: [
      { e: '📚', label: 'учёба' }, { e: '✍️', label: 'конспект' }, { e: '🧪', label: 'эксперимент' },
      { e: '🏆', label: 'победа' }, { e: '🚀', label: 'погнали' }, { e: '⏰', label: 'дедлайн' },
      { e: '💡', label: 'идея' }, { e: '✅', label: 'сделано' }] }
  ];

  async function ensureSystemPacks() {
    for (const p of SYSTEM_PACKS) {
      const row = await db.prepare('select id from sticker_packs where id=?').bind(p.id).first();
      if (!row) {
        await db.prepare('insert into sticker_packs (id,owner_id,title,emoji,atlas,items,cols,rows,system,created_at) values (?,?,?,?,?,?,?,?,?,?)')
          .bind(p.id, null, p.title, p.emoji, null, JSON.stringify(p.items), 4, 2, 1, nowISO()).run();
      }
    }
  }

  const packOut = (r) => ({
    id: r.id, title: r.title || 'Пак', emoji: r.emoji || '🙂', atlas: r.atlas || '',
    items: P(r.items, []), cols: r.cols || 4, rows: r.rows || 1,
    system: !!r.system, mine: me ? r.owner_id === me.id : false,
    ownerId: r.owner_id || '', createdAt: r.created_at
  });

  if (path === '/stickers' && method === 'GET') {
    if (!me) return notAuth();
    await ensureSystemPacks();
    const rows = await db.prepare(
      "select * from sticker_packs where (system=1 or owner_id=?) and (source is null or source='upload' or json_array_length(items) >= coalesce(total,0)) order by system desc, (source is not null) desc, created_at desc limit 40"
    ).bind(me.id).all();
    return json({ ok: true, packs: (rows.results || []).map(packOut) }, 200, origin);
  }

  if (path === '/stickers' && method === 'POST') {
    if (!me) return notAuth();
    const title = str(body.title, 40).trim() || 'Мой пак';
    const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
    const atlas = typeof body.atlas === 'string' ? body.atlas : '';
    if (!items.length && !atlas) return json({ ok: false, error: 'Добавьте стикеры или картинку-атлас' }, 400, origin);
    if (atlas && atlas.length > 480000) return json({ ok: false, error: 'Картинка слишком большая (макс ~350 КБ)' }, 400, origin);
    const cols = Math.min(12, Math.max(1, Number(body.cols) || 4));
    const rowsN = Math.min(12, Math.max(1, Number(body.rows) || Math.ceil(items.length / cols) || 1));
    const id = uid('sp');
    await db.prepare('insert into sticker_packs (id,owner_id,title,emoji,atlas,items,cols,rows,system,created_at) values (?,?,?,?,?,?,?,?,?,?)')
      .bind(id, me.id, title, str(body.emoji, 8) || (items[0] && items[0].e) || '🙂', atlas || null,
        JSON.stringify(items.map((it) => ({ e: str(it && it.e, 8), label: str(it && it.label, 40) }))),
        cols, rowsN, 0, nowISO()).run();
    await audit(env, me.id, 'sticker.pack.add', id, title);
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/stickers\/([^/]+)$/);
  if (m && method === 'DELETE') {
    if (!me) return notAuth();
    const row = await db.prepare('select * from sticker_packs where id=?').bind(m[1]).first();
    if (!row) return json({ ok: false, error: 'Пак не найден' }, 404, origin);
    if (row.system) return json({ ok: false, error: 'Системный пак удалить нельзя' }, 403, origin);
    if (row.owner_id !== me.id && me.role !== 'root' && me.role !== 'admin') {
      return json({ ok: false, error: 'Чужой пак' }, 403, origin);
    }
    await db.prepare('delete from sticker_packs where id=?').bind(m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  /* ═══════════════ v1.31.0 — организации как авторы ═══════════════ */

  m = path.match(/^\/orgs\/([^/]+)$/);
  if (m && method === 'GET') {
    const row = await db.prepare('select * from organizations where id=?').bind(m[1]).first();
    if (!row) return json({ ok: false, error: 'Организация не найдена' }, 404, origin);
    const [evRows, mentorRows, postRows] = await Promise.all([
      db.prepare("select * from feed_events where status='published' and (org_id=? or lower(organizer)=lower(?)) order by priority desc, created_at desc limit 60")
        .bind(row.id, row.name || '').all(),
      db.prepare("select id,name,avatar,color,position from users where org_id=? and coalesce(org_role,'')='mentor' limit 12").bind(row.id).all(),
      db.prepare("select * from feed_events where org_id=? order by created_at desc limit 60").bind(row.id).all()
    ]);
    const events = (evRows.results || []).map(feOut);
    const mine = (postRows.results || []).map(feOut);
    return json({
      ok: true,
      org: { id: row.id, name: row.name, plan: row.plan || 'agency', city: row.city || '',
             contact: row.contact || '', status: row.status || 'active', note: row.note || '',
             createdAt: row.created_at },
      events,
      all: mine,
      mentors: (mentorRows.results || []).map((u) => ({ id: u.id, name: u.name, avatar: u.avatar, color: u.color, position: u.position })),
      stats: {
        published: events.length, drafts: mine.filter((e) => e.status !== 'published').length,
        views: events.reduce((s, e) => s + (e.views || 0), 0),
        applicants: events.reduce((s, e) => s + (e.applicants || 0), 0)
      }
    }, 200, origin);
  }

  if (path === '/org/feed-events' && method === 'GET') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const rows = await db.prepare('select * from feed_events where org_id=? order by coalesce(updated_at, created_at) desc limit 200')
      .bind(org.id).all();
    return json({ ok: true, org: { id: org.id, name: org.name }, events: (rows.results || []).map(feOut) }, 200, origin);
  }

  if (path === '/org/feed-events' && method === 'POST') {
    const g = orgGuard(true); if (g) return g;   // публиковать может админ организации, не ментор
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const title = str(body.title, 70).trim();
    const category = str(body.category, 40).trim();
    if (!title) return json({ ok: false, error: 'Укажите название' }, 400, origin);
    if (!FE_CATS.includes(category)) return json({ ok: false, error: 'Выберите категорию из списка' }, 400, origin);
    const status = ['draft', 'published'].includes(str(body.status, 20)) ? str(body.status, 20) : 'draft';
    const id = uid('fe');
    await db.prepare('insert into feed_events (id,title,category,sub_tags,short_pitch,description,format,location,eligibility_grade,eligibility_notes,cost,price_details,deadline,event_dates,benefits,prestige_tier,apply_url,cover_image,status,extra_details,organizer,priority,views,applicants,created_by,created_at,updated_at,org_id) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, title, category, JSON.stringify(feTags(body.subTags)), str(body.shortPitch, 140),
        str(body.description, 4000), str(body.format, 20), str(body.location, 120),
        str(body.eligibilityGrade, 60), str(body.eligibilityNotes, 300), str(body.cost, 20),
        str(body.priceDetails, 120), str(body.deadline, 40), str(body.eventDates, 60),
        str(body.benefits, 300), str(body.prestigeTier, 20), str(body.applyUrl, 400),
        str(body.coverImage, 400), status, str(body.extraDetails, 600), org.name,
        0, 0, 0, me.id, nowISO(), nowISO(), org.id).run();
    await audit(env, me.id, 'org.feedevent.add', id, title);
    return json({ ok: true, id }, 201, origin);
  }

  m = path.match(/^\/org\/feed-events\/([^/]+)(\/promote)?$/);
  if (m) {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    const row = await db.prepare('select * from feed_events where id=?').bind(m[1]).first();
    if (!row || !org || row.org_id !== org.id) return json({ ok: false, error: 'Пост не найден' }, 404, origin);

    if (m[2] && method === 'POST') {
      if (!isOrgAdmin()) return json({ ok: false, error: 'Продвигать может админ организации' }, 403, origin);
      const days = Math.min(30, Math.max(1, Number(body.days) || 7));
      const until = new Date(Date.now() + days * 86400000).toISOString();
      await db.prepare('update feed_events set priority=?, pinned_until=?, promo_days=?, updated_at=? where id=?')
        .bind(Math.max(100, row.priority || 0), until, days, nowISO(), m[1]).run();
      await audit(env, me.id, 'org.feedevent.promote', m[1], row.title + ' · ' + days + ' дн.');
      return json({ ok: true, priority: Math.max(100, row.priority || 0), pinnedUntil: until, days, free: true }, 200, origin);
    }
    if (method === 'PATCH') {
      if (!isOrgAdmin()) return json({ ok: false, error: 'Менять пост может админ организации' }, 403, origin);
      const F = {
        title: [str(body.title, 70).trim(), 'title'], category: [str(body.category, 40), 'category'],
        shortPitch: [str(body.shortPitch, 140), 'short_pitch'], description: [str(body.description, 4000), 'description'],
        format: [str(body.format, 20), 'format'], location: [str(body.location, 120), 'location'],
        eligibilityGrade: [str(body.eligibilityGrade, 60), 'eligibility_grade'],
        cost: [str(body.cost, 20), 'cost'], deadline: [str(body.deadline, 40), 'deadline'],
        applyUrl: [str(body.applyUrl, 400), 'apply_url'], status: [str(body.status, 20), 'status'],
        organizer: [str(body.organizer, 120) || org.name, 'organizer']
      };
      for (const key of Object.keys(F)) {
        if (body[key] === undefined) continue;
        if (key === 'title' && !F.title[0]) return json({ ok: false, error: 'Укажите название' }, 400, origin);
        if (key === 'category' && !FE_CATS.includes(F.category[0])) return json({ ok: false, error: 'Категория из списка' }, 400, origin);
        await db.prepare('update feed_events set ' + F[key][1] + '=?, updated_at=? where id=?')
          .bind(F[key][0], nowISO(), m[1]).run();
      }
      if (body.subTags !== undefined) {
        await db.prepare('update feed_events set sub_tags=?, updated_at=? where id=?')
          .bind(JSON.stringify(feTags(body.subTags)), nowISO(), m[1]).run();
      }
      await audit(env, me.id, 'org.feedevent.edit', m[1], row.title);
      return json({ ok: true }, 200, origin);
    }
    if (method === 'DELETE') {
      if (!isOrgAdmin()) return json({ ok: false, error: 'Удалять пост может админ организации' }, 403, origin);
      await db.prepare('delete from feed_events where id=?').bind(m[1]).run();
      await audit(env, me.id, 'org.feedevent.del', m[1], row.title);
      return json({ ok: true }, 200, origin);
    }
  }

  /* ═══════════════ v1.32.0 — аналитика, продвижение, таргет-уведомления ═══════════════ */

  if (path === '/org/analytics' && method === 'GET') {
    const g = orgGuard(false); if (g) return g;
    const org = await myOrgRow();
    if (!org) return json({ ok: false, error: 'Организация не найдена' }, 400, origin);
    const rows = await db.prepare('select * from feed_events where org_id=? order by coalesce(updated_at,created_at) desc limit 100')
      .bind(org.id).all();
    const list = rows.results || [];
    const students = await db.prepare("select id, skills, interests, grade from users where role='student' limit 2000").all();
    const srows = students.results || [];
    const total = srows.length || 1;
    const events = list.map((r) => {
      const tags = (function () { try { return JSON.parse(r.sub_tags || '[]'); } catch (e) { return []; } })().map((t) => String(t).toLowerCase());
      let audience = 0;
      srows.forEach((s) => {
        let own = [];
        try { own = JSON.parse(s.skills || '[]').concat(JSON.parse(s.interests || '[]')); } catch (e) { own = []; }
        const hit = own.some((t) => tags.some((x) => x && (String(t).toLowerCase().includes(x) || x.includes(String(t).toLowerCase()))));
        if (hit) audience += 1;
      });
      const views = r.views || 0;
      const applicants = r.applicants || 0;
      return {
        id: r.id, title: r.title, status: r.status, views, applicants,
        saved: 0, priority: r.priority || 0, pinnedUntil: r.pinned_until || '',
        audience, audiencePct: Math.round((100 * audience) / total),
        applyRate: views ? Math.round((1000 * applicants) / views) / 10 : 0,
        /* цена «за ЦА»: базовая ставка 16 ₸ за контакт, минимум 2 000 ₸ */
        pricePerContact: 16,
        price: Math.max(2000, Math.round((audience * 16) / 100) * 100)
      };
    });
    return json({
      ok: true, org: { id: org.id, name: org.name, plan: org.plan || 'agency' },
      totals: {
        posts: events.length, published: events.filter((e) => e.status === 'published').length,
        views: events.reduce((s, e) => s + e.views, 0),
        applicants: events.reduce((s, e) => s + e.applicants, 0),
        audienceSum: events.reduce((s, e) => s + e.audience, 0),
        students: srows.length,
        freeUntil: 'бета — продвижение бесплатное'
      },
      events
    }, 200, origin);
  }

  m = path.match(/^\/feed-events\/([^/]+)\/view$/);
  if (m && method === 'POST') {
    /* v1.95: один человек за день — один просмотр; сотрудники агентств в счётчик не идут */
    let fresh = !me;
    if (me && !isStaffUser(me)) {
      const hit = await db.prepare("insert or ignore into feed_hits (event_id, user_id, kind, day) values (?,?,'view',?)").bind(m[1], me.id, nowISO().slice(0, 10)).run();
      fresh = !!(hit && hit.meta && hit.meta.changes);
    }
    if (fresh) await db.prepare('update feed_events set views=coalesce(views,0)+1 where id=?').bind(m[1]).run();
    return json({ ok: true }, 200, origin);
  }

  /* таргет-рассылка: считаем заинтересованных по тегам профиля и кладём уведомления */
  m = path.match(/^\/feed-events\/([^/]+)\/notify$/);
  if (m && method === 'POST') {
    if (!me || !isOrgAdmin()) return json({ ok: false, error: 'Нужны права организации' }, 403, origin);
    const ev = await db.prepare('select * from feed_events where id=?').bind(m[1]).first();
    if (!ev) return json({ ok: false, error: 'Мероприятие не найдено' }, 404, origin);
    if (me.role !== 'root' && me.role !== 'admin' && ev.org_id && ev.org_id !== me.orgId) {
      return json({ ok: false, error: 'Чужое мероприятие' }, 403, origin);
    }
    let tags = [];
    try { tags = JSON.parse(ev.sub_tags || '[]').map((t) => String(t).toLowerCase()); } catch (e) { tags = []; }
    const dryRun = !!body.dryRun;
    const users = await db.prepare("select id, name, skills, interests from users where role='student' and coalesce(blocked,0)=0 limit 3000").all();
    const targets = (users.results || []).filter((u) => {
      let own = [];
      try { own = JSON.parse(u.skills || '[]').concat(JSON.parse(u.interests || '[]')); } catch (e) { own = []; }
      if (!tags.length) return true;
      return own.some((t) => tags.some((x) => x && (String(t).toLowerCase().includes(x) || x.includes(String(t).toLowerCase()))));
    });
    if (!dryRun) {
      const link = '#/event/' + ev.id;
      const title = ev.title;
      const bodyText = (ev.organizer ? ev.organizer + ' проводит: ' : '') + (ev.short_pitch || 'новое мероприятие по твоим интересам');
      for (const u of targets.slice(0, 300)) {
        await db.prepare('insert into notifications (id,user_id,kind,title,body,link,read,created_at) values (?,?,?,?,?,?,0,?)')
          .bind(uid('nt'), u.id, 'event', str(title, 120), str(bodyText, 200), link, nowISO()).run();
      }
      await audit(env, me.id, 'feed.notify', ev.id, targets.length + ' адресатов');
    }
    return json({ ok: true, dryRun, audience: targets.length, samples: targets.slice(0, 5).map((u) => u.name) }, 200, origin);
  }

  if (path === '/me/notifications' && method === 'GET') {
    if (!me) return notAuth();
    const rows = await db.prepare('select * from notifications where user_id=? order by created_at desc limit 50')
      .bind(me.id).all();
    const list = rows.results || [];
    return json({
      ok: true, unread: list.filter((n) => !n.read).length,
      items: list.map((n) => ({ id: n.id, kind: n.kind, title: n.title, body: n.body, link: n.link, read: !!n.read, createdAt: n.created_at }))
    }, 200, origin);
  }

  if (path === '/me/notifications' && method === 'DELETE') {
    if (!me) return notAuth();
    if (body.id) await db.prepare('delete from notifications where id=? and user_id=?').bind(String(body.id), me.id).run();
    else await db.prepare('delete from notifications where user_id=?').bind(me.id).run();
    return json({ ok: true }, 200, origin);
  }

  if (path === '/me/notifications/read' && method === 'POST') {
    if (!me) return notAuth();
    if (body.id) await db.prepare('update notifications set read=1 where id=? and user_id=?').bind(String(body.id), me.id).run();
    else await db.prepare('update notifications set read=1 where user_id=?').bind(me.id).run();
    return json({ ok: true }, 200, origin);
  }


  return json({ ok: false, error: 'Неизвестный эндпоинт', path }, 404, origin);
}

/* ───────────────────────── воркер ───────────────────────── */

export default {
  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    /* каждые 10 минут — напоминания роадмапа; утренняя сводка по слотам — только по своему крону */
    if (event && event.cron === '0 3 * * *') ctx.waitUntil(pushDigest(env, {}));
    else {
      ctx.waitUntil(ensureReady(env).then(() => planReminders(env)).catch(() => {}));
      ctx.waitUntil(ensureReady(env).then(() => dailyDigest(env)).catch(() => {}));
      /* v1.60: каждые 10 минут — 2 Telegram-канала (полный круг ≈ час) */
      ctx.waitUntil(ensureReady(env).then(() => tgImport(env, { sources: 2, ai: 6, parallel: 3 }))
        .then(() => tgBackfill(env, { sources: 2, ai: 9, parallel: 3 })).catch(() => {}));
      /* v1.63: 3 официальные страницы программ за прогон, каждая — раз в 14 дней */
      ctx.waitUntil(ensureReady(env).then(() => webCheck(env, { n: 3 })).catch(() => {}));
      /* v1.64: 4 события Astana Hub и региональных хабов за прогон */
      ctx.waitUntil(ensureReady(env).then(() => hubImport(env, { n: 4 })).catch(() => {}));
      /* v1.67: склейка дублей и обложки для карточек без картинки */
      ctx.waitUntil(ensureReady(env).then(() => feMergeDups(env)).then(() => env.DB.prepare('delete from feed_hits where day < ?').bind(new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)).run().catch(() => {})).then(() => feGenericCovers(env)).then(() => feOfficialFix(env, 3)).then(() => feLinkCheck(env, 3)).then(() => feCoverFill(env, 3)).catch(() => {}));
    }
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = env.ALLOW_ORIGIN || '*';

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS(origin) });

    /* Служебные адреса отвечают только по ключу: без него — обычное «не найдено». */
    if (url.pathname === '/' || url.pathname === '' || url.pathname === '/health' || url.pathname === '/ping') {
      if (!keyOk(url)) return noKey(origin);
      if (!env.DB) return json({ ok: false, error: 'База не подключена' }, 503, origin);
      const db = env.DB;
      const [e, u, a, k] = await Promise.all([
        db.prepare('select count(*) as c from feed_events').first(),
        db.prepare('select count(*) as c from users').first(),
        db.prepare('select count(*) as c from ai_keys where enabled=1').first(),
        db.prepare('select count(*) as c from ai_prompts').first()
      ]);
      return json({
        ok: true, service: 'student-hub-api', build: BUILD, db: true,
        events: e ? e.c : 0, users: u ? u.c : 0, aiKeys: a ? a.c : 0, prompts: k ? k.c : 0
      }, 200, origin);
    }

    if ((url.pathname === '/ai' || url.pathname === '/api/ai') && request.method === 'POST') {
      if (!env.DB) return json({ ok: false, error: 'База не подключена' }, 503, origin);
      await ensureReady(env);
      const me = await currentUser(request, env);
      if (!me) return json({ ok: false, error: 'Нужен вход' }, 401, origin);

      const body = await request.json().catch(() => ({}));
      // только ключ шаблона из своего списка: сырой prompt и выбор модели клиентом не принимаются
      const { promptKey, vars } = body;
      const key = String(promptKey || '');
      if (!AI_PROMPT_KEYS.includes(key)) {
        return json({ ok: false, error: 'Неизвестный шаблон запроса к ИИ' }, 400, origin);
      }
      if (AI_ADMIN_ONLY_KEYS.includes(key) && me.role !== 'admin' && me.role !== 'root') {
        return json({ ok: false, error: 'Нет доступа' }, 403, origin);
      }
      /* v1.91: без согласия на передачу в Gemini — 200 + ok:false, клиент считает сам на устройстве */
      if (!AI_ADMIN_ONLY_KEYS.includes(key) && !consentOf(me).ai) {
        return json({ ok: false, error: 'ai_consent', message: 'ИИ выключен: нет согласия на передачу текста в Google Gemini' }, 200, origin);
      }
      const row = await env.DB.prepare('select * from ai_prompts where key=?').bind(key).first();
      if (!row) return json({ ok: false, error: 'Промт не найден' }, 404, origin);
      const v = vars && typeof vars === 'object' ? vars : {};
      const text = String(row.template).replace(/\{\{\s*([\w.]+)\s*\}\}/g, (all, name) => {
        const val = v[name];
        if (typeof val === 'undefined' || val === null) return '';
        return (typeof val === 'object' ? JSON.stringify(val) : String(val)).slice(0, AI_VAR_MAX);
      });
      const usedKey = row.key;
      if (!text.trim()) return json({ ok: false, error: 'Пустой запрос к ИИ' }, 400, origin);
      if (text.length > 6000) return json({ ok: false, error: 'Слишком длинный запрос' }, 413, origin);
      if (!(await aiQuotaTake(env, me.id))) return aiLimitResponse(origin);

      try {
        const out = await callGemini(env, text);
        return json({ ok: true, text: out.text, key: out.key, model: out.model, provider: 'gemini', promptKey: usedKey }, 200, origin);
      } catch (e) {
        // 200 + ok:false — штатная ситуация: клиент уходит в локальный расчёт
        return json({ ok: false, error: String(e.message || e), raw: String(e.raw || '').slice(0, 2000) }, 200, origin);
      }
    }

    if (url.pathname.startsWith('/api')) {
      if (!env.DB) {
        return json({
          ok: false, error: 'База не подключена',
          hint: 'Settings → Bindings → Add binding → D1 database, имя DB (не Variable!)'
        }, 503, origin);
      }
      try {
        return await api(request, env, url, origin, ctx);
      } catch (e) {
        // стек — только в логи воркера, клиенту не отдаём (раскрывает внутренности)
        console.error('api error', e && e.stack ? e.stack : e);
        return json({ ok: false, error: String(e.message || e) }, 500, origin);
      }
    }

    return json({ error: 'not found' }, 404, origin);
  }
};
