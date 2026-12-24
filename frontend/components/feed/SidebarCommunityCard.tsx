import { Link } from "react-router-dom";
import type { Community, User } from "../../types";
import { getCommunityIcon } from "../../utils/community";

export default function CommunityCard({
	community,
	users,
}: {
	community: Community;
	users: User[];
}) {
	const members = community.memberIds
		.flatMap((id) => {
			const user = users.find((person) => person.id === id);
			return user ? [user] : [];
		})
		.slice(0, 3);
	const count = community.memberIds.length;
	const lastTwo = count % 100;
	const ending =
		lastTwo >= 11 && lastTwo <= 14
			? "участников"
			: count % 10 === 1
				? "участник"
				: count % 10 >= 2 && count % 10 <= 4
					? "участника"
					: "участников";
	const communityUrl = `/community/${community.id}`;
	return (
		<div className="nn-sidebar-community">
			<Link className="nn-sidebar-community-icon" to={communityUrl} aria-label={community.name}>
				<img src={getCommunityIcon(community)} alt="" width={48} height={48} loading="lazy" />
			</Link>
			<Link className="nn-sidebar-name" to={communityUrl} title={community.name}>
				{community.name}
			</Link>
			<p className="nn-sidebar-description" title={community.aboutShort || community.description}>
				{community.aboutShort || community.description}
			</p>
			<Link
				className="nn-sidebar-members"
				to={`${communityUrl}/members`}
				aria-label={`Участники ${community.name}: ${count}`}
			>
				{members.length > 0 && (
					<span className="nn-sidebar-avatar-stack" aria-hidden="true">
						{members.map((user) => (
							<span className="nn-sidebar-avatar" key={user.id}>
								<img
									src={user.avatarUrl || "/mocks/avatar-placeholder.jpg"}
									alt=""
									width={26}
									height={26}
									loading="lazy"
								/>
							</span>
						))}
					</span>
				)}
				<span>
					{count} {ending}
				</span>
			</Link>
		</div>
	);
}
