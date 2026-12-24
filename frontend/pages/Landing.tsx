import type React from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

const Landing: React.FC = () => (
	<main
		className="relative isolate flex min-h-[calc(100dvh-4rem)] items-center justify-center overflow-hidden bg-[url('/background.jpg')] bg-cover bg-center px-4 text-center text-white"
		style={{ fontFamily: '"Onest", system-ui, sans-serif' }}
	>
		<div
			className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(14,26,43,0.55)_0%,rgba(14,26,43,0.22)_45%,rgba(14,26,43,0.72)_100%)]"
			aria-hidden="true"
		/>
		<div className="relative mx-auto flex w-full max-w-4xl flex-col items-center gap-5 px-2 py-10 text-center sm:px-4 md:py-14">
			<h1 className="text-center text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] text-white drop-shadow-[0_2px_24px_rgba(14,26,43,0.45)] sm:text-6xl md:text-7xl lg:text-8xl">
				Новый Север
			</h1>
			<p className="text-center text-2xl font-normal leading-tight tracking-[0.01em] drop-shadow-[0_1px_12px_rgba(14,26,43,0.45)] sm:text-3xl md:text-4xl">
				Сообщество людей, связанных с Якутией
			</p>
			<p className="mx-auto max-w-2xl text-center text-lg font-normal leading-snug text-white/90 drop-shadow-[0_1px_10px_rgba(14,26,43,0.4)] sm:text-xl md:text-2xl md:leading-snug">
				Здесь знакомятся, находят единомышленников, делятся опытом и помогают друг другу. Мы ценим
				открытость и доверие: участники указывают реальные данные о себе и заполняют профиль. Наша
				цель — создать пространство, где делятся знаниями, вдохновляют опытом, а полезные знакомства
				перерастают в новые возможности.
			</p>
			<Link
				to="/register"
				className="mt-4 self-center rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80 md:mt-5"
			>
				<Button className="min-h-12 rounded-xl px-8 py-3 text-lg shadow-lg hover:shadow-xl md:min-h-14 md:px-10 md:text-xl">
					Вступить в сообщество
				</Button>
			</Link>
		</div>
	</main>
);

export default Landing;
