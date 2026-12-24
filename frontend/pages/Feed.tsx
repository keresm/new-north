import { useCallback, useEffect, useMemo, useState } from "react";
import FeedPost from "../components/feed/FeedPost";
import FeedSidebar from "../components/feed/FeedSidebar";
import InfiniteScrollSentinel from "../components/ui/InfiniteScrollSentinel";
import { api } from "../services/api";
import type { Article, Community, User } from "../types";
import { getPostFormat } from "../utils/postFormat";
import "./Home.css";

const FEED_PAGE_SIZE = 10;
const FETCH_PAGE_SIZE = 50;

type FeedFilter = "all" | "following" | "questions" | "posts" | "looking";

const FEED_FILTERS: { id: FeedFilter; label: string; emoji?: string }[] = [
	{ id: "all", label: "Все" },
	{ id: "following", label: "Мои подписки" },
	{ id: "questions", label: "Вопросы", emoji: "❓" },
	{ id: "posts", label: "Посты", emoji: "📝" },
	{ id: "looking", label: "Ищу", emoji: "🔎" },
];

export default function Feed({ currentUser }: { currentUser: User | null }) {
	const [users, setUsers] = useState<User[]>([]);
	const [communities, setCommunities] = useState<Community[]>([]);
	const [followingIds, setFollowingIds] = useState<string[]>([]);
	const [metadataError, setMetadataError] = useState(false);
	const [metadataLoading, setMetadataLoading] = useState(true);
	const [allArticles, setAllArticles] = useState<Article[]>([]);
	const [feedLoading, setFeedLoading] = useState(true);
	const [feedError, setFeedError] = useState(false);
	const [filter, setFilter] = useState<FeedFilter>("all");
	const [visibleCount, setVisibleCount] = useState(FEED_PAGE_SIZE);

	const loadFeed = useCallback(async () => {
		setFeedError(false);
		setFeedLoading(true);
		try {
			const collected: Article[] = [];
			let offset = 0;
			for (;;) {
				const page = await api.getFeed(FETCH_PAGE_SIZE, offset);
				collected.push(...page.items);
				if (!page.hasMore || page.items.length === 0) break;
				offset += page.items.length;
				if (offset >= 500) break;
			}
			setAllArticles(collected);
			setVisibleCount(FEED_PAGE_SIZE);
		} catch {
			setFeedError(true);
		} finally {
			setFeedLoading(false);
		}
	}, []);

	const loadMetadata = useCallback(async () => {
		setMetadataError(false);
		setMetadataLoading(true);
		try {
			const [allUsers, allCommunities, following] = await Promise.all([
				api.getUsers(),
				api.getCommunities(),
				currentUser ? api.getFollowing(currentUser.id) : Promise.resolve([]),
			]);
			setUsers(allUsers);
			setCommunities(allCommunities);
			setFollowingIds(following ?? []);
		} catch {
			setMetadataError(true);
		} finally {
			setMetadataLoading(false);
		}
	}, [currentUser]);

	useEffect(() => {
		void loadMetadata();
	}, [loadMetadata]);

	useEffect(() => {
		void loadFeed();
	}, [loadFeed]);

	const memberCommunityIds = useMemo(
		() =>
			new Set(
				communities
					.filter((community) => currentUser && community.memberIds.includes(currentUser.id))
					.map((community) => community.id),
			),
		[communities, currentUser],
	);

	const filteredArticles = useMemo(() => {
		switch (filter) {
			case "following":
				return allArticles.filter(
					(article) =>
						followingIds.includes(article.authorId) ||
						(!!article.communityId && memberCommunityIds.has(article.communityId)),
				);
			case "questions":
				return allArticles.filter(
					(article) => getPostFormat(article) === "short" && article.tag === "question",
				);
			case "posts":
				return allArticles.filter((article) => getPostFormat(article) === "long");
			case "looking":
				return allArticles.filter(
					(article) => getPostFormat(article) === "short" && article.tag === "looking",
				);
			default:
				return allArticles;
		}
	}, [allArticles, filter, followingIds, memberCommunityIds]);

	const visibleArticles = filteredArticles.slice(0, visibleCount);
	const hasMore = visibleCount < filteredArticles.length;
	const emptyText =
		filter === "following"
			? "Пока нет публикаций от ваших подписок."
			: filter === "questions"
				? "Пока нет вопросов."
				: filter === "posts"
					? "Пока нет постов."
					: filter === "looking"
						? "Пока нет публикаций с тегом «Ищу»."
						: "Пока нет публикаций.";

	return (
		<div className="nn-home">
			<div className="home-grid">
				<main className="home-feed">
					<h1>Главная</h1>
					<fieldset className="home-filters">
						<legend className="sr-only">Фильтры ленты</legend>
						{FEED_FILTERS.map((option) => {
							const active = filter === option.id;
							return (
								<button
									key={option.id}
									type="button"
									aria-pressed={active}
									className={`home-filter${active ? " home-filter--active" : ""}`}
									onClick={() => {
										setFilter(option.id);
										setVisibleCount(FEED_PAGE_SIZE);
									}}
								>
									{option.emoji && <span aria-hidden="true">{option.emoji}</span>}
									{option.label}
								</button>
							);
						})}
					</fieldset>
					<div aria-busy={feedLoading}>
						{metadataError && (
							<div role="alert" className="home-notice">
								Не удалось загрузить авторов и сообщества.{" "}
								<button type="button" onClick={() => void loadMetadata()}>
									Повторить
								</button>
							</div>
						)}
						{feedLoading && (
							<p className="home-empty" role="status">
								Загружаем публикации…
							</p>
						)}
						{!feedLoading && (
							<div className="home-feed__posts">
								{visibleArticles.map((article) => (
									<FeedPost
										key={article.id}
										article={article}
										author={users.find((user) => user.id === article.authorId)}
										community={communities.find(
											(community) => community.id === article.communityId,
										)}
										users={users}
										currentUser={currentUser}
										onUpdated={(patch) =>
											setAllArticles((previous) =>
												previous.map((item) =>
													item.id === article.id ? { ...item, ...patch } : item,
												),
											)
										}
									/>
								))}
							</div>
						)}
						{feedError && (
							<div role="alert" className="home-notice">
								Не удалось загрузить публикации.{" "}
								<button type="button" onClick={() => void loadFeed()}>
									Повторить
								</button>
							</div>
						)}
						{!feedLoading && !feedError && filteredArticles.length === 0 && (
							<p className="home-empty" role="status">
								{emptyText}
							</p>
						)}
						{!feedError && filteredArticles.length > 0 && (
							<InfiniteScrollSentinel
								hasMore={hasMore}
								loading={false}
								onLoadMore={() =>
									setVisibleCount((count) =>
										Math.min(filteredArticles.length, count + FEED_PAGE_SIZE),
									)
								}
							/>
						)}
					</div>
				</main>
				<FeedSidebar
					communities={communities}
					users={users}
					loading={metadataLoading}
					loadError={metadataError}
				/>
			</div>
		</div>
	);
}
