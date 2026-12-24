import { useEffect, useState } from "react";
import { formatPublicationTime, nextPublicationTimeUpdate } from "../../utils/publicationTime";

export default function PublicationTime({
	value,
	className = "",
}: {
	value: string;
	className?: string;
}) {
	const [now, setNow] = useState(Date.now);
	useEffect(() => {
		let timeout: number | undefined;
		const update = () => {
			window.clearTimeout(timeout);
			const current = Date.now();
			setNow(current);
			const delay = nextPublicationTimeUpdate(value, current);
			if (delay !== null) timeout = window.setTimeout(update, delay);
		};
		const refreshWhenVisible = () => {
			if (document.visibilityState === "visible") update();
		};
		update();
		document.addEventListener("visibilitychange", refreshWhenVisible);
		return () => {
			window.clearTimeout(timeout);
			document.removeEventListener("visibilitychange", refreshWhenVisible);
		};
	}, [value]);
	const date = new Date(value);
	const valid = Number.isFinite(date.getTime());
	return (
		<time
			dateTime={valid ? date.toISOString() : undefined}
			title={valid ? date.toLocaleString("ru-RU") : undefined}
			className={className}
		>
			{formatPublicationTime(value, now)}
		</time>
	);
}
