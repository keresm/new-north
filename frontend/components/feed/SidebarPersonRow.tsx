import { Link } from "react-router-dom";
import type { User } from "../../types";

export default function PersonRow({ user }: { user: User }) {
	const location = [user.city?.trim(), user.country?.trim()].filter(Boolean).join(", ");
	const profileUrl = `/profile/${user.id}`;
	return (
		<div className="nn-sidebar-person">
			<Link
				className="nn-sidebar-person-avatar"
				to={profileUrl}
				aria-label={`Профиль ${user.fullName}`}
			>
				<span className="nn-sidebar-avatar">
					<img
						src={user.avatarUrl || "/mocks/avatar-placeholder.jpg"}
						alt=""
						width={48}
						height={48}
						loading="lazy"
					/>
				</span>
			</Link>
			<Link className="nn-sidebar-person-heading" to={profileUrl}>
				<span className="nn-sidebar-name" title={user.fullName}>
					{user.fullName}
				</span>
			</Link>
			<div className="nn-sidebar-person-details">
				{user.occupation?.trim() && (
					<p className="nn-sidebar-person-info">{user.occupation.trim()}</p>
				)}
				{location && (
					<p
						className="nn-sidebar-person-location"
						title={[user.city, user.country].filter(Boolean).join(", ")}
					>
						<span aria-hidden="true">📍</span> {location}
					</p>
				)}
			</div>
		</div>
	);
}
