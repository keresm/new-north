import {
	ArrowLeft,
	Check,
	Image as ImageIcon,
	List,
	ListOrdered,
	Loader2,
	Plus,
	Quote,
	Search,
	Type,
	X,
} from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import FeedPost from "../components/feed/FeedPost";
import { useToast } from "../components/ui/ToastProvider";
import { api } from "../services/api";
import type {
	ArticleAudience,
	ArticleBlock,
	Article as ArticleType,
	Community,
	ShortPostTag,
	User as UserType,
} from "../types";
import { getCommunityIcon } from "../utils/community";
import {
	getArticlePlainText,
	getPostFormat,
	LONG_POST_MIN_CHAR_LIMIT,
	SHORT_POST_CHAR_LIMIT,
	SHORT_POST_MIN_CHAR_LIMIT,
} from "../utils/postFormat";
import {
	blocksToMarkdown,
	isRichHtml,
	isRichTextEmpty,
	markdownToHtml,
	markdownToPlainText,
	sanitizeRichHtml,
} from "../utils/richText";

type Props = {
	currentUser: UserType;
};

type EditorMode = "short" | "long" | "looking" | "question";

const MODE_OPTIONS: {
	id: EditorMode;
	label: string;
	emoji: string;
	description: string;
	placeholder: string;
}[] = [
	{
		id: "short",
		label: "Короткий пост",
		emoji: "✏️",
		description: "Мысль, находка или короткая заметка. До 280 символов, без заголовка.",
		placeholder: "Поделитесь мыслью, находкой или коротким постом…",
	},
	{
		id: "long",
		label: "Длинный пост",
		emoji: "📝",
		description: "Полноценный пост с заголовком, разделами и картинками.",
		placeholder: "Начните писать текст…",
	},
	{
		id: "looking",
		label: "Ищу",
		emoji: "🔎",
		description: "Расскажите, кого или что вы ищете. До 280 символов.",
		placeholder: "Опишите, кого или что вы ищете…",
	},
	{
		id: "question",
		label: "Вопрос",
		emoji: "❓",
		description: "Задайте вопрос участникам. До 280 символов.",
		placeholder: "Задайте вопрос — сообщество ответит…",
	},
];

const START_OPTIONS: {
	id: EditorMode;
	title: string;
	description: string;
	emoji: string;
}[] = [
	{
		id: "short",
		title: "Написать мысль",
		description: "Написать короткую мысль",
		emoji: "✏️",
	},
	{
		id: "long",
		title: "Пост",
		description: "Написать лонгрид, поделиться опытом и тд",
		emoji: "📝",
	},
	{
		id: "question",
		title: "Вопрос",
		description: "Спросить совета или начать дискуссию",
		emoji: "❓",
	},
	{
		id: "looking",
		title: "Ищу",
		description: "Найти, с кем куда-то пойти, или партнёра в проект",
		emoji: "🔎",
	},
];

type GuideTip = { emoji: string; lead: string; text: string };

const MODE_GUIDES: Record<EditorMode, { title: string; tips: GuideTip[] }> = {
	short: {
		title: "Как написать мысль",
		tips: [
			{
				emoji: "💭",
				lead: "Одна мысль — один пост.",
				text: "Не пытайтесь уместить всё в одну заметку.",
			},
			{ emoji: "🗣️", lead: "Пишите просто.", text: "Так, как рассказали бы другу." },
			{ emoji: "✨", lead: "До 280 символов.", text: "Коротко и по делу." },
		],
	},
	question: {
		title: "Как задать вопрос",
		tips: [
			{
				emoji: "❓",
				lead: "Вопрос — в первой строке.",
				text: "Сразу обозначьте, о чём спрашиваете.",
			},
			{ emoji: "📝", lead: "Добавьте контекст.", text: "Что уже пробовали и что важно знать." },
			{ emoji: "💬", lead: "Отвечайте в комментариях.", text: "Так дискуссия будет живой." },
		],
	},
	looking: {
		title: "Как написать «Ищу»",
		tips: [
			{
				emoji: "🔎",
				lead: "Сразу укажите, кого или что ищете.",
				text: "Чем конкретнее, тем больше откликов.",
			},
			{
				emoji: "📍",
				lead: "Добавьте город, формат и сроки.",
				text: "Это помогает быстро сориентироваться.",
			},
			{ emoji: "🤝", lead: "Расскажите, что предлагаете взамен.", text: "Опыт, время или идею." },
		],
	},
	long: {
		title: "Как написать хороший пост",
		tips: [
			{
				emoji: "💎",
				lead: "Хороший пост несёт личный опыт, инсайды и откровенность.",
				text: "Расскажите, что вы попробовали, как оно устроено изнутри и что из этого вышло.",
			},
			{
				emoji: "📰",
				lead: "Из заголовка должно быть понятно, о чём пост.",
				text: "Избегайте кликбейта, загадок и абстрактных заголовков в стиле загадочной школьницы из ЖЖ.",
			},
			{
				emoji: "🥩",
				lead: "Мы любим мясо.",
				text: "Показывайте примеры, цифры, фотографии, рассказывайте о проблемах на пути и своих порой всратых решениях. Даже факапы всегда интересны!",
			},
			{
				emoji: "📚",
				lead: "Пишите искренне, не душните, не заумствуйте.",
				text: "Представьте, что рассказываете эту историю друзьям за ужином.",
			},
			{
				emoji: "✍️",
				lead: "Оформляйте текст.",
				text: "Делите текст на абзацы, используйте подзаголовки, списки и картинки. Так его будет легче читать!",
			},
		],
	},
};

const Editor: React.FC<Props> = ({ currentUser }) => {
	const { id } = useParams<{ id: string }>();
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const toast = useToast();
	const [title, setTitle] = useState("");
	const [titleError, setTitleError] = useState("");
	const [content, setContent] = useState("");
	const [myCommunities, setMyCommunities] = useState<Community[]>([]);
	const [communityId, setCommunityId] = useState<string>("");
	const [communityQuery, setCommunityQuery] = useState("");
	const [communityOpen, setCommunityOpen] = useState(false);
	const [audience, setAudience] = useState<ArticleAudience>("community_only");
	const [existingArticle, setExistingArticle] = useState<ArticleType | undefined>(undefined);
	const [mode, setMode] = useState<EditorMode | null>(null);
	const [loadingExisting, setLoadingExisting] = useState(!!id);
	const [drafts, setDrafts] = useState<ArticleType[]>([]);
	const [draftsLoading, setDraftsLoading] = useState(true);
	const [isDraggingImage, setIsDraggingImage] = useState(false);
	const [editorResetKey, setEditorResetKey] = useState(0);
	const contentRef = useRef<HTMLTextAreaElement | null>(null);
	const editorRef = useRef<HTMLDivElement | null>(null);
	const imageInputRef = useRef<HTMLInputElement | null>(null);

	useEffect(() => {
		try {
			document.execCommand("defaultParagraphSeparator", false, "p");
		} catch {
			// Safari may not support defaultParagraphSeparator.
		}
	}, []);

	const resizeTextarea = useCallback((node: HTMLTextAreaElement | null) => {
		if (!node) return;
		node.style.height = "auto";
		node.style.height = `${node.scrollHeight}px`;
	}, []);

	useEffect(() => {
		(async () => {
			const comms = await api.getCommunitiesForMember(currentUser.id);
			setMyCommunities(comms ?? []);
		})();
	}, [currentUser.id]);

	const loadDrafts = useCallback(async () => {
		setDraftsLoading(true);
		try {
			const page = await api.getDrafts();
			setDrafts(page.items ?? []);
		} catch {
			setDrafts([]);
		} finally {
			setDraftsLoading(false);
		}
	}, []);

	useEffect(() => {
		if (!id && mode === null) void loadDrafts();
	}, [id, mode, loadDrafts]);

	useEffect(() => {
		if (id) return;
		setExistingArticle(undefined);
		setTitle("");
		setTitleError("");
		setContent("");
		setAudience("community_only");
		setLoadingExisting(false);
		setMode(null);
	}, [id]);

	useEffect(() => {
		if (!id) return;
		setLoadingExisting(true);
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
			const nextFormat = getPostFormat(existing);
			if (nextFormat === "long") {
				setMode("long");
				const sourceBlocks: ArticleBlock[] = existing.blocks?.length
					? existing.blocks
					: [{ id: "legacy", type: "paragraph", content: existing.content || existing.preview }];
				const markdown = blocksToMarkdown(sourceBlocks);
				setContent(isRichHtml(markdown) ? markdown : markdownToHtml(markdown));
				setEditorResetKey((value) => value + 1);
			} else {
				if (existing.tag === "question") setMode("question");
				else if (existing.tag === "looking") setMode("looking");
				else setMode("short");
				setContent(getArticlePlainText(existing));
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
		if (!communityId) return;
		const selected = myCommunities.find((community) => community.id === communityId);
		if (selected) setCommunityQuery(selected.name);
	}, [communityId, myCommunities]);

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

	const isShort = mode !== "long";
	const shortText = isShort ? content : "";
	const shortLength = Array.from(shortText).length;
	const longLength = Array.from(markdownToPlainText(content).trim()).length;
	const modeOption = MODE_OPTIONS.find((option) => option.id === mode) ?? MODE_OPTIONS[0];
	const modeGuide = MODE_GUIDES[mode ?? "short"];
	const directionTitle =
		mode === "long"
			? "Пост"
			: mode === "question"
				? "Вопрос"
				: mode === "looking"
					? "Ищу"
					: "Написать мысль";

	const changeMode = (nextMode: EditorMode) => {
		if (nextMode === mode) return;
		if (mode === "long" && nextMode !== "long") {
			setContent((value) => markdownToPlainText(value));
		} else if (mode !== "long" && nextMode === "long" && content.trim()) {
			setContent((value) => (isRichHtml(value) ? value : markdownToHtml(value)));
		}
		setEditorResetKey((value) => value + 1);
		setMode(nextMode);
	};

	const ensureEditorSelection = () => {
		const editor = editorRef.current;
		if (!editor) return null;
		if (!document.activeElement || !editor.contains(document.activeElement)) {
			editor.focus();
			const selection = window.getSelection();
			const range = document.createRange();
			range.selectNodeContents(editor);
			range.collapse(false);
			selection?.removeAllRanges();
			selection?.addRange(range);
		}
		return editor;
	};

	const syncEditorContent = () => {
		const editor = editorRef.current;
		if (editor) setContent(editor.innerHTML);
	};

	const execEditorCommand = (command: string, value?: string) => {
		ensureEditorSelection();
		document.execCommand(command, false, value);
		syncEditorContent();
	};

	const applyBlockFormat = (tag: "p" | "h1" | "h2" | "blockquote") => {
		const editor = ensureEditorSelection();
		if (!editor) return;
		const selection = window.getSelection();
		let current: string | null = null;
		if (selection?.anchorNode) {
			let node: Node | null = selection.anchorNode;
			while (node && node !== editor) {
				if (node instanceof HTMLElement) {
					const name = node.tagName.toLowerCase();
					if (["p", "h1", "h2", "blockquote"].includes(name)) {
						current = name;
						break;
					}
				}
				node = node.parentNode;
			}
		}
		const next = current === tag ? "p" : tag;
		document.execCommand("formatBlock", false, next);
		syncEditorContent();
	};

	const insertImageDataUrls = (urls: string[]) => {
		const editor = ensureEditorSelection();
		if (!editor) return;
		for (const url of urls) {
			document.execCommand("insertImage", false, url);
			document.execCommand("insertParagraph", false);
		}
		syncEditorContent();
	};

	const insertImages = (files: File[]) => {
		const imageFiles = files.filter((file) => file.type.startsWith("image/"));
		if (imageFiles.length === 0) {
			toast.error("Можно добавить только изображения");
			return;
		}
		const contents: string[] = new Array(imageFiles.length);
		let remaining = imageFiles.length;
		imageFiles.forEach((file, index) => {
			const reader = new FileReader();
			reader.onload = () => {
				contents[index] = reader.result as string;
				remaining -= 1;
				if (remaining === 0) insertImageDataUrls(contents.filter(Boolean));
			};
			reader.onerror = () => {
				remaining -= 1;
				toast.error("Не удалось прочитать изображение. Выберите другой файл.");
			};
			reader.readAsDataURL(file);
		});
	};

	const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(event.target.files ?? []);
		event.target.value = "";
		if (files.length > 0) insertImages(files);
	};

	const handleSave = async (asDraft = false) => {
		if (!asDraft && isShort) {
			const length = Array.from(shortText.trim()).length;
			if (length === 0) {
				toast.error("Напишите текст поста");
				return;
			}
			if (length < SHORT_POST_MIN_CHAR_LIMIT) {
				toast.error(`Слишком короткий пост — минимум ${SHORT_POST_MIN_CHAR_LIMIT} символов.`);
				return;
			}
			if (length > SHORT_POST_CHAR_LIMIT) {
				toast.error(
					`Текст длиннее ${SHORT_POST_CHAR_LIMIT} символов — переключитесь на «Длинный пост».`,
				);
				return;
			}
		} else if (!asDraft) {
			if (!title.trim()) {
				setTitleError("Укажите заголовок публикации");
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

			const resolvedAudience: ArticleAudience = audience;
			const tag: ShortPostTag | undefined =
				mode === "question" ? "question" : mode === "looking" ? "looking" : undefined;
			const trimmed = isShort ? content.trim() : sanitizeRichHtml(content.trim());
			const savedBlocks: ArticleBlock[] = [
				{ id: `text-${existing?.id ?? Date.now()}`, type: "paragraph", content: trimmed },
			];
			const previewSource = isShort ? trimmed : markdownToPlainText(trimmed);
			const previewText = `${previewSource.replace(/\s+/g, " ").substring(0, 150)}...`;

			const article: ArticleType = {
				id: id || `a${Date.now()}`,
				authorId: existing?.authorId ?? currentUser.id,
				communityId: resolvedCommunityId,
				audience: resolvedAudience,
				tag: isShort ? tag : undefined,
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
				...(asDraft
					? { status: "draft" as const }
					: existing?.status === "draft"
						? { status: "published" as const }
						: {}),
			};

			await api.saveArticle(article);
			if (asDraft) {
				toast.success("Черновик сохранён");
				if (id) navigate("/write");
				setMode(null);
				return;
			}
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

	const canPickCommunity = !existingArticle || existingArticle.authorId === currentUser.id;

	const selectedCommunity = useMemo(
		() => myCommunities.find((community) => community.id === communityId),
		[myCommunities, communityId],
	);

	const communityResults = useMemo(() => {
		const query = communityQuery.trim().toLowerCase();
		if (!query || communityQuery === selectedCommunity?.name) return myCommunities;
		return myCommunities.filter((community) => community.name.toLowerCase().includes(query));
	}, [communityQuery, myCommunities, selectedCommunity]);

	if (loadingExisting) {
		return (
			<div className="flex justify-center p-20">
				<Loader2 className="animate-spin text-north-400" aria-hidden="true" />
			</div>
		);
	}

	if (!id && !mode) {
		return (
			<div className="mx-auto max-w-4xl px-4 py-10 pb-24">
				<h1 className="mb-8 font-serif text-3xl font-bold text-north-900 md:text-4xl">
					Что пишем?
				</h1>
				{selectedCommunity && (
					<p className="mb-6 inline-flex items-center gap-2 rounded-full border border-north-200 bg-white px-4 py-2 text-sm text-north-700">
						Публикация в сообществе «{selectedCommunity.name}»
					</p>
				)}
				<div className="grid gap-4 sm:grid-cols-2">
					{START_OPTIONS.map((option) => (
						<button
							key={option.id}
							type="button"
							onClick={() => setMode(option.id)}
							className="rounded-2xl border border-north-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-north-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500"
						>
							<span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-north-100 text-2xl">
								{option.emoji}
							</span>
							<span className="block font-serif text-xl font-bold text-north-900">
								{option.title}
							</span>
							<span className="mt-1.5 block text-sm leading-relaxed text-north-500">
								{option.description}
							</span>
						</button>
					))}
				</div>

				<section className="mt-12" aria-labelledby="drafts-title">
					<div className="mb-4 flex items-center gap-2">
						<h2 id="drafts-title" className="font-serif text-2xl font-bold text-north-900">
							Черновики
						</h2>
						{!draftsLoading && drafts.length > 0 && (
							<span className="inline-flex min-w-6 items-center justify-center rounded-full bg-north-200 px-2 py-0.5 text-xs font-semibold text-north-700">
								{drafts.length}
							</span>
						)}
					</div>
					{draftsLoading ? (
						<p className="text-sm text-north-500" role="status">
							Загружаем черновики…
						</p>
					) : drafts.length === 0 ? (
						<p className="text-sm text-north-500">У вас пока нет сохранённых черновиков.</p>
					) : (
						<div className="grid gap-4">
							{drafts.map((article) => (
								<FeedPost
									key={article.id}
									article={article}
									author={currentUser}
									community={
										article.communityId
											? myCommunities.find((item) => item.id === article.communityId)
											: undefined
									}
									users={[currentUser]}
									currentUser={currentUser}
									onUpdated={() => {}}
									draft
								/>
							))}
						</div>
					)}
				</section>
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-4xl px-4 py-8 pb-32">
			{id && (
				<div className="mb-6 flex items-center justify-between gap-3 border-b border-north-200/50 py-4">
					<h1 className="font-serif text-2xl font-bold text-north-900">
						{existingArticle?.status === "draft"
							? "Редактировать черновик"
							: "Редактировать публикацию"}
					</h1>
					{existingArticle?.status === "draft" && (
						<span className="nn-tag nn-tag--draft shrink-0">
							<span className="nn-tag__emoji" aria-hidden="true">
								✏️
							</span>
							Черновик
						</span>
					)}
				</div>
			)}
			{!id && (
				<button
					type="button"
					onClick={() => setMode(null)}
					className="group mb-5 inline-flex items-center gap-2.5 rounded-full border border-north-200 bg-white py-1.5 pl-1.5 pr-4 text-sm font-medium text-north-600 shadow-sm transition-all hover:border-north-400 hover:text-north-900 hover:shadow-md"
				>
					<span className="flex h-8 w-8 items-center justify-center rounded-full bg-north-100 text-north-700 transition-transform group-hover:-translate-x-0.5">
						<ArrowLeft size={16} aria-hidden="true" />
					</span>
					К выбору формата
				</button>
			)}

			<div className="space-y-6">
				{!id && (
					<section
						aria-labelledby="editor-guide-title"
						className="rounded-3xl border-2 border-[#c9e6c9] bg-[#e8f5e8] p-5 shadow-sm md:p-7"
					>
						<h2
							id="editor-guide-title"
							className="text-center font-sans text-xl font-extrabold text-[#243b2a] md:text-2xl"
						>
							{modeGuide.title}
						</h2>
						<ul className="mx-auto mt-4 grid max-w-3xl gap-3 md:mt-5 md:gap-4">
							{modeGuide.tips.map((tip) => (
								<li
									key={tip.lead}
									className="flex items-start gap-2.5 text-sm leading-relaxed text-[#243b2a] md:text-base"
								>
									<span aria-hidden="true" className="mt-0.5 flex-none text-lg">
										{tip.emoji}
									</span>
									<p>
										<strong className="font-bold">{tip.lead}</strong> {tip.text}
									</p>
								</li>
							))}
						</ul>
					</section>
				)}

				<div className="rounded-2xl border border-north-200 bg-white shadow-sm">
					{/* biome-ignore lint/a11y/noStaticElementInteractions: closes the community dropdown when focus leaves the block */}
					<div
						className="relative border-b border-north-100 px-5 py-3.5"
						onBlur={(event) => {
							if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
								setCommunityOpen(false);
							}
						}}
					>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div className="flex items-center gap-2">
								<span className="inline-flex items-center gap-2.5 text-lg font-bold text-north-900 md:text-xl">
									<span aria-hidden="true" className="text-2xl leading-none">
										{modeOption.emoji}
									</span>
									{directionTitle}
								</span>
							</div>
							<div className="relative flex items-center gap-2">
								{selectedCommunity ? (
									<span className="inline-flex min-h-9 items-center gap-1 rounded-full border border-north-200 bg-north-50 py-1 pl-1 pr-1 text-sm font-medium text-north-800">
										{canPickCommunity ? (
											<button
												type="button"
												aria-expanded={communityOpen}
												aria-controls="editor-community-popover"
												onClick={() => setCommunityOpen((value) => !value)}
												className="inline-flex items-center gap-2 rounded-full px-1 py-0.5 transition-colors hover:bg-north-100"
											>
												<img
													src={getCommunityIcon(selectedCommunity)}
													alt=""
													width={24}
													height={24}
													loading="lazy"
													className="h-6 w-6 rounded-full object-cover"
												/>
												{selectedCommunity.name}
											</button>
										) : (
											<Link
												to={`/community/${selectedCommunity.id}`}
												className="inline-flex items-center gap-2 px-1 text-north-800 hover:underline"
											>
												<img
													src={getCommunityIcon(selectedCommunity)}
													alt=""
													width={24}
													height={24}
													loading="lazy"
													className="h-6 w-6 rounded-full object-cover"
												/>
												{selectedCommunity.name}
											</Link>
										)}
										{canPickCommunity && (
											<button
												type="button"
												aria-label="Убрать сообщество"
												onClick={() => {
													setCommunityId("");
													setCommunityQuery("");
													setCommunityOpen(false);
												}}
												className="flex h-7 w-7 items-center justify-center rounded-full text-north-400 transition-colors hover:bg-north-100 hover:text-north-700"
											>
												<X size={14} aria-hidden="true" />
											</button>
										)}
									</span>
								) : canPickCommunity ? (
									<button
										type="button"
										aria-expanded={communityOpen}
										aria-controls="editor-community-popover"
										onClick={() => setCommunityOpen((value) => !value)}
										className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-dashed border-north-300 bg-white px-3 text-sm font-medium text-north-500 transition-colors hover:border-north-500 hover:text-north-800"
									>
										<Plus size={15} aria-hidden="true" /> Сообщество
									</button>
								) : (
									<Link to="/" className="text-sm text-north-500">
										Общая лента
									</Link>
								)}
								{canPickCommunity && communityOpen && (
									<div
										id="editor-community-popover"
										className="absolute right-0 top-full z-40 mt-3 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-north-200 bg-white p-2 shadow-xl"
									>
										<div className="relative">
											<Search
												size={16}
												aria-hidden="true"
												className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-north-400"
											/>
											<input
												id="editor-community"
												role="combobox"
												aria-expanded={communityOpen}
												aria-controls="editor-community-list"
												aria-autocomplete="list"
												autoComplete="off"
												// biome-ignore lint/a11y/noAutofocus: focus the search field when the dropdown opens
												autoFocus
												className="min-h-10 w-full rounded-lg border border-north-200 bg-white pl-9 pr-3 text-sm text-north-800 placeholder-north-400 focus:outline-none focus:ring-2 focus:ring-north-400"
												placeholder="Найдите сообщество"
												value={communityQuery}
												onChange={(event) => {
													const value = event.target.value;
													setCommunityQuery(value);
													if (selectedCommunity && value !== selectedCommunity.name) {
														setCommunityId("");
													}
													if (!value) setCommunityId("");
												}}
											/>
										</div>
										<div
											id="editor-community-list"
											role="listbox"
											className="mt-2 max-h-60 overflow-y-auto p-0.5"
										>
											{communityResults.length > 0 ? (
												communityResults.map((community) => {
													const selected = community.id === communityId;
													return (
														<button
															key={community.id}
															type="button"
															role="option"
															aria-selected={selected}
															onMouseDown={(event) => event.preventDefault()}
															onClick={() => {
																setCommunityId(community.id);
																setCommunityQuery(community.name);
																setCommunityOpen(false);
															}}
															className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 text-sm transition-colors ${
																selected
																	? "bg-north-100 font-semibold text-north-900"
																	: "text-north-700 hover:bg-north-50"
															}`}
														>
															<img
																src={getCommunityIcon(community)}
																alt=""
																width={28}
																height={28}
																loading="lazy"
																className="h-7 w-7 flex-none rounded-full object-cover"
															/>
															<span className="min-w-0 flex-1 truncate text-left">
																{community.name}
															</span>
															{selected && <Check size={16} aria-hidden="true" />}
														</button>
													);
												})
											) : (
												<p className="px-3 py-2 text-sm text-north-500">
													{myCommunities.length === 0
														? "Вы пока не состоите ни в одной группе."
														: "Сообщество не найдено"}
												</p>
											)}
										</div>
									</div>
								)}
							</div>
						</div>
					</div>

					{isShort ? (
						<div className="p-5">
							<textarea
								className="min-h-[168px] w-full resize-none border-none bg-transparent px-0 text-lg leading-relaxed placeholder-north-300 focus:outline-none focus:ring-0"
								placeholder={modeOption.placeholder}
								value={shortText}
								onChange={(e) => {
									setContent(e.target.value);
									resizeTextarea(e.target);
								}}
								ref={(node) => {
									contentRef.current = node;
									resizeTextarea(node);
								}}
							/>
							<div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-north-400">
								<span>
									{shortLength > SHORT_POST_CHAR_LIMIT
										? "Текст длиннее лимита короткого поста"
										: shortLength >= SHORT_POST_CHAR_LIMIT
											? "Лимит короткого поста достигнут"
											: null}
								</span>
								<span
									className={
										shortLength > SHORT_POST_CHAR_LIMIT
											? "font-semibold tabular-nums text-red-600"
											: shortLength >= SHORT_POST_CHAR_LIMIT
												? "font-semibold tabular-nums text-north-700"
												: "tabular-nums"
									}
								>
									{shortLength} / {SHORT_POST_CHAR_LIMIT}
								</span>
							</div>
							{shortLength > SHORT_POST_CHAR_LIMIT && (
								<div
									role="alert"
									className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900"
								>
									<span>
										Текст длиннее {SHORT_POST_CHAR_LIMIT} символов — это уже длинный пост.
									</span>
									<button
										type="button"
										onClick={() => changeMode("long")}
										className="min-h-9 rounded-full bg-north-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-north-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2"
									>
										Создать пост
									</button>
								</div>
							)}
						</div>
					) : (
						<>
							{/* biome-ignore lint/a11y/noStaticElementInteractions: drag-and-drop zone for image files */}
							<div
								onDragOver={(event) => {
									if (Array.from(event.dataTransfer.types).includes("Files")) {
										event.preventDefault();
										setIsDraggingImage(true);
									}
								}}
								onDragLeave={(event) => {
									if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
										setIsDraggingImage(false);
									}
								}}
								onDrop={(event) => {
									event.preventDefault();
									setIsDraggingImage(false);
									const files = Array.from(event.dataTransfer.files);
									if (files.some((file) => file.type.startsWith("image/"))) insertImages(files);
								}}
							>
								<div
									className={`relative rounded-2xl p-5 transition-colors md:p-7 ${
										isDraggingImage ? "bg-north-50" : ""
									}`}
								>
									{isDraggingImage && (
										<div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-3xl border-2 border-dashed border-north-400 bg-north-50/95 text-sm font-semibold text-north-700">
											Отпустите фото, чтобы добавить его в пост
										</div>
									)}
									<input
										className="w-full border-none bg-transparent px-0 font-serif text-4xl font-bold placeholder-north-300 focus:outline-none focus:ring-0 md:text-5xl"
										placeholder="Заголовок поста…"
										aria-invalid={!!titleError}
										value={title}
										onChange={(e) => {
											setTitle(e.target.value);
											if (titleError) setTitleError("");
										}}
									/>
									{titleError ? (
										<p role="alert" className="mb-6 mt-1 text-sm text-red-600">
											{titleError}
										</p>
									) : (
										<div className="mb-6" />
									)}

									<div className="relative">
										{isRichTextEmpty(content) && (
											<span className="pointer-events-none absolute left-0 top-0 select-none text-lg text-north-300">
												Начните писать текст…
											</span>
										)}
										{/* biome-ignore lint/a11y/useSemanticElements: contentEditable rich-text editor cannot be a textarea */}
										<div
											key={editorResetKey}
											tabIndex={0}
											ref={(node) => {
												editorRef.current = node;
												if (node && node.dataset.initialized !== "1") {
													node.innerHTML = content;
													node.dataset.initialized = "1";
												}
											}}
											contentEditable
											suppressContentEditableWarning
											role="textbox"
											aria-multiline="true"
											aria-label="Текст поста"
											className="nn-rich-content nn-rich-editor"
											onInput={(event) => setContent(event.currentTarget.innerHTML)}
											onPaste={(event) => {
												const files = Array.from(event.clipboardData.files);
												if (files.some((file) => file.type.startsWith("image/"))) {
													event.preventDefault();
													insertImages(files);
													return;
												}
												event.preventDefault();
												const text = event.clipboardData.getData("text/plain");
												ensureEditorSelection();
												document.execCommand("insertText", false, text);
												syncEditorContent();
											}}
										/>
									</div>

									<input
										ref={imageInputRef}
										type="file"
										accept="image/*"
										multiple
										hidden
										onChange={handleImageUpload}
									/>

									<div className="mt-8 flex flex-wrap items-center gap-1 rounded-2xl border border-north-200 bg-white p-2 shadow-sm">
										<div className="flex flex-wrap items-center gap-0.5">
											<button
												type="button"
												title="Обычный текст"
												aria-label="Обычный текст"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => applyBlockFormat("p")}
												className="flex h-9 w-9 items-center justify-center rounded-lg text-north-600 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												<Type size={17} aria-hidden="true" />
											</button>
											<button
												type="button"
												title="Заголовок H1"
												aria-label="Заголовок H1"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => applyBlockFormat("h1")}
												className="flex h-9 items-center justify-center rounded-lg px-2 text-sm font-bold text-north-600 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												H1
											</button>
											<button
												type="button"
												title="Подзаголовок H2"
												aria-label="Подзаголовок H2"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => applyBlockFormat("h2")}
												className="flex h-9 items-center justify-center rounded-lg px-2 text-sm font-bold text-north-600 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												H2
											</button>
											<span className="mx-1 h-5 w-px bg-north-200" aria-hidden="true" />
											<button
												type="button"
												title="Жирный"
												aria-label="Сделать текст жирным"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => execEditorCommand("bold")}
												className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-extrabold text-north-700 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												B
											</button>
											<button
												type="button"
												title="Курсив"
												aria-label="Сделать текст курсивом"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => execEditorCommand("italic")}
												className="flex h-9 w-9 items-center justify-center rounded-lg font-serif text-base italic text-north-700 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												I
											</button>
											<button
												type="button"
												title="Зачёркнутый"
												aria-label="Сделать текст зачёркнутым"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => execEditorCommand("strikeThrough")}
												className="flex h-9 w-9 items-center justify-center rounded-lg text-sm line-through text-north-700 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												S
											</button>
											<span className="mx-1 h-5 w-px bg-north-200" aria-hidden="true" />
											<button
												type="button"
												title="Маркированный список"
												aria-label="Маркированный список"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => execEditorCommand("insertUnorderedList")}
												className="flex h-9 w-9 items-center justify-center rounded-lg text-north-600 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												<List size={17} aria-hidden="true" />
											</button>
											<button
												type="button"
												title="Нумерованный список"
												aria-label="Нумерованный список"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => execEditorCommand("insertOrderedList")}
												className="flex h-9 w-9 items-center justify-center rounded-lg text-north-600 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												<ListOrdered size={17} aria-hidden="true" />
											</button>
											<button
												type="button"
												title="Цитата"
												aria-label="Цитата"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => applyBlockFormat("blockquote")}
												className="flex h-9 w-9 items-center justify-center rounded-lg text-north-600 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												<Quote size={17} aria-hidden="true" />
											</button>
											<button
												type="button"
												title="Изображение"
												aria-label="Изображение"
												onMouseDown={(event) => event.preventDefault()}
												onClick={() => imageInputRef.current?.click()}
												className="flex h-9 w-9 items-center justify-center rounded-lg text-north-600 transition-colors hover:bg-north-100 hover:text-north-900"
											>
												<ImageIcon size={17} aria-hidden="true" />
											</button>
										</div>
										<span
											className={`ml-auto px-2 text-xs tabular-nums ${
												longLength < LONG_POST_MIN_CHAR_LIMIT ? "text-north-500" : "text-north-400"
											}`}
										>
											{longLength < LONG_POST_MIN_CHAR_LIMIT
												? `${longLength} / ${LONG_POST_MIN_CHAR_LIMIT}`
												: `${longLength} символов`}
										</span>
									</div>
								</div>
							</div>
						</>
					)}

					<div className="border-t border-north-100 px-5 py-4 md:px-7">
						<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
							<div>
								<span className="block text-sm font-medium text-north-700">Видимость поста</span>
								<label
									className={`mt-2 inline-flex items-center gap-2 text-sm transition-colors ${
										audience === "public" ? "font-medium text-emerald-700" : "text-north-700"
									} ${canPickCommunity ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
								>
									<input
										type="checkbox"
										checked={audience === "public"}
										disabled={!canPickCommunity}
										onChange={(event) =>
											setAudience(event.target.checked ? "public" : "community_only")
										}
										className="h-4 w-4 accent-emerald-600"
									/>
									Сделать публичным
								</label>
							</div>
							<div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
								{(!id || existingArticle?.status === "draft") && (
									<button
										type="button"
										onClick={() => handleSave(true)}
										className="inline-flex min-h-11 items-center justify-center rounded-xl border border-north-200 bg-white px-5 text-sm font-semibold text-north-800 transition-colors hover:bg-north-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2"
									>
										Сохранить черновик
									</button>
								)}
								<button
									type="button"
									onClick={() => handleSave(false)}
									className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2b50e6] px-6 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1f3fc4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2"
								>
									{id && existingArticle?.status !== "draft" ? "Сохранить" : "Опубликовать"}
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Editor;
