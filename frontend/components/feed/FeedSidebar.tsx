import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Community, User } from "../../types";
import { sortUsersByJoinedAt } from "../../utils/profile";
import CommunityCard from "./SidebarCommunityCard";
import PersonRow from "./SidebarPersonRow";
import "./FeedSidebar.css";

const NEW_MEMBERS_LIMIT = 5;
const COMMUNITIES_LIMIT = 5;

type Props = { communities: Community[]; users: User[]; loading: boolean; loadError: boolean };

export default function FeedSidebar({ communities, users, loading, loadError }: Props) {
	const newMembers = sortUsersByJoinedAt(users).slice(0, NEW_MEMBERS_LIMIT);
	return (
		<aside className="nn-sidebar" aria-label="Участники и сообщества">
			<section className="nn-sidebar-box" aria-labelledby="new-members-title">
				<div className="nn-sidebar-heading">
					<h2 id="new-members-title">Новые люди</h2>
					<Link className="nn-sidebar-all" to="/people" aria-label="Все участники">
						Все <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
					</Link>
				</div>
				{loading && (
					<p className="nn-sidebar-status" role="status">
						Загружаем участников…
					</p>
				)}
				{!loading && loadError && (
					<p className="nn-sidebar-status">Не удалось загрузить участников.</p>
				)}
				{!loading && !loadError && newMembers.length === 0 && (
					<p className="nn-sidebar-status">Пока нет участников.</p>
				)}
				{!loading && !loadError && (
					<ul className="nn-sidebar-list">
						{newMembers.map((user) => (
							<li key={user.id}>
								<PersonRow user={user} />
							</li>
						))}
					</ul>
				)}
			</section>
			<section className="nn-sidebar-box" aria-labelledby="sidebar-communities-title">
				<div className="nn-sidebar-heading">
					<h2 id="sidebar-communities-title">Сообщества</h2>
					<Link className="nn-sidebar-all" to="/communities" aria-label="Все сообщества">
						Все <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
					</Link>
				</div>
				{loading && (
					<p className="nn-sidebar-status" role="status">
						Загружаем сообщества…
					</p>
				)}
				{!loading && loadError && (
					<p className="nn-sidebar-status">Не удалось загрузить сообщества.</p>
				)}
				{!loading && !loadError && communities.length === 0 && (
					<p className="nn-sidebar-status">Пока нет сообществ.</p>
				)}
				{!loading && !loadError && (
					<ul className="nn-sidebar-list">
						{communities.slice(0, COMMUNITIES_LIMIT).map((community) => (
							<li key={community.id}>
								<CommunityCard community={community} users={users} />
							</li>
						))}
					</ul>
				)}
			</section>
		</aside>
	);
}
