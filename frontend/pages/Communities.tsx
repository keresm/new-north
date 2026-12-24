import { Users } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CommunityFormModal, {
	type CommunityFormValues,
} from "../components/community/CommunityFormModal";
import Button from "../components/ui/Button";
import FollowButton from "../components/ui/FollowButton";
import { useToast } from "../components/ui/ToastProvider";
import { api } from "../services/api";
import type { Community, User as UserType } from "../types";
import { getCommunityIcon } from "../utils/community";
import { ruCount } from "../utils/profile";
import "./Communities.css";

type Props = {
	currentUser: UserType | null;
};

const Communities: React.FC<Props> = ({ currentUser }) => {
	const navigate = useNavigate();
	const toast = useToast();
	const [list, setList] = useState<Community[]>([]);
	const [users, setUsers] = useState<UserType[]>([]);
	const [pendingCommunityId, setPendingCommunityId] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState(false);
	const [createOpen, setCreateOpen] = useState(false);

	const loadData = useCallback(async () => {
		setLoading(true);
		setLoadError(false);
		try {
			const [communities, allUsers] = await Promise.all([
				api.getCommunitiesByMemberCount(),
				api.getUsers(),
			]);
			setList(communities);
			setUsers(allUsers);
		} catch {
			setLoadError(true);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		void loadData();
	}, [loadData]);

	const handleSubscriptionToggle = async (community: Community, isMember: boolean) => {
		if (!currentUser || pendingCommunityId) return;
		setPendingCommunityId(community.id);
		try {
			const result = isMember
				? await api.leaveCommunity(community.id, currentUser.id)
				: await api.joinCommunity(community.id, currentUser.id);
			if (!result.ok) {
				toast.error(
					result.error === "blocked"
						? "Вам закрыт доступ к этому сообществу."
						: result.error === "creator_cannot_leave"
							? "Создатель не может покинуть сообщество."
							: "Не удалось изменить подписку на сообщество.",
				);
			} else {
				toast.success(isMember ? "Вы отписались от сообщества" : "Вы подписались на сообщество");
				await loadData();
			}
		} catch {
			toast.error("Не удалось изменить подписку на сообщество. Попробуйте ещё раз.");
		} finally {
			setPendingCommunityId(null);
		}
	};

	const openCreate = () => {
		if (!currentUser) {
			navigate("/login", { state: { from: "/communities" } });
			return;
		}
		setCreateOpen(true);
	};

	const handleCreate = async (values: CommunityFormValues) => {
		if (!currentUser) return;
		const created = await api.createCommunity(values, currentUser);
		await loadData();
		setCreateOpen(false);
		toast.success(`Сообщество «${created.name}» создано`);
		navigate(`/community/${created.id}`);
	};

	const getAdmins = (community: Community) => {
		const ids = [community.creatorId, ...community.adminIds].filter(
			(id, index, array) => array.indexOf(id) === index,
		);
		return ids
			.map((id) => users.find((user) => user.id === id))
			.filter((user): user is UserType => Boolean(user));
	};

	return (
		<div className="communities-page">
			<div className="communities-container">
				<div className="communities-header">
					<h1>Сообщества</h1>
					<Button type="button" onClick={openCreate} className="shrink-0 self-start">
						Создать сообщество
					</Button>
				</div>

				{loading && <p className="communities-status">Загружаем сообщества…</p>}
				{loadError && (
					<p className="communities-status" role="alert">
						Не удалось загрузить сообщества.{" "}
						<button type="button" onClick={() => void loadData()}>
							Повторить
						</button>
					</p>
				)}
				{!loading && !loadError && list.length === 0 && (
					<p className="communities-status">Пока нет сообществ — создайте первое.</p>
				)}

				<div className="communities-list">
					{list.map((community) => {
						const admins = getAdmins(community);
						const isMember = currentUser ? community.memberIds.includes(currentUser.id) : false;
						const isCreator = currentUser?.id === community.creatorId;
						return (
							<article key={community.id} className="community-list-card">
								<img
									className="community-list-card__cover"
									src={community.coverUrl || "/mocks/community-placeholder.jpg"}
									alt=""
									loading="lazy"
								/>
								<span className="community-list-card__overlay" aria-hidden="true" />
								<div className="community-list-card__content">
									<div className="community-list-card__top">
										<Link
											to={`/community/${community.id}`}
											className="community-list-card__identity"
										>
											<span className="community-list-card__avatar">
												<img src={getCommunityIcon(community)} alt="" loading="lazy" />
											</span>
											<h2>{community.name}</h2>
										</Link>
										<div className="community-list-card__action">
											{isCreator ? (
												<span className="community-list-card__creator">Вы создатель</span>
											) : (
												<FollowButton
													active={isMember}
													pending={pendingCommunityId === community.id}
													onClick={() => void handleSubscriptionToggle(community, isMember)}
												/>
											)}
										</div>
									</div>
									<p className="community-list-card__description">
										{community.aboutShort || community.description}
									</p>
									{admins.length > 0 && (
										<div className="community-list-card__admins">
											<span className="community-list-card__admins-label">Админы:</span>
											{admins.map((admin) => (
												<span key={admin.id} className="community-list-card__admin">
													<img
														src={admin.avatarUrl || "/mocks/avatar-placeholder.jpg"}
														alt=""
														loading="lazy"
													/>
													{admin.fullName}
												</span>
											))}
										</div>
									)}
									<div className="community-list-card__stats">
										<span>
											<Users size={16} strokeWidth={1.8} aria-hidden="true" />
											{ruCount(community.memberIds.length, ["читатель", "читателя", "читателей"])}
										</span>
									</div>
								</div>
							</article>
						);
					})}
				</div>
			</div>

			{createOpen && (
				<CommunityFormModal
					mode="create"
					onClose={() => setCreateOpen(false)}
					onSubmit={handleCreate}
				/>
			)}
		</div>
	);
};

export default Communities;
