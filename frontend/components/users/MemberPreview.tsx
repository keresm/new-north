import { Link } from "react-router-dom";
import type { User } from "../../types";
import { getUserHandle } from "../../utils/profile";

export default function MemberPreview({ user }: { user: User }) {
	const handle = getUserHandle(user);
	const location = [user.country?.trim(), user.city?.trim()].filter(Boolean).join(", ");
	const occupation = user.occupation?.trim();

	return (
		<Link
			to={`/profile/${user.id}`}
			className="group -mx-2 flex min-h-11 items-start gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-north-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2"
		>
			<img
				src={user.avatarUrl || "/mocks/avatar-placeholder.jpg"}
				alt=""
				loading="lazy"
				className="h-11 w-11 shrink-0 rounded-full bg-north-100 object-cover"
			/>
			<div className="min-w-0 flex-1">
				<div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
					<span className="break-words text-sm font-semibold text-north-900 group-hover:text-north-700">
						{user.fullName}
					</span>
					{handle && <span className="break-all text-xs text-north-600">@{handle}</span>}
				</div>
				{occupation && (
					<p className="mt-1 break-words text-sm leading-5 text-north-700">{occupation}</p>
				)}
				{location && (
					<p className="mt-1 break-words text-xs leading-5 text-north-600">{location}</p>
				)}
			</div>
		</Link>
	);
}
