const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
// As in Bluesky, relative months represent 30 elapsed days.
const MONTH = 30 * DAY;
const DATE_THRESHOLD = 12 * MONTH;

const plurals = new Intl.PluralRules("ru-RU");
const units = [
	{
		duration: MINUTE,
		until: HOUR,
		forms: { one: "минута", few: "минуты", many: "минут", other: "минуты" },
	},
	{ duration: HOUR, until: DAY, forms: { one: "час", few: "часа", many: "часов", other: "часа" } },
	{ duration: DAY, until: MONTH, forms: { one: "день", few: "дня", many: "дней", other: "дня" } },
	{
		duration: MONTH,
		until: DATE_THRESHOLD,
		forms: { one: "месяц", few: "месяца", many: "месяцев", other: "месяца" },
	},
];

export function formatPublicationTime(value: string, now = Date.now()): string {
	const timestamp = Date.parse(value);
	if (!Number.isFinite(timestamp)) return "Дата не указана";
	const elapsed = Math.max(0, now - timestamp);
	if (elapsed < MINUTE) return "Только что";
	const unit = units.find((unit) => elapsed < unit.until);
	if (!unit)
		return new Date(timestamp).toLocaleDateString("ru-RU", {
			day: "numeric",
			month: "short",
			year: "numeric",
		});
	const count = Math.floor(elapsed / unit.duration);
	if (unit.duration === DAY && count === 1) return "сутки";
	return `${count} ${unit.forms[plurals.select(count) as keyof typeof unit.forms] ?? unit.forms.other}`;
}

/** Update on unit boundaries; cap long waits to stay within browser timer limits. */
export function nextPublicationTimeUpdate(value: string, now = Date.now()): number | null {
	const timestamp = Date.parse(value);
	if (!Number.isFinite(timestamp) || now - timestamp >= DATE_THRESHOLD) return null;
	if (timestamp > now) return Math.min(timestamp - now, MINUTE);
	const elapsed = now - timestamp;
	const duration = elapsed < MINUTE ? MINUTE : units.find((unit) => elapsed < unit.until)?.duration;
	if (!duration) return null;
	return Math.min(duration - (elapsed % duration), DAY);
}
