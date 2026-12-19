import { Eye, MessageSquare } from "lucide-react";
import type React from "react";
import { Link } from "react-router-dom";
import type { Article as ArticleType, Community, User as UserType } from "../../types";
import { getCommunityIcon } from "../../utils/community";
import { getUserHandle } from "../../utils/profile";
import CommunityPostBadge from "../ui/CommunityPostBadge";
import ArticleReactionsControl from "./ArticleReactionsControl";
import PublicationTime from "./PublicationTime";

type Props = {
	article: ArticleType;
	author?: UserType;
	community?: Community;
	users: UserType[];
	currentUser: UserType | null;
	onArticleUpdated?: (article: ArticleType) => void;
	/** если false — без строки автора (например, свои статьи в профиле) */
	showAuthor?: boolean;
};

const ArticleCard: React.FC<Props> = ({
	article,
	author,
	community,
	users,
	currentUser,
	onArticleUpdated,
	showAuthor = true,
}) => {
	return (
		<article className="rounded-xl border border-north-200 bg-white p-5 transition-[border-color,box-shadow] duration-200 hover:border-north-300 hover:shadow-sm">
			{showAuthor && author && (
				<div className="mb-3 flex items-center gap-3">
					<Link
						to={`/profile/${author.id}`}
						className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2"
					>
						<img
							src={author.avatarUrl}
							alt={author.fullName}
							width={40}
							height={40}
							loading="lazy"
							className="h-10 w-10 rounded-full object-cover"
						/>
					</Link>
					<div className="min-w-0 flex-1">
						<div className="flex flex-wrap items-center gap-x-2 gap-y-1">
							<Link
								to={`/profile/${author.id}`}
								className="rounded font-medium text-north-900 hover:text-north-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500"
							>
								{author.fullName}
							</Link>
							{getUserHandle(author) && (
								<Link
									to={`/profile/${author.id}`}
									className="min-w-0 break-all rounded text-sm text-north-500 hover:text-north-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500"
								>
									@{getUserHandle(author)}
								</Link>
							)}
							<span className="inline-flex items-baseline gap-2 whitespace-nowrap text-xs text-north-500">
								<span aria-hidden="true">·</span>
								<PublicationTime value={article.createdAt} />
							</span>
						</div>
					</div>
				</div>
			)}
			{(!showAuthor || !author) && (
				<PublicationTime value={article.createdAt} className="mb-3 block text-xs text-north-500" />
			)}
			<Link
				to={`/article/${article.id}`}
				className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-4"
			>
				<h2 className="mb-1.5 font-serif text-xl font-bold text-north-800 transition-colors hover:text-north-600 sm:text-2xl">
					{article.title}
				</h2>
				<p className="mb-4 leading-6 text-north-600">{article.preview}</p>
			</Link>

			{community && (
				<div className="mb-4">
					<CommunityPostBadge
						communityId={community.id}
						name={community.name}
						imageUrl={getCommunityIcon(community)}
					/>
				</div>
			)}

			<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
				<div className="min-w-0">
					<ArticleReactionsControl
						article={article}
						users={users}
						currentUser={currentUser}
						onUpdated={(updated) => onArticleUpdated?.(updated)}
						richHover={false}
					/>
				</div>
				<div className="ml-auto flex items-center gap-4 text-sm text-north-400">
					<span className="flex items-center gap-1">
						<span className="sr-only">Просмотры:</span>
						<Eye size={16} aria-hidden="true" /> {article.views}
					</span>
					<span className="flex items-center gap-1">
						<span className="sr-only">Комментарии:</span>
						<MessageSquare size={16} aria-hidden="true" /> {article.commentsCount}
					</span>
				</div>
			</div>
		</article>
	);
};

export default ArticleCard;
