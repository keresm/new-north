import { Link } from "react-router-dom";
import type { Community, User } from "../../types";

type ChipLook = { emoji: string; tone: string };

const DEFAULT_LOOK: ChipLook = { emoji: "✨", tone: "lilac" };

const ROLE_LOOK: Record<string, ChipLook> = {
	Основатель: { emoji: "🚀", tone: "peach" },
	Разработчик: { emoji: "💻", tone: "blue" },
	Дизайнер: { emoji: "🎨", tone: "rose" },
	Студент: { emoji: "🎓", tone: "lime" },
	"Люблю кофе": { emoji: "☕", tone: "peach" },
	Северянин: { emoji: "❄️", tone: "blue" },
};

const HOBBY_LOOK: Record<string, ChipLook> = {
	Походы: { emoji: "🥾", tone: "peach" },
	Шахматы: { emoji: "♟️", tone: "blue" },
	Музыка: { emoji: "🎧", tone: "rose" },
	Книги: { emoji: "📚", tone: "lime" },
	Спорт: { emoji: "🏃", tone: "mint" },
	Кино: { emoji: "🎬", tone: "lilac" },
	Фотография: { emoji: "📷", tone: "sand" },
	Путешествия: { emoji: "🧭", tone: "blue" },
	"Настольные игры": { emoji: "🎲", tone: "lilac" },
	Готовка: { emoji: "🍳", tone: "yellow" },
};

const OFFER_LOOK: Record<string, ChipLook> = {
	"Открыт к общению": { emoji: "💬", tone: "mint" },
	"Готов выпить кофе": { emoji: "☕", tone: "peach" },
	"Могу показать офис": { emoji: "🏢", tone: "sand" },
	"Готов помочь советом": { emoji: "🌱", tone: "lime" },
	"Могу менторить": { emoji: "🧭", tone: "blue" },
	"Ищу ментора": { emoji: "🌱", tone: "mint" },
	"Хочу дружить": { emoji: "🤝", tone: "rose" },
	"Ищу работу": { emoji: "🎯", tone: "yellow" },
};

function Bio({ text }: { text: string }) {
	return (
		<p className="profile-about__text">
			{text.split(/(https?:\/\/[^\s]+)/g).map((part, index) =>
				/^https?:\/\//.test(part) ? (
					<a
						// biome-ignore lint/suspicious/noArrayIndexKey: text fragments may repeat and have no stable ID
						key={index}
						href={part}
						target="_blank"
						rel="noopener noreferrer"
					>
						{part}
					</a>
				) : (
					part
				),
			)}
		</p>
	);
}

function ChipList({ items, look }: { items: string[]; look: Record<string, ChipLook> }) {
	return (
		<ul className="profile-chips">
			{items.map((item) => {
				const appearance = look[item] ?? DEFAULT_LOOK;
				return (
					<li key={item} className={`profile-chip profile-chip--${appearance.tone}`}>
						<span className="profile-chip__emoji" aria-hidden="true">
							{appearance.emoji}
						</span>
						{item}
					</li>
				);
			})}
		</ul>
	);
}

export default function MemberDetails({
	user,
	communities,
}: {
	user: User;
	communities: Community[];
}) {
	const roles = [...new Set(user.roles ?? [])];
	const hobbies = [...new Set(user.hobbies ?? [])];
	const offers = [...new Set(user.clubOffers ?? [])];
	const intro = user.bio.trim();
	const aboutClub = user.aboutClub?.trim() ?? "";
	const hasRows = Boolean(
		intro ||
			roles.length > 0 ||
			hobbies.length > 0 ||
			offers.length > 0 ||
			aboutClub ||
			communities.length > 0,
	);

	return (
		<section className="profile-about" aria-labelledby="profile-about-title">
			<h2 id="profile-about-title">Обо мне</h2>
			{!hasRows && <p className="profile-about__empty">Участник пока не заполнил этот раздел.</p>}
			{hasRows && (
				<dl>
					{intro && (
						<div className="profile-about__row">
							<dt>Интро</dt>
							<dd>
								<Bio text={intro} />
							</dd>
						</div>
					)}
					{roles.length > 0 && (
						<div className="profile-about__row">
							<dt>Я</dt>
							<dd>
								<ChipList items={roles} look={ROLE_LOOK} />
							</dd>
						</div>
					)}
					{hobbies.length > 0 && (
						<div className="profile-about__row">
							<dt>Хобби</dt>
							<dd>
								<ChipList items={hobbies} look={HOBBY_LOOK} />
							</dd>
						</div>
					)}
					{(offers.length > 0 || aboutClub) && (
						<div className="profile-about__row">
							<dt>Для сообщества я</dt>
							<dd>
								{offers.length > 0 && <ChipList items={offers} look={OFFER_LOOK} />}
								{aboutClub && <p className="profile-note">{aboutClub}</p>}
							</dd>
						</div>
					)}
					{communities.length > 0 && (
						<div className="profile-about__row">
							<dt>Сообщества</dt>
							<dd>
								<ul className="profile-communities">
									{communities.map((community) => (
										<li key={community.id}>
											<Link to={`/community/${community.id}`}>{community.name}</Link>
										</li>
									))}
								</ul>
							</dd>
						</div>
					)}
				</dl>
			)}
		</section>
	);
}
