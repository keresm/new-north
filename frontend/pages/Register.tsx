import { Check } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import CountryCombobox from "../components/ui/CountryCombobox";
import Input from "../components/ui/Input";
import { useToast } from "../components/ui/ToastProvider";
import { api } from "../services/api";
import type { User as UserType } from "../types";
import {
	CLUB_OFFER_OPTIONS,
	HOBBY_EMOJI,
	HOBBY_OPTIONS,
	OFFER_COLORS,
	OFFER_EMOJI,
	ROLE_EMOJI,
	ROLE_OPTIONS,
} from "../utils/profile";

type Props = { onLogin: (u: UserType) => void };
type FormField =
	| "telegramHandle"
	| "authCode"
	| "nickname"
	| "fullName"
	| "avatar"
	| "banner"
	| "country"
	| "city"
	| "bio"
	| "occupation"
	| "clubOffers"
	| "roles"
	| "hobbies";

type RegistrationForm = {
	telegramHandle: string;
	nickname: string;
	fullName: string;
	avatarUrl: string;
	bannerUrl: string;
	country: string;
	city: string;
	bio: string;
	occupation: string;
	clubOffers: string[];
	roles: string[];
	hobbies: string[];
	links: { id: string; value: string }[];
};

const Section = ({
	id,
	emoji,
	title,
	description,
	children,
}: {
	id: string;
	emoji: string;
	title: string;
	description?: string;
	children: React.ReactNode;
}) => (
	<section className="rounded-2xl border border-north-200 bg-white p-5 sm:p-6" aria-labelledby={id}>
		<div className="mb-4">
			<h2 id={id} className="flex items-center gap-2 font-serif text-lg font-bold text-north-900">
				<span aria-hidden="true" className="text-xl">
					{emoji}
				</span>
				{title}
			</h2>
			{description && <p className="mt-1 text-sm text-north-500">{description}</p>}
		</div>
		{children}
	</section>
);

const TextAreaField = ({
	id,
	label,
	placeholder,
	value,
	maxLength,
	error,
	onChange,
}: {
	id: string;
	label: string;
	placeholder: string;
	value: string;
	maxLength: number;
	error?: string;
	onChange: (value: string) => void;
}) => (
	<div>
		<label htmlFor={id} className="mb-1 block text-sm font-medium text-north-600">
			{label}
		</label>
		<textarea
			id={id}
			maxLength={maxLength}
			aria-invalid={Boolean(error)}
			aria-describedby={error ? `${id}-error` : undefined}
			className={`min-h-32 w-full resize-y rounded-xl border bg-white px-4 py-3 text-north-800 placeholder-north-300 transition-all focus:outline-none focus:ring-2 ${
				error
					? "border-red-300 focus:ring-red-200"
					: "border-north-200 focus:border-transparent focus:ring-north-400"
			}`}
			placeholder={placeholder}
			value={value}
			onChange={(event) => onChange(event.target.value)}
		/>
		<div className="mt-1 flex items-start justify-between gap-3">
			{error ? (
				<p id={`${id}-error`} role="alert" className="text-xs text-red-700">
					{error}
				</p>
			) : (
				<span />
			)}
			<p className="text-right text-xs tabular-nums text-north-500">
				{value.length}/{maxLength}
			</p>
		</div>
	</div>
);

const Register: React.FC<Props> = ({ onLogin }) => {
	const [step, setStep] = useState<1 | 2 | 3>(1);
	const [formData, setFormData] = useState<RegistrationForm>({
		telegramHandle: "",
		nickname: "",
		fullName: "",
		avatarUrl: "",
		bannerUrl: "",
		country: "",
		city: "",
		bio: "",
		occupation: "",
		clubOffers: [],
		roles: [],
		hobbies: [],
		links: [{ id: "link-1", value: "" }],
	});
	const [authCode, setAuthCode] = useState("");
	const [touched, setTouched] = useState<Record<FormField, boolean>>({
		telegramHandle: false,
		authCode: false,
		nickname: false,
		fullName: false,
		avatar: false,
		banner: false,
		country: false,
		city: false,
		bio: false,
		occupation: false,
		clubOffers: false,
		roles: false,
		hobbies: false,
	});
	const [error, setError] = useState("");
	const navigate = useNavigate();
	const toast = useToast();

	const updateForm = <K extends keyof RegistrationForm>(field: K, value: RegistrationForm[K]) => {
		setFormData((previous) => ({ ...previous, [field]: value }));
	};

	const fieldErrors = useMemo(() => {
		const errors: Partial<Record<FormField, string>> = {};
		if (!formData.telegramHandle.trim()) errors.telegramHandle = "Telegram обязателен";
		if (!authCode.trim()) errors.authCode = "Код обязателен";
		else if (!/^\d{6}$/.test(authCode.trim())) errors.authCode = "Код должен состоять из 6 цифр";
		if (!formData.nickname.trim()) errors.nickname = "Придумайте никнейм";
		else if (!/^[a-zA-Z0-9._-]{3,30}$/.test(formData.nickname.trim())) {
			errors.nickname = "От 3 до 30 латинских букв, цифр, точек, дефисов или подчёркиваний";
		}
		if (!formData.fullName.trim()) errors.fullName = "Укажите имя и фамилию";
		if (!formData.avatarUrl) errors.avatar = "Добавьте фото профиля";
		if (!formData.bannerUrl) errors.banner = "Добавьте обложку профиля";
		if (!formData.country.trim()) errors.country = "Укажите страну";
		if (!formData.city.trim()) errors.city = "Укажите город";
		if (!formData.bio.trim()) errors.bio = "Расскажите немного о себе";
		if (!formData.occupation.trim()) errors.occupation = "Укажите, чем вы занимаетесь";
		if (formData.clubOffers.length === 0) {
			errors.clubOffers = "Выберите хотя бы один вариант";
		}
		if (formData.roles.length === 0) errors.roles = "Выберите хотя бы один тег";
		if (formData.hobbies.length === 0) errors.hobbies = "Выберите хотя бы один тег";
		return errors;
	}, [authCode, formData]);

	const isValid =
		step === 1
			? !fieldErrors.telegramHandle
			: step === 2
				? !fieldErrors.authCode
				: !fieldErrors.nickname &&
					!fieldErrors.fullName &&
					!fieldErrors.avatar &&
					!fieldErrors.banner &&
					!fieldErrors.country &&
					!fieldErrors.city &&
					!fieldErrors.bio &&
					!fieldErrors.occupation &&
					!fieldErrors.clubOffers &&
					!fieldErrors.roles &&
					!fieldErrors.hobbies;

	const touchStep = () => {
		if (step === 1) setTouched((value) => ({ ...value, telegramHandle: true }));
		else if (step === 2) setTouched((value) => ({ ...value, authCode: true }));
		else
			setTouched((value) => ({
				...value,
				nickname: true,
				fullName: true,
				avatar: true,
				banner: true,
				country: true,
				city: true,
				bio: true,
				occupation: true,
				clubOffers: true,
				roles: true,
				hobbies: true,
			}));
	};

	const goForward = () => {
		if (!isValid) return touchStep();
		setError("");
		setStep((step + 1) as 2 | 3);
	};

	const handleRegister = async () => {
		if (!isValid) return touchStep();
		setError("");
		try {
			const result = await api.register({
				telegramHandle: formData.telegramHandle.trim(),
				nickname: formData.nickname.trim(),
				fullName: formData.fullName.trim(),
				avatarUrl: formData.avatarUrl,
				bannerUrl: formData.bannerUrl,
				country: formData.country.trim(),
				city: formData.city.trim(),
				bio: formData.bio.trim(),
				occupation: formData.occupation.trim(),
				company: "",
				aboutClub: "",
				clubOffers: formData.clubOffers,
				roles: formData.roles,
				hobbies: formData.hobbies,
				links: formData.links.map((link) => link.value.trim()).filter(Boolean),
			});
			localStorage.setItem("token", result.token);
			onLogin(result.user);
			toast.success(`Добро пожаловать, ${result.user.fullName}!`);
			navigate("/");
		} catch (registrationError) {
			const message =
				registrationError instanceof Error ? registrationError.message : "Ошибка регистрации";
			setError(message);
			toast.error(message);
		}
	};

	const handleImage = (
		event: React.ChangeEvent<HTMLInputElement>,
		field: "avatarUrl" | "bannerUrl",
	) => {
		const input = event.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			toast.error("Выберите изображение");
			input.value = "";
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			updateForm(field, reader.result as string);
			setTouched((value) => ({
				...value,
				[field === "avatarUrl" ? "avatar" : "banner"]: true,
			}));
		};
		reader.onerror = () => toast.error("Не удалось прочитать изображение. Выберите файл ещё раз.");
		reader.readAsDataURL(file);
		input.value = "";
	};

	const toggleOption = (field: "clubOffers" | "roles" | "hobbies", value: string) => {
		const selected = formData[field].includes(value);
		updateForm(
			field,
			selected ? formData[field].filter((item) => item !== value) : [...formData[field], value],
		);
	};

	const authHeader = (
		<header className="mb-8 text-center">
			<h1 className="mb-2 font-serif text-3xl font-bold text-north-900">
				{step === 1 ? "Вступить в клуб" : step === 2 ? "Подтвердить Telegram" : "Расскажите о себе"}
			</h1>
			<p className="text-north-500">Шаг {step} из 3</p>
		</header>
	);

	if (step < 3) {
		return (
			<div className="min-h-[calc(100vh-64px)] px-4 py-8 sm:py-12">
				<div className="mx-auto w-full max-w-md rounded-2xl border border-north-100 bg-white p-5 shadow-xl sm:p-8">
					{authHeader}
					{error && (
						<div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
							{error}
						</div>
					)}
					{step === 1 && (
						<div className="space-y-4">
							<Input
								label="Telegram"
								placeholder="username"
								required
								autoComplete="username"
								error={touched.telegramHandle ? fieldErrors.telegramHandle : undefined}
								onBlur={() => setTouched((value) => ({ ...value, telegramHandle: true }))}
								value={formData.telegramHandle}
								onChange={(event) => updateForm("telegramHandle", event.target.value)}
							/>
							<Button className="w-full" onClick={goForward} disabled={!isValid}>
								Получить код
							</Button>
						</div>
					)}
					{step === 2 && (
						<div className="space-y-4">
							<Input
								label="Код авторизации"
								placeholder="Введите код"
								required
								inputMode="numeric"
								maxLength={6}
								error={touched.authCode ? fieldErrors.authCode : undefined}
								onBlur={() => setTouched((value) => ({ ...value, authCode: true }))}
								value={authCode}
								onChange={(event) => setAuthCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
							/>
							<Button className="w-full" onClick={goForward} disabled={!isValid}>
								Подтвердить код
							</Button>
							<button
								type="button"
								onClick={() => setStep(1)}
								className="min-h-11 w-full text-sm text-north-600 hover:underline"
							>
								Назад
							</button>
						</div>
					)}
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-[calc(100vh-64px)] px-4 py-8 sm:py-10">
			<div className="mx-auto w-full max-w-3xl">
				{authHeader}
				{error && (
					<div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
						{error}
					</div>
				)}
				<div className="space-y-4">
					<p className="text-center text-sm leading-6 text-north-500">
						Поля со звёздочкой обязательны — так профиль выглядит живым и вызывает доверие.
					</p>

					<Section
						id="photos"
						emoji="📷"
						title="Фото профиля *"
						description="Добавьте обложку и фото — это обязательные поля."
					>
						<div className="grid gap-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
							<div>
								<span className="mb-2 block text-sm font-medium text-north-600">Обложка</span>
								<label
									className={`group relative flex h-36 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors sm:h-44 ${
										touched.banner && fieldErrors.banner
											? "border-red-300 bg-red-50/40"
											: "border-north-300 bg-north-50 hover:border-north-500"
									}`}
								>
									{formData.bannerUrl ? (
										<>
											<img
												src={formData.bannerUrl}
												alt="Предпросмотр обложки"
												className="h-full w-full object-cover"
											/>
											<span className="absolute inset-0 flex items-center justify-center bg-north-900/40 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
												Заменить обложку
											</span>
										</>
									) : (
										<span className="flex flex-col items-center gap-1.5 text-sm font-medium text-north-600">
											<span className="text-3xl" aria-hidden="true">
												🖼️
											</span>
											Добавить обложку
										</span>
									)}
									<input
										type="file"
										accept="image/*"
										className="sr-only"
										onChange={(event) => handleImage(event, "bannerUrl")}
									/>
								</label>
								{touched.banner && fieldErrors.banner && (
									<p role="alert" className="mt-1 text-xs text-red-700">
										{fieldErrors.banner}
									</p>
								)}
							</div>
							<div className="flex flex-col items-center">
								<span className="mb-2 block self-start text-sm font-medium text-north-600 sm:self-center">
									Фото профиля
								</span>
								<label
									className={`group relative flex h-36 w-36 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed transition-colors sm:h-40 sm:w-40 ${
										touched.avatar && fieldErrors.avatar
											? "border-red-300 bg-red-50/40"
											: "border-north-300 bg-north-50 hover:border-north-500"
									}`}
								>
									{formData.avatarUrl ? (
										<>
											<img
												src={formData.avatarUrl}
												alt="Предпросмотр фото профиля"
												className="h-full w-full object-cover"
											/>
											<span className="absolute inset-0 flex items-center justify-center bg-north-900/40 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
												Заменить
											</span>
										</>
									) : (
										<span className="flex flex-col items-center gap-1 text-north-500">
											<span className="text-4xl" aria-hidden="true">
												📷
											</span>
											<span className="text-xs font-medium">Добавить фото</span>
										</span>
									)}
									<input
										type="file"
										accept="image/*"
										className="sr-only"
										onChange={(event) => handleImage(event, "avatarUrl")}
									/>
								</label>
								{touched.avatar && fieldErrors.avatar && (
									<p role="alert" className="mt-1 text-xs text-red-700">
										{fieldErrors.avatar}
									</p>
								)}
							</div>
						</div>
					</Section>

					<Section id="identity" emoji="👤" title="Профиль *">
						<div className="grid gap-x-5 sm:grid-cols-2">
							<Input
								label="Никнейм"
								placeholder="aiana"
								required
								autoComplete="nickname"
								error={touched.nickname ? fieldErrors.nickname : undefined}
								onBlur={() => setTouched((value) => ({ ...value, nickname: true }))}
								value={formData.nickname}
								onChange={(event) =>
									updateForm("nickname", event.target.value.replace(/\s/g, "").toLowerCase())
								}
							/>
							<Input
								label="Имя и фамилия"
								placeholder="Айаана Петрова"
								required
								autoComplete="name"
								error={touched.fullName ? fieldErrors.fullName : undefined}
								onBlur={() => setTouched((value) => ({ ...value, fullName: true }))}
								value={formData.fullName}
								onChange={(event) => updateForm("fullName", event.target.value)}
							/>
							<CountryCombobox
								label="Страна"
								placeholder="Россия"
								value={formData.country}
								onChange={(value) => updateForm("country", value)}
								error={touched.country ? fieldErrors.country : undefined}
								className="min-h-11"
							/>
							<Input
								label="Город"
								placeholder="Якутск"
								required
								autoComplete="address-level2"
								error={touched.city ? fieldErrors.city : undefined}
								onBlur={() => setTouched((value) => ({ ...value, city: true }))}
								value={formData.city}
								onChange={(event) => updateForm("city", event.target.value)}
								className="min-h-11"
							/>
						</div>
					</Section>

					<Section id="about" emoji="💬" title="Немного о себе *">
						<TextAreaField
							id="bio"
							label="Интро"
							maxLength={500}
							value={formData.bio}
							error={touched.bio ? fieldErrors.bio : undefined}
							onChange={(value) => updateForm("bio", value)}
							placeholder="Расскажите о себе, чем занимаетесь, что делаете в свободное время и тд"
						/>
					</Section>

					<Section id="work" emoji="💼" title="Работа и опыт *">
						<Input
							label="Работа и опыт"
							placeholder="Product manager в Drivee"
							required
							autoComplete="organization-title"
							error={touched.occupation ? fieldErrors.occupation : undefined}
							onBlur={() => setTouched((value) => ({ ...value, occupation: true }))}
							value={formData.occupation}
							onChange={(event) => updateForm("occupation", event.target.value)}
							className="min-h-11"
						/>
					</Section>

					<Section id="club" emoji="🤝" title="Для других членов клуба я… *">
						<fieldset aria-describedby="club-hint">
							<legend className="sr-only">Что вы готовы предложить другим членам клуба</legend>
							<p id="club-hint" className="mb-3 text-sm text-north-500">
								Выберите всё, что вам подходит
							</p>
							<div className="flex flex-wrap gap-2.5">
								{CLUB_OFFER_OPTIONS.map((offer) => {
									const selected = formData.clubOffers.includes(offer);
									return (
										<button
											key={offer}
											type="button"
											aria-pressed={selected}
											onClick={() => toggleOption("clubOffers", offer)}
											className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2 ${
												selected
													? "border-transparent text-white shadow-sm"
													: "border-[#7b8499] bg-white text-[#3c4a63] hover:border-north-700 hover:bg-north-50"
											}`}
											style={
												selected && OFFER_COLORS[offer]
													? {
															backgroundColor: OFFER_COLORS[offer].bg,
															color: OFFER_COLORS[offer].color,
														}
													: undefined
											}
										>
											<span aria-hidden="true">{OFFER_EMOJI[offer] ?? "✨"}</span>
											{offer}
											{selected && <Check size={16} strokeWidth={2.5} aria-hidden="true" />}
										</button>
									);
								})}
							</div>
							{touched.clubOffers && fieldErrors.clubOffers && (
								<p role="alert" className="mt-2 text-xs text-red-700">
									{fieldErrors.clubOffers}
								</p>
							)}
						</fieldset>
					</Section>

					<Section id="roles" emoji="🙋" title="Я *">
						<fieldset aria-describedby="roles-hint">
							<legend className="sr-only">Кто вы и что вам близко</legend>
							<p id="roles-hint" className="mb-3 text-sm text-north-500">
								Выберите всё, что про вас
							</p>
							<div className="flex flex-wrap gap-2.5">
								{ROLE_OPTIONS.map((role) => {
									const selected = formData.roles.includes(role);
									return (
										<button
											key={role}
											type="button"
											aria-pressed={selected}
											onClick={() => toggleOption("roles", role)}
											className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2 ${
												selected
													? "border-north-800 bg-north-800 text-white shadow-sm"
													: "border-north-200 bg-white text-north-700 hover:border-north-400 hover:bg-north-50"
											}`}
										>
											<span aria-hidden="true">{ROLE_EMOJI[role] ?? "✨"}</span>
											{role}
											{selected && <Check size={16} strokeWidth={2.5} aria-hidden="true" />}
										</button>
									);
								})}
							</div>
							{touched.roles && fieldErrors.roles && (
								<p role="alert" className="mt-2 text-xs text-red-700">
									{fieldErrors.roles}
								</p>
							)}
						</fieldset>
					</Section>

					<Section id="hobbies" emoji="🎨" title="Хобби *">
						<fieldset aria-describedby="hobbies-hint">
							<legend className="sr-only">Чем вы увлекаетесь</legend>
							<p id="hobbies-hint" className="mb-3 text-sm text-north-500">
								Выберите всё, что вам нравится
							</p>
							<div className="flex flex-wrap gap-2.5">
								{HOBBY_OPTIONS.map((hobby) => {
									const selected = formData.hobbies.includes(hobby);
									return (
										<button
											key={hobby}
											type="button"
											aria-pressed={selected}
											onClick={() => toggleOption("hobbies", hobby)}
											className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2 ${
												selected
													? "border-north-800 bg-north-800 text-white shadow-sm"
													: "border-north-200 bg-white text-north-700 hover:border-north-400 hover:bg-north-50"
											}`}
										>
											<span aria-hidden="true">{HOBBY_EMOJI[hobby] ?? "✨"}</span>
											{hobby}
											{selected && <Check size={16} strokeWidth={2.5} aria-hidden="true" />}
										</button>
									);
								})}
							</div>
							{touched.hobbies && fieldErrors.hobbies && (
								<p role="alert" className="mt-2 text-xs text-red-700">
									{fieldErrors.hobbies}
								</p>
							)}
						</fieldset>
					</Section>

					<Section
						id="links"
						emoji="🔗"
						title="Ссылки"
						description="Необязательно: ссылки на соцсети, портфолио или сайт — они появятся в вашем профиле."
					>
						<div className="space-y-2">
							{formData.links.map((link, index) => (
								<div key={link.id} className="flex items-start gap-2">
									<div className="min-w-0 flex-1">
										<Input
											label={index === 0 ? "Ссылка" : `Ссылка ${index + 1}`}
											placeholder="https://example.com"
											type="url"
											autoComplete="url"
											value={link.value}
											onChange={(event) => {
												updateForm(
													"links",
													formData.links.map((item) =>
														item.id === link.id ? { ...item, value: event.target.value } : item,
													),
												);
											}}
											className="min-h-11"
										/>
									</div>
									{formData.links.length > 1 && (
										<button
											type="button"
											aria-label={`Удалить ссылку ${index + 1}`}
											onClick={() =>
												updateForm(
													"links",
													formData.links.filter((item) => item.id !== link.id),
												)
											}
											className="mt-6 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-north-200 text-north-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
										>
											✕
										</button>
									)}
								</div>
							))}
							<button
								type="button"
								onClick={() =>
									updateForm("links", [
										...formData.links,
										{
											id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
											value: "",
										},
									])
								}
								className="inline-flex min-h-11 items-center gap-2 rounded-full border border-dashed border-north-300 px-4 text-sm font-medium text-north-700 transition-colors hover:border-north-500 hover:bg-north-50"
							>
								＋ Добавить ссылку
							</button>
						</div>
					</Section>

					<div className="flex flex-col gap-2 pt-1">
						<Button className="min-h-12 w-full" onClick={handleRegister}>
							Завершить регистрацию
						</Button>
						<button
							type="button"
							onClick={() => setStep(2)}
							className="min-h-11 w-full text-sm text-north-600 hover:underline"
						>
							Назад
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Register;
