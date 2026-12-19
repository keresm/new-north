import type { Article } from "../types";

/** Short posts clamp at 280 characters (X/Twitter-style); longer ones become full posts. */
export const SHORT_POST_MIN_CHAR_LIMIT = 10;
export const SHORT_POST_CHAR_LIMIT = 280;
export const LONG_POST_MIN_CHAR_LIMIT = 280;

export type PostFormat = "short" | "long";

type PostLike = Pick<Article, "title" | "blocks" | "content" | "preview">;

export function getArticlePlainText(article: PostLike): string {
	if (article.blocks?.length) {
		return article.blocks
			.filter((block) => block.type !== "image")
			.map((block) => block.content)
			.join("\n");
	}
	return article.content || article.preview;
}

export function getPostFormat(article: PostLike): PostFormat {
	const textLength = Array.from(getArticlePlainText(article).trim()).length;
	const hasTitle = !!article.title?.trim();
	const hasHeadings =
		article.blocks?.some((block) => block.type === "h1" || block.type === "h2") ?? false;
	return textLength > SHORT_POST_CHAR_LIMIT || hasTitle || hasHeadings ? "long" : "short";
}

/** Only character-long posts get a "Читать дальше" link. */
export function isLongPostText(article: PostLike): boolean {
	return Array.from(getArticlePlainText(article).trim()).length > SHORT_POST_CHAR_LIMIT;
}
