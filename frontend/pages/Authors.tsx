import type React from "react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import MemberPreview from "../components/users/MemberPreview";
import { api } from "../services/api";
import type { User as UserType } from "../types";
import { sortUsersByJoinedAt } from "../utils/profile";

const AuthorsLeaderboard: React.FC = () => {
	const [rows, setRows] = useState<{ user: UserType; articleCount: number }[]>([]);

	useEffect(() => {
		(async () => setRows(await api.getAuthorsLeaderboard()))();
	}, []);

	return (
		<div className="max-w-3xl mx-auto px-4 py-8">
			<h1 className="font-serif text-3xl font-bold text-north-900 mb-2">Авторы</h1>
			<p className="text-north-500 text-sm mb-8">Сортировка по количеству статей (по убыванию)</p>
			<ul className="bg-white rounded-xl border border-north-200 divide-y divide-north-100">
				{rows.map(({ user, articleCount }) => (
					<li key={user.id}>
						<Link
							to={`/profile/${user.id}`}
							className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-north-50/80 transition-colors"
						>
							<div className="flex items-center gap-3 min-w-0">
								<img
									src={user.avatarUrl}
									alt=""
									className="w-10 h-10 rounded-full object-cover shrink-0"
								/>
								<div className="min-w-0">
									<p className="font-medium text-north-900 truncate">{user.fullName}</p>
									<p className="text-xs text-north-500 truncate">@{user.telegramHandle}</p>
								</div>
							</div>
							<span className="text-sm text-north-600 tabular-nums shrink-0">
								{articleCount} статей
							</span>
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
};

function NewMembers() {
	const [users, setUsers] = useState<UserType[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [attempt, setAttempt] = useState(0);

	// biome-ignore lint/correctness/useExhaustiveDependencies: retrying intentionally repeats the request on each attempt.
	useEffect(() => {
		let cancelled = false;
		setLoading(true);
		setError(false);
		void api
			.getUsers()
			.then((allUsers) => {
				if (!cancelled) setUsers(sortUsersByJoinedAt(allUsers));
			})
			.catch(() => {
				if (!cancelled) setError(true);
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [attempt]);

	return (
		<div className="mx-auto max-w-3xl px-4 py-8">
			<h1 className="mb-6 font-serif text-3xl font-bold text-north-900">Новые люди</h1>
			{loading && (
				<p role="status" className="text-sm text-north-600">
					Загружаем участников…
				</p>
			)}
			{!loading && error && (
				<div role="alert" className="text-sm text-north-600">
					Не удалось загрузить участников.{" "}
					<button
						type="button"
						onClick={() => setAttempt((previous) => previous + 1)}
						className="min-h-11 rounded px-2 font-medium underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500"
					>
						Повторить
					</button>
				</div>
			)}
			{!loading && !error && users.length === 0 && (
				<p className="text-sm text-north-600">Пока нет участников.</p>
			)}
			{!loading && !error && users.length > 0 && (
				<ul className="divide-y divide-north-100 rounded-2xl border border-north-200 bg-white px-5 py-1">
					{users.map((user) => (
						<li key={user.id}>
							<MemberPreview user={user} />
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

export default function Authors() {
	const [searchParams] = useSearchParams();
	return searchParams.get("sort") === "newest" ? <NewMembers /> : <AuthorsLeaderboard />;
}
