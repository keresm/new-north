import { BriefcaseBusiness, CalendarDays, MapPin, Send } from "lucide-react";
import type { User } from "../../types";

export function ProfileMeta({ user }: { user: User }) {
	const location = [user.city?.trim(), user.country?.trim()].filter(Boolean).join(", ");
	const work = [user.occupation?.trim(), user.company?.trim()].filter(Boolean).join(" · ");
	const telegram = user.telegramHandle.replace(/^@/, "");
	const joinedAt = new Date(user.joinedAt);
	const hasJoinedAt = !Number.isNaN(joinedAt.getTime());

	return (
		<div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm leading-6 text-north-600">
			{work && (
				<p className="flex w-full min-w-0 items-start gap-2">
					<BriefcaseBusiness size={16} aria-hidden="true" className="mt-1 shrink-0" />
					<span className="min-w-0 break-words">{work}</span>
				</p>
			)}
			<p className="flex min-w-0 items-start gap-2">
				<MapPin size={16} aria-hidden="true" className="mt-1 shrink-0" />
				<span className="min-w-0 break-words">{location || "Местоположение не указано"}</span>
			</p>
			{telegram && (
				<a
					href={`https://t.me/${encodeURIComponent(telegram)}`}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`Telegram: @${telegram}`}
					className="inline-flex min-h-11 min-w-0 max-w-full items-center gap-2 rounded underline decoration-north-300 underline-offset-4 transition-colors hover:text-north-900 hover:decoration-north-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-4"
				>
					<Send size={16} aria-hidden="true" className="shrink-0" />
					<span className="min-w-0 break-all">@{telegram}</span>
				</a>
			)}
			<p className="flex min-w-0 items-start gap-2">
				<CalendarDays size={16} aria-hidden="true" className="mt-1 shrink-0" />
				<span className="min-w-0">
					{hasJoinedAt ? (
						<>
							В клубе с{" "}
							<time dateTime={joinedAt.toISOString()}>
								{joinedAt.toLocaleDateString("ru-RU", {
									day: "numeric",
									month: "long",
									year: "numeric",
								})}
							</time>
						</>
					) : (
						"Дата вступления не указана"
					)}
				</span>
			</p>
		</div>
	);
}

export function ProfileStats({
	connectionCount,
	communityCount,
}: {
	connectionCount: number;
	communityCount: number;
}) {
	const pluralRules = new Intl.PluralRules("ru-RU");
	const connections = { one: "коннект", few: "коннекта", many: "коннектов", other: "коннекта" };
	const communities = {
		one: "сообщество",
		few: "сообщества",
		many: "сообществ",
		other: "сообщества",
	};
	const connectionLabel =
		connections[pluralRules.select(connectionCount) as keyof typeof connections];
	const communityLabel =
		communities[pluralRules.select(communityCount) as keyof typeof communities];

	return (
		<dl className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-north-600 sm:text-base">
			<div
				className="flex flex-row-reverse items-baseline gap-1.5"
				title="Участники, на которых подписан этот человек"
			>
				<dt>
					{connectionLabel}
					<span className="sr-only"> — исходящие подписки</span>
				</dt>
				<dd className="font-bold tabular-nums text-north-900">
					{connectionCount.toLocaleString("ru-RU")}
				</dd>
			</div>
			<div className="flex flex-row-reverse items-baseline gap-1.5">
				<dt>{communityLabel}</dt>
				<dd className="font-bold tabular-nums text-north-900">
					{communityCount.toLocaleString("ru-RU")}
				</dd>
			</div>
		</dl>
	);
}
