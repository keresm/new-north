import {
	Building2,
	Coffee,
	Flag,
	Heart,
	type LucideIcon,
	MessageCircle,
	Sparkles,
	Sprout,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Community, User } from "../../types";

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

const OFFER_LOOK: Record<string, { icon: LucideIcon; tone: string }> = {
	"Открыт к общению": { icon: MessageCircle, tone: "mint" },
	"Готов выпить кофе": { icon: Coffee, tone: "peach" },
	"Могу показать офис": { icon: Building2, tone: "sand" },
	"Готов помочь советом": { icon: Sprout, tone: "lime" },
	"Хочу дружить": { icon: Heart, tone: "rose" },
	"Ищу работу": { icon: Flag, tone: "yellow" },
};

export default function MemberDetails({
	user,
	communities,
}: {
	user: User;
	communities: Community[];
}) {
	const offers = [...new Set(user.clubOffers ?? [])];
	const intro = user.bio.trim();
	const aboutClub = user.aboutClub?.trim() ?? "";
	const hasRows = Boolean(intro || offers.length > 0 || aboutClub || communities.length > 0);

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
				{(offers.length > 0 || aboutClub) && (
					<div className="profile-about__row">
						<dt>Для сообщества я</dt>
						<dd>
							{offers.length > 0 && (
								<ul className="profile-chips">
									{offers.map((offer) => {
										const look = OFFER_LOOK[offer] ?? { icon: Sparkles, tone: "lime" };
										const Icon = look.icon;
										return (
											<li key={offer} className={`profile-chip profile-chip--${look.tone}`}>
												<Icon size={14} aria-hidden="true" />
												{offer}
											</li>
										);
									})}
								</ul>
							)}
							{aboutClub && <p className="profile-note">{aboutClub}</p>}
						</dd>
					</div>
				)}
				{communities.length > 0 && (
					<div className="profile-about__row">
						<dt>Подписки на сообщества</dt>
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
