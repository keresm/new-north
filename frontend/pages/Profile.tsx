import { ArrowUpRight, Github, Link2, Loader2, Save, Send, Upload, X } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import FeedPost from "../components/feed/FeedPost";
import MemberDetails from "../components/profile/MemberDetails";
import ProfileEditor, { PROFILE_FORM_ID } from "../components/profile/ProfileEditor";
import Button from "../components/ui/Button";
import FollowButton from "../components/ui/FollowButton";
import InfiniteScrollSentinel from "../components/ui/InfiniteScrollSentinel";
import { useToast } from "../components/ui/ToastProvider";
import { useInfiniteArticles } from "../hooks/useInfiniteArticles";
import { api } from "../services/api";
import type { Community, RegisterInput, User as UserType } from "../types";
import { getUserHandle, ruCount } from "../utils/profile";
import "./Profile.css";

type Props = {
	currentUser: UserType | null;
	onUserUpdated: (user: UserType) => void;
};

const Profile: React.FC<Props> = ({ currentUser, onUserUpdated }) => {
	const { id } = useParams<{ id: string }>();
	const [user, setUser] = useState<UserType | null>(null);
	const [isEditing, setIsEditing] = useState(false);
	const [editedBanner, setEditedBanner] = useState("");
	const [editedAvatar, setEditedAvatar] = useState("");
	const [isSaving, setIsSaving] = useState(false);
	const [saveError, setSaveError] = useState("");
	const [saved, setSaved] = useState(false);
	const headingRef = useRef<HTMLHeadingElement>(null);
	const imageEditVersion = useRef(0);
	const [pendingImageReads, setPendingImageReads] = useState(0);
	const processingImages = pendingImageReads > 0;
	const [isDragOver, setIsDragOver] = useState(false);
	const [isDragOverAvatar, setIsDragOverAvatar] = useState(false);
	const [communities, setCommunities] = useState<Community[]>([]);
	const [isFollowing, setIsFollowing] = useState(false);
	const [allUsers, setAllUsers] = useState<UserType[]>([]);
	const [followerIds, setFollowerIds] = useState<string[]>([]);
	const [profileError, setProfileError] = useState("");
	const [followPending, setFollowPending] = useState(false);
	const [followError, setFollowError] = useState("");
	const viewerId = currentUser?.id;
	const toast = useToast();
	useEffect(() => {
		if (saved) headingRef.current?.focus();
	}, [saved]);

	const fetchArticles = useCallback(
		(limit: number, offset: number) =>
			id ? api.getUserArticles(id, limit, offset) : Promise.resolve({ items: [], hasMore: false }),
		[id],
	);
	const {
		articles: userArticles,
		hasMore: articlesHasMore,
		loading: articlesLoading,
		loadMore: loadMoreArticles,
		setArticles: setUserArticles,
	} = useInfiniteArticles(`${id ?? ""}:${currentUser?.id ?? ""}`, fetchArticles);

	useEffect(() => {
		if (!id) return;
		window.scrollTo(0, 0);
		let cancelled = false;
		imageEditVersion.current += 1;
		setPendingImageReads(0);
		setUser(null);
		setProfileError("");
		setFollowError("");
		setFollowPending(false);
		setIsEditing(false);
		setSaveError("");
		setSaved(false);
		(async () => {
			try {
				const [u, allCommunities, allU, followers, following] = await Promise.all([
					api.getUserById(id),
					api.getCommunities(),
					api.getUsers(),
					api.getFollowers(id),
					viewerId && viewerId !== id ? api.isFollowingUser(viewerId, id) : Promise.resolve(false),
				]);
				if (cancelled) return;
				setUser(u);
				setCommunities(allCommunities);
				setAllUsers(allU);
				setFollowerIds(followers);
				setIsFollowing(following);
				setEditedBanner(u.bannerUrl);
				setEditedAvatar(u.avatarUrl);
			} catch {
				if (!cancelled) setProfileError("Не удалось загрузить профиль участника.");
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [id, viewerId]);

	const readImage = useCallback(
		(file: File | undefined, target: "avatar" | "banner") => {
			if (!file?.type.startsWith("image/")) return;
			const version = imageEditVersion.current;
			setPendingImageReads((count) => count + 1);
			const reader = new FileReader();
			reader.onload = () => {
				if (version !== imageEditVersion.current) return;
				if (target === "avatar") setEditedAvatar(reader.result as string);
				else setEditedBanner(reader.result as string);
			};
			reader.onerror = () => {
				if (version !== imageEditVersion.current) return;
				const message = "Не удалось прочитать фото. Выберите файл ещё раз.";
				setSaveError(message);
				toast.error(message);
			};
			reader.onloadend = () => {
				if (version === imageEditVersion.current) setPendingImageReads((count) => count - 1);
			};
			reader.readAsDataURL(file);
		},
		[toast],
	);

	const handleDrop = (event: React.DragEvent) => {
		event.preventDefault();
		setIsDragOver(false);
		readImage(event.dataTransfer.files[0], "banner");
	};

	const handleBannerFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.currentTarget.value = "";
		readImage(file, "banner");
	};

	const handleAvatarDrop = (event: React.DragEvent) => {
		event.preventDefault();
		setIsDragOverAvatar(false);
		readImage(event.dataTransfer.files[0], "avatar");
	};

	const handleAvatarFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.currentTarget.value = "";
		readImage(file, "avatar");
	};

	const handleSave = async (input: RegisterInput) => {
		if (!user || user.id !== currentUser?.id || isSaving || processingImages) return;
		setIsSaving(true);
		setSaveError("");
		try {
			const updatedUser = await api.saveUser({
				id: user.id,
				...input,
				bannerUrl: editedBanner,
				avatarUrl: editedAvatar,
			});
			setUser(updatedUser);
			setAllUsers((previous) =>
				previous.map((item) => (item.id === updatedUser.id ? updatedUser : item)),
			);
			onUserUpdated(updatedUser);
			setIsEditing(false);
			setSaved(true);
			toast.success("Профиль сохранён");
		} catch (error) {
			const raw = error instanceof Error ? error.message : "";
			const message =
				raw.includes("nickname already exists") || raw.includes("никнейм уже занят")
					? "Этот никнейм уже занят. Выберите другой."
					: raw.includes("user already exists") || raw.includes("Telegram уже")
						? "Этот Telegram уже используется другим участником."
						: "Не удалось сохранить профиль. Ваши изменения остались в форме — попробуйте ещё раз.";
			setSaveError(message);
			toast.error(message);
		} finally {
			setIsSaving(false);
		}
	};

	const handleCancel = () => {
		imageEditVersion.current += 1;
		setPendingImageReads(0);
		setEditedBanner(user?.bannerUrl || "");
		setEditedAvatar(user?.avatarUrl || "");
		setSaveError("");
		setSaved(false);
		setIsDragOver(false);
		setIsDragOverAvatar(false);
		setIsEditing(false);
		requestAnimationFrame(() => headingRef.current?.focus());
	};

	const toggleFollow = async () => {
		if (!currentUser || !user || currentUser.id === user.id || followPending) return;
		setFollowPending(true);
		setFollowError("");
		try {
			if (isFollowing) {
				await api.unfollowUser(currentUser.id, user.id);
				setFollowerIds((ids) => ids.filter((item) => item !== currentUser.id));
				toast.success("Вы отписались от участника");
			} else {
				await api.followUser(currentUser.id, user.id);
				setFollowerIds((ids) => (ids.includes(currentUser.id) ? ids : [...ids, currentUser.id]));
				toast.success("Вы подписались на участника");
			}
			setIsFollowing(!isFollowing);
		} catch {
			const message = "Не удалось изменить подписку. Попробуйте ещё раз.";
			setFollowError(message);
			toast.error(message);
		} finally {
			setFollowPending(false);
		}
	};

	if (profileError) {
		return (
			<div className="nn-profile">
				<div className="mx-auto max-w-lg px-4 py-20 text-center">
					<p role="alert" className="mb-4">
						{profileError}
					</p>
					<Button onClick={() => window.location.reload()} className="mx-auto min-h-11">
						Попробовать снова
					</Button>
				</div>
			</div>
		);
	}

	if (!user)
		return (
			<div className="nn-profile">
				<div role="status" className="profile-status">
					<span className="sr-only">Загружаем профиль участника</span>
					<Loader2 className="animate-spin text-north-400" />
				</div>
			</div>
		);

	const isOwnProfile = currentUser?.id === user.id;
	const handle = getUserHandle(user);
	const role = [user.occupation?.trim(), user.company?.trim()].filter(Boolean).join(" at ");
	const location = [user.city?.trim(), user.country?.trim()].filter(Boolean).join(", ");
	const telegram = user.showTelegram === false ? "" : user.telegramHandle.replace(/^@/, "");
	const githubValue = user.githubUrl?.trim() ?? "";
	const githubHref = githubValue
		? /^https?:\/\//i.test(githubValue)
			? githubValue
			: `https://github.com/${githubValue.replace(/^@/, "")}`
		: "";
	const profileLinks = (user.links ?? [])
		.map((link) => link.trim())
		.filter(Boolean)
		.map((link) => (/^https?:\/\//i.test(link) ? link : `https://${link}`));
	const directory =
		currentUser && !allUsers.some((item) => item.id === currentUser.id)
			? [...allUsers, currentUser]
			: allUsers;
	const readers = followerIds
		.map((followerId) => directory.find((item) => item.id === followerId))
		.filter((item): item is UserType => Boolean(item));
	const shownReaders = readers.slice(0, 3);
	const hiddenReaders = readers.length - shownReaders.length;
	const readerLabel =
		hiddenReaders > 0
			? `и ещё ${ruCount(hiddenReaders, ["читатель", "читателя", "читателей"])}`
			: ruCount(readers.length, ["читатель", "читателя", "читателей"]);
	const memberships = communities.filter((community) => community.memberIds.includes(user.id));

	return (
		<div className="nn-profile">
			<div className="profile-column">
				<section className="profile-card" aria-label="Профиль участника">
					<div className="profile-cover">
						<img src={isEditing ? editedBanner : user.bannerUrl} alt="Обложка профиля" />
						{isEditing && !isSaving && (
							<button
								type="button"
								className={`profile-cover__edit${isDragOver ? " profile-cover__edit--active" : ""}`}
								onDragOver={(e) => {
									e.preventDefault();
									setIsDragOver(true);
								}}
								onDragLeave={() => setIsDragOver(false)}
								onDrop={handleDrop}
								onClick={() => document.getElementById("banner-upload")?.click()}
							>
								<span>
									<Upload size={18} aria-hidden="true" />
									Нажмите или перетащите фото
								</span>
							</button>
						)}
						<input
							type="file"
							id="banner-upload"
							hidden
							accept="image/*"
							onChange={handleBannerFileSelect}
							disabled={isSaving}
						/>
					</div>
					<div className="profile-card__body">
						{/* biome-ignore lint/a11y/noStaticElementInteractions: interactive only when editing */}
						<div
							role={isEditing && !isSaving ? "button" : undefined}
							tabIndex={isEditing && !isSaving ? 0 : undefined}
							className={`profile-avatar${isEditing ? " profile-avatar--editable" : ""}${isDragOverAvatar ? " profile-avatar--drop" : ""}`}
							onDragOver={
								isEditing
									? (e) => {
											e.preventDefault();
											setIsDragOverAvatar(true);
										}
									: undefined
							}
							onDragLeave={isEditing ? () => setIsDragOverAvatar(false) : undefined}
							onDrop={isEditing && !isSaving ? handleAvatarDrop : undefined}
							onClick={
								isEditing && !isSaving
									? () => document.getElementById("avatar-upload")?.click()
									: undefined
							}
							onKeyDown={
								isEditing && !isSaving
									? (e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault();
												document.getElementById("avatar-upload")?.click();
											}
										}
									: undefined
							}
						>
							<img
								src={isEditing ? editedAvatar : user.avatarUrl}
								alt={isEditing ? "Изменить фото профиля" : user.fullName}
							/>
							{isEditing && (
								<>
									<div className="profile-avatar__hint">
										<Upload size={22} aria-hidden="true" />
									</div>
									<input
										type="file"
										id="avatar-upload"
										hidden
										accept="image/*"
										onChange={handleAvatarFileSelect}
										disabled={isSaving}
									/>
								</>
							)}
						</div>
						<div className="profile-actions">
							{isOwnProfile &&
								(isEditing ? (
									<>
										<button
											type="submit"
											form={PROFILE_FORM_ID}
											disabled={isSaving || processingImages}
											aria-busy={isSaving}
											className="profile-follow"
										>
											{isSaving ? (
												<Loader2 size={16} className="animate-spin motion-reduce:animate-none" />
											) : (
												<Save size={16} aria-hidden="true" />
											)}
											{isSaving ? "Сохраняем…" : "Сохранить"}
										</button>
										<button
											type="button"
											onClick={handleCancel}
											disabled={isSaving}
											className="profile-follow profile-follow--quiet"
										>
											<X size={16} aria-hidden="true" /> Отмена
										</button>
									</>
								) : (
									<button
										type="button"
										onClick={() => {
											imageEditVersion.current += 1;
											setPendingImageReads(0);
											setSaveError("");
											setSaved(false);
											setIsEditing(true);
										}}
										className="profile-follow profile-follow--quiet"
									>
										Редактировать
									</button>
								))}
							{!isEditing && !isOwnProfile && currentUser && (
								<FollowButton active={isFollowing} pending={followPending} onClick={toggleFollow} />
							)}
						</div>
						<div className="profile-main">
							<div>
								<h1 ref={headingRef} tabIndex={-1} className="profile-name">
									{user.fullName}
									{handle && (
										<span className="profile-handle">
											<span className="sr-only">Никнейм: </span>@{handle}
										</span>
									)}
								</h1>
								{role && <p className="profile-role">{role}</p>}
								{location && (
									<p className="profile-location">
										<span aria-hidden="true">📍</span>
										<span>{location}</span>
									</p>
								)}
								{readers.length > 0 && (
									<p className="profile-readers">
										<span className="profile-readers__faces">
											{shownReaders.map((reader) => (
												<img key={reader.id} src={reader.avatarUrl} alt="" />
											))}
										</span>
										{readerLabel}
									</p>
								)}
							</div>
							{(telegram || githubHref || profileLinks.length > 0) && (
								<div className="profile-links">
									{telegram && (
										<a
											className="profile-link profile-link--telegram"
											href={`https://t.me/${encodeURIComponent(telegram)}`}
											target="_blank"
											rel="noopener noreferrer"
											aria-label={`Telegram: @${telegram}`}
										>
											<Send size={16} aria-hidden="true" />
											Telegram
											<ArrowUpRight size={14} aria-hidden="true" />
										</a>
									)}
									{githubHref && (
										<a
											className="profile-link profile-link--github"
											href={githubHref}
											target="_blank"
											rel="noopener noreferrer"
											aria-label="GitHub"
										>
											<Github size={16} aria-hidden="true" />
											GitHub
											<ArrowUpRight size={14} aria-hidden="true" />
										</a>
									)}
									{profileLinks.map((href) => {
										let label = href;
										try {
											label = new URL(href).hostname.replace(/^www\./, "");
										} catch {
											// оставляем исходный текст ссылки, если адрес не разобрался
										}
										return (
											<a
												key={href}
												className="profile-link profile-link--web"
												href={href}
												target="_blank"
												rel="noopener noreferrer"
												aria-label={label}
											>
												<Link2 size={16} aria-hidden="true" />
												{label}
												<ArrowUpRight size={14} aria-hidden="true" />
											</a>
										);
									})}
								</div>
							)}
						</div>
						{followError && (
							<p role="alert" className="profile-alert">
								{followError}
							</p>
						)}
					</div>
				</section>

				{isEditing ? (
					<div className="profile-editor">
						<ProfileEditor
							user={user}
							users={allUsers}
							saving={isSaving}
							processingImages={processingImages}
							error={saveError}
							onSave={handleSave}
							onCancel={handleCancel}
						/>
					</div>
				) : (
					<MemberDetails user={user} communities={memberships} />
				)}

				<section className="profile-posts" aria-labelledby="profile-posts-title">
					<h2 id="profile-posts-title">Публикации</h2>
					<div className="profile-posts__list">
						{userArticles.map((article) => (
							<FeedPost
								key={article.id}
								article={article}
								author={user}
								community={
									article.communityId
										? communities.find((item) => item.id === article.communityId)
										: undefined
								}
								users={allUsers}
								currentUser={currentUser}
								onUpdated={(patch) =>
									setUserArticles((previous) =>
										previous.map((item) => (item.id === article.id ? { ...item, ...patch } : item)),
									)
								}
							/>
						))}
						{!articlesLoading && userArticles.length === 0 && (
							<p className="profile-posts__empty">
								<span aria-hidden="true">📭</span> Пока нет постов
							</p>
						)}
						{userArticles.length > 0 && (
							<InfiniteScrollSentinel
								hasMore={articlesHasMore}
								loading={articlesLoading}
								onLoadMore={loadMoreArticles}
							/>
						)}
					</div>
				</section>
			</div>
		</div>
	);
};

export default Profile;
