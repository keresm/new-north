import type { Community, User } from "../../types";
import { getCommunityIcon } from "../../utils/community";
import { HOBBY_EMOJI, OFFER_COLORS, OFFER_EMOJI, ROLE_EMOJI } from "../../utils/profile";
import CommunityPostBadge from "../ui/CommunityPostBadge";

const TONES = ["peach", "blue", "rose", "lime", "mint", "lilac", "yellow", "sand"];

function toneFor(value: string): string {
	let hash = 0;
	for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	return TONES[hash % TONES.length];
}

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

function ChipList({
	items,
	emojiMap,
	colorMap,
}: {
	items: string[];
	emojiMap: Record<string, string>;
	colorMap?: Record<string, { bg: string; color: string }>;
}) {
	return (
		<ul className="profile-chips">
			{items.map((item) => {
				const color = colorMap?.[item];
				return (
					<li
						key={item}
						className={`profile-chip profile-chip--${toneFor(item)}`}
						style={color ? { backgroundColor: color.bg, color: color.color } : undefined}
					>
						<span className="profile-chip__emoji" aria-hidden="true">
							{emojiMap[item] ?? "✨"}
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
								<ChipList items={roles} emojiMap={ROLE_EMOJI} />
							</dd>
						</div>
					)}
					{hobbies.length > 0 && (
						<div className="profile-about__row">
							<dt>Хобби</dt>
							<dd>
								<ChipList items={hobbies} emojiMap={HOBBY_EMOJI} />
							</dd>
						</div>
					)}
					{(offers.length > 0 || aboutClub) && (
						<div className="profile-about__row">
							<dt>Для сообщества я</dt>
							<dd>
								{offers.length > 0 && (
									<ChipList items={offers} emojiMap={OFFER_EMOJI} colorMap={OFFER_COLORS} />
								)}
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
											<CommunityPostBadge
												communityId={community.id}
												name={community.name}
												imageUrl={getCommunityIcon(community)}
											/>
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
