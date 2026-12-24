import { X } from "lucide-react";
import type React from "react";
import { useState } from "react";
import Button from "../ui/Button";
import { useToast } from "../ui/ToastProvider";

export type CommunityFormValues = {
	name: string;
	aboutShort: string;
	description: string;
	coverUrl: string;
	avatarUrl: string;
};

type Props = {
	mode: "create" | "edit";
	initial?: Partial<CommunityFormValues>;
	onClose: () => void;
	onSubmit: (values: CommunityFormValues) => Promise<void>;
};

export default function CommunityFormModal({ mode, initial, onClose, onSubmit }: Props) {
	const toast = useToast();
	const [name, setName] = useState(initial?.name ?? "");
	const [aboutShort, setAboutShort] = useState(initial?.aboutShort ?? "");
	const [description, setDescription] = useState(initial?.description ?? "");
	const [coverUrl, setCoverUrl] = useState(initial?.coverUrl ?? "");
	const [avatarUrl, setAvatarUrl] = useState(initial?.avatarUrl ?? "");
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const handleImage = (
		event: React.ChangeEvent<HTMLInputElement>,
		field: "coverUrl" | "avatarUrl",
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
			if (field === "coverUrl") setCoverUrl(reader.result as string);
			else setAvatarUrl(reader.result as string);
		};
		reader.onerror = () => toast.error("Не удалось прочитать изображение. Выберите файл ещё раз.");
		reader.readAsDataURL(file);
		input.value = "";
	};

	const handleSubmit = async () => {
		if (saving) return;
		const values: CommunityFormValues = {
			name: name.trim(),
			aboutShort: aboutShort.trim(),
			description: description.trim(),
			coverUrl,
			avatarUrl,
		};
		if (!values.name) {
			setError("Укажите название сообщества.");
			return;
		}
		if (!values.aboutShort) {
			setError("Добавьте краткое описание сообщества.");
			return;
		}
		if (!values.description) {
			setError("Добавьте подробное описание сообщества.");
			return;
		}
		setSaving(true);
		setError("");
		try {
			await onSubmit(values);
		} catch {
			const message = "Не удалось сохранить сообщество. Попробуйте ещё раз.";
			setError(message);
			toast.error(message);
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby="community-form-title"
				className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-north-200 bg-white shadow-xl"
			>
				<div className="flex items-center justify-between border-b border-north-100 px-5 py-4">
					<h2 id="community-form-title" className="font-serif text-xl font-bold text-north-900">
						{mode === "create" ? "Новое сообщество" : "Редактировать сообщество"}
					</h2>
					<button
						type="button"
						onClick={onClose}
						disabled={saving}
						className="rounded-lg p-2 text-north-400 hover:bg-north-50 hover:text-north-800"
						aria-label="Закрыть"
					>
						<X size={20} />
					</button>
				</div>
				<div className="space-y-5 p-5">
					<p className="text-sm leading-6 text-north-500">
						{mode === "create"
							? "Опишите сообщество: краткое описание показывается в списке, подробное — на странице клуба. Вы станете создателем и сможете назначать админов и модерировать посты."
							: "Обновите название, описание, обложку или фото сообщества."}
					</p>

					<div>
						<p className="mb-2 text-sm font-medium text-north-700">Оформление</p>
						<div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_116px]">
							<label className="group relative flex h-28 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-north-300 bg-north-50 transition-colors hover:border-north-500">
								{coverUrl ? (
									<>
										<img
											src={coverUrl}
											alt="Обложка сообщества"
											className="h-full w-full object-cover"
										/>
										<span className="absolute inset-0 flex items-center justify-center bg-north-900/40 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
											Заменить обложку
										</span>
									</>
								) : (
									<span className="flex flex-col items-center gap-1 text-sm font-medium text-north-600">
										<span className="text-2xl" aria-hidden="true">
											🖼️
										</span>
										Добавить обложку
									</span>
								)}
								<input
									type="file"
									accept="image/*"
									className="sr-only"
									onChange={(event) => handleImage(event, "coverUrl")}
								/>
							</label>
							<div className="flex flex-col items-center gap-1.5">
								<label className="group relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-north-300 bg-north-50 transition-colors hover:border-north-500">
									{avatarUrl ? (
										<>
											<img
												src={avatarUrl}
												alt="Фото сообщества"
												className="h-full w-full object-cover"
											/>
											<span className="absolute inset-0 flex items-center justify-center bg-north-900/40 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
												Заменить
											</span>
										</>
									) : (
										<span className="text-2xl" aria-hidden="true">
											📷
										</span>
									)}
									<input
										type="file"
										accept="image/*"
										className="sr-only"
										onChange={(event) => handleImage(event, "avatarUrl")}
									/>
								</label>
								<span className="text-xs text-north-500">Фото сообщества</span>
							</div>
						</div>
					</div>

					<div>
						<label
							htmlFor="community-name"
							className="mb-1 block text-sm font-medium text-north-700"
						>
							Название
						</label>
						<input
							id="community-name"
							type="text"
							className="w-full rounded-lg border border-north-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-north-400"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="Например, Dev Якутия"
						/>
					</div>
					<div>
						<label
							htmlFor="community-about"
							className="mb-1 block text-sm font-medium text-north-700"
						>
							Кратко о сообществе
						</label>
						<textarea
							id="community-about"
							className="w-full resize-none rounded-lg border border-north-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-north-400"
							rows={2}
							value={aboutShort}
							onChange={(e) => setAboutShort(e.target.value)}
							placeholder="Одно–два предложения для карточки в списке"
						/>
					</div>
					<div>
						<label
							htmlFor="community-desc"
							className="mb-1 block text-sm font-medium text-north-700"
						>
							Подробное описание
						</label>
						<textarea
							id="community-desc"
							className="w-full resize-none rounded-lg border border-north-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-north-400"
							rows={4}
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="О чём клуб, для кого он, какие темы"
						/>
					</div>

					{error && (
						<p role="alert" className="text-sm text-red-700">
							{error}
						</p>
					)}
					<div className="flex justify-end gap-2 pt-1">
						<Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
							Отмена
						</Button>
						<Button type="button" onClick={() => void handleSubmit()} disabled={saving}>
							{saving ? "Сохраняем…" : mode === "create" ? "Создать" : "Сохранить"}
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
