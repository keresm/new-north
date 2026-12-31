import { ArrowLeft, Edit2, Eye, Loader2, Reply, Trash2 } from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ArticleBookmarkControl from "../components/articles/ArticleBookmarkControl";
import ArticleReactionsControl from "../components/articles/ArticleReactionsControl";
import Button from "../components/ui/Button";
import CommunityPostBadge from "../components/ui/CommunityPostBadge";
import { useToast } from "../components/ui/ToastProvider";
import { api } from "../services/api";
import type {
	Article as ArticleType,
	Comment as CommentType,
	Community,
	User as UserType,
} from "../types";
import { getCommunityIcon } from "../utils/community";
import { renderInlineFormatted } from "../utils/inlineFormat";
import { getPostFormat } from "../utils/postFormat";
import { getUserHandle } from "../utils/profile";
import { isRichHtml, RichTextContent, sanitizeRichHtml } from "../utils/richText";
import "./ArticleView.css";

type Props = {
	currentUser: UserType | null;
};

function formatCommentDate(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	const dayMonth = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(date);
	const time = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(
		date,
	);
	return `${dayMonth} в ${time}`;
}

function formatPostDate(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat("ru-RU", {
		day: "numeric",
		month: "long",
		year: "numeric",
	}).format(date);
}

const ArticleView: React.FC<Props> = ({ currentUser }) => {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const toast = useToast();
	const [article, setArticle] = useState<ArticleType | null>(null);
	const [author, setAuthor] = useState<UserType | null>(null);
	const [commentText, setCommentText] = useState("");
	const [bookmarkError, setBookmarkError] = useState("");
	const [users, setUsers] = useState<UserType[]>([]);
	const [community, setCommunity] = useState<Community | null>(null);
	const [accessDenied, setAccessDenied] = useState(false);
	const [votePending, setVotePending] = useState<string | null>(null);
	const [replyTo, setReplyTo] = useState<string | null>(null);
	const [replyText, setReplyText] = useState("");

	useEffect(() => {
		(async () => {
			setAccessDenied(false);
			try {
				const usersList = await api.getUsers();
				setUsers(usersList);
				if (!id) return;
				const a = await api.getArticleById(id);
				if (a) {
					setArticle(a);
					const authorUser =
						usersList.find((u) => u.id === a.authorId) || (await api.getUserById(a.authorId));
					if (authorUser) setAuthor(authorUser);
					const comm = a.communityId ? ((await api.getCommunityById(a.communityId)) ?? null) : null;
					setCommunity(comm);
				} else {
					setArticle(null);
					setAuthor(null);
					setCommunity(null);
				}
			} catch {
				setArticle(null);
				setAuthor(null);
				setCommunity(null);
				setAccessDenied(true);
			}
		})();
	}, [id]);

	const loadedArticleId = article?.id;
	useEffect(() => {
		if (loadedArticleId && window.location.hash === "#comments") {
			requestAnimationFrame(() => document.getElementById("comments")?.scrollIntoView());
		}
	}, [loadedArticleId]);

	const goBack = () => {
		const index = (window.history.state as { idx?: number } | null)?.idx ?? 0;
		if (index > 0) navigate(-1);
		else navigate("/");
	};

	const handleDelete = async () => {
		if (!window.confirm("Удалить эту публикацию?")) return;
		try {
			if (id) await api.deleteArticle(id);
			toast.success("Публикация удалена");
			navigate("/");
		} catch {
			toast.error("Не удалось удалить публикацию. Попробуйте ещё раз.");
		}
	};

	const handlePostComment = async (parentId?: string) => {
		if (!currentUser || !article) return;
		const text = parentId ? replyText.trim() : commentText.trim();
		if (!text) return;
		try {
			const updatedArticle = await api.addComment(article.id, text, parentId);
			if (updatedArticle) {
				setArticle(updatedArticle);
				if (parentId) {
					setReplyText("");
					setReplyTo(null);
				} else {
					setCommentText("");
				}
				toast.success(parentId ? "Ответ добавлен" : "Комментарий добавлен");
			} else {
				toast.error("Не удалось добавить комментарий. Попробуйте ещё раз.");
			}
		} catch {
			toast.error("Не удалось добавить комментарий. Попробуйте ещё раз.");
		}
	};

	const handleCommentVote = async (commentId: string) => {
		if (!currentUser || !article || votePending) return;
		setVotePending(commentId);
		try {
			const updatedArticle = await api.toggleCommentVote(article.id, commentId);
			setArticle(updatedArticle);
		} catch {
			toast.error("Не удалось изменить оценку комментария. Попробуйте ещё раз.");
		} finally {
			setVotePending(null);
		}
	};

	if (accessDenied) {
		return (
			<div className="max-w-xl mx-auto px-4 py-16 text-center">
				<button
					type="button"
					onClick={goBack}
					className="inline-flex items-center text-north-500 hover:text-north-800 mb-8 transition-colors"
				>
					<ArrowLeft size={20} className="mr-2" /> Назад
				</button>
				<p className="text-north-700 text-lg">
					Эта публикация доступна только участникам сообщества («только для своих»).
				</p>
				{!currentUser && (
					<p className="mt-6 text-north-600">
						<Link
							to="/login"
							state={{ from: id ? `/article/${id}` : "/" }}
							className="text-north-900 font-medium underline"
						>
							Войти в аккаунт
						</Link>
					</p>
				)}
			</div>
		);
	}

	if (!article || !author)
		return (
			<div className="flex justify-center p-20">
				<Loader2 className="animate-spin text-north-400" />
			</div>
		);

	const isOwner = currentUser?.id === article.authorId;
	const canEdit = isOwner;
	const isPublicPost = (article.audience ?? "public") !== "community_only";
	const isLongPost = getPostFormat(article) === "long";
	const showBack = !(isPublicPost && !currentUser);
	const role = [author.occupation?.trim(), author.company?.trim()].filter(Boolean).join(" at ");
	const location = [author.city?.trim(), author.country?.trim()].filter(Boolean).join(", ");
	const handle = getUserHandle(author);
	const getCommentAuthor = (authorId: string) => users.find((u) => u.id === authorId);
	const allComments = article.comments ?? [];
	const commentIds = new Set(allComments.map((comment) => comment.id));
	const childrenByParent = new Map<string, CommentType[]>();
	for (const comment of allComments) {
		const parentKey = comment.parentId && commentIds.has(comment.parentId) ? comment.parentId : "";
		const list = childrenByParent.get(parentKey) ?? [];
		list.push(comment);
		childrenByParent.set(parentKey, list);
	}
	const sortComments = (list: CommentType[]) =>
		[...list].sort(
			(a, b) =>
				(b.votesCount ?? 0) - (a.votesCount ?? 0) ||
				Date.parse(a.createdAt) - Date.parse(b.createdAt),
		);
	const rootComments = sortComments(childrenByParent.get("") ?? []);

	const renderComment = (comment: CommentType, depth: number) => {
		const cAuthor = getCommentAuthor(comment.authorId);
		const cHandle = cAuthor ? getUserHandle(cAuthor) : "";
		const votesCount = comment.votesCount ?? 0;
		const voted = comment.voted ?? false;
		const replies = sortComments(childrenByParent.get(comment.id) ?? []);
		return (
			<div key={comment.id} className="comment-item">
				<Link
					to={cAuthor ? `/profile/${cAuthor.id}` : "#comments"}
					className={`comment-avatar${depth > 0 ? " comment-avatar--reply" : ""}`}
				>
					{cAuthor ? (
						<img src={cAuthor.avatarUrl || "/mocks/avatar-placeholder.jpg"} alt="" />
					) : (
						<span aria-hidden="true" />
					)}
				</Link>
				<div className="comment-body">
					<div className="comment-head">
						<div className="comment-author-wrap">
							<div className="comment-author-line">
								<span className="comment-author">{cAuthor?.fullName || "Участник"}</span>
								{cHandle && <span className="comment-handle">@{cHandle}</span>}
							</div>
							<span className="comment-date">{formatCommentDate(comment.createdAt)}</span>
						</div>
						<button
							type="button"
							disabled={!currentUser || votePending === comment.id}
							onClick={() => void handleCommentVote(comment.id)}
							aria-pressed={voted}
							aria-label={`${voted ? "Убрать" : "Поставить"} +1, ${votesCount}`}
							title={
								currentUser ? (voted ? "Убрать +1" : "Поставить +1") : "Войдите, чтобы голосовать"
							}
							className="comment-plus"
						>
							{votePending === comment.id ? (
								<Loader2
									size={15}
									className="animate-spin motion-reduce:animate-none"
									aria-hidden="true"
								/>
							) : (
								`+${votesCount}`
							)}
						</button>
					</div>
					<p className="comment-text">{comment.text}</p>
					{currentUser && (
						<div className="comment-actions">
							<button
								type="button"
								className="comment-reply-btn"
								onClick={() => {
									setReplyTo(replyTo === comment.id ? null : comment.id);
									setReplyText("");
								}}
							>
								<Reply size={15} aria-hidden="true" /> ответить
							</button>
						</div>
					)}
					{replyTo === comment.id && currentUser && (
						<div className="comment-reply-form">
							<textarea
								value={replyText}
								onChange={(event) => setReplyText(event.target.value)}
								placeholder={`Ответить ${cAuthor?.fullName ?? "участнику"}…`}
							/>
							<div className="comment-reply-form__actions">
								<button
									type="button"
									className="comment-reply-cancel"
									onClick={() => {
										setReplyTo(null);
										setReplyText("");
									}}
								>
									Отмена
								</button>
								<button
									type="button"
									className="comment-reply-submit"
									disabled={!replyText.trim()}
									onClick={() => void handlePostComment(comment.id)}
								>
									Ответить
								</button>
							</div>
						</div>
					)}
					{replies.length > 0 && (
						<div className="comment-children">
							{replies.map((reply) => renderComment(reply, depth + 1))}
						</div>
					)}
				</div>
			</div>
		);
	};

	const renderTags = () => (
		<>
			{!isPublicPost && (
				<span className="nn-tag nn-tag--private">
					<span className="nn-tag__emoji" aria-hidden="true">
						🔒
					</span>
					Только для своих
				</span>
			)}
			{isPublicPost && isLongPost && (
				<span className="nn-tag nn-tag--public">
					<span className="nn-tag__emoji" aria-hidden="true">
						🗣️
					</span>
					Публичный пост
				</span>
			)}
			{isLongPost && (
				<span className="nn-tag nn-tag--post">
					<span className="nn-tag__emoji" aria-hidden="true">
						📝
					</span>
					Пост
				</span>
			)}
			{!isLongPost && article.tag === "question" && (
				<span className="nn-tag nn-tag--question">
					<span className="nn-tag__emoji" aria-hidden="true">
						❓
					</span>
					Вопрос
				</span>
			)}
			{!isLongPost && article.tag === "looking" && (
				<span className="nn-tag nn-tag--looking">
					<span className="nn-tag__emoji" aria-hidden="true">
						🔎
					</span>
					Ищу
				</span>
			)}
			{community && (
				<CommunityPostBadge
					communityId={community.id}
					name={community.name}
					imageUrl={getCommunityIcon(community)}
				/>
			)}
		</>
	);

	const commentsSection = (
		<div className="space-y-8">
			<h3 id="comments" className="scroll-mt-24 font-serif text-2xl font-bold text-north-900">
				Комментарии ({allComments.length})
			</h3>

			{currentUser ? (
				<div className="flex gap-4">
					<img
						src={currentUser.avatarUrl || "/mocks/avatar-placeholder.jpg"}
						alt={currentUser.fullName}
						className="w-10 h-10 rounded-full object-cover shrink-0"
					/>
					<div className="flex-1">
						<textarea
							className="w-full p-4 rounded-xl border border-north-200 focus:outline-none focus:ring-2 focus:ring-north-400 min-h-[100px] resize-none"
							placeholder="Напишите комментарий…"
							value={commentText}
							onChange={(e) => setCommentText(e.target.value)}
						/>
						<div className="flex justify-end mt-2">
							<Button onClick={() => void handlePostComment()} disabled={!commentText.trim()}>
								Отправить
							</Button>
						</div>
					</div>
				</div>
			) : (
				<p className="text-north-500">
					Чтобы оставлять комментарии и ставить +1, пожалуйста,{" "}
					<Link to="/login" className="text-north-800 underline">
						войдите в аккаунт
					</Link>
					.
				</p>
			)}

			<div className="comment-thread">
				{rootComments.map((comment) => renderComment(comment, 0))}
				{allComments.length === 0 && (
					<p className="text-north-400 italic">
						Пока нет комментариев. Будьте первым, кто начнет обсуждение!
					</p>
				)}
			</div>
		</div>
	);

	const backButton = showBack ? (
		<button
			type="button"
			onClick={goBack}
			className="inline-flex items-center text-north-500 hover:text-north-800 mb-3 transition-colors"
		>
			<ArrowLeft size={20} className="mr-2" /> Назад
		</button>
	) : null;

	if (!isLongPost) {
		return (
			<article className="article-page max-w-3xl mx-auto px-4 py-6">
				{backButton}
				<div className="short-post-card">
					<div className="short-post-head">
						<Link to={`/profile/${author.id}`} className="short-post-avatar-link">
							<img
								src={author.avatarUrl || "/mocks/avatar-placeholder.jpg"}
								alt={author.fullName}
								className="short-post-avatar"
							/>
						</Link>
						<div className="short-post-head__main">
							<div className="short-post-head__top">
								<div className="short-post-author">
									<Link to={`/profile/${author.id}`} className="short-post-author__name">
										{author.fullName}
									</Link>
									{handle && (
										<Link to={`/profile/${author.id}`} className="short-post-author__handle">
											@{handle}
										</Link>
									)}
								</div>
								<div className="short-post-tags">{renderTags()}</div>
							</div>
							{role && <p className="short-post-role">{role}</p>}
							{location && (
								<p className="short-post-location">
									<span aria-hidden="true">📍</span> {location}
								</p>
							)}
						</div>
					</div>

					<div className="short-post-content">
						{article.blocks?.length ? (
							article.blocks.map((block) =>
								block.type === "image" ? (
									<img key={block.id} src={block.content} alt="" className="short-post-image" />
								) : (
									<p key={block.id} className="whitespace-pre-wrap">
										{block.content}
									</p>
								),
							)
						) : (
							<p className="whitespace-pre-wrap">{article.content}</p>
						)}
					</div>

					<div className="short-post-meta">
						<span title={new Date(article.createdAt).toLocaleString("ru-RU")}>
							{formatPostDate(article.createdAt)}
						</span>
						<span className="short-post-meta__item" title="Просмотры">
							<Eye size={17} strokeWidth={1.8} aria-hidden="true" />
							<span className="sr-only">Просмотры: </span>
							<span className="tabular-nums">{article.views.toLocaleString("ru-RU")}</span>
						</span>
						<ArticleBookmarkControl
							article={article}
							enabled={!!currentUser}
							onUpdated={(state) =>
								setArticle((previous) => (previous ? { ...previous, ...state } : previous))
							}
							onError={setBookmarkError}
						/>
					</div>
					{bookmarkError && (
						<p role="alert" className="mt-2 text-sm text-red-700">
							{bookmarkError}
						</p>
					)}

					<div className="short-post-reactions">
						<ArticleReactionsControl
							article={article}
							users={users}
							currentUser={currentUser}
							onUpdated={(updated) =>
								setArticle((previous) =>
									previous ? { ...previous, reactions: updated.reactions } : previous,
								)
							}
							richHover
						/>
					</div>

					{isOwner && (
						<div className="short-post-owner-actions">
							{canEdit && (
								<Link to={`/edit/${article.id}`}>
									<Button variant="secondary" className="px-3">
										<Edit2 size={16} />
									</Button>
								</Link>
							)}
							<Button variant="danger" className="px-3" onClick={handleDelete}>
								<Trash2 size={16} />
							</Button>
						</div>
					)}
				</div>
				<div className="mt-6">{commentsSection}</div>
			</article>
		);
	}

	return (
		<article className="article-page max-w-3xl mx-auto px-4 py-6">
			{backButton}

			<header className="mb-5">
				<div className="mb-2 flex flex-wrap items-center justify-center gap-1.5">
					{renderTags()}
				</div>

				{article.title.trim() && (
					<h1 className="mb-2 text-center text-4xl font-extrabold leading-[1.1] tracking-[-0.03em] text-north-900 md:text-5xl">
						{article.title}
					</h1>
				)}

				<div className="mb-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-north-500">
					<span title={new Date(article.createdAt).toLocaleString("ru-RU")}>
						{formatPostDate(article.createdAt)}
					</span>
					<span
						className="inline-flex min-h-9 items-center gap-1 rounded-lg px-1.5"
						title="Просмотры"
					>
						<Eye size={17} strokeWidth={1.8} aria-hidden="true" />
						<span className="sr-only">Просмотры: </span>
						<span className="tabular-nums">{article.views.toLocaleString("ru-RU")}</span>
					</span>
					<ArticleBookmarkControl
						article={article}
						enabled={!!currentUser}
						onUpdated={(state) =>
							setArticle((previous) => (previous ? { ...previous, ...state } : previous))
						}
						onError={setBookmarkError}
					/>
				</div>
				{bookmarkError && (
					<p role="alert" className="mb-2 text-center text-sm text-red-700">
						{bookmarkError}
					</p>
				)}

				<div className="article-author">
					<Link to={`/profile/${author.id}`} className="shrink-0">
						<img
							src={author.avatarUrl || "/mocks/avatar-placeholder.jpg"}
							alt={author.fullName}
							className="article-author__avatar"
						/>
					</Link>
					<div className="article-author__info">
						<div className="article-author__name-row">
							<Link to={`/profile/${author.id}`} className="article-author__name">
								{author.fullName}
							</Link>
							{handle && (
								<Link to={`/profile/${author.id}`} className="article-author__handle">
									@{handle}
								</Link>
							)}
						</div>
						{role && <p className="article-author__role">{role}</p>}
						{location && (
							<p className="article-author__location">
								<span aria-hidden="true">📍</span> {location}
							</p>
						)}
					</div>
				</div>
				{isOwner && (
					<div className="mt-2 flex justify-center gap-2">
						{canEdit && (
							<Link to={`/edit/${article.id}`}>
								<Button variant="secondary" className="px-3">
									<Edit2 size={16} />
								</Button>
							</Link>
						)}
						<Button variant="danger" className="px-3" onClick={handleDelete}>
							<Trash2 size={16} />
						</Button>
					</div>
				)}
			</header>

			<div className="mb-8 font-serif text-north-800 leading-relaxed text-lg">
				{article.blocks ? (
					<div className="space-y-6">
						{article.blocks.map((block) => {
							if (block.type === "h1")
								return (
									<h2 key={block.id} className="text-3xl font-bold text-north-900 mt-8 mb-4">
										{renderInlineFormatted(block.content)}
									</h2>
								);
							if (block.type === "h2")
								return (
									<h3 key={block.id} className="text-2xl font-bold text-north-900 mt-6 mb-3">
										{renderInlineFormatted(block.content)}
									</h3>
								);
							if (block.type === "quote")
								return (
									<blockquote
										key={block.id}
										className="my-6 border-l-4 border-north-300 pl-5 font-serif text-xl italic leading-relaxed text-north-700"
									>
										{renderInlineFormatted(block.content)}
									</blockquote>
								);
							if (block.type === "bulleted-list" || block.type === "numbered-list") {
								const ListTag = block.type === "bulleted-list" ? "ul" : "ol";
								const items = block.content
									.split("\n")
									.map((item) => item.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, "").trim())
									.filter(Boolean);
								return (
									<ListTag
										key={block.id}
										className={`my-5 space-y-2 pl-6 ${
											block.type === "bulleted-list" ? "list-disc" : "list-decimal"
										}`}
									>
										{items.map((item, itemIndex) => (
											// biome-ignore lint/suspicious/noArrayIndexKey: list items may repeat and have no stable id
											<li key={itemIndex}>{renderInlineFormatted(item)}</li>
										))}
									</ListTag>
								);
							}
							if (block.type === "image")
								return (
									<img
										key={block.id}
										src={block.content}
										alt=""
										className="w-full h-auto rounded-lg my-6"
									/>
								);
							if (isRichHtml(block.content)) {
								return (
									<div
										key={block.id}
										className="nn-rich-content"
										// biome-ignore lint/security/noDangerouslySetInnerHtml: HTML is sanitized by sanitizeRichHtml
										dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(block.content) }}
									/>
								);
							}
							return <RichTextContent key={block.id} text={block.content} />;
						})}
					</div>
				) : (
					<div className="prose prose-lg prose-slate max-w-none">
						{article.content.split("\n").map((line, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: static list, order never changes
							<p key={i} className="mb-4">
								{line}
							</p>
						))}
					</div>
				)}
			</div>

			<div className="mb-8">
				<ArticleReactionsControl
					article={article}
					users={users}
					currentUser={currentUser}
					onUpdated={(updated) =>
						setArticle((previous) =>
							previous ? { ...previous, reactions: updated.reactions } : previous,
						)
					}
					richHover
				/>
			</div>

			{commentsSection}
		</article>
	);
};

export default ArticleView;
