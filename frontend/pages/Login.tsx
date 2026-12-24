import type React from "react";
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { useToast } from "../components/ui/ToastProvider";
import { api, canUseTestAccount, signInToTestAccount } from "../services/api";
import type { User as UserType } from "../types";

type Props = {
	onLogin: (u: UserType) => void;
};

const Login: React.FC<Props> = ({ onLogin }) => {
	const [step, setStep] = useState<1 | 2>(1);
	const [telegramHandle, setTelegramHandle] = useState("");
	const [authCode, setAuthCode] = useState("");
	const [touched, setTouched] = useState({ telegramHandle: false, authCode: false });
	const [error, setError] = useState("");
	const [pending, setPending] = useState(false);
	const navigate = useNavigate();
	const location = useLocation();
	const toast = useToast();
	const redirectTo = (location.state as { from?: string } | null)?.from;

	const fieldErrors = useMemo(() => {
		const errors: { telegramHandle?: string; authCode?: string } = {};
		const normalizedTelegramHandle = telegramHandle.trim();
		const normalizedAuthCode = authCode.trim();

		if (!normalizedTelegramHandle) {
			errors.telegramHandle = "Telegram обязателен";
		}

		if (!normalizedAuthCode) {
			errors.authCode = "Код обязателен";
		} else if (!/^\d{6}$/.test(normalizedAuthCode)) {
			errors.authCode = "Код должен состоять из 6 цифр";
		}

		return errors;
	}, [telegramHandle, authCode]);

	const isStepOneValid = useMemo(() => !fieldErrors.telegramHandle, [fieldErrors.telegramHandle]);
	const isStepTwoValid = useMemo(() => !fieldErrors.authCode, [fieldErrors.authCode]);

	const handleRequestCode = () => {
		if (!isStepOneValid) {
			setTouched((prev) => ({ ...prev, telegramHandle: true }));
			return;
		}

		setError("");
		setStep(2);
	};

	const handleLogin = async () => {
		if (pending) return;
		if (!isStepTwoValid) {
			setTouched((prev) => ({ ...prev, authCode: true }));
			return;
		}

		setError("");
		setPending(true);
		try {
			const user = await api.verifyAuthCode(
				telegramHandle.trim().replace(/^@/, "").toLowerCase(),
				authCode.trim(),
			);
			if (user) {
				onLogin(user);
				toast.success(`Вы вошли как @${user.telegramHandle}`);
				navigate(redirectTo || "/", { replace: true });
			} else {
				const message = "Не удалось войти. Проверьте Telegram и код.";
				setError(message);
				toast.error(message);
			}
		} catch (error) {
			const raw = error instanceof Error ? error.message : "";
			const message = raw.includes("authentication is not configured")
				? "Вход на этом сайте пока не настроен. Тестовый аккаунт доступен в локальной версии."
				: "Не удалось войти. Проверьте Telegram и код.";
			setError(message);
			toast.error(message);
		} finally {
			setPending(false);
		}
	};

	const handleTestLogin = async () => {
		if (pending) return;
		setError("");
		setPending(true);
		try {
			const user = await signInToTestAccount();
			onLogin(user);
			toast.success("Тестовый аккаунт открыт");
			navigate(redirectTo || `/profile/${user.id}`, { replace: true });
		} catch {
			const message =
				"Не удалось открыть тестовый аккаунт. Проверьте, что браузер разрешает сохранять данные сайта.";
			setError(message);
			toast.error(message);
		} finally {
			setPending(false);
		}
	};

	return (
		<div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
			<div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-north-100 p-8">
				<h2 className="font-serif text-3xl font-bold text-north-900 mb-6 text-center">
					Добро пожаловать
				</h2>
				{error && (
					<div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
						{error}
					</div>
				)}
				<div className="space-y-4">
					{step === 1 ? (
						<>
							<Input
								label="Telegram"
								required
								error={touched.telegramHandle ? fieldErrors.telegramHandle : undefined}
								onBlur={() => setTouched((prev) => ({ ...prev, telegramHandle: true }))}
								value={telegramHandle}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									setTelegramHandle(e.target.value)
								}
							/>
							<Button
								className="w-full mt-4"
								onClick={handleRequestCode}
								disabled={!isStepOneValid || pending}
							>
								Получить код
							</Button>
						</>
					) : (
						<>
							<Input
								label="Код авторизации"
								required
								placeholder="123456"
								inputMode="numeric"
								maxLength={6}
								error={touched.authCode ? fieldErrors.authCode : undefined}
								onBlur={() => setTouched((prev) => ({ ...prev, authCode: true }))}
								value={authCode}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									setAuthCode(e.target.value.replace(/\D/g, "").slice(0, 6))
								}
							/>
							<p className="text-xs text-north-500 -mt-2">Тестовый код: 123456</p>
							<Button
								className="w-full mt-4 min-h-11"
								onClick={handleLogin}
								disabled={!isStepTwoValid || pending}
								aria-busy={pending}
							>
								{pending ? "Входим…" : "Войти"}
							</Button>
							<button
								type="button"
								className="w-full text-center text-sm text-north-500 hover:underline"
								disabled={pending}
								onClick={() => {
									setStep(1);
									setAuthCode("");
									setTouched((prev) => ({ ...prev, authCode: false }));
									setError("");
								}}
							>
								Изменить Telegram
							</button>
						</>
					)}
					{canUseTestAccount && (
						<div className="border-t border-north-100 pt-4">
							<Button
								type="button"
								variant="secondary"
								onClick={handleTestLogin}
								disabled={pending}
								aria-busy={pending}
								className="min-h-11 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2"
							>
								{pending ? "Входим…" : "Войти в тестовый аккаунт"}
							</Button>
							<p className="mt-2 text-center text-xs leading-5 text-north-600">
								Локальный аккаунт: @test_north · код 123456
							</p>
						</div>
					)}
					<div className="text-center mt-4">
						<Link to="/register" className="text-north-600 text-sm hover:text-north-900">
							Зарегаться можно тут
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Login;
