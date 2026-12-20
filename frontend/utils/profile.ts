import type { User } from "../types";

export function getUserHandle(user: Pick<User, "nickname" | "telegramHandle">): string {
	return (user.nickname?.trim() || user.telegramHandle.trim()).replace(/^@/, "");
}

export function ruCount(count: number, forms: [string, string, string]): string {
	const mod10 = count % 10;
	const mod100 = count % 100;
	let word = forms[2];
	if (mod10 === 1 && mod100 !== 11) word = forms[0];
	else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) word = forms[1];
	return `${count.toLocaleString("ru-RU")} ${word}`;
}

export function sortUsersByJoinedAt(users: readonly User[]): User[] {
	return [...users].sort((a, b) => (Date.parse(b.joinedAt) || 0) - (Date.parse(a.joinedAt) || 0));
}

export const CLUB_OFFER_OPTIONS = [
	"Открыт к общению",
	"Готов выпить кофе",
	"Могу показать офис",
	"Готов помочь советом",
	"Могу менторить",
	"Ищу ментора",
	"Хочу дружить",
	"Ищу работу",
];

export const ROLE_OPTIONS = [
	"Основатель",
	"Разработчик",
	"Дизайнер",
	"Студент",
	"Люблю кофе",
	"Северянин",
];

export const HOBBY_OPTIONS = [
	"Походы",
	"Шахматы",
	"Музыка",
	"Книги",
	"Спорт",
	"Кино",
	"Фотография",
	"Путешествия",
	"Настольные игры",
	"Готовка",
];
