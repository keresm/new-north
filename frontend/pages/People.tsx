import { ChevronDown, Search } from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import FollowButton from "../components/ui/FollowButton";
import { useToast } from "../components/ui/ToastProvider";
import { api } from "../services/api";
import type { User as UserType } from "../types";
import { getLocationCoords } from "../utils/geo";
import {
	CLUB_OFFER_OPTIONS,
	getUserHandle,
	HOBBY_EMOJI,
	HOBBY_OPTIONS,
	OFFER_COLORS,
	OFFER_EMOJI,
	ROLE_EMOJI,
	ROLE_OPTIONS,
	ruCount,
} from "../utils/profile";
import "./People.css";

const PAGE_SIZE = 6;
const MIN_MAP_ZOOM = 1;
const MAX_MAP_ZOOM = 4;

type FilterSectionKey = "offers" | "roles" | "hobbies";

function toggleValue(list: string[], value: string) {
	return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

const People: React.FC<{ currentUser: UserType }> = ({ currentUser }) => {
	const [users, setUsers] = useState<UserType[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState(false);
	const [followingIds, setFollowingIds] = useState<string[]>([]);
	const [pendingFollow, setPendingFollow] = useState<string | null>(null);
	const [query, setQuery] = useState("");
	const [selectedOffers, setSelectedOffers] = useState<string[]>([]);
	const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
	const [selectedHobbies, setSelectedHobbies] = useState<string[]>([]);
	const [expanded, setExpanded] = useState<Record<FilterSectionKey, boolean>>({
		offers: true,
		roles: false,
		hobbies: false,
	});
	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
	const [mapZoom, setMapZoom] = useState({ scale: 1, x: 0, y: 0 });
	const mapViewportRef = useRef<HTMLDivElement>(null);
	const loadMoreRef = useRef<HTMLDivElement>(null);
	const pointersRef = useRef(new Map<number, { x: number; y: number }>());
	const dragRef = useRef<{
		pointerId: number;
		startX: number;
		startY: number;
		originX: number;
		originY: number;
	} | null>(null);
	const pinchRef = useRef<{
		dist: number;
		scale: number;
		x: number;
		y: number;
		midX: number;
		midY: number;
	} | null>(null);
	const suppressClickRef = useRef(false);
	const toast = useToast();

	useEffect(() => {
		let cancelled = false;
		setLoading(true);
		setLoadError(false);
		void Promise.all([api.getUsers(), api.getFollowing(currentUser.id)])
			.then(([allUsers, following]) => {
				if (cancelled) return;
				setUsers(allUsers);
				setFollowingIds(following ?? []);
			})
			.catch(() => {
				if (!cancelled) setLoadError(true);
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [currentUser.id]);

	const hasActiveFilters =
		!!query.trim() ||
		selectedOffers.length > 0 ||
		selectedRoles.length > 0 ||
		selectedHobbies.length > 0;

	const filteredUsers = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();
		return users.filter((user) => {
			if (
				selectedOffers.length > 0 &&
				!selectedOffers.every((tag) => user.clubOffers?.includes(tag))
			) {
				return false;
			}
			if (selectedRoles.length > 0 && !selectedRoles.every((tag) => user.roles?.includes(tag))) {
				return false;
			}
			if (
				selectedHobbies.length > 0 &&
				!selectedHobbies.every((tag) => user.hobbies?.includes(tag))
			) {
				return false;
			}
			if (normalizedQuery) {
				const haystack = [user.city, user.country].filter(Boolean).join(" ").toLowerCase();
				if (!haystack.includes(normalizedQuery)) return false;
			}
			return true;
		});
	}, [users, query, selectedOffers, selectedRoles, selectedHobbies]);

	const markerGroups = useMemo(() => {
		const groups = new Map<string, { x: number; y: number; users: UserType[]; label: string }>();
		for (const user of filteredUsers) {
			const coords = getLocationCoords(user);
			if (!coords) continue;
			const key = `${coords.x}:${coords.y}`;
			const existing = groups.get(key);
			const label = [user.city, user.country].filter(Boolean).join(", ");
			if (existing) {
				existing.users.push(user);
			} else {
				groups.set(key, { x: coords.x, y: coords.y, users: [user], label });
			}
		}
		return [...groups.values()];
	}, [filteredUsers]);

	const resetFilters = () => {
		setQuery("");
		setSelectedOffers([]);
		setSelectedRoles([]);
		setSelectedHobbies([]);
		setVisibleCount(PAGE_SIZE);
	};

	const handleFollow = async (targetId: string) => {
		if (pendingFollow) return;
		const isFollowing = followingIds.includes(targetId);
		setPendingFollow(targetId);
		try {
			if (isFollowing) {
				await api.unfollowUser(currentUser.id, targetId);
				setFollowingIds((previous) => previous.filter((id) => id !== targetId));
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

	const filterSection = (
		key: FilterSectionKey,
		title: string,
		options: string[],
		emojiMap: Record<string, string>,
		selected: string[],
		onChange: (next: string[]) => void,
		colorMap?: Record<string, { bg: string; color: string }>,
	) => (
		<div className={`people-filter-group people-filter-group--${key}`}>
			<button
				type="button"
				className="people-filter-group__toggle"
				aria-expanded={expanded[key]}
				onClick={() => setExpanded((previous) => ({ ...previous, [key]: !previous[key] }))}
			>
				<span>{title}</span>
				{selected.length > 0 && (
					<span className="people-filter-group__count">{selected.length}</span>
				)}
				<ChevronDown
					size={16}
					aria-hidden="true"
					className={
						expanded[key]
							? "people-filter-group__chevron people-filter-group__chevron--open"
							: "people-filter-group__chevron"
					}
				/>
			</button>
			{expanded[key] && (
				<div className="people-filter-group__list">
					{options.map((option) => {
						const active = selected.includes(option);
						return (
							<button
								key={option}
								type="button"
								aria-pressed={active}
								onClick={() => onChange(toggleValue(selected, option))}
								className={`people-filter-chip${active ? " people-filter-chip--active" : ""}`}
								style={
									active && colorMap?.[option]
										? {
												backgroundColor: colorMap[option].bg,
												borderColor: colorMap[option].bg,
												color: colorMap[option].color,
											}
										: undefined
								}
							>
								<span aria-hidden="true">{emojiMap[option] ?? "✨"}</span>
								{option}
							</button>
						);
					})}
				</div>
			)}
		</div>
	);

	const visibleUsers = filteredUsers.slice(0, visibleCount);
	const activeCount = selectedOffers.length + selectedRoles.length + selectedHobbies.length;

	useEffect(() => {
		const element = loadMoreRef.current;
		if (!element || visibleCount >= filteredUsers.length) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					setVisibleCount((count) => Math.min(filteredUsers.length, count + PAGE_SIZE));
				}
			},
			{ rootMargin: "300px" },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [visibleCount, filteredUsers.length]);

	const clampMapOffset = (scale: number, x: number, y: number) => {
		const element = mapViewportRef.current;
		if (!element || scale <= 1) return { x: 0, y: 0 };
		const width = element.clientWidth;
		const height = element.clientHeight;
		const minX = width - width * scale;
		const minY = height - height * scale;
		return {
			x: Math.min(0, Math.max(minX, x)),
			y: Math.min(0, Math.max(minY, y)),
		};
	};

	const zoomMapAt = (clientX: number, clientY: number, nextScale: number) => {
		const element = mapViewportRef.current;
		if (!element) return;
		const rect = element.getBoundingClientRect();
		const pointX = clientX - rect.left;
		const pointY = clientY - rect.top;
		setMapZoom((previous) => {
			const scale = Math.min(MAX_MAP_ZOOM, Math.max(MIN_MAP_ZOOM, nextScale));
			const ratio = scale / previous.scale;
			const next = clampMapOffset(
				scale,
				pointX - (pointX - previous.x) * ratio,
				pointY - (pointY - previous.y) * ratio,
			);
			return { scale, x: next.x, y: next.y };
		});
	};

	const zoomMapCentered = (nextScale: number) => {
		const element = mapViewportRef.current;
		if (!element) return;
		const rect = element.getBoundingClientRect();
		zoomMapAt(rect.left + rect.width / 2, rect.top + rect.height / 2, nextScale);
	};

	const handleMapPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		if ((event.target as HTMLElement).closest("a, button")) return;
		const element = mapViewportRef.current;
		if (!element) return;
		pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
		element.setPointerCapture?.(event.pointerId);
		if (pointersRef.current.size === 1) {
			dragRef.current = {
				pointerId: event.pointerId,
				startX: event.clientX,
				startY: event.clientY,
				originX: mapZoom.x,
				originY: mapZoom.y,
			};
			pinchRef.current = null;
		} else {
			const pts = [...pointersRef.current.values()].slice(0, 2);
			pinchRef.current = {
				dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
				scale: mapZoom.scale,
				x: mapZoom.x,
				y: mapZoom.y,
				midX: (pts[0].x + pts[1].x) / 2,
				midY: (pts[0].y + pts[1].y) / 2,
			};
			dragRef.current = null;
			suppressClickRef.current = true;
		}
	};

	const handleMapPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		if (!pointersRef.current.has(event.pointerId)) return;
		pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
		if (pointersRef.current.size >= 2 && pinchRef.current) {
			const element = mapViewportRef.current;
			if (!element) return;
			const pts = [...pointersRef.current.values()].slice(0, 2);
			const pinch = pinchRef.current;
			const rect = element.getBoundingClientRect();
			const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
			const scale = Math.min(
				MAX_MAP_ZOOM,
				Math.max(MIN_MAP_ZOOM, pinch.scale * (dist / Math.max(1, pinch.dist))),
			);
			const ratio = scale / pinch.scale;
			const anchorX = pinch.midX - rect.left;
			const anchorY = pinch.midY - rect.top;
			const next = clampMapOffset(
				scale,
				anchorX - (anchorX - pinch.x) * ratio,
				anchorY - (anchorY - pinch.y) * ratio,
			);
			setMapZoom({ scale, x: next.x, y: next.y });
			return;
		}
		const drag = dragRef.current;
		if (!drag || drag.pointerId !== event.pointerId) return;
		const dx = event.clientX - drag.startX;
		const dy = event.clientY - drag.startY;
		if (Math.hypot(dx, dy) > 4) suppressClickRef.current = true;
		if (mapZoom.scale > 1) {
			const next = clampMapOffset(mapZoom.scale, drag.originX + dx, drag.originY + dy);
			setMapZoom((previous) => ({ ...previous, x: next.x, y: next.y }));
		}
	};

	const endMapPointer = (event: React.PointerEvent<HTMLDivElement>) => {
		pointersRef.current.delete(event.pointerId);
		mapViewportRef.current?.releasePointerCapture?.(event.pointerId);
		if (pointersRef.current.size < 2) pinchRef.current = null;
		if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
	};

	const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
		if (suppressClickRef.current) {
			suppressClickRef.current = false;
			return;
		}
		if ((event.target as HTMLElement).closest("a, button")) return;
		if (mapZoom.scale >= MAX_MAP_ZOOM - 0.01) return;
		zoomMapAt(
			event.clientX,
			event.clientY,
			mapZoom.scale < 1.5 ? mapZoom.scale * 1.8 : Math.min(MAX_MAP_ZOOM, mapZoom.scale * 1.5),
		);
	};

	const handleMapWheel = (event: React.WheelEvent<HTMLDivElement>) => {
		event.preventDefault();
		zoomMapAt(event.clientX, event.clientY, mapZoom.scale * (event.deltaY < 0 ? 1.15 : 1 / 1.15));
	};

	return (
		<div className="nn-people">
			<div className="people-layout">
				<aside className="people-filters" aria-label="Фильтры людей">
					<div className="people-filters__head">
						<p className="people-filters__lead">Найдите своих людей по интересам</p>
					</div>
					<label className="people-search">
						<Search size={16} aria-hidden="true" />
						<input
							type="search"
							value={query}
							onChange={(event) => {
								setQuery(event.target.value);
								setVisibleCount(PAGE_SIZE);
							}}
							placeholder="Город или страна…"
							aria-label="Поиск по городу или стране"
						/>
					</label>

					<div className="people-filter-groups">
						{filterSection(
							"offers",
							"Коммьюнити",
							CLUB_OFFER_OPTIONS,
							OFFER_EMOJI,
							selectedOffers,
							(next) => {
								setSelectedOffers(next);
								setVisibleCount(PAGE_SIZE);
							},
							OFFER_COLORS,
						)}
						{filterSection(
							"roles",
							"Личные качества",
							ROLE_OPTIONS,
							ROLE_EMOJI,
							selectedRoles,
							(next) => {
								setSelectedRoles(next);
								setVisibleCount(PAGE_SIZE);
							},
						)}
						{filterSection(
							"hobbies",
							"Хобби",
							HOBBY_OPTIONS,
							HOBBY_EMOJI,
							selectedHobbies,
							(next) => {
								setSelectedHobbies(next);
								setVisibleCount(PAGE_SIZE);
							},
						)}
					</div>

					{(activeCount > 0 || query.trim()) && (
						<button type="button" className="people-reset" onClick={resetFilters}>
							Сбросить фильтры{activeCount > 0 ? ` (${activeCount})` : ""}
						</button>
					)}
				</aside>

				<main className="people-main">
					<header className="people-heading">
						<h2>
							{loading
								? "Загружаем людей…"
								: ruCount(filteredUsers.length, ["пользователь", "пользователя", "пользователей"])}
						</h2>
						{hasActiveFilters && (
							<p>
								Показано {filteredUsers.length.toLocaleString("ru-RU")} из{" "}
								{users.length.toLocaleString("ru-RU")}
							</p>
						)}
					</header>

					<section className="people-map" aria-label="Карта участников">
						{/* biome-ignore lint/a11y/noStaticElementInteractions: карта управляется жестами, кнопки масштаба доступны с клавиатуры */}
						{/* biome-ignore lint/a11y/useKeyWithClickEvents: то же — клавиатурное управление реализовано кнопками масштаба */}
						<div
							ref={mapViewportRef}
							className={`people-map__viewport${mapZoom.scale > 1 ? " people-map__viewport--zoomed" : ""}`}
							onPointerDown={handleMapPointerDown}
							onPointerMove={handleMapPointerMove}
							onPointerUp={endMapPointer}
							onPointerCancel={endMapPointer}
							onClick={handleMapClick}
							onWheel={handleMapWheel}
						>
							<div
								className="people-map__canvas"
								style={{
									transform: `translate(${mapZoom.x}px, ${mapZoom.y}px) scale(${mapZoom.scale})`,
								}}
							>
								<div className="people-map__world" aria-hidden="true" />
								{markerGroups.map((group) => (
									<Link
										key={`${group.x}:${group.y}`}
										to={`/profile/${group.users[0].id}`}
										className="people-map__marker"
										style={{
											left: `${group.x}%`,
											top: `${group.y}%`,
											transform: `translate(-50%, -50%) scale(${1 / mapZoom.scale})`,
										}}
										onPointerDown={(event) => event.stopPropagation()}
										title={`${group.label}: ${group.users.map((user) => user.fullName).join(", ")}`}
										aria-label={`${group.label}: ${group.users.length} ${ruCount(group.users.length, ["пользователь", "пользователя", "пользователей"]).replace(/^\d+\s*/, "")}`}
									>
										<img
											src={group.users[0].avatarUrl || "/mocks/avatar-placeholder.jpg"}
											alt=""
											loading="lazy"
										/>
										{group.users.length > 1 && (
											<span className="people-map__marker-count">+{group.users.length - 1}</span>
										)}
									</Link>
								))}
							</div>
							<div className="people-map__controls">
								<button
									type="button"
									aria-label="Приблизить карту"
									onClick={(event) => {
										event.stopPropagation();
										zoomMapCentered(mapZoom.scale * 1.4);
									}}
								>
									+
								</button>
								<button
									type="button"
									aria-label="Отдалить карту"
									onClick={(event) => {
										event.stopPropagation();
										zoomMapCentered(mapZoom.scale / 1.4);
									}}
								>
									−
								</button>
								{mapZoom.scale > 1 && (
									<button
										type="button"
										aria-label="Сбросить масштаб карты"
										onClick={(event) => {
											event.stopPropagation();
											setMapZoom({ scale: 1, x: 0, y: 0 });
										}}
									>
										↺
									</button>
								)}
							</div>
							{mapZoom.scale === 1 && (
								<span className="people-map__hint">Нажмите на карту, чтобы приблизить</span>
							)}
						</div>
						{!loading && filteredUsers.length === 0 && (
							<p className="people-map__empty">Никого не нашлось — попробуйте изменить фильтры.</p>
						)}
					</section>

					{loading && <p className="people-status">Загружаем людей…</p>}
					{loadError && (
						<p className="people-status" role="alert">
							Не удалось загрузить список людей. Попробуйте обновить страницу.
						</p>
					)}

					<section className="people-list" aria-label="Участники">
						{!loading && !loadError && filteredUsers.length === 0 && (
							<p className="people-empty">Никого не нашлось. Попробуйте сбросить фильтры.</p>
						)}
						{visibleUsers.map((user) => {
							const handle = getUserHandle(user);
							const role = user.occupation?.trim() ?? "";
							const location = [user.city?.trim(), user.country?.trim()].filter(Boolean).join(", ");
							const tags = [
								...(user.roles ?? []).slice(0, 2).map((tag) => ({
									tag,
									emoji: ROLE_EMOJI[tag] ?? "✨",
								})),
								...(user.hobbies ?? []).slice(0, 2).map((tag) => ({
									tag,
									emoji: HOBBY_EMOJI[tag] ?? "✨",
								})),
								...(user.clubOffers ?? []).slice(0, 2).map((tag) => ({
									tag,
									emoji: OFFER_EMOJI[tag] ?? "✨",
								})),
							].slice(0, 4);
							return (
								<article key={user.id} className="people-card">
									<div className="people-card__avatar-col">
										<Link to={`/profile/${user.id}`} className="people-card__avatar-link">
											<img
												src={user.avatarUrl || "/mocks/avatar-placeholder.jpg"}
												alt={user.fullName}
												loading="lazy"
												className="people-card__avatar"
											/>
										</Link>
										{user.id === currentUser.id ? (
											<Link to={`/profile/${user.id}`} className="people-card__self">
												Это вы
											</Link>
										) : (
											<FollowButton
												active={followingIds.includes(user.id)}
												pending={pendingFollow === user.id}
												onClick={() => void handleFollow(user.id)}
											/>
										)}
									</div>
									<div className="people-card__info">
										<div className="people-card__name-row">
											<Link to={`/profile/${user.id}`} className="people-card__name">
												{user.fullName}
											</Link>
											<span className="people-card__handle">@{handle}</span>
										</div>
										{role && <p className="people-card__role">{role}</p>}
										{location && (
											<p className="people-card__location">
												<span aria-hidden="true">📍</span> {location}
											</p>
										)}
										{user.bio?.trim() && <p className="people-card__bio">{user.bio.trim()}</p>}
										{tags.length > 0 && (
											<div className="people-card__tags">
												{tags.map(({ tag, emoji }) => (
													<span key={tag} className="people-card__tag">
														<span aria-hidden="true">{emoji}</span> {tag}
													</span>
												))}
											</div>
										)}
									</div>
								</article>
							);
						})}
						<div ref={loadMoreRef} className="people-sentinel" aria-hidden="true" />
					</section>
				</main>
			</div>
		</div>
	);
};

export default People;
