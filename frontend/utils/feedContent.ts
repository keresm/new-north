import type { Article, ArticleBlock } from "../types";

const MAX_CHARACTERS = 650;
const MAX_TEXT_BLOCKS = 4;
const MAX_IMAGES = 4;
const MAX_LINES = 10;

/** Use the post's actual blocks, never append a second copy of its summary. */
export function getFeedContent(article: Article): { blocks: ArticleBlock[]; truncated: boolean } {
	const source = article.blocks?.length
		? article.blocks.filter((block) => block.content.trim())
		: [
				{
					id: `${article.id}-text`,
					type: "paragraph" as const,
					content: article.content || article.preview,
				},
			].filter((block) => block.content.trim());
	const text = source.filter((block) => block.type !== "image");
	const images = source.filter((block) => block.type === "image");
	const truncated =
		text.reduce((count, block) => count + Array.from(block.content).length, 0) > MAX_CHARACTERS ||
		text.length > MAX_TEXT_BLOCKS ||
		images.length > MAX_IMAGES ||
		text.reduce((count, block) => count + block.content.split("\n").length, 0) > MAX_LINES;
	if (!truncated) return { blocks: source, truncated: false };

	let remaining = MAX_CHARACTERS;
	let lines = MAX_LINES;
	let textBlocks = 0;
	let imageShown = false;
	const blocks: ArticleBlock[] = [];
	for (const block of source) {
		if (block.type === "image") {
			// Even a photo after a long paragraph is visible in the timeline.
			if (!imageShown) blocks.push(block);
			imageShown = true;
			continue;
		}
		if (remaining <= 0 || lines <= 0 || textBlocks >= MAX_TEXT_BLOCKS) continue;
		const visibleLines = block.content.split("\n").slice(0, lines).join("\n");
		const characters = Array.from(visibleLines);
		let content = characters.slice(0, remaining).join("");
		if (characters.length > remaining) {
			const lastSpace = content.lastIndexOf(" ");
			if (lastSpace > 0 && lastSpace > content.length - 80) content = content.slice(0, lastSpace);
		}
		if (content.length < block.content.length) content = `${content.trimEnd()}…`;
		blocks.push({ ...block, content });
		remaining -= characters.length;
		lines -= content.split("\n").length;
		textBlocks++;
	}
	return { blocks, truncated: true };
}
