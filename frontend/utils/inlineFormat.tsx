import type { ReactNode } from "react";

const TOKEN_PATTERN = /(\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|_[^_\n]+_|~~[^~\n]+~~)/g;

/** Renders lightweight inline markdown: **bold**, *italic*, __bold__, _italic_, ~~strike~~. */
export function renderInlineFormatted(text: string): ReactNode[] {
	return text.split(TOKEN_PATTERN).map((part, index) => {
		const key = `${index}-${part.slice(0, 8)}`;
		if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
			return <strong key={key}>{part.slice(2, -2)}</strong>;
		}
		if (part.startsWith("__") && part.endsWith("__") && part.length > 4) {
			return <strong key={key}>{part.slice(2, -2)}</strong>;
		}
		if (part.startsWith("~~") && part.endsWith("~~") && part.length > 4) {
			return <s key={key}>{part.slice(2, -2)}</s>;
		}
		if (
			(part.startsWith("*") && part.endsWith("*") && part.length > 2) ||
			(part.startsWith("_") && part.endsWith("_") && part.length > 2)
		) {
			return <em key={key}>{part.slice(1, -1)}</em>;
		}
		return part;
	});
}
