import { Loader2, PenTool } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CommunityFormModal, {
	type CommunityFormValues,
} from "../components/community/CommunityFormModal";
import FeedPost from "../components/feed/FeedPost";
import FollowButton from "../components/ui/FollowButton";
import InfiniteScrollSentinel from "../components/ui/InfiniteScrollSentinel";
import { useToast } from "../components/ui/ToastProvider";
import { useInfiniteArticles } from "../hooks/useInfiniteArticles";
import { api } from "../services/api";
import type { Article as ArticleType, Community, User as UserType } from "../types";
import { getCommunityIcon } from "../utils/community";
import { getArticlePlainText, getPostFormat } from "../utils/postFormat";
import { ruCount } from "../utils/profile";
import "./CommunityView.css";

type Props = {
	currentUser: UserType | null;
};

const CommunityView: React.FC<Props> = ({ currentUser }) => {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [community, setCommunity] = useState<Community | null>(null);
	const [users, setUsers] = useState<UserType[]>([]);
	const [loadError, setLoadError] = useState(false);
	const [joinPending, setJoinPending] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [pendingArticles, setPendingArticles] = useState<ArticleType[]>([]);
	const [moderatingId, setModeratingId] = useState<string | null>(null);
	const toast = useToast();

	const fetchArticles = useCallback(
		(limit: number, offset: number) =>
			id
				? api.getCommunityArticles(id, limit, offset)
				: Promise.resolve({ items: [], hasMore: false }),
		[id],
	);
	const {
		articles,
		hasMore,
		loading: articlesLoading,
		loadMore,
		reload: reloadArticles,
		setArticles,
	} = useInfiniteArticles(id ?? "", fetchArticles);

	const loadPending = useCallback(async () => {
		if (!id || !currentUser) {
			setPendingArticles([]);
			return;
		}
		try {
			const page = await api.getPendingCommunityArticles(id);
			setPendingArticles(page.items ?? []);
		} catch {
			setPendingArticles([]);
		}
	}, [id, currentUser]);

	const refresh = useCallback(async () => {
		if (!id) return;
		setLoadError(false);
		try {
			const [c, allUsers] = await Promise.all([api.getCommunityById(id), api.getUsers()]);
			setCommunity(c || null);
			setUsers(allUsers);
		} catch {
			setLoadError(true);
		}
	}, [id]);

	const refreshPage = useCallback(async () => {
		await refresh();
		await loadPending();
	}, [refresh, loadPending]);

	const refreshAll = useCallback(async () => {
		await Promise.all([refresh(), reloadArticles()]);
	}, [refresh, reloadArticles]);

	useEffect(() => {
		window.scrollTo(0, 0);
		setCommunity(null);
		setLoadError(false);
		setPendingArticles([]);
		void refreshPage();
	}, [refreshPage]);

	const handleJoin = async () => {
		if (!currentUser || !community || joinPending) return;
		setJoinPending(true);
		try {
			const r = await api.joinCommunity(community.id, currentUser.id);
			if (!r.ok) {
				toast.error(
					r.error === "blocked"
						? "Вам закрыт доступ к этому сообществу."
						: "Не удалось подписаться на сообщество.",
				);
			} else {
				toast.success("Вы подписались на сообщество");
			}
			await refreshAll();
		} catch {
			toast.error("Не удалось подписаться на сообщество. Попробуйте ещё раз.");
		} finally {
			setJoinPending(false);
		}
	};

	const handleLeave = async () => {
		if (!currentUser || !community || joinPending) return;
		setJoinPending(true);
		try {
			const r = await api.leaveCommunity(community.id, currentUser.id);
			if (!r.ok) {
				toast.error(
					r.error === "creator_cannot_leave"
						? "Создатель не может покинуть сообщество (передайте права или удалите группу в будущей версии)."
						: "Не удалось отписаться от сообщества.",
				);
			} else {
				toast.success("Вы отписались от сообщества");
			}
			await refreshAll();
		} catch {
			toast.error(
				"Создатель не может покинуть сообщество (передайте права или удалите группу в будущей версии).",
			);
		} finally {
			setJoinPending(false);
		}
	};

	const handlePromote = async (targetId: string) => {
		if (!currentUser || !community) return;
		try {
			await api.promoteCommunityAdmin(community.id, currentUser.id, targetId);
			const handle = getUser(targetId)?.telegramHandle;
			toast.success(handle ? `@${handle} назначен админом` : "Участник назначен админом");
		} catch {
			toast.error("Не удалось назначить админа. Попробуйте ещё раз.");
		}
		await refreshAll();
	};

	const handleBlock = async (targetId: string) => {
		if (!currentUser || !community) return;
		try {
			const r = await api.blockUserFromCommunity(community.id, currentUser.id, targetId);
			if (!r.ok && r.error === "cannot_block_creator") {
				toast.error("Нельзя заблокировать создателя.");
			} else if (!r.ok) {
				toast.error("Не удалось заблокировать участника.");
			} else {
				const handle = getUser(targetId)?.telegramHandle;
				toast.success(handle ? `@${handle} заблокирован` : "Участник заблокирован");
			}
		} catch {
			toast.error("Не удалось заблокировать участника. Попробуйте ещё раз.");
		}
		await refreshAll();
	};

	const handleModerate = async (articleId: string, status: "published" | "rejected") => {
		if (!currentUser || moderatingId) return;
		setModeratingId(articleId);
		try {
			await api.moderateArticle(articleId, status);
			toast.success(status === "published" ? "Пост опубликован" : "Пост отклонён");
			await Promise.all([reloadArticles(), loadPending()]);
		} catch {
			toast.error("Не удалось изменить статус поста. Попробуйте ещё раз.");
		} finally {
			setModeratingId(null);
		}
	};

	const handleEditSubmit = async (values: CommunityFormValues) => {
		if (!community) return;
		const updated = await api.updateCommunity(community.id, values);
		setCommunity(updated);
		setEditOpen(false);
		toast.success("Сообщество обновлено");
	};

	const handleJoinClick = () => {
		if (!community || joinPending) return;
		if (!currentUser) {
			navigate("/login", { state: { from: `/community/${community.id}` } });
			return;
		}
		handleJoin();
	};

	if (!id || loadError) {
		return (
			<div className="nn-community">
				<div className="community-status" role={loadError ? "alert" : "status"}>
					{loadError ? (
						<>
							<p>Не удалось загрузить сообщество.</p>
							<button type="button" className="community-action" onClick={() => void refresh()}>
								Попробовать снова
							</button>
						</>
					) : (
						<>
							<span className="sr-only">Загружаем сообщество</span>
							<Loader2 className="animate-spin text-north-400" aria-hidden="true" />
						</>
					)}
				</div>
			</div>
		);
	}

	if (!community) {
		return (
			<div className="nn-community">
				<div className="community-status" role="status">
					<span className="sr-only">Загружаем сообщество</span>
					<Loader2 className="animate-spin text-north-400" aria-hidden="true" />
				</div>
			</div>
		);
	}

	const isMember = currentUser ? community.memberIds.includes(currentUser.id) : false;
	const isCreator = currentUser?.id === community.creatorId;
	const isAdmin = currentUser ? community.adminIds.includes(currentUser.id) : false;
	const isModerator = isCreator || isAdmin;
	const shortDescription = community.aboutShort.trim() || community.description.trim();
	const memberUsers = community.memberIds
		.map((uid) => users.find((u) => u.id === uid))
		.filter((u): u is UserType => Boolean(u))
		.slice(0, 3);

	const getUser = (uid: string) => users.find((u) => u.id === uid);

	const handleWriteClick = () => {
		if (!currentUser) {
			navigate("/login", { state: { from: `/write?community=${community.id}` } });
			return;
		}
		if (isMember) {
			navigate(`/write?community=${community.id}`);
			return;
		}
		toast.info("Подпишитесь на сообщество, чтобы написать пост.");
	};

	return (
		<div className="nn-community">
			<div className="community-column">
				<section className="community-card" aria-labelledby="community-name">
					<div className="community-cover">
						{community.coverUrl ? (
							<img src={community.coverUrl} alt="" />
						) : (
							<div className="community-cover__fallback" aria-hidden="true" />
						)}
					</div>
					<div className="community-card__body">
						<div className="community-card__avatar">
							<img src={getCommunityIcon(community)} alt="" />
						</div>
						<div className="community-card__actions">
							{isModerator && (
								<button type="button" className="community-write" onClick={() => setEditOpen(true)}>
									Редактировать
								</button>
							)}
							{!isMember && (
								<FollowButton active={false} pending={joinPending} onClick={handleJoinClick} />
							)}
							{currentUser && isMember && !isCreator && (
								<FollowButton active={true} pending={joinPending} onClick={handleLeave} />
							)}
						</div>
						<h1 id="community-name" className="community-card__name">
							{community.name}
						</h1>
						{shortDescription && <p className="community-card__description">{shortDescription}</p>}
						<div className="community-card__meta">
							<Link
								to={`/community/${community.id}/members`}
								className="community-readers"
								title="Список участников"
							>
								{memberUsers.length > 0 && (
									<span className="community-readers__faces" aria-hidden="true">
										{memberUsers.map((member) => (
											<img
												key={member.id}
												src={member.avatarUrl || "/mocks/avatar-placeholder.jpg"}
												alt=""
											/>
										))}
									</span>
								)}
								<span>
									{ruCount(community.memberIds.length, ["читатель", "читателя", "читателей"])}
								</span>
							</Link>
						</div>
					</div>
				</section>

				<section className="community-posts" aria-labelledby="community-posts-title">
					<div className="community-posts__header">
						<h2 id="community-posts-title">Публикации</h2>
						<button type="button" className="community-write" onClick={handleWriteClick}>
							<PenTool size={16} aria-hidden="true" /> Написать
						</button>
					</div>
					<div className="community-posts__list">
						{articles.map((article) => (
							<FeedPost
								key={article.id}
								article={article}
								author={users.find((user) => user.id === article.authorId)}
								community={community}
								users={users}
								currentUser={currentUser}
								onUpdated={(patch) =>
									setArticles((previous) =>
										previous.map((item) => (item.id === article.id ? { ...item, ...patch } : item)),
									)
								}
							/>
						))}
						{!articlesLoading && articles.length === 0 && (
							<p className="community-posts__empty">Пока нет постов в этом сообществе.</p>
						)}
						<InfiniteScrollSentinel
							hasMore={hasMore}
							loading={articlesLoading}
							onLoadMore={loadMore}
						/>
					</div>
				</section>

				{isModerator && (
					<section className="community-pending">
						<h2>
							Предложенные посты
							{pendingArticles.length > 0 && (
								<span className="community-pending__count">{pendingArticles.length}</span>
							)}
						</h2>
						<p className="community-pending__hint">
							Посты участников, которые ждут вашего одобрения. После публикации они появятся на
							странице сообщества.
						</p>
						{pendingArticles.length === 0 ? (
							<p className="community-pending__empty">Постов на модерации пока нет.</p>
						) : (
							<ul className="community-pending__list">
								{pendingArticles.map((article) => {
									const author = users.find((user) => user.id === article.authorId);
									const format = getPostFormat(article);
									const text = getArticlePlainText(article).trim();
									return (
										<li key={article.id} className="community-pending__item">
											<div className="community-pending__meta">
												{author && (
													<Link to={`/profile/${author.id}`} className="community-pending__author">
														@{author.telegramHandle}
													</Link>
												)}
												{format === "long" && <span className="nn-tag nn-tag--post">📝 Пост</span>}
												{format === "short" && article.tag === "question" && (
													<span className="nn-tag nn-tag--question">❓ Вопрос</span>
												)}
												{format === "short" && article.tag === "looking" && (
													<span className="nn-tag nn-tag--looking">🔎 Ищу</span>
												)}
											</div>
											{article.title.trim() && (
												<p className="community-pending__title">{article.title}</p>
											)}
											<p className="community-pending__text">
												{text.length > 260 ? `${text.slice(0, 260)}…` : text}
											</p>
											<div className="community-pending__actions">
												<button
													type="button"
													className="community-pending__approve"
													disabled={moderatingId === article.id}
													onClick={() => void handleModerate(article.id, "published")}
												>
													Опубликовать
												</button>
												<button
													type="button"
													className="community-pending__reject"
													disabled={moderatingId === article.id}
													onClick={() => void handleModerate(article.id, "rejected")}
												>
													Отклонить
												</button>
											</div>
										</li>
									);
								})}
							</ul>
						)}
					</section>
				)}

				{isModerator && (
					<section className="community-moderation">
						<h2>Участники и модерация</h2>
						<p className="community-moderation__hint">
							Создатель может назначать админов. Админы и создатель могут редактировать посты в
							сообществе и блокировать участников (кроме создателя).
						</p>
						<ul className="community-moderation__list">
							{community.memberIds.map((uid) => {
								const u = getUser(uid);
								if (!u) return null;
								const admin = community.adminIds.includes(uid);
								return (
									<li key={uid} className="community-moderation__row">
										<div>
											<Link to={`/profile/${uid}`} className="community-moderation__user">
												@{u.telegramHandle}
											</Link>
											{uid === community.creatorId && (
												<span className="community-moderation__tag">создатель</span>
											)}
											{admin && uid !== community.creatorId && (
												<span className="community-moderation__tag">админ</span>
											)}
										</div>
										<div className="community-moderation__controls">
											{isCreator && uid !== community.creatorId && !admin && (
												<button
													type="button"
													className="community-moderation__link"
													onClick={() => handlePromote(uid)}
												>
													Сделать админом
												</button>
											)}
											{isModerator && uid !== community.creatorId && (
												<button
													type="button"
													className="community-moderation__link community-moderation__link--danger"
													onClick={() => handleBlock(uid)}
												>
													Заблокировать
												</button>
											)}
										</div>
									</li>
								);
							})}
						</ul>
					</section>
				)}
			</div>
			{editOpen && community && (
				<CommunityFormModal
					mode="edit"
					initial={{
						name: community.name,
						aboutShort: community.aboutShort,
						description: community.description,
						coverUrl: community.coverUrl,
						avatarUrl: community.avatarUrl ?? "",
					}}
					onClose={() => setEditOpen(false)}
					onSubmit={handleEditSubmit}
				/>
			)}
		</div>
	);
};

export default CommunityView;
