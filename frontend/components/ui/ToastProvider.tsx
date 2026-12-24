import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";

export type ToastType = "success" | "error" | "info";

type ToastOptions = {
	description?: string;
	duration?: number;
};

type Toast = {
	id: number;
	type: ToastType;
	message: string;
	description?: string;
	duration: number;
};

type ToastApi = {
	success: (message: string, options?: ToastOptions) => number;
	error: (message: string, options?: ToastOptions) => number;
	info: (message: string, options?: ToastOptions) => number;
	dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const DEFAULT_DURATION: Record<ToastType, number> = {
	success: 4000,
	info: 4000,
	error: 6000,
};

const ICONS = {
	success: CheckCircle2,
	error: XCircle,
	info: Info,
};

const STYLES: Record<ToastType, { accent: string; icon: string; role: "alert" | "status" }> = {
	success: { accent: "bg-emerald-500", icon: "text-emerald-600", role: "status" },
	error: { accent: "bg-red-500", icon: "text-red-600", role: "alert" },
	info: { accent: "bg-sky-500", icon: "text-sky-600", role: "status" },
};

const ToastCard = ({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) => {
	const Icon = ICONS[toast.type];
	const styles = STYLES[toast.type];

	useEffect(() => {
		const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
		return () => window.clearTimeout(timer);
	}, [onDismiss, toast.duration, toast.id]);

	return (
		<div
			role={styles.role}
			aria-atomic="true"
			className="pointer-events-auto relative flex w-full gap-3 overflow-hidden rounded-xl border border-north-200 bg-white p-4 pr-10 shadow-lg shadow-north-900/10 toast-enter"
		>
			<span className={`absolute inset-y-0 left-0 w-1 ${styles.accent}`} aria-hidden="true" />
			<Icon
				size={20}
				strokeWidth={2}
				aria-hidden="true"
				className={`mt-0.5 shrink-0 ${styles.icon}`}
			/>
			<div className="min-w-0">
				<p className="text-sm font-medium leading-5 text-north-900">{toast.message}</p>
				{toast.description && (
					<p className="mt-1 text-sm leading-5 text-north-600">{toast.description}</p>
				)}
			</div>
			<button
				type="button"
				onClick={() => onDismiss(toast.id)}
				aria-label="Закрыть уведомление"
				className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-north-400 transition-colors hover:bg-north-100 hover:text-north-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-north-400"
			>
				<X size={16} aria-hidden="true" />
			</button>
		</div>
	);
};

export function ToastProvider({ children }: { children: ReactNode }) {
	const [toasts, setToasts] = useState<Toast[]>([]);
	const nextId = useRef(0);

	const dismiss = useCallback((id: number) => {
		setToasts((current) => current.filter((toast) => toast.id !== id));
	}, []);

	const push = useCallback((type: ToastType, message: string, options?: ToastOptions) => {
		const id = ++nextId.current;
		const duration = options?.duration ?? DEFAULT_DURATION[type];
		setToasts((current) =>
			[
				...current,
				{
					id,
					type,
					message,
					description: options?.description,
					duration,
				},
			].slice(-4),
		);
		return id;
	}, []);

	const api = useMemo<ToastApi>(
		() => ({
			success: (message, options) => push("success", message, options),
			error: (message, options) => push("error", message, options),
			info: (message, options) => push("info", message, options),
			dismiss,
		}),
		[push, dismiss],
	);

	return (
		<ToastContext.Provider value={api}>
			{children}
			<section
				className="pointer-events-none fixed inset-x-4 top-20 z-[200] flex flex-col gap-2 sm:left-auto sm:right-6 sm:w-96"
				aria-label="Уведомления"
			>
				{toasts.map((toast) => (
					<ToastCard key={toast.id} toast={toast} onDismiss={dismiss} />
				))}
			</section>
		</ToastContext.Provider>
	);
}

export function useToast(): ToastApi {
	const context = useContext(ToastContext);
	if (!context) {
		throw new Error("useToast must be used within a ToastProvider");
	}
	return context;
}
