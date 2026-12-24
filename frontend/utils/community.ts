import type { Community } from "../types";

const COMMUNITY_ICONS: Record<string, string> = {
	"/mocks/community-new-north.jpg": "/home/community-new-north.svg",
	"/mocks/community-dev.jpg": "/home/community-dev.svg",
	"/mocks/community-stories.jpg": "/home/community-stories.svg",
};

export function getCommunityIcon(community: Pick<Community, "coverUrl" | "avatarUrl">): string {
	return (
		community.avatarUrl?.trim() ||
		COMMUNITY_ICONS[community.coverUrl] ||
		community.coverUrl ||
		"/home/community-new-north.svg"
	);
}
