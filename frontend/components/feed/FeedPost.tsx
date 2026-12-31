import { ArrowRight, Eye, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Article, Community, User } from "../../types";
import { getCommunityIcon } from "../../utils/community";
import { getFeedContent } from "../../utils/feedContent";
import { getPostFormat, isLongPostText } from "../../utils/postFormat";
import { getFirstMarkdownImage, markdownToPlainText } from "../../utils/richText";
import ArticleBookmarkControl from "../articles/ArticleBookmarkControl";
import ArticleReactionsControl from "../articles/ArticleReactionsControl";
import PublicationTime from "../articles/PublicationTime";
import "./FeedPost.css";

export default function FeedPost({
	article,
	author,
	community,
	users,
	currentUser,
	onUpdated,
	draft = false,
}: {
	article: Article;
	author?: User;
	community?: Community;
	users: User[];
	currentUser: User | null;
	onUpdated: (patch: Partial<Article>) => void;
	draft?: boolean;
}) {
	const [error, setError] = useState("");
	const content = getFeedContent(article);
	// Cards show a single title plus body text and images; subheadings live on the article page.
	const textBlocks = content.blocks.filter((block) => block.type !== "image");
	const blockImages = content.blocks
		.filter((block) => block.type === "image")
		.map((block) => block.content);
	const inlineImages = content.blocks
		.map((block) => getFirstMarkdownImage(block.content))
		.filter((src): src is string => Boolean(src));
	const images = [...blockImages, ...inlineImages];
	const previewText = textBlocks.map((block) => markdownToPlainText(block.content)).join("\n");
	const format = getPostFormat(article);
	const showTitle =
		format === "long" && !!article.title.trim() && article.title.trim() !== previewText.trim();
	const articlePath = draft ? `/edit/${article.id}` : `/article/${article.id}`;
	const hasMore = !draft && isLongPostText(article);

	return (
		<article
			data-article-id={article.id}
			aria-labelledby={`post-${article.id}`}
			className={`feed-post${draft ? " feed-post--draft" : ""}`}
		>
			{author ? (
				<Link
					to={`/profile/${author.id}`}
					aria-label={`Профиль ${author.fullName}`}
					className="feed-post__avatar"
				>
					<img
						src={author.avatarUrl || "/mocks/avatar-placeholder.jpg"}
						alt=""
						width={48}
						height={48}
						loading="lazy"
					/>
				</Link>
			) : (
				<span className="feed-post__avatar" />
			)}
			<div className="feed-post__content">
				<header className="feed-post__header">
					{author ? (
						<Link to={`/profile/${author.id}`} className="feed-post__author">
							{author.fullName}
						</Link>
					) : (
						<span className="feed-post__metadata">Участник</span>
					)}
					<span className="feed-post__metadata feed-post__time">
						<span aria-hidden="true">·</span>
						<PublicationTime
							value={draft ? (article.updatedAt ?? article.createdAt) : article.createdAt}
						/>
					</span>
					{draft && (
						<span className="nn-tag nn-tag--draft">
							<span className="nn-tag__emoji" aria-hidden="true">
								✏️
							</span>
							Черновик
						</span>
					)}
					{format === "long" && (
						<span className="nn-tag nn-tag--post">
							<span className="nn-tag__emoji" aria-hidden="true">
								📝
							</span>
							Пост
						</span>
					)}
					{format === "short" && article.tag === "question" && (
						<span className="nn-tag nn-tag--question">
							<span className="nn-tag__emoji" aria-hidden="true">
								❓
							</span>
							Вопрос
						</span>
					)}
					{format === "short" && article.tag === "looking" && (
						<span className="nn-tag nn-tag--looking">
							<span className="nn-tag__emoji" aria-hidden="true">
								🔎
							</span>
							Ищу
						</span>
					)}
					{community && (
						<Link
							to={`/community/${community.id}`}
							className="nn-tag nn-tag--with-logo feed-post__club"
							aria-label={`Сообщество «${community.name}»`}
							title={`Открыть сообщество «${community.name}»`}
						>
							<img
								className="nn-tag__logo"
								src={getCommunityIcon(community)}
								alt=""
								width={22}
								height={22}
								loading="lazy"
							/>
							<span>{community.name}</span>
						</Link>
					)}
				</header>
				<h2 id={`post-${article.id}`} className={showTitle ? "feed-post__title" : "sr-only"}>
					<Link to={articlePath}>
						{article.title || `Публикация ${author?.fullName ?? "участника"}`}
					</Link>
				</h2>
				{textBlocks.length > 0 && previewText.trim() && (
					<Link to={articlePath} className="feed-post__text-link">
						<div className="feed-post__text">
							{textBlocks.map((block) => (
								<p key={block.id} className="whitespace-pre-wrap">
									{markdownToPlainText(block.content)}
								</p>
							))}
						</div>
					</Link>
				)}
				{images[0] && (
					<Link
						to={articlePath}
						aria-label={`Открыть изображение в публикации «${article.title}»`}
						className="feed-post__cover"
					>
						<img
							src={images[0]}
							alt={`Изображение к публикации «${article.title}»`}
							width={1200}
							height={675}
							loading="lazy"
						/>
					</Link>
				)}
				{draft && (
					<Link to={articlePath} className="feed-post__read-more">
						Продолжить редактирование <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
					</Link>
				)}
				{hasMore && (
					<Link to={articlePath} className="feed-post__read-more">
						Читать дальше <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
					</Link>
				)}
				{!draft && (
					<footer className="feed-post__footer">
						<ArticleReactionsControl
							appearance="feed-card"
							article={article}
							users={users}
							currentUser={currentUser}
							onUpdated={(updated) => onUpdated({ reactions: updated.reactions })}
						/>
						<div className="feed-post__metrics">
							<Link
								to={`${articlePath}#comments`}
								aria-label={`Комментарии: ${article.commentsCount}`}
								className="feed-post__metric"
							>
								<MessageSquare size={16} strokeWidth={1.8} aria-hidden="true" />
								<span>{article.commentsCount.toLocaleString("ru-RU")}</span>
							</Link>
							<ArticleBookmarkControl
								article={article}
								enabled={!!currentUser}
								appearance="feed-card"
								showCount
								onUpdated={onUpdated}
								onError={setError}
							/>
							<span className="feed-post__metric" title="Просмотры">
								<Eye size={16} strokeWidth={1.8} aria-hidden="true" />
								<span className="sr-only">Просмотры: </span>
								{article.views.toLocaleString("ru-RU")}
							</span>
						</div>
					</footer>
				)}
				{error && (
					<p role="alert" className="mb-2 text-sm text-red-700">
						{error}
					</p>
				)}
			</div>
		</article>
	);
}
