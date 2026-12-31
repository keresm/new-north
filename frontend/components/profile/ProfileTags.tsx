import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import {
	CLUB_OFFER_OPTIONS,
	HOBBY_EMOJI,
	HOBBY_OPTIONS,
	OFFER_COLORS,
	OFFER_EMOJI,
	ROLE_EMOJI,
	ROLE_OPTIONS,
} from "../../utils/profile";
import "./ProfileTags.css";

export type TagCategory = "offer" | "role" | "hobby" | "community";

const PALETTE = [
	{ bg: "#E9773A", color: "#fff" },
	{ bg: "#4A90D9", color: "#fff" },
	{ bg: "#7CB342", color: "#fff" },
	{ bg: "#8E5BB5", color: "#fff" },
	{ bg: "#E45756", color: "#fff" },
	{ bg: "#3FA7A0", color: "#fff" },
	{ bg: "#E36A8E", color: "#fff" },
	{ bg: "#B9773F", color: "#fff" },
	{ bg: "#7A68C9", color: "#fff" },
	{ bg: "#3E7CB1", color: "#fff" },
	{ bg: "#5DAA68", color: "#fff" },
	{ bg: "#D9A42A", color: "#fff" },
	{ bg: "#D95D7A", color: "#fff" },
	{ bg: "#2F9E8F", color: "#fff" },
	{ bg: "#C06C3A", color: "#fff" },
	{ bg: "#5B7FD6", color: "#fff" },
	{ bg: "#9B5DE5", color: "#fff" },
	{ bg: "#2E9E5B", color: "#fff" },
	{ bg: "#E05252", color: "#fff" },
	{ bg: "#C7911F", color: "#fff" },
];

function hashValue(value: string) {
	let hash = 0;
	for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	return hash;
}

export function getTagEmoji(category: TagCategory, value: string): string {
	if (category === "offer") return OFFER_EMOJI[value] ?? "✨";
	if (category === "role") return ROLE_EMOJI[value] ?? "✨";
	if (category === "hobby") return HOBBY_EMOJI[value] ?? "✨";
	return "🏡";
}

export function getTagColor(category: TagCategory, value: string) {
	if (category === "offer" && OFFER_COLORS[value]) return OFFER_COLORS[value];
	return PALETTE[hashValue(`${category}:${value}`) % PALETTE.length];
}

export function TagChip({
	category,
	value,
	selected = true,
	onClick,
	href,
	imageUrl,
}: {
	category: TagCategory;
	value: string;
	selected?: boolean;
	onClick?: () => void;
	href?: string;
	imageUrl?: string;
}) {
	const color = selected ? getTagColor(category, value) : undefined;
	const style = color ? { backgroundColor: color.bg, color: color.color } : undefined;
	const className = `nn-profile-tag${onClick ? " nn-profile-tag--button" : ""}${href ? " nn-profile-tag--link" : ""}${selected ? " nn-profile-tag--selected" : ""}`;
	const content = (
		<>
			{imageUrl ? (
				<img src={imageUrl} alt="" loading="lazy" className="nn-profile-tag__logo" />
			) : (
				<span className="nn-profile-tag__emoji" aria-hidden="true">
					{getTagEmoji(category, value)}
				</span>
			)}
			<span className="nn-profile-tag__label">{value}</span>
			{onClick && selected && <Check size={14} aria-hidden="true" />}
		</>
	);
	if (onClick) {
		return (
			<button
				type="button"
				aria-pressed={selected}
				onClick={onClick}
				className={className}
				style={style}
			>
				{content}
			</button>
		);
	}
	if (href) {
		return (
			<Link to={href} className={className} style={style}>
				{content}
			</Link>
		);
	}
	return (
		<span className={className} style={style}>
			{content}
		</span>
	);
}

const CATEGORY_OPTIONS: Record<TagCategory, string[]> = {
	offer: CLUB_OFFER_OPTIONS,
	role: ROLE_OPTIONS,
	hobby: HOBBY_OPTIONS,
	community: [],
};

export function TagPicker({
	category,
	options,
	selected,
	onChange,
}: {
	category: TagCategory;
	options?: string[];
	selected: string[];
	onChange: (next: string[]) => void;
}) {
	const list = options ?? CATEGORY_OPTIONS[category];
	return (
		<div className="nn-profile-tags">
			{list.map((option) => {
				const active = selected.includes(option);
				return (
					<TagChip
						key={option}
						category={category}
						value={option}
						selected={active}
						onClick={() =>
							onChange(active ? selected.filter((item) => item !== option) : [...selected, option])
						}
					/>
				);
			})}
		</div>
	);
}
