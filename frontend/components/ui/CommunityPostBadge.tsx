import type React from "react";
import { Link } from "react-router-dom";

type Props = {
	communityId: string;
	name: string;
	imageUrl?: string;
};

/** Ссылка на сообщество, в котором опубликован пост. */
const CommunityPostBadge: React.FC<Props> = ({ communityId, name, imageUrl }) => (
	<Link
		to={`/community/${communityId}`}
		className={`nn-tag focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2${imageUrl ? " nn-tag--with-logo" : ""}`}
		title={`Пост в сообществе «${name}»`}
	>
		{imageUrl && (
			<img src={imageUrl} alt="" width={22} height={22} loading="lazy" className="nn-tag__logo" />
		)}
		{name}
	</Link>
);

export default CommunityPostBadge;
