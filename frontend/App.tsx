import { Loader2 } from "lucide-react";
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import {
	Navigate,
	Route,
	BrowserRouter as Router,
	Routes,
	useLocation,
	useSearchParams,
} from "react-router-dom";
import { useToast } from "./components/ui/ToastProvider";
import Footer from "./layout/Footer";
import Header from "./layout/Header";
import ArticleView from "./pages/ArticleView";
import Authors from "./pages/Authors";
import Communities from "./pages/Communities";
import CommunityMembers from "./pages/CommunityMembers";
import CommunityView from "./pages/CommunityView";
import Editor from "./pages/Editor";
import Feed from "./pages/Feed";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import People from "./pages/People";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import { api } from "./services/api";
import type { User as UserType } from "./types";

function ProtectedRoute({ user, children }: { user: UserType | null; children: React.ReactNode }) {
	return user ? children : <Navigate to="/" replace />;
}

/**
 * Redirects signed-in visitors away from public auth pages on first render only.
 * Pages that sign a user in navigate themselves, so reacting to later `user`
 * changes here would override their destination.
 */
function GuestOnly({ user, children }: { user: UserType | null; children: React.ReactNode }) {
	const [initiallySignedIn] = useState(Boolean(user));
	return initiallySignedIn ? <Navigate to="/" replace /> : children;
}

function WriteRoute({ user }: { user: UserType | null }) {
	const [searchParams] = useSearchParams();
	const community = searchParams.get("community");
	if (!user) {
		const qs = community ? `?community=${encodeURIComponent(community)}` : "";
		return <Navigate to="/login" replace state={{ from: `/write${qs}` }} />;
	}
	return <Editor currentUser={user} />;
}

function AppShell({
	user,
	setUser,
	onLogout,
}: {
	user: UserType | null;
	setUser: Dispatch<SetStateAction<UserType | null>>;
	onLogout: () => void;
}) {
	const location = useLocation();
	const showFooter = user !== null || location.pathname !== "/";
	return (
		<div className="min-h-screen bg-north-50 font-sans text-north-800 flex flex-col">
			<Header user={user} onLogout={onLogout} />
			<div className="flex-1">
				<Routes>
					<Route path="/" element={user ? <Feed currentUser={user} /> : <Landing />} />
					<Route
						path="/register"
						element={
							<GuestOnly user={user}>
								<Register onLogin={setUser} />
							</GuestOnly>
						}
					/>
					<Route
						path="/login"
						element={
							<GuestOnly user={user}>
								<Login onLogin={setUser} />
							</GuestOnly>
						}
					/>
					<Route path="/article/:id" element={<ArticleView currentUser={user} />} />
					<Route
						path="/profile/:id"
						element={
							<ProtectedRoute user={user}>
								<Profile currentUser={user} onUserUpdated={setUser} />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/authors"
						element={
							<ProtectedRoute user={user}>
								<Authors />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/communities"
						element={
							<ProtectedRoute user={user}>
								<Communities currentUser={user} />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/community/:id/members"
						element={
							<ProtectedRoute user={user}>
								{user ? <CommunityMembers currentUser={user} /> : null}
							</ProtectedRoute>
						}
					/>
					<Route
						path="/community/:id"
						element={
							<ProtectedRoute user={user}>
								<CommunityView currentUser={user} />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/people"
						element={
							<ProtectedRoute user={user}>
								{user ? <People currentUser={user} /> : null}
							</ProtectedRoute>
						}
					/>
					<Route
						path="/write"
						element={
							<ProtectedRoute user={user}>
								<WriteRoute user={user} />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/edit/:id"
						element={
							<ProtectedRoute user={user}>
								{user ? <Editor currentUser={user} /> : null}
							</ProtectedRoute>
						}
					/>
					<Route path="*" element={<Navigate to="/" replace />} />
				</Routes>
			</div>
			{showFooter && <Footer user={user} />}
		</div>
	);
}

export default function App() {
	const [user, setUser] = useState<UserType | null>(null);
	const [loading, setLoading] = useState(true);
	const toast = useToast();

	useEffect(() => {
		(async () => {
			const session = await api.getSession();
			if (session) setUser(session);
			setLoading(false);
		})();
	}, []);

	const handleLogout = () => {
		api.clearSession();
		setUser(null);
		toast.success("Вы вышли из аккаунта");
	};

	if (loading)
		return (
			<div className="h-screen flex items-center justify-center bg-north-50">
				<Loader2 className="animate-spin text-north-400" size={32} />
			</div>
		);

	return (
		<Router>
			<AppShell user={user} setUser={setUser} onLogout={handleLogout} />
		</Router>
	);
}
