import type { Community, User } from "../../types";
import { getCommunityIcon } from "../../utils/community";
import { TagChip } from "./ProfileTags";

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
								<div className="nn-profile-tags">
									{roles.map((role) => (
										<TagChip key={role} category="role" value={role} />
									))}
								</div>
							</dd>
						</div>
					)}
					{hobbies.length > 0 && (
						<div className="profile-about__row">
							<dt>Хобби</dt>
							<dd>
								<div className="nn-profile-tags">
									{hobbies.map((hobby) => (
										<TagChip key={hobby} category="hobby" value={hobby} />
									))}
								</div>
							</dd>
						</div>
					)}
					{(offers.length > 0 || aboutClub) && (
						<div className="profile-about__row">
							<dt>Для сообщества я</dt>
							<dd>
								{offers.length > 0 && (
									<div className="nn-profile-tags">
										{offers.map((offer) => (
											<TagChip key={offer} category="offer" value={offer} />
										))}
									</div>
								)}
								{aboutClub && <p className="profile-note">{aboutClub}</p>}
							</dd>
						</div>
					)}
					{communities.length > 0 && (
						<div className="profile-about__row">
							<dt>Сообщества</dt>
							<dd>
								<div className="nn-profile-tags">
									{communities.map((community) => (
										<TagChip
											key={community.id}
											category="community"
											value={community.name}
											href={`/community/${community.id}`}
											imageUrl={getCommunityIcon(community)}
										/>
									))}
								</div>
							</dd>
						</div>
					)}
				</dl>
			)}
		</section>
	);
}
