import { ArrowLeft, Loader2 } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FollowButton from "../components/ui/FollowButton";
import { useToast } from "../components/ui/ToastProvider";
import { api } from "../services/api";
import type { Community, User as UserType } from "../types";
import { getCommunityIcon } from "../utils/community";
import { getUserHandle, ruCount } from "../utils/profile";
import "./CommunityMembers.css";

const CommunityMembers: React.FC<{ currentUser: UserType | null }> = ({ currentUser }) => {
	const { id } = useParams<{ id: string }>();
	const toast = useToast();
	const [community, setCommunity] = useState<Community | null>(null);
	const [users, setUsers] = useState<UserType[]>([]);
	const [followingIds, setFollowingIds] = useState<string[]>([]);
	const [pendingFollow, setPendingFollow] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState(false);

	const loadData = useCallback(async () => {
		if (!id) return;
		setLoading(true);
		setLoadError(false);
		try {
			const [c, allUsers, following] = await Promise.all([
				api.getCommunityById(id),
				api.getUsers(),
				currentUser ? api.getFollowing(currentUser.id) : Promise.resolve([]),
			]);
			setCommunity(c ?? null);
			setUsers(allUsers);
			setFollowingIds(following ?? []);
		} catch {
			setCommunity(null);
			setLoadError(true);
		} finally {
			setLoading(false);
		}
	}, [id, currentUser]);

	useEffect(() => {
		void loadData();
	}, [loadData]);

	const handleFollow = async (targetId: string) => {
		if (!currentUser || pendingFollow) return;
		const isFollowing = followingIds.includes(targetId);
		setPendingFollow(targetId);
		try {
			if (isFollowing) {
				await api.unfollowUser(currentUser.id, targetId);
				setFollowingIds((previous) => previous.filter((item) => item !== targetId));
				toast.success("Вы отписались от участника");
			} else {
				await api.followUser(currentUser.id, targetId);
				setFollowingIds((previous) =>
					previous.includes(targetId) ? previous : [...previous, targetId],
				);
				toast.success("Вы подписались на участника");
			}
		} catch {
			toast.error("Не удалось изменить подписку. Попробуйте ещё раз.");
		} finally {
			setPendingFollow(null);
		}
	};

	if (loading) {
		return (
			<div className="nn-community">
				<div className="community-status" role="status">
					<span className="sr-only">Загружаем участников</span>
					<Loader2 className="animate-spin text-north-400" aria-hidden="true" />
				</div>
			</div>
		);
	}

	if (loadError || !community) {
		return (
			<div className="nn-community">
				<div className="community-status" role="alert">
					<p>Не удалось загрузить участников сообщества.</p>
					<Link to={id ? `/community/${id}` : "/communities"} className="community-action">
						Назад
					</Link>
				</div>
			</div>
		);
	}

	const roleRank = (user: UserType) =>
		user.id === community.creatorId ? 0 : community.adminIds.includes(user.id) ? 1 : 2;
	const members = community.memberIds
		.map((uid) => users.find((user) => user.id === uid))
		.filter((user): user is UserType => Boolean(user))
		.sort((a, b) => roleRank(a) - roleRank(b) || a.fullName.localeCompare(b.fullName, "ru"));

	return (
		<div className="nn-community">
			<div className="community-column community-members-page">
				<Link to={`/community/${community.id}`} className="community-members-back">
					<ArrowLeft size={18} aria-hidden="true" /> Назад к сообществу
				</Link>

				<header className="community-members-header">
					<span className="community-members-header__logo">
						<img src={getCommunityIcon(community)} alt="" />
					</span>
					<div className="community-members-header__info">
						<h1>{community.name}</h1>
						<p>
							{ruCount(members.length, ["читатель", "читателя", "читателей"])} · участники
							сообщества
						</p>
					</div>
				</header>

				{members.length === 0 ? (
					<p className="community-members-empty">В сообществе пока нет участников.</p>
				) : (
					<ul className="community-members-list">
						{members.map((member) => {
							const isCreator = member.id === community.creatorId;
							const isAdmin = community.adminIds.includes(member.id);
							const handle = getUserHandle(member);
							const role = [member.occupation?.trim(), member.company?.trim()]
								.filter(Boolean)
								.join(" — ");
							const location = [member.city?.trim(), member.country?.trim()]
								.filter(Boolean)
								.join(", ");
							return (
								<li key={member.id} className="community-member-row">
									<Link to={`/profile/${member.id}`} className="community-member-identity">
										<img
											className="community-member-avatar"
											src={member.avatarUrl || "/mocks/avatar-placeholder.jpg"}
											alt=""
											loading="lazy"
										/>
										<span className="community-member-info">
											<span className="community-member-name-row">
												<span className="community-member-name">{member.fullName}</span>
												<span className="community-member-handle">@{handle}</span>
												{isCreator && <span className="community-member-badge">создатель</span>}
												{!isCreator && isAdmin && (
													<span className="community-member-badge">админ</span>
												)}
											</span>
											{role && <span className="community-member-role">{role}</span>}
											{location && (
												<span className="community-member-location">
													<span aria-hidden="true">📍</span> {location}
												</span>
											)}
										</span>
									</Link>
									<div className="community-member-action">
										{currentUser && member.id === currentUser.id ? (
											<span className="community-member-self">Это вы</span>
										) : currentUser ? (
											<FollowButton
												active={followingIds.includes(member.id)}
												pending={pendingFollow === member.id}
												onClick={() => void handleFollow(member.id)}
											/>
										) : null}
									</div>
								</li>
							);
						})}
					</ul>
				)}
			</div>
		</div>
	);
};

export default CommunityMembers;
