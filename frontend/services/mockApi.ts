import type { Article, Community, LeaderboardEntry, RegisterInput, User } from "../types";

const STORAGE_PREFIX = "new-north:mock:v17:";
const SESSION_KEY = `${STORAGE_PREFIX}session`;

const USER_FIELDS: readonly (keyof User)[] = [
	"id",
	"telegramHandle",
	"nickname",
	"fullName",
	"avatarUrl",
	"bannerUrl",
	"country",
	"city",
	"bio",
	"occupation",
	"company",
	"aboutClub",
	"clubOffers",
	"githubUrl",
	"roles",
	"hobbies",
	"links",
	"showTelegram",
	"joinedAt",
];
const ARTICLE_FIELDS: readonly (keyof Article)[] = [
	"id",
	"authorId",
	"communityId",
	"audience",
	"status",
	"tag",
	"title",
	"preview",
	"content",
	"blocks",
	"createdAt",
	"updatedAt",
	"views",
	"commentsCount",
	"comments",
	"reactions",
	"bookmarksCount",
	"bookmarked",
];

function publicFields<T extends object>(value: T, fields: readonly (keyof T)[]): T {
	return Object.fromEntries(
		fields.filter((field) => field in value).map((field) => [field, value[field]]),
	) as T;
}

/** Upgrade the mock schema while retaining existing profiles, posts and sessions. */
function migrateStorage() {
	const marker = `${STORAGE_PREFIX}migrated`;
	if (localStorage.getItem(marker)) return;
	const legacyPrefix = "new-north:mock:v3:";
	const keys = Object.keys(localStorage).filter((key) => key.startsWith(legacyPrefix));
	for (const oldKey of keys) {
		const suffix = oldKey.slice(legacyPrefix.length);
		const newKey = `${STORAGE_PREFIX}${suffix}`;
		if (localStorage.getItem(newKey) !== null) continue;
		let value = localStorage.getItem(oldKey);
		if (value === null) continue;
		if (suffix === "users")
			value = JSON.stringify(
				(JSON.parse(value) as User[]).map((user) => publicFields(user, USER_FIELDS)),
			);
		if (suffix === "articles")
			value = JSON.stringify(
				(JSON.parse(value) as Article[]).map((article) => publicFields(article, ARTICLE_FIELDS)),
			);
		localStorage.setItem(newKey, value);
	}
	localStorage.setItem(marker, "1");
	for (const oldKey of keys) localStorage.removeItem(oldKey);
}

const seedUsers: User[] = [
	{
		id: "u1",
		telegramHandle: "admin_north",
		nickname: "admin_north",
		fullName: "Ayaan North",
		avatarUrl: "/mocks/avatar-ayaan.jpg",
		bannerUrl: "/mocks/cover-ayaan.jpg",
		country: "Россия",
		city: "Якутск",
		bio: "Основатель New-North. Люблю создавать продукты, писать код и ходить в походы по Якутии.",
		occupation: "Основатель продукта",
		company: "New-North",
		clubOffers: ["Открыт к общению", "Готов помочь советом", "Готов выпить кофе"],
		githubUrl: "https://github.com/ayaan-north",
		roles: ["Основатель", "Люблю кофе", "Северянин"],
		hobbies: ["Походы", "Шахматы", "Музыка"],
		links: ["https://new-north.ru"],
		joinedAt: "2025-01-01T00:00:00Z",
	},
	{
		id: "u2",
		telegramHandle: "lena_dev",
		nickname: "lena_dev",
		fullName: "Лена Петрова",
		avatarUrl: "/mocks/avatar-lena.jpg",
		bannerUrl: "/mocks/cover-lena.jpg",
		country: "Россия",
		city: "Якутск",
		bio: "Фронтенд и горы. Пишу о коде и путешествиях по Якутии.",
		occupation: "Frontend-разработчик",
		company: "Северная студия",
		clubOffers: ["Открыт к общению", "Хочу дружить", "Могу показать город"],
		githubUrl: "https://github.com/lena-dev",
		roles: ["Разработчик", "Люблю кофе"],
		hobbies: ["Походы", "Книги"],
		links: ["https://github.com/lena-dev"],
		joinedAt: "2025-01-02T00:00:00Z",
	},
	{
		id: "u3",
		telegramHandle: "sardaana_design",
		nickname: "sardaana_design",
		fullName: "Сардана Алексеева",
		avatarUrl: "/mocks/avatar-sardaana.jpg",
		bannerUrl: "/mocks/cover-sardaana.jpg",
		country: "Россия",
		city: "Москва",
		bio: "Продуктовый дизайнер. Исследую локальные сообщества и понятные цифровые сервисы.",
		occupation: "Продуктовый дизайнер",
		company: "Freelance",
		clubOffers: ["Готов помочь советом", "Готов выпить кофе", "Могу поменторить"],
		githubUrl: "https://github.com/sardaana-design",
		roles: ["Дизайнер", "Северянин"],
		hobbies: ["Музыка", "Фотография", "Путешествия"],
		links: ["https://sardaana.design"],
		joinedAt: "2025-01-06T00:00:00Z",
	},
	{
		id: "u4",
		telegramHandle: "aysen_dev",
		nickname: "aysen_dev",
		fullName: "Айсен Николаев",
		avatarUrl: "/mocks/avatar-ayaan.jpg",
		bannerUrl: "/mocks/cover-ayaan.jpg",
		country: "Россия",
		city: "Якутск",
		bio: "Backend-разработчик. Люблю Go, северные походы и настольные игры.",
		occupation: "Backend-разработчик",
		company: "Северный код",
		clubOffers: ["Могу поменторить", "Готов выпить кофе"],
		githubUrl: "https://github.com/aysen-dev",
		roles: ["Трудоголик", "Сова", "Linux"],
		hobbies: ["Пет-проекты", "Настолки", "Книги"],
		links: ["https://github.com/aysen-dev"],
		joinedAt: "2025-02-01T00:00:00Z",
	},
	{
		id: "u5",
		telegramHandle: "masha_pm",
		nickname: "masha_pm",
		fullName: "Мария Иванова",
		avatarUrl: "/mocks/avatar-lena.jpg",
		bannerUrl: "/mocks/cover-lena.jpg",
		country: "Россия",
		city: "Санкт-Петербург",
		bio: "Продуктовый менеджер в Drivee. Люблю путешествия и хороший кофе.",
		occupation: "Product manager",
		company: "Drivee",
		clubOffers: ["Могу показать город", "Открыт к общению"],
		roles: ["Оптимист", "Трудоголик", "Люблю людей"],
		hobbies: ["Путешествую", "Йога", "Музыка"],
		links: ["https://t.me/masha_pm"],
		joinedAt: "2025-02-10T00:00:00Z",
	},
	{
		id: "u6",
		telegramHandle: "alina_design",
		nickname: "alina_design",
		fullName: "Алина Ким",
		avatarUrl: "/mocks/avatar-sardaana.jpg",
		bannerUrl: "/mocks/cover-sardaana.jpg",
		country: "Казахстан",
		city: "Алматы",
		bio: "Продуктовый дизайнер и фотограф. Ищу ментора и новые коллаборации.",
		occupation: "Продуктовый дизайнер",
		company: "Freelance",
		clubOffers: ["Готов помочь советом", "Ищу ментора"],
		roles: ["Экспериментатор", "Кофе", "Сова"],
		hobbies: ["Фотографирую", "Аниме", "Танцы"],
		links: ["https://alina.design"],
		joinedAt: "2025-02-18T00:00:00Z",
	},
	{
		id: "u7",
		telegramHandle: "timur_go",
		nickname: "timur_go",
		fullName: "Тимур Соколов",
		avatarUrl: "/mocks/avatar-placeholder.jpg",
		bannerUrl: "/mocks/cover-placeholder.jpg",
		country: "Россия",
		city: "Москва",
		bio: "Go-разработчик в Яндексе. Пишу код, катаюсь на велосипеде и смотрю в космос.",
		occupation: "Go-разработчик",
		company: "Яндекс",
		clubOffers: ["Могу показать город", "Хочу дружить"],
		roles: ["Циник", "Пиво", "Linux"],
		hobbies: ["Велосипед", "Космос", "stonks"],
		links: ["https://github.com/timur-go"],
		joinedAt: "2025-03-02T00:00:00Z",
	},
	{
		id: "u8",
		telegramHandle: "sardana_art",
		nickname: "sardana_art",
		fullName: "Сардана Егорова",
		avatarUrl: "/mocks/avatar-sardaana.jpg",
		bannerUrl: "/mocks/cover-sardaana.jpg",
		country: "Россия",
		city: "Владивосток",
		bio: "Иллюстратор. Рисую Север, пью чай и пишу маленькие истории.",
		occupation: "Иллюстратор",
		company: "Студия «Восток»",
		clubOffers: ["Открыт к общению", "Готов выпить кофе"],
		roles: ["Люблю уединение", "Котики", "Чай"],
		hobbies: ["Пишу", "Фотографирую", "Книги"],
		links: ["https://t.me/sardana_art"],
		joinedAt: "2025-03-11T00:00:00Z",
	},
	{
		id: "u9",
		telegramHandle: "dmitry_dev",
		nickname: "dmitry_dev",
		fullName: "Дмитрий Ли",
		avatarUrl: "/mocks/avatar-ayaan.jpg",
		bannerUrl: "/mocks/cover-ayaan.jpg",
		country: "Германия",
		city: "Берлин",
		bio: "Frontend-разработчик на удалёнке. Учу языки и собираю гаджеты.",
		occupation: "Frontend-разработчик",
		company: "Remote",
		clubOffers: ["Ищу ментора", "Готов помочь советом"],
		roles: ["Пора валить", "Трудоголик", "Сова"],
		hobbies: ["Гаджеты", "Языки", "Велосипед"],
		links: ["https://github.com/dmitry-dev"],
		joinedAt: "2025-03-20T00:00:00Z",
	},
	{
		id: "u10",
		telegramHandle: "aiti_petrova",
		nickname: "aiti_petrova",
		fullName: "Айталина Петрова",
		avatarUrl: "/mocks/avatar-lena.jpg",
		bannerUrl: "/mocks/cover-lena.jpg",
		country: "США",
		city: "Нью-Йорк",
		bio: "Data analyst в Bloomberg. Бегаю по утрам и мечтаю вернуться на родину.",
		occupation: "Data Analyst",
		company: "Bloomberg",
		clubOffers: ["Открыт к общению", "Хочу дружить"],
		roles: ["Феминист*ка", "Люблю людей", "Здоровое питание"],
		hobbies: ["Бегаю", "Йога", "Путешествую"],
		links: ["https://www.linkedin.com/in/aiti-petrova/"],
		joinedAt: "2025-04-01T00:00:00Z",
	},
	{
		id: "u11",
		telegramHandle: "erkin_b",
		nickname: "erkin_b",
		fullName: "Эркин Беков",
		avatarUrl: "/mocks/avatar-placeholder.jpg",
		bannerUrl: "/mocks/cover-placeholder.jpg",
		country: "Турция",
		city: "Стамбул",
		bio: "Предприниматель, обжарщик кофе. Люблю яхты, машины и новые знакомства.",
		occupation: "Предприниматель",
		company: "Coffee Roasters",
		clubOffers: ["Могу показать город", "Могу поменторить"],
		roles: ["Свой бизнес", "Экспериментатор", "Кофе"],
		hobbies: ["Путешествую", "Автомобили", "Яхты"],
		links: ["https://t.me/erkin_b"],
		joinedAt: "2025-04-12T00:00:00Z",
	},
	{
		id: "u12",
		telegramHandle: "naryyaana",
		nickname: "naryyaana",
		fullName: "Нарыйаана Слепцова",
		avatarUrl: "/mocks/avatar-sardaana.jpg",
		bannerUrl: "/mocks/cover-sardaana.jpg",
		country: "Япония",
		city: "Токио",
		bio: "UX-исследователь в Rakuten. Люблю языки, танцы и разговоры о культуре.",
		occupation: "UX-исследователь",
		company: "Rakuten",
		clubOffers: ["Готов помочь советом", "Хочу дружить"],
		roles: ["Люблю уединение", "Люблю людей", "Веган"],
		hobbies: ["Языки", "Книги", "Танцы"],
		links: ["https://t.me/naryyaana"],
		joinedAt: "2025-04-25T00:00:00Z",
	},
];

const seedCommunities: Community[] = [
	{
		id: "c1",
		name: "Клуб New-North",
		aboutShort: "Новости платформы, идеи и знакомства без шума.",
		description: "Официальное сообщество платформы: новости, идеи и знакомства.",
		coverUrl: "/mocks/community-new-north.jpg",
		avatarUrl: "/home/community-new-north.svg",
		creatorId: "u1",
		adminIds: ["u1"],
		memberIds: ["u1", "u2", "u3"],
		blockedUserIds: [],
		createdAt: "2025-01-01T00:00:00Z",
	},
	{
		id: "c2",
		name: "Dev Якутия",
		aboutShort: "Митапы, код и pet-проекты для разработчиков региона.",
		description: "Разработчики, митапы и pet-проекты.",
		coverUrl: "/mocks/community-dev.jpg",
		avatarUrl: "/home/community-dev.svg",
		creatorId: "u1",
		adminIds: ["u1"],
		memberIds: ["u1", "u2"],
		blockedUserIds: [],
		createdAt: "2025-01-01T00:00:00Z",
	},
	{
		id: "c3",
		name: "Тихие истории",
		aboutShort: "Длинные тексты и размышления в спокойном темпе.",
		description: "Длинные тексты без суеты.",
		coverUrl: "/mocks/community-stories.jpg",
		avatarUrl: "/home/community-stories.svg",
		creatorId: "u2",
		adminIds: ["u2"],
		memberIds: ["u2", "u3"],
		blockedUserIds: [],
		createdAt: "2025-01-02T00:00:00Z",
	},
	{
		id: "c4",
		name: "Спорт и активный отдых",
		aboutShort: "Бег, походы, велосипед и всё, что заряжает энергией.",
		description: "Сообщество для тех, кто любит двигаться и пробовать новое.",
		coverUrl: "/mocks/community-placeholder.jpg",
		avatarUrl: "/mocks/community-placeholder.jpg",
		creatorId: "u5",
		adminIds: ["u5", "u8"],
		memberIds: ["u5", "u8", "u10", "u1"],
		blockedUserIds: [],
		createdAt: "2025-01-03T00:00:00Z",
	},
	{
		id: "c5",
		name: "Кино и разговоры",
		aboutShort: "Обсуждаем фильмы, сериалы и то, что осталось после просмотра.",
		description: "Клуб для тех, кто любит смотреть кино и обсуждать его без спешки.",
		coverUrl: "/mocks/community-placeholder.jpg",
		avatarUrl: "/mocks/community-placeholder.jpg",
		creatorId: "u7",
		adminIds: ["u7"],
		memberIds: ["u7", "u9", "u11"],
		blockedUserIds: [],
		createdAt: "2025-01-04T00:00:00Z",
	},
];

const seedNow = Date.now();
const secondsAgo = (seconds: number) => new Date(seedNow - seconds * 1000).toISOString();
const minutesAgo = (minutes: number) => new Date(seedNow - minutes * 60_000).toISOString();

const seedArticles: Article[] = [
	{
		id: "a1",
		authorId: "u1",
		communityId: "c1",
		audience: "public",
		title: "Почему я начал New-North",
		preview: "Хотелось создать спокойное место для глубоких мыслей и настоящих знакомств...",
		content: "Legacy content",
		blocks: [
			{ id: "b1", type: "h1", content: "Начало" },
			{
				id: "b2",
				type: "paragraph",
				content:
					"Нам нужно место для глубоких мыслей, полезного опыта и настоящих связей. В соцсетях мы всё чаще скользим по поверхности: короткие реакции, громкие заголовки и бесконечная лента, в которой почти не остаётся места для вдумчивого разговора и историй о том, как всё устроено на самом деле. Хотелось собрать площадку, где можно остановиться и рассказать свою историю целиком.",
			},
			{ id: "b3", type: "h2", content: "Миссия" },
			{
				id: "b4",
				type: "paragraph",
				content:
					"Вдохновлять молодых людей Якутии, делиться знаниями и находить своих. Здесь можно вести личный журнал, писать длинные статьи и короткие заметки, объединяться в сообщества по интересам и знакомиться с теми, кто живёт рядом или делает похожие проекты. New-North — это не про погоню за охватами, а про доверие, глубину и человеческие связи.",
			},
		],
		createdAt: "2025-01-03T00:00:00Z",
		views: 120,
		commentsCount: 1,
		comments: [
			{
				id: "comment-1",
				authorId: "u2",
				text: "Рада быть частью этого сообщества!",
				createdAt: "2025-01-03T00:00:01Z",
				voterIds: ["u1", "u3"],
			},
			{
				id: "comment-2",
				authorId: "u3",
				text: "Очень близко к тому, зачем я сюда пришла. Спасибо за честный текст!",
				createdAt: "2025-01-03T00:05:00Z",
				parentId: "comment-1",
				voterIds: ["u1"],
			},
		],
		reactions: [
			{ emoji: "❤️", userId: "u2" },
			{ emoji: "👍", userId: "u3" },
		],
	},
	{
		id: "a2",
		authorId: "u1",
		audience: "public",
		title: "Как мы собираем ленту без шума",
		preview: "Несколько принципов, по которым строится New-North...",
		content: "Legacy content",
		blocks: [
			{ id: "a2b1", type: "h1", content: "Спокойная лента" },
			{
				id: "a2b2",
				type: "paragraph",
				content:
					"Убираем лишнее и оставляем место для смысла. В New-North нет бесконечных рекомендаций, которые пытаются угадать, что удержит внимание любой ценой: главная страница показывает публикации людей и сообществ, на которые вы подписаны, в понятном порядке. Мы не прячем авторов за алгоритмом и не превращаем чтение в соревнование за клики.\n\nУ каждой публикации есть формат: короткая заметка для быстрой мысли и длинный пост для истории или разбора. Так лента остаётся живой, но не превращается в шумный поток однотипных сообщений, а читатель сам выбирает, что открыть и на чём остановиться.",
			},
		],
		createdAt: "2025-01-04T00:00:00Z",
		views: 45,
		commentsCount: 0,
		comments: [],
		reactions: [],
	},
	{
		id: "a3",
		authorId: "u2",
		communityId: "c2",
		audience: "public",
		title: "Первый митап во дворе коворкинга",
		preview: "Короткий отчёт о встрече Dev Якутия...",
		content: "Legacy content",
		blocks: [
			{
				id: "a3b1",
				type: "paragraph",
				content:
					"Собрались обсудить React и обменялись контактами. Рассказали, кто какие проекты ведёт сейчас, какие инструменты использует в работе и что хочется попробовать в ближайшее время. Получился спокойный разговор без презентаций и громких обещаний — просто люди, которым интересно делать продукты вместе.\n\nДоговорились встречаться раз в пару недель и по очереди делиться опытом: один показывает, как устроен проект, остальные задают вопросы и предлагают идеи. Если хотите присоединиться к следующей встрече, напишите в комментариях или вступите в сообщество «Dev Якутия».",
			},
		],
		createdAt: "2025-01-05T00:00:00Z",
		views: 28,
		commentsCount: 0,
		comments: [],
		reactions: [{ emoji: "🔥", userId: "u1" }],
	},
	{
		id: "a4",
		authorId: "u1",
		audience: "public",
		title: "Пять мест в Якутске, где хорошо работается",
		preview: "Кофейни, библиотеки и коворкинги, проверенные на себе.",
		content: "Legacy content",
		blocks: [
			{ id: "a4b1", type: "h1", content: "Где работать" },
			{
				id: "a4b2",
				type: "paragraph",
				content:
					"Делюсь местами, где есть розетки, тишина и хороший кофе. Кофейни в центре удобны для коротких встреч и спокойной работы утром, пока не начался основной поток гостей; в библиотеке можно найти тихий уголок для длинного текста и никого не отвлекать.\n\nКоворкинги хороши, когда нужна стабильная связь и возможность созвониться в переговорной. Главное — заранее проверить, где действительно есть свободные места, и не забывать делать перерывы: даже в самом уютном месте голова устаёт примерно через час-полтора.",
			},
		],
		createdAt: "2025-01-06T00:00:00Z",
		views: 64,
		commentsCount: 0,
	},
	{
		id: "a5",
		authorId: "u2",
		audience: "public",
		title: "Как я перешла на TypeScript и не пожалела",
		preview: "Небольшая история о миграции проекта без остановки разработки.",
		content: "Legacy content",
		blocks: [
			{
				id: "a5b1",
				type: "paragraph",
				content:
					"Начала с strict mode на новых файлах и постепенно расширяла границы. Самым полезным оказалось не переписывать всё сразу, а договориться с командой о правиле: любой новый код пишем только с типами, а старые модули трогаем тогда, когда всё равно открываем их по задаче.\n\nЧерез пару месяцев большая часть ошибок стала ловиться ещё до запуска, а подсказки в редакторе начали экономить время на чтении чужого кода. Конечно, пришлось привыкать к дженерикам и аккуратно описывать внешние данные, зато уверенности в том, что проект не развалится после очередного рефакторинга, стало заметно больше.",
			},
		],
		createdAt: "2025-01-07T00:00:00Z",
		views: 91,
		commentsCount: 0,
	},
	{
		id: "a6",
		authorId: "u1",
		communityId: "c1",
		audience: "public",
		title: "Итоги первого месяца New-North",
		preview: "Что получилось, что нет и куда двигаемся дальше.",
		content: "Legacy content",
		blocks: [
			{ id: "a6b1", type: "h1", content: "Первый месяц" },
			{
				id: "a6b2",
				type: "paragraph",
				content:
					"Спасибо всем, кто присоединился и помог сделать платформу теплее. За месяц мы собрали первые истории, обсудили идеи в комментариях, провели несколько встреч в сообществах и поняли, что людям действительно важно место, где можно писать без спешки и без лишнего шума.\n\nЧто не получилось: не всё сразу было удобно в редакторе, часть текстов оказалась слишком короткой для полноценной статьи, а некоторые разделы ещё ждут своей очереди. Зато мы точно знаем, куда двигаться дальше: улучшать форматы публикаций, делать сообщества полезнее и бережно относиться к вниманию читателей.",
			},
		],
		createdAt: "2025-01-08T00:00:00Z",
		views: 137,
		commentsCount: 0,
	},
	{
		id: "a7",
		authorId: "u2",
		communityId: "c3",
		audience: "public",
		title: "Тихий вечер в Ленских столбах",
		preview: "Небольшая заметка о поездке без спешки.",
		content: "Legacy content",
		blocks: [
			{
				id: "a7b1",
				type: "paragraph",
				content:
					"Иногда лучшее, что можно сделать, — выключить телефон и посмотреть на реку. Мы приехали к столбам ближе к вечеру, когда туристов почти не осталось, и успели встретить закат на смотровой площадке. Ветер стих, вода стала тёмной и спокойной, и было слышно только, как шумят листья.\n\nОбратно возвращались уже в сумерках. По дороге обсуждали, что такие поездки не требуют долгой подготовки: достаточно свободного вечера, тёплой куртки и желания немного выйти из привычного ритма. Главное — не гнаться за количеством фотографий, а просто побыть рядом.",
			},
		],
		createdAt: "2025-01-09T00:00:00Z",
		views: 72,
		commentsCount: 0,
	},
	{
		id: "a8",
		authorId: "u1",
		communityId: "c2",
		audience: "public",
		title: "React 19: что реально изменилось",
		preview: "Короткий разбор изменений, которые заметит обычный разработчик.",
		content: "Legacy content",
		blocks: [
			{ id: "a8b1", type: "h2", content: "Формы и действия" },
			{
				id: "a8b2",
				type: "paragraph",
				content:
					"Экшены и useActionState заметно упрощают обработку форм. Вместо ручной связки из нескольких состояний и обработчиков можно описать действие как функцию, а React сам позаботится о переходах, ошибках и обновлении данных после отправки.\n\nЕщё одна полезная вещь — хук useOptimistic, который позволяет сразу показать пользователю результат действия и аккуратно откатить его, если запрос не прошёл. В реальных проектах это особенно заметно в мелочах: кнопки перестают «залипать», а интерфейс реагирует быстрее.",
			},
		],
		createdAt: "2025-01-10T00:00:00Z",
		views: 158,
		commentsCount: 0,
	},
	{
		id: "a9",
		authorId: "u2",
		audience: "public",
		title: "Мой список книг на зиму",
		preview: "Пять книг, которые хочу прочитать до весны.",
		content: "Legacy content",
		blocks: [
			{
				id: "a9b1",
				type: "paragraph",
				content:
					"В списке есть и техническая литература, и художественная проза. Из технического хочу наконец дочитать книгу о проектировании данных и вернуться к заметкам про архитектуру фронтенда: там много примеров, которые можно применить в рабочих проектах.\n\nИз художественного — несколько северных историй и сборник рассказов о людях, которые живут далеко от больших городов. Зимой особенно приятно читать медленно, с чашкой чая, когда за окном темнеет уже к вечеру. Если у вас есть любимые книги для долгих зимних вечеров, делитесь в комментариях.",
			},
		],
		createdAt: "2025-01-11T00:00:00Z",
		views: 43,
		commentsCount: 0,
	},
	{
		id: "a10",
		authorId: "u1",
		communityId: "c1",
		audience: "public",
		title: "Как мы модерируем сообщество",
		preview: "Несколько правил, которые помогают сохранять спокойную атмосферу.",
		content: "Legacy content",
		blocks: [
			{
				id: "a10b1",
				type: "paragraph",
				content:
					"Главный принцип — уважение к человеку, а не к должности или статусу. Мы стараемся не удалять сообщения без причины и всегда объясняем решение, если оно кажется спорным. Модератор здесь не судья, а человек, который помогает разговору оставаться конструктивным.\n\nСпам, агрессия и личные оскорбления не приветствуются: для них есть блокировка. При этом мы понимаем, что у участников могут быть разные мнения, и не требуем соглашаться друг с другом. Важно лишь, чтобы спор шёл по существу, а не переходил на личности.",
			},
		],
		createdAt: "2025-01-12T00:00:00Z",
		views: 88,
		commentsCount: 0,
	},
	{
		id: "a11",
		authorId: "u2",
		communityId: "c3",
		audience: "public",
		title: "Зачем писать длинные тексты",
		preview: "Мысли о медленном чтении и внимании к деталям.",
		content: "Legacy content",
		blocks: [
			{
				id: "a11b1",
				type: "paragraph",
				content:
					"Короткие посты отвечают на вопрос «что», длинные — на вопрос «почему». Когда мы пишем длинный текст, то вынуждены подумать о структуре, найти примеры и объяснить свою мысль так, чтобы она была понятна другому человеку. Это помогает лучше разобраться в теме самому.\n\nКроме того, длинный пост живёт дольше: к нему возвращаются через недели, его сохраняют и перечитывают. Короткие заметки хороши для сиюминутных наблюдений, но опыт и знания удобнее передавать историями — с началом, контекстом и выводами.",
			},
		],
		createdAt: "2025-01-13T00:00:00Z",
		views: 56,
		commentsCount: 0,
	},
	{
		id: "a12",
		authorId: "u1",
		communityId: "c2",
		audience: "public",
		title: "Деплой без боли: Docker Compose",
		preview: "Как собрать фронтенд, бэкенд и базу одной командой.",
		content: "Legacy content",
		blocks: [
			{
				id: "a12b1",
				type: "paragraph",
				content:
					"Compose удобен для небольших проектов, пока не нужна сложная оркестрация. Один файл описывает базу данных, бэкенд и фронтенд, а поднятие всего окружения сводится к одной команде. Новому человеку в команде не приходится полдня выяснять, какие версии и переменные окружения ему нужны.\n\nСовет: держите конфигурацию рядом с кодом, используйте отдельные файлы для локальной разработки и продакшена и не храните секреты в репозитории. Для небольших сервисов этого обычно достаточно, а когда проект вырастет, всегда можно перейти к более серьёзным инструментам.",
			},
		],
		createdAt: "2025-01-14T00:00:00Z",
		views: 112,
		commentsCount: 0,
	},
	{
		id: "a13",
		authorId: "u2",
		communityId: "c1",
		audience: "public",
		title: "Что я поняла после десяти митапов",
		preview: "Наблюдения о людях, подготовке и случайных знакомствах.",
		content: "Legacy content",
		blocks: [
			{
				id: "a13b1",
				type: "paragraph",
				content:
					"Лучшие разговоры часто начинаются после официальной части. Когда доклады заканчиваются и все идут пить чай, находится время познакомиться поближе, спросить о деталях и обсудить идеи, которые не поместились в презентацию. Поэтому мы стараемся оставлять время на свободное общение.\n\nЕщё один вывод: не нужно делать встречу идеальной. Достаточно понятной программы, пары интересных людей и честного разговора о том, что получилось, а что нет. Люди приходят за живым контактом, и именно он запоминается лучше всего.",
			},
		],
		createdAt: "2025-01-15T00:00:00Z",
		views: 76,
		commentsCount: 0,
	},
	{
		id: "a14",
		authorId: "u1",
		communityId: "c1",
		audience: "community_only",
		title: "Черновик плана развития клуба",
		preview: "Внутренний документ для участников клуба New-North.",
		content: "Legacy content",
		blocks: [
			{
				id: "a14b1",
				type: "paragraph",
				content:
					"Обсудим идеи на следующей встрече, черновик пока сырой. Хочется добавить регулярные рубрики с опытом участников, проводить короткие онлайн-созвоны между офлайн-встречами и собрать список полезных материалов, к которым можно возвращаться.\n\nЕщё думаем про то, как поддерживать новичков: сделать понятное приветствие, подсказать, с чего начать, и помочь найти первых собеседников. Если у вас есть мысли или вы готовы взять на себя часть организационных задач, напишите в комментариях.",
			},
		],
		createdAt: "2025-01-16T00:00:00Z",
		views: 12,
		commentsCount: 0,
	},
	{
		id: "a15",
		authorId: "u2",
		communityId: "c2",
		audience: "community_only",
		title: "Внутренний созвон Dev Якутии",
		preview: "Заметки для участников сообщества после встречи.",
		content: "Legacy content",
		blocks: [
			{
				id: "a15b1",
				type: "paragraph",
				content:
					"Собрали список тем на следующий митап — подробности внутри. В шорт-лист попали разговор о фронтенде без лишней сложности, практические заметки о деплое небольших проектов и обсуждение того, как искать первых пользователей для своих продуктов.\n\nТакже решили, что у каждой встречи будет короткий итоговый пост с ссылками и контактами авторов, чтобы те, кто не смог прийти, могли догнать материал. Дату и место подтвердим в начале недели — следите за обновлениями в сообществе.",
			},
		],
		createdAt: "2025-01-17T00:00:00Z",
		views: 9,
		commentsCount: 0,
	},
	{
		id: "a16",
		authorId: "u1",
		audience: "public",
		title: "",
		preview: "Только вернулся с набережной Якутска — вечером река как зеркало...",
		content: "See blocks",
		blocks: [
			{
				id: "a16b1",
				type: "paragraph",
				content:
					"Только вернулся с набережной Якутска — вечером река как зеркало. Люблю этот город.",
			},
		],
		createdAt: secondsAgo(40),
		views: 14,
		commentsCount: 0,
		reactions: [{ emoji: "❤️", userId: "u2" }],
	},
	{
		id: "a17",
		authorId: "u2",
		audience: "public",
		title: "",
		preview: "Проверила новый редактор: короткие посты пишутся в одно поле...",
		content: "See blocks",
		blocks: [
			{
				id: "a17b1",
				type: "paragraph",
				content:
					"Проверила новый редактор: короткие посты пишутся в одно поле, без заголовка. Наконец-то как в любимом Twitter, только по-северному спокойно.",
			},
		],
		createdAt: minutesAgo(8),
		views: 23,
		commentsCount: 1,
		comments: [
			{
				id: "comment-a17-1",
				authorId: "u3",
				text: "Одно поле — то, что нужно!",
				createdAt: minutesAgo(5),
				voterIds: ["u1"],
			},
		],
		reactions: [
			{ emoji: "🔥", userId: "u1" },
			{ emoji: "👍", userId: "u3" },
		],
	},
	{
		id: "a18",
		authorId: "u3",
		audience: "public",
		title: "Что посмотреть в Якутске за один день",
		preview: "Маршрут для гостей города: набережная, старый город и Ленские столбы...",
		content: "See blocks",
		blocks: [
			{ id: "a18b1", type: "h2", content: "Утро: набережная и старый город" },
			{
				id: "a18b2",
				type: "paragraph",
				content:
					"Начните с прогулки по набережной Орджоникидзе, затем загляните в старый город: там приятно рассматривать деревянные дома и заходить в кофейни. На всё уйдёт около двух часов, если не спешить.",
			},
			{ id: "a18b3", type: "h2", content: "День: природа рядом с городом" },
			{
				id: "a18b4",
				type: "paragraph",
				content:
					"Если повезёт с погодой, съездите к Ленским столбам или хотя бы на смотровую площадку за городом. Возьмите термос и тёплую куртку: ветер у реки даже летом ощутимо прохладный.",
			},
			{ id: "a18b5", type: "image", content: "/mocks/community-stories.jpg" },
			{
				id: "a18b6",
				type: "paragraph",
				content:
					"Вечером вернитесь в центр, чтобы поужинать и обсудить впечатления. Такой день даёт почувствовать ритм города и понять, почему сюда хочется возвращаться.",
			},
		],
		createdAt: minutesAgo(65),
		views: 86,
		commentsCount: 0,
		reactions: [{ emoji: "❤️", userId: "u2" }],
	},
	{
		id: "a19",
		authorId: "u1",
		communityId: "c1",
		audience: "public",
		title: "",
		preview: "В пятницу собираемся в клубе обсудить идеи для следующей встречи...",
		content: "See blocks",
		blocks: [
			{
				id: "a19b1",
				type: "paragraph",
				content:
					"В пятницу собираемся в клубе обсудить идеи для следующей встречи. Кто хочет присоединиться — пишите в комментариях 👇",
			},
		],
		createdAt: minutesAgo(190),
		views: 31,
		commentsCount: 0,
		reactions: [{ emoji: "🙌", userId: "u2" }],
	},
	{
		id: "a20",
		authorId: "u2",
		communityId: "c2",
		audience: "public",
		tag: "looking",
		title: "",
		preview: "Ищу напарника на небольшой pet-проект: React + Go...",
		content: "See blocks",
		blocks: [
			{
				id: "a20b1",
				type: "paragraph",
				content:
					"Ищу напарника на небольшой pet-проект: React + Go. Если давно хотели собрать что-то своё — давайте попробуем.",
			},
		],
		createdAt: minutesAgo(310),
		views: 19,
		commentsCount: 0,
	},
	{
		id: "a21",
		authorId: "u3",
		audience: "public",
		tag: "question",
		title: "",
		preview: "Дизайнерский вопрос: какой шрифт ставите в личных проектах?",
		content: "See blocks",
		blocks: [
			{
				id: "a21b1",
				type: "paragraph",
				content:
					"Дизайнерский вопрос: какой шрифт ставите в личных проектах? Я всё ещё выбираю между Onest и Inter.",
			},
		],
		createdAt: minutesAgo(430),
		views: 27,
		commentsCount: 0,
	},
];

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function read<T>(key: string, seed: T): T {
	migrateStorage();
	const storageKey = `${STORAGE_PREFIX}${key}`;
	const stored = localStorage.getItem(storageKey);
	if (stored) return JSON.parse(stored) as T;
	const initial = clone(seed);
	localStorage.setItem(storageKey, JSON.stringify(initial));
	return initial;
}

function write<T>(key: string, value: T): T {
	migrateStorage();
	localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
	return clone(value);
}

const users = () => read<User[]>("users", seedUsers);
const articles = () => read<Article[]>("articles", seedArticles);
const communities = () => read<Community[]>("communities", seedCommunities);
const following = () =>
	read<Record<string, string[]>>("following", { u1: ["u2", "u3"], u2: ["u1"] });
const normalizeHandle = (handle: string) => handle.trim().replace(/^@/, "").toLowerCase();
const bookmarks = () => read<Record<string, string[]>>("bookmarks", {});
function withBookmarks(article: Article): Article {
	const savedBy = bookmarks()[article.id] ?? [];
	const viewerId = getSessionUser()?.id ?? "";
	const comments = (article.comments ?? []).map((comment) => {
		const voterIds = comment.voterIds ?? [];
		return {
			...comment,
			votesCount: voterIds.length,
			voted: !!viewerId && voterIds.includes(viewerId),
		};
	});
	return clone({
		...publicFields(article, ARTICLE_FIELDS),
		comments,
		bookmarksCount: savedBy.length,
		bookmarked: savedBy.includes(viewerId),
	});
}
const byNewest = (a: Article, b: Article) =>
	Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id.localeCompare(a.id);

function getSessionUser(): User | null {
	migrateStorage();
	const userId = localStorage.getItem(SESSION_KEY);
	return userId ? (users().find((user) => user.id === userId) ?? null) : null;
}

function requireSession(): User {
	const user = getSessionUser();
	if (!user) throw new Error("Войдите в аккаунт");
	return user;
}

function setSession(user: User) {
	migrateStorage();
	localStorage.setItem(SESSION_KEY, user.id);
	localStorage.setItem("token", `mock-token-${user.id}`);
}

function findArticle(id: string): Article {
	const article = articles().find((item) => item.id === id);
	if (!article) throw new Error("Статья не найдена");
	return article;
}

function canViewArticle(article: Article, userId: string | null): boolean {
	if (article.status === "draft") {
		return !!userId && article.authorId === userId;
	}
	if (article.status === "pending" || article.status === "rejected") {
		if (userId && article.authorId === userId) return true;
		if (!userId || !article.communityId) return false;
		const community = communities().find((item) => item.id === article.communityId);
		return !!community && (community.creatorId === userId || community.adminIds.includes(userId));
	}
	if (article.audience !== "community_only") return true;
	if (userId && article.authorId === userId) return true;
	if (!article.communityId || !userId) return false;
	const community = communities().find((item) => item.id === article.communityId);
	if (!community) return false;
	return (
		community.creatorId === userId ||
		community.adminIds.includes(userId) ||
		community.memberIds.includes(userId)
	);
}

function paginate<T>(items: T[], limit: number, offset: number): { items: T[]; hasMore: boolean } {
	return {
		items: clone(items.slice(offset, offset + limit)),
		hasMore: offset + limit < items.length,
	};
}

export const mockApi = {
	requestCode: async (_telegramHandle: string) => ({ ok: true }),

	verifyCode: async (telegramHandle: string, code: string) => {
		if (code !== "123456") throw new Error("Неверный тестовый код");
		const user = users().find(
			(item) => normalizeHandle(item.telegramHandle) === normalizeHandle(telegramHandle),
		);
		if (!user) throw new Error("Пользователь не найден. Используйте admin_north или lena_dev");
		setSession(user);
		return { user: clone(user), token: `mock-token-${user.id}` };
	},

	register: async (input: RegisterInput) => {
		const allUsers = users();
		if (
			allUsers.some(
				(user) => normalizeHandle(user.telegramHandle) === normalizeHandle(input.telegramHandle),
			)
		) {
			throw new Error("Такой Telegram уже зарегистрирован");
		}
		if (allUsers.some((user) => user.nickname?.toLowerCase() === input.nickname.toLowerCase())) {
			throw new Error("Такой никнейм уже занят");
		}
		const user: User = {
			id: `u-${Date.now()}`,
			telegramHandle: normalizeHandle(input.telegramHandle),
			nickname: input.nickname,
			fullName: input.fullName,
			avatarUrl: input.avatarUrl || "/mocks/avatar-placeholder.jpg",
			bannerUrl: input.bannerUrl || "/mocks/cover-placeholder.jpg",
			country: input.country,
			city: input.city,
			bio: input.bio,
			occupation: input.occupation,
			company: input.company,
			aboutClub: input.aboutClub,
			clubOffers: input.clubOffers,
			githubUrl: input.githubUrl ?? "",
			roles: input.roles ?? [],
			hobbies: input.hobbies ?? [],
			links: input.links ?? [],
			showTelegram: input.showTelegram ?? true,
			joinedAt: new Date().toISOString(),
		};
		write("users", [...allUsers, user]);
		setSession(user);
		return { user: clone(user), token: `mock-token-${user.id}` };
	},

	getMe: async () => clone(requireSession()),
	getSession: async () => clone(getSessionUser()),
	clearSession: () => {
		migrateStorage();
		localStorage.removeItem(SESSION_KEY);
		localStorage.removeItem("token");
	},

	getUsers: async () => clone(users()),
	getUser: async (id: string) => {
		const user = users().find((item) => item.id === id);
		if (!user) throw new Error("Пользователь не найден");
		return clone(user);
	},
	updateProfile: async (id: string, data: Partial<User>) => {
		if (requireSession().id !== id) throw new Error("forbidden");
		const allUsers = users();
		const index = allUsers.findIndex((user) => user.id === id);
		if (index < 0) throw new Error("Пользователь не найден");
		const updates = { ...data };
		if (updates.fullName !== undefined) {
			updates.fullName = updates.fullName.trim();
			if (!updates.fullName) throw new Error("full name is required");
		}
		if (updates.nickname !== undefined) {
			updates.nickname = updates.nickname.trim().toLowerCase();
			if (!/^[a-z0-9._-]{3,30}$/.test(updates.nickname)) throw new Error("invalid nickname");
			if (
				allUsers.some((user) => user.id !== id && user.nickname?.toLowerCase() === updates.nickname)
			) {
				throw new Error("nickname already exists");
			}
		}
		if (updates.telegramHandle !== undefined) {
			updates.telegramHandle = normalizeHandle(updates.telegramHandle);
			if (!updates.telegramHandle) throw new Error("telegram is required");
			if (
				allUsers.some(
					(user) =>
						user.id !== id && normalizeHandle(user.telegramHandle) === updates.telegramHandle,
				)
			) {
				throw new Error("user already exists");
			}
		}
		allUsers[index] = publicFields(
			{ ...allUsers[index], ...updates, id, joinedAt: allUsers[index].joinedAt },
			USER_FIELDS,
		);
		write("users", allUsers);
		return clone(allUsers[index]);
	},

	followUser: async (id: string, maybeTargetId?: string) => {
		const ownerId = maybeTargetId ? id : requireSession().id;
		const targetId = maybeTargetId ?? id;
		const map = following();
		map[ownerId] = Array.from(new Set([...(map[ownerId] ?? []), targetId]));
		write("following", map);
	},
	unfollowUser: async (id: string, maybeTargetId?: string) => {
		const ownerId = maybeTargetId ? id : requireSession().id;
		const targetId = maybeTargetId ?? id;
		const map = following();
		map[ownerId] = (map[ownerId] ?? []).filter((item) => item !== targetId);
		write("following", map);
	},
	getFollowing: async (id: string) => clone(following()[id] ?? []),
	getFollowers: async (id: string) =>
		Object.entries(following())
			.filter(([, targets]) => targets.includes(id))
			.map(([followerId]) => followerId),
	isFollowing: async (id: string) => ({
		following: (following()[requireSession().id] ?? []).includes(id),
	}),

	getLeaderboard: async (): Promise<LeaderboardEntry[]> => {
		const allArticles = articles();
		return clone(
			users()
				.map((user) => ({
					user,
					articleCount: allArticles.filter(
						(article) => article.authorId === user.id && article.status !== "draft",
					).length,
				}))
				.sort(
					(a, b) =>
						b.articleCount - a.articleCount || a.user.fullName.localeCompare(b.user.fullName),
				),
		);
	},

	getFeed: async (limit = 20, offset = 0) =>
		paginate(
			articles()
				.filter(
					(article) =>
						article.audience !== "community_only" &&
						(article.status ?? "published") === "published",
				)
				.sort(byNewest)
				.map(withBookmarks),
			limit,
			offset,
		),
	getDrafts: async () => {
		const currentUser = requireSession();
		return clone({
			items: articles()
				.filter((article) => article.authorId === currentUser.id && article.status === "draft")
				.sort(
					(a, b) =>
						Date.parse(b.updatedAt ?? b.createdAt) - Date.parse(a.updatedAt ?? a.createdAt) ||
						b.id.localeCompare(a.id),
				)
				.map(withBookmarks),
			hasMore: false,
		});
	},
	getArticleById: async (id: string) => {
		const article = findArticle(id);
		if (!canViewArticle(article, getSessionUser()?.id ?? null)) {
			throw new Error("community_only");
		}
		const updated = { ...article, views: article.views + 1 };
		write(
			"articles",
			articles().map((item) => (item.id === id ? updated : item)),
		);
		return withBookmarks(updated);
	},
	getUserArticles: async (userId: string, limit = 20, offset = 0) => {
		const viewerId = getSessionUser()?.id ?? null;
		return paginate(
			articles()
				.filter(
					(article) =>
						article.authorId === userId &&
						(article.status ?? "published") === "published" &&
						canViewArticle(article, viewerId),
				)
				.sort(byNewest)
				.map(withBookmarks),
			limit,
			offset,
		);
	},
	getCommunityArticles: async (communityId: string, limit = 20, offset = 0) => {
		const viewerId = getSessionUser()?.id ?? null;
		return paginate(
			articles()
				.filter(
					(article) =>
						article.communityId === communityId &&
						(article.status ?? "published") === "published" &&
						canViewArticle(article, viewerId),
				)
				.sort(byNewest)
				.map(withBookmarks),
			limit,
			offset,
		);
	},
	saveArticle: async (article: Article) => {
		const currentUser = requireSession();
		const allArticles = articles();
		const index = allArticles.findIndex((item) => item.id === article.id);
		const existing = index >= 0 ? allArticles[index] : undefined;
		const saved = publicFields(article, ARTICLE_FIELDS) as Article;
		const requestedStatus = article.status;
		let status: Article["status"];
		if (requestedStatus === "draft") {
			status = "draft";
		} else if (saved.communityId) {
			const community = communities().find((item) => item.id === saved.communityId);
			const isModerator =
				!!community &&
				(community.creatorId === currentUser.id || community.adminIds.includes(currentUser.id));
			if (existing?.status === "draft" || requestedStatus === "published") {
				status = isModerator ? "published" : "pending";
			} else {
				status = isModerator ? (existing?.status ?? "published") : "pending";
				if (status === "rejected") status = "pending";
			}
		} else {
			status = "published";
		}
		saved.status = status;
		if (index >= 0) allArticles[index] = clone(saved);
		else allArticles.unshift(clone(saved));
		write("articles", allArticles);
		return withBookmarks(saved);
	},
	deleteArticle: async (id: string) => {
		const saved = bookmarks();
		delete saved[id];
		write("bookmarks", saved);
		write(
			"articles",
			articles().filter((article) => article.id !== id),
		);
	},
	addComment: async (articleId: string, text: string, parentId?: string) => {
		const currentUser = requireSession();
		const allArticles = articles();
		const index = allArticles.findIndex((article) => article.id === articleId);
		if (index < 0) throw new Error("Статья не найдена");
		if (!canViewArticle(allArticles[index], currentUser.id)) throw new Error("community_only");
		const existingComments = allArticles[index].comments ?? [];
		if (parentId && !existingComments.some((comment) => comment.id === parentId)) {
			throw new Error("Родительский комментарий не найден");
		}
		const comments = [
			...existingComments,
			{
				id: `comment-${Date.now()}`,
				authorId: currentUser.id,
				text,
				createdAt: new Date().toISOString(),
				...(parentId ? { parentId } : {}),
			},
		];
		allArticles[index] = { ...allArticles[index], comments, commentsCount: comments.length };
		write("articles", allArticles);
		return withBookmarks(allArticles[index]);
	},
	toggleCommentVote: async (articleId: string, commentId: string) => {
		const currentUser = requireSession();
		const allArticles = articles();
		const index = allArticles.findIndex((article) => article.id === articleId);
		if (index < 0) throw new Error("Статья не найдена");
		if (!canViewArticle(allArticles[index], currentUser.id)) throw new Error("community_only");
		const comments = allArticles[index].comments ?? [];
		const commentIndex = comments.findIndex((comment) => comment.id === commentId);
		if (commentIndex < 0) throw new Error("Комментарий не найден");
		const comment = comments[commentIndex];
		const voterIds = comment.voterIds ?? [];
		const voted = voterIds.includes(currentUser.id);
		const nextComments = comments.map((item, i) =>
			i === commentIndex
				? {
						...item,
						voterIds: voted
							? voterIds.filter((id) => id !== currentUser.id)
							: [...voterIds, currentUser.id],
					}
				: item,
		);
		allArticles[index] = { ...allArticles[index], comments: nextComments };
		write("articles", allArticles);
		return withBookmarks(allArticles[index]);
	},
	toggleReaction: async (articleId: string, emoji: string) => {
		const currentUser = requireSession();
		const allArticles = articles();
		const index = allArticles.findIndex((article) => article.id === articleId);
		if (index < 0) throw new Error("Статья не найдена");
		if (!canViewArticle(allArticles[index], currentUser.id)) throw new Error("community_only");
		const reactions = allArticles[index].reactions ?? [];
		const exists = reactions.some(
			(reaction) => reaction.userId === currentUser.id && reaction.emoji === emoji,
		);
		allArticles[index] = {
			...allArticles[index],
			reactions: exists
				? reactions.filter(
						(reaction) => reaction.userId !== currentUser.id || reaction.emoji !== emoji,
					)
				: [...reactions, { emoji, userId: currentUser.id }],
		};
		write("articles", allArticles);
		return withBookmarks(allArticles[index]);
	},
	setArticleBookmark: async (articleId: string, saved: boolean) => {
		const currentUser = requireSession();
		const article = findArticle(articleId);
		if (!canViewArticle(article, currentUser.id)) throw new Error("community_only");
		const map = bookmarks();
		const savedBy = map[articleId] ?? [];
		map[articleId] = saved
			? [...new Set([...savedBy, currentUser.id])]
			: savedBy.filter((id) => id !== currentUser.id);
		write("bookmarks", map);
		return { bookmarked: saved, bookmarksCount: map[articleId].length };
	},

	getCommunities: async () =>
		clone(communities().sort((a, b) => b.memberIds.length - a.memberIds.length)),
	getCommunityById: async (id: string) => {
		const community = communities().find((item) => item.id === id);
		if (!community) throw new Error("Сообщество не найдено");
		return clone(community);
	},
	createCommunity: async (
		data: {
			name: string;
			description: string;
			aboutShort?: string;
			coverUrl?: string;
			avatarUrl?: string;
		},
		creator?: User,
	) => {
		const currentUser = creator ?? requireSession();
		const community: Community = {
			id: `c-${Date.now()}`,
			name: data.name,
			description: data.description,
			aboutShort: data.aboutShort ?? data.description.slice(0, 100),
			coverUrl: data.coverUrl || "/mocks/community-placeholder.jpg",
			avatarUrl: data.avatarUrl || "/mocks/community-placeholder.jpg",
			creatorId: currentUser.id,
			adminIds: [currentUser.id],
			memberIds: [currentUser.id],
			blockedUserIds: [],
			createdAt: new Date().toISOString(),
		};
		write("communities", [community, ...communities()]);
		return clone(community);
	},
	getCommunityMembers: async (id: string) => {
		const community = communities().find((item) => item.id === id);
		if (!community) return [];
		return clone(users().filter((user) => community.memberIds.includes(user.id)));
	},
	joinCommunity: async (id: string, userId?: string) => {
		const memberId = userId ?? requireSession().id;
		const allCommunities = communities();
		const index = allCommunities.findIndex((community) => community.id === id);
		if (index < 0) throw new Error("Сообщество не найдено");
		if (allCommunities[index].blockedUserIds.includes(memberId))
			return { ok: false, error: "blocked" };
		allCommunities[index].memberIds = Array.from(
			new Set([...allCommunities[index].memberIds, memberId]),
		);
		write("communities", allCommunities);
		return { ok: true };
	},
	leaveCommunity: async (id: string, userId?: string) => {
		const memberId = userId ?? requireSession().id;
		const allCommunities = communities();
		const index = allCommunities.findIndex((community) => community.id === id);
		if (index < 0) throw new Error("Сообщество не найдено");
		if (allCommunities[index].creatorId === memberId)
			return { ok: false, error: "creator_cannot_leave" };
		allCommunities[index].memberIds = allCommunities[index].memberIds.filter(
			(item) => item !== memberId,
		);
		allCommunities[index].adminIds = allCommunities[index].adminIds.filter(
			(item) => item !== memberId,
		);
		write("communities", allCommunities);
		return { ok: true };
	},
	promoteMember: async (communityId: string, userId: string) => {
		const allCommunities = communities();
		const community = allCommunities.find((item) => item.id === communityId);
		if (!community) throw new Error("Сообщество не найдено");
		community.adminIds = Array.from(new Set([...community.adminIds, userId]));
		write("communities", allCommunities);
		return { ok: true };
	},
	blockUser: async (communityId: string, userId: string) => {
		const allCommunities = communities();
		const community = allCommunities.find((item) => item.id === communityId);
		if (!community) throw new Error("Сообщество не найдено");
		community.blockedUserIds = Array.from(new Set([...community.blockedUserIds, userId]));
		community.memberIds = community.memberIds.filter((item) => item !== userId);
		community.adminIds = community.adminIds.filter((item) => item !== userId);
		write("communities", allCommunities);
		return { ok: true };
	},
	updateCommunity: async (
		id: string,
		data: {
			name?: string;
			aboutShort?: string;
			description?: string;
			coverUrl?: string;
			avatarUrl?: string;
		},
	) => {
		const currentUser = requireSession();
		const allCommunities = communities();
		const index = allCommunities.findIndex((community) => community.id === id);
		if (index < 0) throw new Error("Сообщество не найдено");
		const community = allCommunities[index];
		if (community.creatorId !== currentUser.id && !community.adminIds.includes(currentUser.id)) {
			throw new Error("forbidden");
		}
		const updated: Community = {
			...community,
			...(data.name !== undefined ? { name: data.name.trim() || community.name } : {}),
			...(data.aboutShort !== undefined ? { aboutShort: data.aboutShort.trim() } : {}),
			...(data.description !== undefined ? { description: data.description.trim() } : {}),
			...(data.coverUrl !== undefined && data.coverUrl ? { coverUrl: data.coverUrl } : {}),
			...(data.avatarUrl !== undefined && data.avatarUrl ? { avatarUrl: data.avatarUrl } : {}),
		};
		allCommunities[index] = updated;
		write("communities", allCommunities);
		return clone(updated);
	},
	getPendingCommunityArticles: async (communityId: string) => {
		const currentUser = requireSession();
		const community = communities().find((item) => item.id === communityId);
		if (!community) throw new Error("Сообщество не найдено");
		if (community.creatorId !== currentUser.id && !community.adminIds.includes(currentUser.id)) {
			throw new Error("forbidden");
		}
		return {
			items: clone(
				articles()
					.filter((article) => article.communityId === communityId && article.status === "pending")
					.sort(byNewest),
			),
			hasMore: false,
		};
	},
	moderateArticle: async (articleId: string, status: "published" | "rejected") => {
		const currentUser = requireSession();
		const allArticles = articles();
		const index = allArticles.findIndex((article) => article.id === articleId);
		if (index < 0) throw new Error("Статья не найдена");
		const article = allArticles[index];
		if (!article.communityId) throw new Error("forbidden");
		const community = communities().find((item) => item.id === article.communityId);
		if (
			!community ||
			(community.creatorId !== currentUser.id && !community.adminIds.includes(currentUser.id))
		) {
			throw new Error("forbidden");
		}
		allArticles[index] = { ...article, status };
		write("articles", allArticles);
		return withBookmarks(allArticles[index]);
	},
	getCommunitiesForMember: async (userId: string) =>
		clone(communities().filter((community) => community.memberIds.includes(userId))),

	getAuthorsLeaderboard: async () => mockApi.getLeaderboard(),
	getCommunitiesByMemberCount: async () => mockApi.getCommunities(),
	getUserById: async (id: string) => mockApi.getUser(id),
	getArticlesForProfile: async (userId: string, _viewerId?: string, limit = 20, offset = 0) =>
		mockApi.getUserArticles(userId, limit, offset),
	isFollowingUser: async (currentUserId: string, targetId: string) =>
		(following()[currentUserId] ?? []).includes(targetId),
	saveUser: async (data: Partial<User>) => {
		if (!data.id) throw new Error("User ID is required");
		return mockApi.updateProfile(data.id, data);
	},
	verifyAuthCode: async (telegramHandle: string, code: string) =>
		(await mockApi.verifyCode(telegramHandle, code)).user,
	getArticlesByCommunityId: async (communityId: string, limit = 20, offset = 0) =>
		mockApi.getCommunityArticles(communityId, limit, offset),
	promoteCommunityAdmin: async (communityId: string, _currentUserId: string, targetId: string) =>
		mockApi.promoteMember(communityId, targetId),
	blockUserFromCommunity: async (communityId: string, _currentUserId: string, targetId: string) =>
		mockApi.blockUser(communityId, targetId),
	getArticles: async (limit = 20, offset = 0) => mockApi.getFeed(limit, offset),
	toggleArticleReaction: async (articleId: string, _currentUserId: string, emoji: string) =>
		mockApi.toggleReaction(articleId, emoji),
};
