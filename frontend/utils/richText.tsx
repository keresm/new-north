import type { ReactNode } from "react";
import type { ArticleBlock } from "../types";
import { renderInlineFormatted } from "./inlineFormat";

const IMAGE_LINE = /^!\[([^\]]*)\]\((.+)\)$/;

export function isRichHtml(text: string): boolean {
	return /<(?:p|h1|h2|blockquote|ul|ol|li|img|strong|b|em|i|s|br|div)\b/i.test(text);
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function inlineMarkdownToHtml(text: string): string {
	return escapeHtml(text)
		.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
		.replace(/__([^_\n]+)__/g, "<strong>$1</strong>")
		.replace(/~~([^~\n]+)~~/g, "<s>$1</s>")
		.replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
		.replace(/_([^_\n]+)_/g, "<em>$1</em>");
}

export function blocksToMarkdown(blocks: ArticleBlock[]): string {
	const parts: string[] = [];
	for (const block of blocks) {
		if (block.type === "image") {
			if (block.content.trim()) parts.push(`![фото](${block.content.trim()})`);
			continue;
		}
		if (!block.content.trim()) continue;
		if (block.type === "h1") {
			parts.push(`# ${block.content.trim()}`);
		} else if (block.type === "h2") {
			parts.push(`## ${block.content.trim()}`);
		} else if (block.type === "quote") {
			parts.push(
				block.content
					.split("\n")
					.map((line) => `> ${line}`)
					.join("\n"),
			);
		} else if (block.type === "bulleted-list") {
			parts.push(
				block.content
					.split("\n")
					.filter((line) => line.trim())
					.map((line) => `- ${line.replace(/^\s*[-•*]\s+/, "")}`)
					.join("\n"),
			);
		} else if (block.type === "numbered-list") {
			parts.push(
				block.content
					.split("\n")
					.filter((line) => line.trim())
					.map((line, index) => `${index + 1}. ${line.replace(/^\s*\d+[.)]\s+/, "")}`)
					.join("\n"),
			);
		} else {
			parts.push(block.content);
		}
	}
	return parts.join("\n\n");
}

export function markdownToHtml(markdown: string): string {
	if (isRichHtml(markdown)) return markdown;
	const lines = markdown.replace(/\r\n/g, "\n").split("\n");
	const parts: string[] = [];
	let index = 0;

	const isSpecial = (line: string) =>
		/^#{1,2}\s+/.test(line) ||
		/^>\s?/.test(line) ||
		/^\s*[-*•]\s+/.test(line) ||
		/^\s*\d+[.)]\s+/.test(line) ||
		IMAGE_LINE.test(line.trim());

	while (index < lines.length) {
		const line = lines[index];
		if (!line.trim()) {
			index++;
			continue;
		}
		const image = line.trim().match(IMAGE_LINE);
		if (image) {
			parts.push(
				`<p><img src="${escapeHtml(image[2])}" alt="${escapeHtml(image[1] || "Иллюстрация")}"></p>`,
			);
			index++;
			continue;
		}
		if (/^#\s+/.test(line)) {
			parts.push(`<h1>${inlineMarkdownToHtml(line.replace(/^#\s+/, ""))}</h1>`);
			index++;
			continue;
		}
		if (/^##\s+/.test(line)) {
			parts.push(`<h2>${inlineMarkdownToHtml(line.replace(/^##\s+/, ""))}</h2>`);
			index++;
			continue;
		}
		if (/^>\s?/.test(line)) {
			const quoteLines: string[] = [];
			while (index < lines.length && /^>\s?/.test(lines[index])) {
				quoteLines.push(lines[index].replace(/^>\s?/, ""));
				index++;
			}
			parts.push(`<blockquote>${inlineMarkdownToHtml(quoteLines.join("\n"))}</blockquote>`);
			continue;
		}
		if (/^\s*[-*•]\s+/.test(line)) {
			const items: string[] = [];
			while (index < lines.length && /^\s*[-*•]\s+/.test(lines[index])) {
				items.push(lines[index].replace(/^\s*[-*•]\s+/, ""));
				index++;
			}
			parts.push(
				`<ul>${items.map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`).join("")}</ul>`,
			);
			continue;
		}
		if (/^\s*\d+[.)]\s+/.test(line)) {
			const items: string[] = [];
			while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
				items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ""));
				index++;
			}
			parts.push(
				`<ol>${items.map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`).join("")}</ol>`,
			);
			continue;
		}
		const paragraphLines: string[] = [];
		while (index < lines.length && lines[index].trim() && !isSpecial(lines[index])) {
			paragraphLines.push(lines[index]);
			index++;
		}
		parts.push(`<p>${inlineMarkdownToHtml(paragraphLines.join("\n"))}</p>`);
	}
	return parts.join("");
}

function htmlNodeToText(node: Node): string {
	if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
	if (!(node instanceof Element)) return "";
	const tag = node.tagName;
	if (tag === "BR") return "\n";
	if (tag === "IMG") return "";
	const inner = Array.from(node.childNodes).map(htmlNodeToText).join("");
	if (["P", "DIV", "H1", "H2", "BLOCKQUOTE", "LI"].includes(tag)) return `${inner}\n`;
	return inner;
}

export function htmlToPlainText(html: string): string {
	if (typeof DOMParser === "undefined") return html.replace(/<[^>]+>/g, " ");
	const doc = new DOMParser().parseFromString(html, "text/html");
	return Array.from(doc.body.childNodes)
		.map(htmlNodeToText)
		.join("")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}

export function sanitizeRichHtml(html: string): string {
	if (typeof DOMParser === "undefined") return html;
	const doc = new DOMParser().parseFromString(`<div id="nn-root">${html}</div>`, "text/html");
	const root = doc.getElementById("nn-root");
	if (!root) return "";
	const allowed = new Set([
		"P",
		"H1",
		"H2",
		"BLOCKQUOTE",
		"UL",
		"OL",
		"LI",
		"STRONG",
		"B",
		"EM",
		"I",
		"S",
		"STRIKE",
		"DEL",
		"IMG",
		"BR",
		"DIV",
	]);
	const clean = (node: Node): Node | null => {
		if (node.nodeType === Node.TEXT_NODE) {
			return doc.createTextNode(node.textContent ?? "");
		}
		if (!(node instanceof Element)) return null;
		if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED"].includes(node.tagName)) return null;
		const children = Array.from(node.childNodes)
			.map(clean)
			.filter((child): child is Node => Boolean(child));
		if (!allowed.has(node.tagName)) {
			const fragment = doc.createDocumentFragment();
			for (const child of children) fragment.appendChild(child);
			return fragment;
		}
		let tag = node.tagName.toLowerCase();
		if (tag === "div") tag = "p";
		if (tag === "b") tag = "strong";
		if (tag === "i") tag = "em";
		if (tag === "strike" || tag === "del") tag = "s";
		const element = doc.createElement(tag);
		if (tag === "img") {
			const src = node.getAttribute("src") ?? "";
			if (!/^(https?:|\/|data:image\/)/i.test(src)) return null;
			element.setAttribute("src", src);
			const alt = node.getAttribute("alt");
			if (alt) element.setAttribute("alt", alt);
			return element;
		}
		for (const child of children) element.appendChild(child);
		return element;
	};
	const container = doc.createElement("div");
	for (const child of Array.from(root.childNodes)) {
		const cleaned = clean(child);
		if (cleaned) container.appendChild(cleaned);
	}
	return container.innerHTML;
}

export function isRichTextEmpty(html: string): boolean {
	if (/<img\b/i.test(html)) return false;
	return !markdownToPlainText(html).trim();
}

export function markdownToPlainText(text: string): string {
	if (isRichHtml(text)) return htmlToPlainText(text);
	return text
		.split("\n")
		.map((line) => {
			if (IMAGE_LINE.test(line.trim())) return "";
			return line
				.replace(/^#{1,6}\s+/, "")
				.replace(/^>\s?/, "")
				.replace(/^\s*[-*•]\s+/, "")
				.replace(/^\s*\d+[.)]\s+/, "")
				.replace(/\*\*(.+?)\*\*/g, "$1")
				.replace(/__(.+?)__/g, "$1")
				.replace(/~~(.+?)~~/g, "$1")
				.replace(/\*(.+?)\*/g, "$1")
				.replace(/_(.+?)_/g, "$1");
		})
		.join("\n")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}

export function getFirstMarkdownImage(text: string): string | undefined {
	if (isRichHtml(text) && typeof DOMParser !== "undefined") {
		const doc = new DOMParser().parseFromString(text, "text/html");
		const img = doc.querySelector("img");
		return img?.getAttribute("src") ?? undefined;
	}
	for (const line of text.split("\n")) {
		const match = line.trim().match(IMAGE_LINE);
		if (match) return match[2];
	}
	return undefined;
}

function isSpecialLine(line: string) {
	return (
		/^#{1,2}\s+/.test(line) ||
		/^>\s?/.test(line) ||
		/^\s*[-*•]\s+/.test(line) ||
		/^\s*\d+[.)]\s+/.test(line) ||
		IMAGE_LINE.test(line.trim())
	);
}

export function RichTextContent({ text }: { text: string }) {
	const lines = text.replace(/\r\n/g, "\n").split("\n");
	const nodes: ReactNode[] = [];
	let index = 0;
	let key = 0;

	while (index < lines.length) {
		const line = lines[index];
		if (!line.trim()) {
			index++;
			continue;
		}

		const imageMatch = line.trim().match(IMAGE_LINE);
		if (imageMatch) {
			nodes.push(
				<img
					key={key++}
					src={imageMatch[2]}
					alt={imageMatch[1] || "Иллюстрация"}
					className="my-6 h-auto w-full rounded-lg"
				/>,
			);
			index++;
			continue;
		}

		const h1 = line.match(/^#\s+(.*)$/);
		if (h1) {
			nodes.push(
				<h2 key={key++} className="mb-4 mt-8 text-3xl font-bold text-north-900">
					{renderInlineFormatted(h1[1])}
				</h2>,
			);
			index++;
			continue;
		}

		const h2 = line.match(/^##\s+(.*)$/);
		if (h2) {
			nodes.push(
				<h3 key={key++} className="mb-3 mt-6 text-2xl font-bold text-north-900">
					{renderInlineFormatted(h2[1])}
				</h3>,
			);
			index++;
			continue;
		}

		if (/^>\s?/.test(line)) {
			const quoteLines: string[] = [];
			while (index < lines.length && /^>\s?/.test(lines[index])) {
				quoteLines.push(lines[index].replace(/^>\s?/, ""));
				index++;
			}
			nodes.push(
				<blockquote
					key={key++}
					className="my-6 whitespace-pre-wrap border-l-4 border-north-300 pl-5 font-serif text-xl italic leading-relaxed text-north-700"
				>
					{renderInlineFormatted(quoteLines.join("\n"))}
				</blockquote>,
			);
			continue;
		}

		if (/^\s*[-*•]\s+/.test(line)) {
			const items: string[] = [];
			while (index < lines.length && /^\s*[-*•]\s+/.test(lines[index])) {
				items.push(lines[index].replace(/^\s*[-*•]\s+/, ""));
				index++;
			}
			nodes.push(
				<ul key={key++} className="my-5 list-disc space-y-2 pl-6">
					{items.map((item, itemIndex) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: list items may repeat and have no stable id
						<li key={itemIndex}>{renderInlineFormatted(item)}</li>
					))}
				</ul>,
			);
			continue;
		}

		if (/^\s*\d+[.)]\s+/.test(line)) {
			const items: string[] = [];
			while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
				items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ""));
				index++;
			}
			nodes.push(
				<ol key={key++} className="my-5 list-decimal space-y-2 pl-6">
					{items.map((item, itemIndex) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: list items may repeat and have no stable id
						<li key={itemIndex}>{renderInlineFormatted(item)}</li>
					))}
				</ol>,
			);
			continue;
		}

		const paragraphLines: string[] = [];
		while (index < lines.length && lines[index].trim() && !isSpecialLine(lines[index])) {
			paragraphLines.push(lines[index]);
			index++;
		}
		nodes.push(
			<p key={key++} className="whitespace-pre-wrap">
				{renderInlineFormatted(paragraphLines.join("\n"))}
			</p>,
		);
	}

	return <div className="space-y-5">{nodes}</div>;
}
