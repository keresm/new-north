import type {
	Article,
	ArticlePage,
	Community,
	LeaderboardEntry,
	RegisterInput,
	User,
} from "../types";
import { mockApi } from "./mockApi";

const BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

async function request<T>(url: string, options?: RequestInit): Promise<T> {
	const token = localStorage.getItem("token");
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
		...(options?.headers as Record<string, string>),
	};
	if (token) headers.Authorization = `Bearer ${token}`;

	const res = await fetch(`${BASE}${url}`, { ...options, headers });
	const text = await res.text();
	if (!res.ok) throw new Error(text || res.statusText);
	if (!text) return undefined as unknown as T;
	return JSON.parse(text);
}

const httpApi = {
	// Auth
	requestCode: (telegramHandle: string) =>
		request<{ ok: boolean }>("/auth/request-code", {
			method: "POST",
			body: JSON.stringify({ telegramHandle }),
		}),

	verifyCode: (telegramHandle: string, code: string) =>
		request<{ user: User; token: string }>("/auth/verify-code", {
			method: "POST",
			body: JSON.stringify({ telegramHandle, code }),
		}),

	register: (input: RegisterInput) =>
		request<{ user: User; token: string }>("/auth/register", {
			method: "POST",
			body: JSON.stringify(input),
		}),

	getMe: () => request<User>("/auth/me"),
	getSession: () => request<User | null>("/auth/me").catch(() => null),
	clearSession: () => localStorage.removeItem("token"),

	// Users
	getUsers: () => request<User[]>("/users"),
	getUser: (id: string) => request<User>(`/users/${id}`),
	updateProfile: (id: string, data: Partial<User>) =>
		request<User>(`/users/${id}`, {
			method: "PATCH",
			body: JSON.stringify(data),
		}),

	followUser: (id: string, maybeTargetId?: string) =>
		request<void>(`/users/${maybeTargetId ?? id}/follow`, { method: "POST" }),
	unfollowUser: (id: string, maybeTargetId?: string) =>
		request<void>(`/users/${maybeTargetId ?? id}/follow`, { method: "DELETE" }),
	getFollowing: (id: string) =>
		request<string[] | null>(`/users/${id}/following`).then((ids) => ids ?? []),
	getFollowers: (id: string) =>
		request<string[] | null>(`/users/${id}/followers`).then((ids) => ids ?? []),
	isFollowing: (id: string) => request<{ following: boolean }>(`/users/${id}/is-following`),

	// Leaderboard
	getLeaderboard: () => request<LeaderboardEntry[]>("/authors/leaderboard"),

	// Articles
	getFeed: (limit = 20, offset = 0) =>
		request<ArticlePage>(`/feed?limit=${limit}&offset=${offset}`),

	getDrafts: () => request<ArticlePage>("/drafts"),

	getArticleById: (id: string) => request<Article>(`/articles/${id}`),

	saveArticle: (article: Article) => {
		const isNew = article.updatedAt === undefined;
		if (isNew) {
			return request<Article>("/articles", {
				method: "POST",
				body: JSON.stringify(article),
			});
		}
		return request<Article>(`/articles/${article.id}`, {
			method: "PUT",
			body: JSON.stringify(article),
		});
	},

	deleteArticle: (id: string) => request<void>(`/articles/${id}`, { method: "DELETE" }),

	addComment: (articleId: string, text: string, parentId?: string) =>
		request<Article>(`/articles/${articleId}/comments`, {
			method: "POST",
			body: JSON.stringify(parentId ? { text, parentId } : { text }),
		}),

	toggleReaction: (articleId: string, emoji: string) =>
		request<Article>(`/articles/${articleId}/reactions`, {
			method: "POST",
			body: JSON.stringify({ emoji }),
		}),
	toggleCommentVote: (articleId: string, commentId: string) =>
		request<Article>(`/articles/${articleId}/comments/${commentId}/vote`, {
			method: "POST",
		}),
	setArticleBookmark: (articleId: string, saved: boolean) =>
		request<{ bookmarked: boolean; bookmarksCount: number }>(`/articles/${articleId}/bookmark`, {
			method: saved ? "PUT" : "DELETE",
		}),

	getCommunities: () => request<Community[]>("/communities"),

	getCommunityById: (id: string) => request<Community>(`/communities/${id}`),

	createCommunity: (
		data: {
			name: string;
			description: string;
			aboutShort?: string;
			coverUrl?: string;
			avatarUrl?: string;
		},
		_creator?: User,
	) =>
		request<Community>("/communities", {
			method: "POST",
			body: JSON.stringify(data),
		}),
	updateCommunity: (
		id: string,
		data: {
			name?: string;
			aboutShort?: string;
			description?: string;
			coverUrl?: string;
			avatarUrl?: string;
		},
	) =>
		request<Community>(`/communities/${id}`, {
			method: "PATCH",
			body: JSON.stringify(data),
		}),
	getPendingCommunityArticles: (id: string) =>
		request<ArticlePage>(`/communities/${id}/pending-articles`),
	moderateArticle: (articleId: string, status: "published" | "rejected") =>
		request<Article>(`/articles/${articleId}/moderate`, {
			method: "POST",
			body: JSON.stringify({ status }),
		}),

	getCommunityMembers: (id: string) => request<User[]>(`/communities/${id}/members`),

	joinCommunity: (id: string, _userId?: string) =>
		request<{ ok: boolean; error?: string }>(`/communities/${id}/join`, {
			method: "POST",
		}),

	leaveCommunity: (id: string, _userId?: string) =>
		request<{ ok: boolean; error?: string }>(`/communities/${id}/leave`, { method: "POST" }),

	promoteMember: (communityId: string, userId: string) =>
		request<{ ok: boolean }>(`/communities/${communityId}/promote`, {
			method: "POST",
			body: JSON.stringify({ targetUserId: userId }),
		}),

	blockUser: (communityId: string, userId: string) =>
		request<{ ok: boolean; error?: string }>(`/communities/${communityId}/block`, {
			method: "POST",
			body: JSON.stringify({ targetUserId: userId }),
		}),

	getCommunitiesForMember: (_userId: string) => request<Community[]>(`/communities/my`),

	getCommunityArticles: (communityId: string, limit = 20, offset = 0) =>
		request<ArticlePage>(`/communities/${communityId}/articles?limit=${limit}&offset=${offset}`),

	getUserArticles: (userId: string, limit = 20, offset = 0) =>
		request<ArticlePage>(`/users/${userId}/articles?limit=${limit}&offset=${offset}`),

	// Aliases (legacy callers)
	getAuthorsLeaderboard: () => httpApi.getLeaderboard(),
	getCommunitiesByMemberCount: () => httpApi.getCommunities(),
	getUserById: (id: string) => httpApi.getUser(id),
	getArticlesForProfile: (userId: string, _viewerId?: string, limit = 20, offset = 0) =>
		httpApi.getUserArticles(userId, limit, offset),
	isFollowingUser: async (_currentUserId: string, targetId: string) =>
		(await httpApi.isFollowing(targetId)).following,
	saveUser: (data: Partial<User>) => {
		if (!data.id) throw new Error("User ID is required");
		return httpApi.updateProfile(data.id, data);
	},
	verifyAuthCode: async (telegramHandle: string, code: string) => {
		const res = await httpApi.verifyCode(telegramHandle, code);
		if (res) localStorage.setItem("token", res.token);
		return res?.user ?? null;
	},
	getArticlesByCommunityId: (communityId: string, limit = 20, offset = 0) =>
		httpApi.getCommunityArticles(communityId, limit, offset),
	promoteCommunityAdmin: (communityId: string, _currentUserId: string, targetId: string) =>
		httpApi.promoteMember(communityId, targetId),
	blockUserFromCommunity: (communityId: string, _currentUserId: string, targetId: string) =>
		httpApi.blockUser(communityId, targetId),
	getArticles: (limit = 20, offset = 0) => httpApi.getFeed(limit, offset),
	toggleArticleReaction: (articleId: string, _currentUserId: string, emoji: string) =>
		httpApi.toggleReaction(articleId, emoji),
};

export const isMockMode =
	import.meta.env.VITE_USE_MOCKS === "true" ||
	(import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== "false");

export const canUseTestAccount = import.meta.env.DEV && isMockMode;

/** Creates a local test profile on first use and preserves it on later sign-ins. */
export async function signInToTestAccount(): Promise<User> {
	if (!canUseTestAccount) throw new Error("Тестовый аккаунт доступен только в локальном режиме.");
	const telegramHandle = "test_north";
	const users = await mockApi.getUsers();
	if (
		users.some((user) => user.telegramHandle.replace(/^@/, "").toLowerCase() === telegramHandle)
	) {
		return (await mockApi.verifyCode(telegramHandle, "123456")).user;
	}
	let nickname = telegramHandle;
	for (let suffix = 2; users.some((user) => user.nickname?.toLowerCase() === nickname); suffix++) {
		nickname = `${telegramHandle}_${suffix}`;
	}
	return (
		await mockApi.register({
			telegramHandle,
			nickname,
			fullName: "Тестовый участник",
			avatarUrl: "/mocks/avatar-placeholder.jpg",
			country: "Россия",
			city: "Якутск",
			bio: "Тестовый профиль для знакомства с New-North. Можно изменить анкету и попробовать публикации.",
			occupation: "Тестирую New-North",
			company: "",
			aboutClub: "",
			clubOffers: ["Открыт к общению"],
		})
	).user;
}

const READ_METHODS = new Set([
	"getMe",
	"getSession",
	"getUser",
	"getUsers",
	"getFollowing",
	"getFollowers",
	"isFollowing",
	"getLeaderboard",
	"getFeed",
	"getDrafts",
	"getArticleById",
	"getCommunities",
	"getCommunityById",
	"getCommunityMembers",
	"getCommunitiesForMember",
	"getCommunityArticles",
	"getPendingCommunityArticles",
	"getUserArticles",
	"getAuthorsLeaderboard",
	"getCommunitiesByMemberCount",
	"getUserById",
	"getArticlesForProfile",
	"isFollowingUser",
	"getArticlesByCommunityId",
	"getArticles",
]);

const inFlightReads = new Map<string, Promise<unknown>>();

/**
 * Shares concurrent calls to read-only methods. React StrictMode invokes
 * effects twice in development, which otherwise fires duplicate requests.
 */
function dedupeReadMethods<T extends object>(target: T): T {
	return new Proxy(target, {
		get(obj, prop, receiver) {
			const value = Reflect.get(obj, prop, receiver);
			if (typeof prop !== "string" || typeof value !== "function" || !READ_METHODS.has(prop)) {
				return value;
			}
			return (...args: unknown[]) => {
				const key = `${prop}:${JSON.stringify(args)}`;
				const pending = inFlightReads.get(key);
				if (pending) return pending;
				const request = Promise.resolve(value.apply(obj, args)).finally(() => {
					if (inFlightReads.get(key) === request) inFlightReads.delete(key);
				});
				inFlightReads.set(key, request);
				return request;
			};
		},
	});
}

export const api = dedupeReadMethods(isMockMode ? mockApi : httpApi) as typeof httpApi;
