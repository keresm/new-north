import { Check, Loader2, Save } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { RegisterInput, User } from "../../types";
import {
	CLUB_OFFER_OPTIONS,
	HOBBY_OPTIONS,
	OFFER_COLORS,
	OFFER_EMOJI,
	ROLE_OPTIONS,
} from "../../utils/profile";
import Button from "../ui/Button";
import CountryCombobox from "../ui/CountryCombobox";
import Input from "../ui/Input";

export const PROFILE_FORM_ID = "profile-edit-form";

type FieldErrors = Partial<Record<"fullName" | "nickname" | "telegramHandle", string>>;

export default function ProfileEditor({
	user,
	users,
	saving,
	processingImages,
	error,
	onSave,
	onCancel,
}: {
	user: User;
	users: User[];
	saving: boolean;
	processingImages: boolean;
	error: string;
	onSave: (values: RegisterInput) => Promise<void>;
	onCancel: () => void;
}) {
	const [values, setValues] = useState<
		RegisterInput & { githubUrl: string; roles: string[]; hobbies: string[] }
	>({
		fullName: user.fullName,
		nickname: user.nickname ?? "",
		telegramHandle: user.telegramHandle,
		avatarUrl: user.avatarUrl,
		country: user.country ?? "",
		city: user.city ?? "",
		bio: user.bio,
		occupation: user.occupation ?? "",
		company: user.company ?? "",
		aboutClub: user.aboutClub ?? "",
		clubOffers: [...(user.clubOffers ?? [])],
		githubUrl: user.githubUrl ?? "",
		roles: [...(user.roles ?? [])],
		hobbies: [...(user.hobbies ?? [])],
	});
	const [linksText, setLinksText] = useState((user.links ?? []).join("\n"));
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
	const formRef = useRef<HTMLFormElement>(null);
	const errorRef = useRef<HTMLParagraphElement>(null);
	const offerOptions = [...new Set([...CLUB_OFFER_OPTIONS, ...values.clubOffers])];
	const roleOptions = [...new Set([...ROLE_OPTIONS, ...values.roles])];
	const hobbyOptions = [...new Set([...HOBBY_OPTIONS, ...values.hobbies])];
	useEffect(() => {
		if (error && !saving) errorRef.current?.focus();
	}, [error, saving]);

	const update = <K extends keyof RegisterInput>(field: K, value: RegisterInput[K]) => {
		setValues((previous) => ({ ...previous, [field]: value }));
		setFieldErrors((previous) => ({ ...previous, [field]: undefined }));
	};

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (saving || processingImages) return;
		const cleaned = {
			...values,
			fullName: values.fullName.trim(),
			nickname: values.nickname.trim().toLowerCase(),
			telegramHandle: values.telegramHandle.trim().replace(/^@/, "").toLowerCase(),
			country: values.country.trim(),
			city: values.city.trim(),
			bio: values.bio.trim(),
			occupation: values.occupation.trim(),
			company: values.company.trim(),
			aboutClub: values.aboutClub.trim(),
			githubUrl: values.githubUrl.trim(),
			links: linksText
				.split(/\r?\n/)
				.map((link) => link.trim())
				.filter(Boolean),
		};
		const errors: FieldErrors = {};
		if (!cleaned.fullName) errors.fullName = "Укажите имя и фамилию";
		if (!cleaned.nickname) errors.nickname = "Укажите никнейм";
		else if (!/^[a-z0-9._-]{3,30}$/.test(cleaned.nickname)) {
			errors.nickname = "От 3 до 30 латинских букв, цифр, точек, дефисов или подчёркиваний";
		} else if (
			users.some((item) => item.id !== user.id && item.nickname?.toLowerCase() === cleaned.nickname)
		)
			errors.nickname = "Этот никнейм уже занят";
		if (!cleaned.telegramHandle) errors.telegramHandle = "Укажите Telegram";
		else if (
			users.some(
				(item) =>
					item.id !== user.id &&
					item.telegramHandle.replace(/^@/, "").toLowerCase() === cleaned.telegramHandle,
			)
		)
			errors.telegramHandle = "Этот Telegram уже используется";
		setFieldErrors(errors);
		if (Object.keys(errors).length > 0) {
			requestAnimationFrame(() =>
				formRef.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus(),
			);
			return;
		}
		void onSave(cleaned);
	};

	return (
		<form id={PROFILE_FORM_ID} ref={formRef} onSubmit={submit} noValidate className="space-y-5">
			<p className="text-sm leading-6 text-north-600">
				Измените данные анкеты. Поля со звёздочкой обязательны.
			</p>
			<fieldset disabled={saving} className="min-w-0 space-y-5 disabled:opacity-70">
				<legend className="sr-only">Анкета участника</legend>
				<section
					aria-labelledby="edit-identity-title"
					className="rounded-2xl border border-north-200 bg-white p-5 sm:p-6"
				>
					<h2 id="edit-identity-title" className="mb-5 font-serif text-lg font-bold text-north-900">
						Профиль и контакты
					</h2>
					<div className="grid gap-x-5 sm:grid-cols-2">
						<Input
							label="Имя и фамилия *"
							required
							autoComplete="name"
							value={values.fullName}
							onChange={(e) => update("fullName", e.target.value)}
							error={fieldErrors.fullName}
							className="min-h-11"
						/>
						<Input
							label="Никнейм *"
							required
							autoComplete="nickname"
							value={values.nickname}
							onChange={(e) => update("nickname", e.target.value.replace(/\s/g, "").toLowerCase())}
							error={fieldErrors.nickname}
							className="min-h-11"
							placeholder="aiana"
						/>
						<Input
							label="Telegram *"
							required
							autoComplete="username"
							value={values.telegramHandle}
							onChange={(e) => update("telegramHandle", e.target.value)}
							error={fieldErrors.telegramHandle}
							className="min-h-11"
							placeholder="username"
						/>
						<Input
							label="GitHub"
							autoComplete="url"
							value={values.githubUrl}
							onChange={(e) => update("githubUrl", e.target.value)}
							className="min-h-11"
							placeholder="https://github.com/username"
						/>
						<CountryCombobox
							label="Страна"
							value={values.country}
							onChange={(value) => update("country", value)}
							className="min-h-11"
						/>
						<Input
							label="Город"
							autoComplete="address-level2"
							value={values.city}
							onChange={(e) => update("city", e.target.value)}
							className="min-h-11"
						/>
					</div>
				</section>
				<section
					aria-labelledby="edit-bio-title"
					className="rounded-2xl border border-north-200 bg-white p-5 sm:p-6"
				>
					<h2 id="edit-bio-title" className="mb-5 font-serif text-lg font-bold text-north-900">
						О себе
					</h2>
					<label htmlFor="edit-bio" className="mb-2 block text-sm font-medium text-north-600">
						Био и ссылки
					</label>
					<textarea
						id="edit-bio"
						maxLength={500}
						value={values.bio}
						onChange={(e) => update("bio", e.target.value)}
						rows={4}
						className="w-full resize-y rounded-lg border border-north-200 p-3 focus:outline-none focus:ring-2 focus:ring-north-400"
						placeholder="Расскажите о себе и добавьте ссылки"
					/>
					<p className="mt-1 text-right text-xs tabular-nums text-north-500">
						{values.bio.length}/500
					</p>
					<div className="mt-5">
						<label htmlFor="edit-links" className="mb-2 block text-sm font-medium text-north-600">
							Ссылки
						</label>
						<textarea
							id="edit-links"
							value={linksText}
							onChange={(e) => setLinksText(e.target.value)}
							rows={3}
							className="w-full resize-y rounded-lg border border-north-200 p-3 focus:outline-none focus:ring-2 focus:ring-north-400"
							placeholder="https://example.com — по одной ссылке в строке"
						/>
					</div>
					<div className="mt-5">
						<p className="mb-2 text-sm font-medium text-north-600">Я</p>
						<div className="flex flex-wrap gap-2">
							{roleOptions.map((role) => {
								const selected = values.roles.includes(role);
								return (
									<button
										key={role}
										type="button"
										aria-pressed={selected}
										onClick={() =>
											update(
												"roles",
												selected
													? values.roles.filter((item) => item !== role)
													: [...values.roles, role],
											)
										}
										className={`inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border px-4 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2 ${selected ? "border-north-800 bg-north-800 text-white" : "border-north-200 bg-white text-north-700 hover:bg-north-50"}`}
									>
										{selected && <Check size={16} aria-hidden="true" className="shrink-0" />}
										<span className="break-words">{role}</span>
									</button>
								);
							})}
						</div>
					</div>
					<div className="mt-5">
						<p className="mb-2 text-sm font-medium text-north-600">Хобби</p>
						<div className="flex flex-wrap gap-2">
							{hobbyOptions.map((hobby) => {
								const selected = values.hobbies.includes(hobby);
								return (
									<button
										key={hobby}
										type="button"
										aria-pressed={selected}
										onClick={() =>
											update(
												"hobbies",
												selected
													? values.hobbies.filter((item) => item !== hobby)
													: [...values.hobbies, hobby],
											)
										}
										className={`inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border px-4 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2 ${selected ? "border-north-800 bg-north-800 text-white" : "border-north-200 bg-white text-north-700 hover:bg-north-50"}`}
									>
										{selected && <Check size={16} aria-hidden="true" className="shrink-0" />}
										<span className="break-words">{hobby}</span>
									</button>
								);
							})}
						</div>
					</div>
				</section>
				<section
					aria-labelledby="edit-work-title"
					className="rounded-2xl border border-north-200 bg-white p-5 sm:p-6"
				>
					<h2 id="edit-work-title" className="mb-5 font-serif text-lg font-bold text-north-900">
						Работа и опыт
					</h2>
					<div className="grid gap-x-5 sm:grid-cols-2">
						<Input
							label="Чем занимаюсь"
							autoComplete="organization-title"
							value={values.occupation}
							onChange={(e) => update("occupation", e.target.value)}
							className="min-h-11"
						/>
						<Input
							label="Компания или проект"
							autoComplete="organization"
							value={values.company}
							onChange={(e) => update("company", e.target.value)}
							className="min-h-11"
						/>
					</div>
				</section>
				<section
					aria-labelledby="edit-club-title"
					className="rounded-2xl border border-north-200 bg-white p-5 sm:p-6"
				>
					<h2 id="edit-club-title" className="mb-3 font-serif text-lg font-bold text-north-900">
						Для сообщества я…
					</h2>
					<p className="mb-4 text-sm text-north-600">Выберите всё, что вам подходит.</p>
					<div className="mb-5 flex flex-wrap gap-2">
						{offerOptions.map((offer) => {
							const selected = values.clubOffers.includes(offer);
							return (
								<button
									key={offer}
									type="button"
									aria-pressed={selected}
									onClick={() =>
										update(
											"clubOffers",
											selected
												? values.clubOffers.filter((item) => item !== offer)
												: [...values.clubOffers, offer],
										)
									}
									className={`inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border px-4 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-500 focus-visible:ring-offset-2 ${selected ? "border-transparent text-white" : "border-[#7b8499] bg-white text-[#3c4a63] hover:border-north-700 hover:bg-north-50"}`}
									style={
										selected && OFFER_COLORS[offer]
											? {
													backgroundColor: OFFER_COLORS[offer].bg,
													color: OFFER_COLORS[offer].color,
												}
											: undefined
									}
								>
									<span aria-hidden="true" className="shrink-0">
										{OFFER_EMOJI[offer] ?? "✨"}
									</span>
									<span className="break-words">{offer}</span>
									{selected && <Check size={16} aria-hidden="true" className="shrink-0" />}
								</button>
							);
						})}
					</div>
					<label
						htmlFor="edit-about-club"
						className="mb-2 block text-sm font-medium text-north-600"
					>
						Что ещё могу предложить клубу
					</label>
					<textarea
						id="edit-about-club"
						value={values.aboutClub}
						onChange={(e) => update("aboutClub", e.target.value)}
						rows={3}
						className="w-full resize-y rounded-lg border border-north-200 p-3 focus:outline-none focus:ring-2 focus:ring-north-400"
						placeholder="Чем можете помочь другим участникам"
					/>
				</section>
			</fieldset>
			{Object.keys(fieldErrors).some((key) => fieldErrors[key as keyof FieldErrors]) && (
				<p role="alert" className="text-sm text-red-700">
					Проверьте отмеченные поля.
				</p>
			)}
			{processingImages && (
				<p role="status" className="text-sm text-north-600">
					Обрабатываем фото…
				</p>
			)}
			{error && (
				<p
					ref={errorRef}
					tabIndex={-1}
					role="alert"
					className="scroll-mt-24 rounded-lg bg-red-50 p-4 text-sm text-red-700"
				>
					{error}
				</p>
			)}
			<div className="flex flex-wrap gap-3">
				<Button
					type="submit"
					disabled={saving || processingImages}
					aria-busy={saving}
					className="min-h-11"
				>
					{saving ? (
						<Loader2 size={16} className="animate-spin motion-reduce:animate-none" />
					) : (
						<Save size={16} />
					)}{" "}
					{saving ? "Сохраняем…" : "Сохранить изменения"}
				</Button>
				<Button
					type="button"
					variant="secondary"
					disabled={saving}
					onClick={onCancel}
					className="min-h-11"
				>
					Отмена
				</Button>
			</div>
		</form>
	);
}
