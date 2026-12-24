import { LogOut } from "lucide-react";
import type React from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import type { User } from "../types";

type Props = {
	user: User | null;
	onLogout: () => void;
};

const Header: React.FC<Props> = ({ user, onLogout }) => {
	if (user) {
		return (
			<header className="home-header">
				<Link to="/" aria-label="New-North — главная" className="group flex items-center gap-1">
					<img
						src="/new-north-logo.png"
						width={48}
						height={32}
						alt=""
						aria-hidden="true"
						className="h-8 w-auto object-contain transition-transform duration-200 group-hover:-translate-y-0.5"
					/>
					<span className="font-serif text-xl font-bold tracking-tight text-north-800">
						New-North
					</span>
				</Link>
				<nav className="home-header__actions" aria-label="Ваш аккаунт">
					<Link className="home-header__write" to="/write">
						<span className="home-header__write-emoji" aria-hidden="true">
							✏️
						</span>
						<span className="home-header__write-label">Написать</span>
					</Link>
					<Link className="home-header__icon" to={`/profile/${user.id}`} aria-label="Мой профиль">
						<span className="home-header__avatar">
							<img
								src={user.avatarUrl || "/mocks/avatar-placeholder.jpg"}
								width={40}
								height={40}
								alt=""
							/>
						</span>
					</Link>
					<button className="home-header__icon" type="button" onClick={onLogout} aria-label="Выйти">
						<LogOut size={18} strokeWidth={1.8} aria-hidden="true" />
					</button>
				</nav>
			</header>
		);
	}
	return (
		<header className="sticky top-0 z-50 border-b border-north-200 bg-white">
			<div
				className={`${user ? "max-w-6xl" : "max-w-7xl"} mx-auto flex h-16 items-center justify-between px-4 sm:px-6`}
			>
				<Link to="/" className="flex items-center gap-1 group">
					<img
						src="/new-north-logo.png"
						alt=""
						aria-hidden="true"
						className="h-8 w-auto object-contain transition-transform duration-200 group-hover:-translate-y-0.5"
					/>
					<span className="font-serif text-xl font-bold tracking-tight text-north-800">
						New-North
					</span>
				</Link>

				<nav className="flex items-center gap-4">
					{user ? (
						<>
							<Link to="/write">
								<Button variant="secondary" className="hidden sm:flex text-sm">
									<span className="home-header__write-emoji" aria-hidden="true">
										✏️
									</span>{" "}
									Написать
								</Button>
							</Link>
							<div className="relative group">
								<Link to={`/profile/${user.id}`}>
									<img
										src={user.avatarUrl}
										alt={user.fullName}
										className="w-9 h-9 rounded-full object-cover border border-north-200 cursor-pointer"
									/>
								</Link>
							</div>
							<button
								type="button"
								onClick={onLogout}
								aria-label="Выйти"
								className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-north-400 transition-colors hover:bg-red-50 hover:text-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-north-800"
							>
								<LogOut size={20} />
							</button>
						</>
					) : (
						<Link
							to="/login"
							className="inline-flex min-h-11 items-center justify-center rounded-lg bg-north-800 px-5 text-sm font-medium text-white shadow-md transition-all duration-200 hover:bg-north-700 sm:text-base"
						>
							Войти
						</Link>
					)}
				</nav>
			</div>
		</header>
	);
};

export default Header;
