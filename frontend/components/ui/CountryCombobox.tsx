import { Check, ChevronDown } from "lucide-react";
import type React from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { COUNTRIES } from "../../utils/countries";

type CountryComboboxProps = {
	label?: string;
	value: string;
	onChange: (value: string) => void;
	error?: string;
	placeholder?: string;
	autoComplete?: string;
	className?: string;
	disabled?: boolean;
	id?: string;
};

const normalize = (value: string) => value.trim().toLowerCase().replace(/ё/g, "е");

const CountryCombobox: React.FC<CountryComboboxProps> = ({
	label,
	value,
	onChange,
	error,
	placeholder = "Россия",
	autoComplete = "off",
	className = "",
	disabled = false,
	id: providedId,
}) => {
	const generatedId = useId();
	const id = providedId ?? generatedId;
	const listboxId = `${id}-listbox`;
	const listRef = useRef<HTMLDivElement>(null);
	const [open, setOpen] = useState(false);
	const [typing, setTyping] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);

	const options = useMemo(() => {
		if (!typing) return COUNTRIES;
		const query = normalize(value);
		if (!query) return COUNTRIES;
		const startsWith: string[] = [];
		const contains: string[] = [];
		for (const country of COUNTRIES) {
			const normalized = normalize(country);
			if (normalized.startsWith(query)) startsWith.push(country);
			else if (normalized.includes(query)) contains.push(country);
		}
		return [...startsWith, ...contains];
	}, [typing, value]);

	useEffect(() => {
		if (!open || activeIndex < 0) return;
		const option = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
		option?.scrollIntoView({ block: "nearest" });
	}, [activeIndex, open]);

	const select = (country: string) => {
		onChange(country);
		setTyping(false);
		setOpen(false);
		setActiveIndex(-1);
	};

	const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			if (!open) {
				setOpen(true);
				setActiveIndex(options.length > 0 ? 0 : -1);
				return;
			}
			setActiveIndex((index) => Math.min(index + 1, options.length - 1));
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			if (!open) {
				setOpen(true);
				setActiveIndex(options.length > 0 ? options.length - 1 : -1);
				return;
			}
			setActiveIndex((index) => (index <= 0 ? 0 : index - 1));
		} else if (event.key === "Enter") {
			if (!open || activeIndex < 0 || !options[activeIndex]) return;
			event.preventDefault();
			select(options[activeIndex]);
		} else if (event.key === "Escape") {
			if (!open) return;
			event.preventDefault();
			setOpen(false);
			setTyping(false);
			setActiveIndex(-1);
		} else if (event.key === "Tab") {
			setOpen(false);
			setTyping(false);
			setActiveIndex(-1);
		}
	};

	return (
		<div className="relative mb-4 w-full">
			{label && (
				<label htmlFor={id} className="mb-1 block text-sm font-medium text-north-600">
					{label}
				</label>
			)}
			<div className="relative">
				<input
					id={id}
					type="text"
					role="combobox"
					aria-expanded={open}
					aria-controls={listboxId}
					aria-autocomplete="list"
					aria-activedescendant={activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
					aria-invalid={Boolean(error)}
					aria-describedby={error ? `${id}-error` : undefined}
					autoComplete={autoComplete}
					disabled={disabled}
					placeholder={placeholder}
					value={value}
					onFocus={() => {
						setOpen(true);
						setTyping(false);
						setActiveIndex(-1);
					}}
					onClick={() => {
						if (!open) {
							setOpen(true);
							setTyping(false);
							setActiveIndex(-1);
						}
					}}
					onChange={(event) => {
						onChange(event.target.value);
						setTyping(true);
						setOpen(true);
						setActiveIndex(0);
					}}
					onBlur={() => {
						setOpen(false);
						setTyping(false);
						setActiveIndex(-1);
					}}
					onKeyDown={handleKeyDown}
					className={`w-full rounded-lg border bg-white px-4 py-2 pr-10 text-north-800 placeholder-north-300 transition-all focus:border-transparent focus:outline-none focus:ring-2 disabled:opacity-70 ${
						error ? "border-red-300 focus:ring-red-200" : "border-north-200 focus:ring-north-400"
					} ${className}`}
				/>
				<ChevronDown
					size={16}
					aria-hidden="true"
					className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-north-400"
				/>
			</div>
			{open && (
				<div
					ref={listRef}
					id={listboxId}
					role="listbox"
					aria-label="Страны"
					className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-north-200 bg-white py-1 shadow-lg"
				>
					{options.length === 0 ? (
						<div className="px-4 py-2 text-sm text-north-500" role="presentation">
							Ничего не найдено — можно ввести название вручную
						</div>
					) : (
						options.map((country, index) => {
							const selected = country === value;
							const active = index === activeIndex;
							return (
								<div
									key={country}
									id={`${id}-option-${index}`}
									data-index={index}
									role="option"
									tabIndex={-1}
									aria-selected={selected}
									onMouseDown={(event) => {
										event.preventDefault();
										select(country);
									}}
									onMouseEnter={() => setActiveIndex(index)}
									className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm ${
										active ? "bg-north-100 text-north-900" : "text-north-700"
									} ${selected ? "font-medium text-north-900" : ""}`}
								>
									<span>{country}</span>
									{selected && <Check size={16} aria-hidden="true" className="shrink-0" />}
								</div>
							);
						})
					)}
				</div>
			)}
			{error && (
				<p id={`${id}-error`} className="mt-1 text-xs text-red-700">
					{error}
				</p>
			)}
		</div>
	);
};

export default CountryCombobox;
