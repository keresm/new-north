import { Check, Loader2, UserPlus } from "lucide-react";

type Props = {
	active: boolean;
	pending: boolean;
	onClick: () => void;
};

/** Shared "Читать / Читаете" control used by profiles and communities. */
export default function FollowButton({ active, pending, onClick }: Props) {
	const label = pending ? "Обновляем…" : active ? "Читаете" : "Читать";
	return (
		<button
			type="button"
			onClick={onClick}
			disabled={pending}
			aria-busy={pending}
			aria-pressed={active}
			className={`profile-follow${active ? " profile-follow--quiet" : ""}`}
		>
			{pending ? (
				<Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
			) : active ? (
				<Check size={16} aria-hidden="true" />
			) : (
				<UserPlus size={16} aria-hidden="true" />
			)}
			{label}
		</button>
	);
}
