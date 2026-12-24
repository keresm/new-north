import {
	ArrowLeft,
	BookOpen,
	Heading,
	Heading2,
	Image as ImageIcon,
	Loader2,
	MessageCircle,
	MoveDown,
	MoveUp,
	Trash2,
	Type,
} from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Button from "../components/ui/Button";
import { useToast } from "../components/ui/ToastProvider";
import { api } from "../services/api";
import type {
	ArticleAudience,
	ArticleBlock,
	Article as ArticleType,
	BlockType,
	Community,
	ShortPostTag,
	User as UserType,
} from "../types";
import {
	getArticlePlainText,
	getPostFormat,
	LONG_POST_MIN_CHAR_LIMIT,
	type PostFormat,
	SHORT_POST_CHAR_LIMIT,
	SHORT_POST_MIN_CHAR_LIMIT,
} from "../utils/postFormat";

type Props = {
	currentUser: UserType;
};

const Editor: React.FC<Props> = ({ currentUser }) => {
	const { id } = useParams<{ id: string }>();
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const toast = useToast();
	const [title, setTitle] = useState("");
	const [blocks, setBlocks] = useState<ArticleBlock[]>([
		{ id: `b-${Date.now()}`, type: "paragraph", content: "" },
	]);
	const [myCommunities, setMyCommunities] = useState<Community[]>([]);
	const [communityId, setCommunityId] = useState<string>("");
	const [audience, setAudience] = useState<ArticleAudience>("public");
	const [existingArticle, setExistingArticle] = useState<ArticleType | undefined>(undefined);
	const [format, setFormat] = useState<PostFormat | null>(null);
	const [shortTag, setShortTag] = useState<ShortPostTag | "">("");
	const [loadingExisting, setLoadingExisting] = useState(!!id);

	useEffect(() => {
		(async () => {
			const comms = await api.getCommunitiesForMember(currentUser.id);
			setMyCommunities(comms ?? []);
		})();
	}, [currentUser.id]);

	useEffect(() => {
		if (!id) return;
		let cancelled = false;
		(async () => {
			const existing = await api.getArticleById(id);
			if (cancelled) return;
			if (!existing) {
				navigate("/");
				return;
			}
			setExistingArticle(existing);
			setTitle(existing.title);
			setCommunityId(existing.communityId || "");
			setAudience(existing.audience ?? "public");
			setShortTag(existing.tag ?? "");
			const nextFormat = getPostFormat(existing);
			setFormat(nextFormat);
			if (nextFormat === "short") {
				const images = existing.blocks?.filter((block) => block.type === "image") ?? [];
				const text = existing.blocks?.some((block) => block.type !== "image")
					? existing.blocks
							.filter((block) => block.type !== "image")
							.map((block) => block.content)
							.join("\n")
					: getArticlePlainText(existing);
				setBlocks([{ id: "short-text", type: "paragraph", content: text }, ...images]);
			} else if (existing.blocks) {
				setBlocks(existing.blocks);
			} else {
				setBlocks([
					{
						id: "legacy-1",
						type: "paragraph",
						content: existing.content,
					},
				]);
			}
			if (existing.communityId) {
				const c = await api.getCommunityById(existing.communityId);
				if (!cancelled && c) {
					setMyCommunities((prev) => (prev.some((x) => x.id === c.id) ? prev : [...prev, c]));
				}
			}
			if (!cancelled) setLoadingExisting(false);
		})().catch(() => {
			if (!cancelled) navigate("/");
		});
		return () => {
			cancelled = true;
		};
	}, [id, navigate]);

	useEffect(() => {
		if (!communityId) setAudience("public");
	}, [communityId]);

	useEffect(() => {
		if (id) return;
		const fromUrl = searchParams.get("community");
		if (!fromUrl) return;
		(async () => {
			const c = await api.getCommunityById(fromUrl);
			if (c?.memberIds.includes(currentUser.id)) {
				setCommunityId(fromUrl);
			}
		})();
	}, [id, searchParams, currentUser.id]);

	const isShort = format === "short";
	const textBlock = blocks.find((block) => block.type !== "image");
	const shortText = isShort ? (textBlock?.content ?? "") : "";
	const shortLength = Array.from(shortText).length;
	const longLength = Array.from(
		blocks
			.filter((block) => block.type !== "image")
			.map((block) => block.content)
			.join("\n")
			.trim(),
	).length;

	const updateShortText = (value: string) => {
		const limited = Array.from(value).slice(0, SHORT_POST_CHAR_LIMIT).join("");
		if (textBlock) {
			setBlocks(blocks.map((b) => (b.id === textBlock.id ? { ...b, content: limited } : b)));
		} else {
			setBlocks([{ id: `b-${Date.now()}`, type: "paragraph", content: limited }]);
		}
	};

	const handleSave = async () => {
		if (isShort) {
			const length = Array.from(shortText.trim()).length;
			if (length === 0) {
				toast.error("Напишите текст поста");
				return;
			}
			if (length < SHORT_POST_MIN_CHAR_LIMIT) {
				toast.error(`Слишком короткий пост — минимум ${SHORT_POST_MIN_CHAR_LIMIT} символов.`);
				return;
			}
		} else {
			if (!title.trim()) {
				toast.error("Укажите заголовок публикации");
				return;
			}
			if (longLength < LONG_POST_MIN_CHAR_LIMIT) {
				toast.error(
					`Для длинного поста нужно минимум ${LONG_POST_MIN_CHAR_LIMIT} символов. Для короткой записи выберите «Короткий пост».`,
				);
				return;
			}
		}

		try {
			const existing = id ? await api.getArticleById(id) : undefined;
			let resolvedCommunityId = communityId || undefined;
			let resolvedCommunity: Community | null = null;
			if (existing && existing.authorId !== currentUser.id) {
				resolvedCommunityId = existing.communityId;
			}
			if (resolvedCommunityId) {
				const c = await api.getCommunityById(resolvedCommunityId);
				if (!c?.memberIds.includes(currentUser.id)) {
					toast.error("Вы не состоите в выбранном сообществе");
					return;
				}
				resolvedCommunity = c;
			}

			const resolvedAudience: ArticleAudience = !resolvedCommunityId ? "public" : audience;
			const savedBlocks: ArticleBlock[] = isShort
				? [
						{
							id: textBlock?.id ?? `b-${Date.now()}`,
							type: "paragraph" as const,
							content: shortText.trim(),
						},
						...blocks.filter((block) => block.type === "image"),
					]
				: blocks;

			const previewText = `${savedBlocks
				.filter((b) => b.type === "paragraph")
				.map((b) => b.content)
				.join(" ")
				.substring(0, 150)}...`;

			const article: ArticleType = {
				id: id || `a${Date.now()}`,
				authorId: existing?.authorId ?? currentUser.id,
				communityId: resolvedCommunityId,
				audience: resolvedAudience,
				tag: isShort ? shortTag || undefined : undefined,
				title: isShort ? "" : title,
				preview: previewText,
				content: "See blocks",
				blocks: savedBlocks,
				createdAt: existing?.createdAt || new Date().toISOString(),
				updatedAt: id ? new Date().toISOString() : undefined,
				views: existing?.views || 0,
				commentsCount: existing?.commentsCount || 0,
				comments: existing?.comments || [],
				reactions: existing?.reactions ?? [],
			};

			await api.saveArticle(article);
			const requiresApproval =
				!!resolvedCommunity &&
				currentUser.id !== resolvedCommunity.creatorId &&
				!resolvedCommunity.adminIds.includes(currentUser.id);
			toast.success(
				id
					? "Публикация обновлена"
					: requiresApproval
						? "Пост отправлен на модерацию"
						: "Пост опубликован",
			);
			navigate(resolvedCommunityId ? `/community/${resolvedCommunityId}` : "/");
		} catch {
			toast.error("Не удалось сохранить публикацию. Попробуйте ещё раз.");
		}
	};

	const addBlock = (type: BlockType) => {
		setBlocks([...blocks, { id: `b-${Date.now()}`, type, content: "" }]);
	};

	const updateBlock = (blockId: string, content: string) => {
		setBlocks(blocks.map((b) => (b.id === blockId ? { ...b, content } : b)));
	};

	const deleteBlock = (blockId: string) => {
		if (blocks.length > 1) {
			setBlocks(blocks.filter((b) => b.id !== blockId));
		}
	};

	const moveBlock = (index: number, direction: "up" | "down") => {
		if (direction === "up" && index === 0) return;
		if (direction === "down" && index === blocks.length - 1) return;
		const newBlocks = [...blocks];
		const swapIndex = direction === "up" ? index - 1 : index + 1;
		[newBlocks[index], newBlocks[swapIndex]] = [newBlocks[swapIndex], newBlocks[index]];
		setBlocks(newBlocks);
	};

	const canPickCommunity = !existingArticle || existingArticle.authorId === currentUser.id;

	const communityOptions = useMemo(() => {
		return myCommunities;
	}, [myCommunities]);

	const handleImageUpload = (blockId: string, e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = () => {
				updateBlock(blockId, reader.result as string);
			};
			reader.onerror = () => {
				toast.error("Не удалось прочитать изображение. Выберите другой файл.");
			};
			reader.readAsDataURL(file);
		}
	};

	if (loadingExisting) {
		return (
			<div className="flex justify-center p-20">
				<Loader2 className="animate-spin text-north-400" aria-hidden="true" />
			</div>
		);
	}

	if (!id && !format) {
		const selectedCommunity = communityId
			? myCommunities.find((community) => community.id === communityId)
			: undefined;
		return (
			<div className="mx-auto max-w-4xl px-4 py-10 pb-24">
				<h1 className="mb-2 font-serif text-3xl font-bold text-north-900 md:text-4xl">
					Что хотите написать?
				</h1>
				<p className="mb-8 text-north-600">
					Выберите формат: короткий пост для мысли или вопроса, либо длинный пост с заголовком и
					разделами.
				</p>
				{selectedCommunity && (
					<p className="mb-6 inline-flex items-center gap-2 rounded-full border border-north-200 bg-white px-4 py-2 text-sm text-north-700">
						Публикация в сообществе «{selectedCommunity.name}»
					</p>
				)}
				<div className="grid gap-4 sm:grid-cols-2">
					<button
						type="button"
						onClick={() => setFormat("short")}
						className="rounded-2xl border border-north-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-north-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500"
					>
						<span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-north-100 text-north-700">
							<MessageCircle size={22} aria-hidden="true" />
						</span>
						<span className="block font-serif text-xl font-bold text-north-900">Короткий пост</span>
						<span className="mt-1.5 block text-sm leading-relaxed text-north-500">
							Мысль, вопрос или находка. От {SHORT_POST_MIN_CHAR_LIMIT} до {SHORT_POST_CHAR_LIMIT}{" "}
							символов — как в Bluesky или Twitter, без заголовка.
						</span>
					</button>
					<button
						type="button"
						onClick={() => setFormat("long")}
						className="rounded-2xl border border-north-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-north-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500"
					>
						<span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-north-100 text-north-700">
							<BookOpen size={22} aria-hidden="true" />
						</span>
						<span className="block font-serif text-xl font-bold text-north-900">Длинный пост</span>
						<span className="mt-1.5 block text-sm leading-relaxed text-north-500">
							Статья с заголовком, разделами, картинками и обложкой. От {LONG_POST_MIN_CHAR_LIMIT}{" "}
							символов — для историй и опыта.
						</span>
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="max-w-4xl mx-auto px-4 py-8 pb-32">
			<div className="mb-6 flex justify-between items-center sticky top-[64px] z-30 bg-north-50/90 backdrop-blur py-4 border-b border-north-200/50">
				<h1 className="text-2xl font-serif font-bold text-north-900">
					{id ? "Edit Article" : "Новый пост"}
				</h1>
				<Button onClick={handleSave} className="shadow-lg">
					{id ? "Update" : "Publish"}
				</Button>
			</div>

			<div className="space-y-6">
				{!id && (
					<button
						type="button"
						onClick={() => setFormat(null)}
						className="inline-flex items-center gap-1.5 text-sm font-medium text-north-500 transition-colors hover:text-north-800"
					>
						<ArrowLeft size={16} aria-hidden="true" />
						{isShort ? "Короткий пост" : "Длинный пост"} · сменить формат
					</button>
				)}

				{!isShort && (
					<input
						className="w-full text-4xl md:text-5xl font-serif font-bold placeholder-north-300 border-none focus:ring-0 bg-transparent px-0 mb-8"
						placeholder="Article Title..."
						value={title}
						onChange={(e) => setTitle(e.target.value)}
					/>
				)}

				<div className="mb-8">
					<label
						htmlFor="editor-publication"
						className="block text-sm font-medium text-north-600 mb-2"
					>
						Публикация
					</label>
					{canPickCommunity ? (
						<select
							id="editor-publication"
							className="w-full max-w-md px-4 py-2 rounded-lg border border-north-200 bg-white text-north-800 focus:outline-none focus:ring-2 focus:ring-north-400"
							value={communityId}
							onChange={(e) => setCommunityId(e.target.value)}
						>
							<option value="">Только в общей ленте</option>
							{communityOptions.map((c) => (
								<option key={c.id} value={c.id}>
									{c.name}
								</option>
							))}
						</select>
					) : existingArticle?.communityId ? (
						<p className="text-sm text-north-600">
							Сообщество:{" "}
							<Link
								to={`/community/${existingArticle.communityId}`}
								className="text-north-800 underline"
							>
								{myCommunities.find((c) => c.id === existingArticle.communityId)?.name ||
									existingArticle.communityId}
							</Link>{" "}
							(только автор может перенести пост в другое сообщество)
						</p>
					) : (
						<p className="text-sm text-north-500">Общая лента</p>
					)}
					{canPickCommunity && myCommunities.length === 0 && (
						<p className="text-xs text-north-400 mt-2">
							Вступите в сообщество в разделе{" "}
							<Link to="/communities" className="underline">
								«Сообщества»
							</Link>
							.
						</p>
					)}
				</div>

				{canPickCommunity && (
					<div className="mb-8 rounded-xl border border-north-200 bg-white p-4">
						<span className="block text-sm font-medium text-north-700 mb-3">Видимость</span>
						<div className="space-y-3">
							<label className="flex cursor-pointer items-start gap-3">
								<input
									type="radio"
									name="audience"
									className="mt-1 text-north-800"
									checked={audience === "public"}
									onChange={() => setAudience("public")}
								/>
								<span>
									<span className="font-medium text-north-900">Публичная статья</span>
									<span className="block text-xs text-north-500 mt-0.5">
										Появится в общей ленте и в ленте сообщества (если выбран клуб).
									</span>
								</span>
							</label>
							<label
								className={`flex items-start gap-3 ${!communityId ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
							>
								<input
									type="radio"
									name="audience"
									className="mt-1 text-north-800"
									checked={audience === "community_only"}
									disabled={!communityId}
									onChange={() => setAudience("community_only")}
								/>
								<span>
									<span className="font-medium text-north-900">Только для своих</span>
									<span className="block text-xs text-north-500 mt-0.5">
										Только участники выбранного сообщества; в общей ленте не показывается. Сначала
										выберите сообщество выше.
									</span>
								</span>
							</label>
						</div>
					</div>
				)}

				{isShort ? (
					<div className="rounded-xl border border-north-200 bg-white p-4">
						<div className="mb-3 flex flex-wrap items-center gap-2">
							<span className="mr-1 text-sm font-medium text-north-600">Тег:</span>
							{[
								{ value: "", label: "Без тега" },
								{ value: "question", label: "❓ Вопрос" },
								{ value: "looking", label: "🔎 Ищу" },
							].map((option) => {
								const selected = shortTag === option.value;
								return (
									<button
										key={option.value}
										type="button"
										aria-pressed={selected}
										onClick={() => setShortTag(option.value as ShortPostTag | "")}
										className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2 ${
											selected
												? "border-north-800 bg-north-800 text-white"
												: "border-north-200 bg-white text-north-700 hover:bg-north-50"
										}`}
									>
										{option.label}
									</button>
								);
							})}
						</div>
						<textarea
							className="min-h-[168px] w-full resize-none border-none bg-transparent px-0 text-lg leading-relaxed placeholder-north-300 focus:ring-0"
							placeholder="Что нового?"
							value={shortText}
							onChange={(e) => updateShortText(e.target.value)}
							ref={(ref) => {
								if (ref) {
									ref.style.height = "auto";
									ref.style.height = `${ref.scrollHeight}px`;
								}
							}}
						/>
						<div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-north-400">
							<span>
								{shortLength >= SHORT_POST_CHAR_LIMIT
									? "Лимит поста достигнут — для большого текста выберите длинный пост."
									: shortLength < SHORT_POST_MIN_CHAR_LIMIT
										? `Минимум ${SHORT_POST_MIN_CHAR_LIMIT} символов`
										: "Короткий пост"}
							</span>
							<span
								className={
									shortLength >= SHORT_POST_CHAR_LIMIT
										? "font-semibold tabular-nums text-north-700"
										: "tabular-nums"
								}
							>
								{shortLength} / {SHORT_POST_CHAR_LIMIT}
							</span>
						</div>
					</div>
				) : (
					<>
						<div className="space-y-4">
							{blocks.map((block, index) => (
								<div key={block.id} className="group relative pl-8 md:pl-12 transition-all">
									<div className="absolute left-0 top-1 opacity-0 group-hover:opacity-100 flex flex-col gap-1 transition-opacity">
										<button
											type="button"
											onClick={() => moveBlock(index, "up")}
											className="p-1 text-north-400 hover:text-north-800"
										>
											<MoveUp size={14} />
										</button>
										<button
											type="button"
											onClick={() => moveBlock(index, "down")}
											className="p-1 text-north-400 hover:text-north-800"
										>
											<MoveDown size={14} />
										</button>
										<button
											type="button"
											onClick={() => deleteBlock(block.id)}
											className="p-1 text-red-300 hover:text-red-500"
										>
											<Trash2 size={14} />
										</button>
									</div>

									{block.type === "h1" && (
										<input
											className="w-full text-3xl font-bold font-serif bg-transparent border-none focus:ring-0 placeholder-north-200 px-0"
											placeholder="Heading 1"
											value={block.content}
											onChange={(e) => updateBlock(block.id, e.target.value)}
										/>
									)}
									{block.type === "h2" && (
										<input
											className="w-full text-2xl font-bold font-serif bg-transparent border-none focus:ring-0 placeholder-north-200 px-0"
											placeholder="Heading 2"
											value={block.content}
											onChange={(e) => updateBlock(block.id, e.target.value)}
										/>
									)}
									{block.type === "paragraph" && (
										<textarea
											className="w-full text-lg leading-relaxed bg-transparent border-none focus:ring-0 placeholder-north-200 px-0 resize-none overflow-hidden"
											placeholder="Start writing..."
											value={block.content}
											onChange={(e) => {
												updateBlock(block.id, e.target.value);
												e.target.style.height = "auto";
												e.target.style.height = `${e.target.scrollHeight}px`;
											}}
											ref={(ref) => {
												if (ref) {
													ref.style.height = "auto";
													ref.style.height = `${ref.scrollHeight}px`;
												}
											}}
										/>
									)}
									{block.type === "image" && (
										<div className="border-2 border-dashed border-north-200 rounded-xl p-4 bg-north-50/50">
											{block.content ? (
												<div className="relative group/img">
													<img
														src={block.content}
														alt="Upload"
														className="w-full h-auto rounded-lg max-h-[500px] object-contain"
													/>
													<button
														type="button"
														onClick={() => updateBlock(block.id, "")}
														className="absolute top-2 right-2 bg-white/90 p-2 rounded-full shadow-sm opacity-0 group-hover/img:opacity-100 transition-opacity text-red-500"
													>
														<Trash2 size={16} />
													</button>
												</div>
											) : (
												<div className="flex flex-col items-center justify-center py-8">
													<ImageIcon className="w-12 h-12 text-north-300 mb-2" />
													<div className="flex gap-4 items-center">
														<label className="cursor-pointer bg-white px-4 py-2 rounded-lg border border-north-200 hover:bg-north-50 text-sm font-medium shadow-sm transition-all">
															Upload Image
															<input
																type="file"
																hidden
																accept="image/*"
																onChange={(e) => handleImageUpload(block.id, e)}
															/>
														</label>
														<span className="text-north-300 text-sm">or paste URL</span>
														<input
															className="bg-transparent border-b border-north-300 focus:border-north-500 focus:outline-none text-sm w-48"
															placeholder="https://..."
															onBlur={(e) => updateBlock(block.id, e.target.value)}
														/>
													</div>
												</div>
											)}
										</div>
									)}
								</div>
							))}
						</div>

						<p
							className={`mt-6 text-center text-sm tabular-nums ${
								longLength < LONG_POST_MIN_CHAR_LIMIT ? "text-north-500" : "text-north-400"
							}`}
						>
							{longLength < LONG_POST_MIN_CHAR_LIMIT
								? `Символов: ${longLength} — минимум для длинного поста ${LONG_POST_MIN_CHAR_LIMIT}`
								: `Символов: ${longLength}`}
						</p>

						<div className="flex justify-center mt-8">
							<div className="flex gap-2 bg-white p-2 rounded-full shadow-lg border border-north-100">
								<button
									type="button"
									onClick={() => addBlock("paragraph")}
									className="p-2 hover:bg-north-50 rounded-full text-north-600 tooltip"
									title="Text"
								>
									<Type size={20} />
								</button>
								<button
									type="button"
									onClick={() => addBlock("h1")}
									className="p-2 hover:bg-north-50 rounded-full text-north-600"
									title="Heading 1"
								>
									<Heading size={20} />
								</button>
								<button
									type="button"
									onClick={() => addBlock("h2")}
									className="p-2 hover:bg-north-50 rounded-full text-north-600"
									title="Heading 2"
								>
									<Heading2 size={20} />
								</button>
								<div className="w-px bg-north-200 mx-1"></div>
								<button
									type="button"
									onClick={() => addBlock("image")}
									className="p-2 hover:bg-north-50 rounded-full text-north-600"
									title="Image"
								>
									<ImageIcon size={20} />
								</button>
							</div>
						</div>
					</>
				)}
			</div>
		</div>
	);
};

export default Editor;
