import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { ActionLink } from '@/components/ui/ActionLink';
import { heroActions, heroSlides } from '@/content/home';

/** Milliseconds each banner stays on screen before it crossfades to the next. */
const SLIDE_INTERVAL = 9000;

/** Fisher–Yates shuffle; the copy leaves the shared content array untouched. */
function shuffle<T>(items: readonly T[]): T[] {
	const result = [...items];
	for (let i = result.length - 1; i > 0; i -= 1) {
		const j = Math.floor(Math.random() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}

export function Hero() {
	const ref = useRef<HTMLElement>(null);
	/** Shuffled once per page load, then fixed for the rest of the visit. */
	const [slides] = useState(() => shuffle(heroSlides));
	const [active, setActive] = useState(0);
	const [mediaReady, setMediaReady] = useState(false);
	const [inView, setInView] = useState(true);
	const reduce = useReducedMotion();

	/** Hold the entrance until the initial image is decoded, so it cannot appear mid-animation. */
	const revealWhenDecoded = (image: HTMLImageElement) => {
		const reveal = () => setMediaReady(true);
		if (typeof image.decode !== 'function') {
			reveal();
			return;
		}
		void image.decode().then(reveal, reveal);
	};

	/** Rotate only after the entrance reveal while the hero is on screen. */
	useEffect(() => {
		if (reduce || !mediaReady || !inView) return;

		const interval = window.setInterval(() => {
			if (document.visibilityState === 'hidden') return;
			setActive((index) => (index + 1) % slides.length);
		}, SLIDE_INTERVAL);
		return () => window.clearInterval(interval);
	}, [mediaReady, reduce, inView, slides.length]);

	useEffect(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === 'undefined') return;

		const observer = new IntersectionObserver(
			(entries) => setInView(entries.some((entry) => entry.isIntersecting)),
			{ rootMargin: '160px 0px' }
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const narrow = window.matchMedia('(max-width: 767px)').matches;
		if (reduce || narrow) return;

		let raf = 0;
		let last = -1;
		const onScroll = () => {
			if (raf) return;
			raf = requestAnimationFrame(() => {
				raf = 0;
				// Past the first viewport the offset clamps; skip the redundant style write.
				const offset = Math.min(window.scrollY, window.innerHeight);
				if (offset === last) return;
				last = offset;
				el.style.setProperty('--scroll', `${offset}px`);
			});
		};

		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			if (raf) cancelAnimationFrame(raf);
		};
	}, []);

	return (
		<section ref={ref} id="top" className="relative min-h-[100svh] overflow-hidden">
			<div className="hero-fade pointer-events-none absolute inset-0" aria-hidden="true">
				<div className="hero-media absolute inset-0">
					<div
						className={[
							'absolute inset-0',
							mediaReady ? 'hero-media-reveal' : 'opacity-0'
						].join(' ')}
					>
						{slides.map((slide, index) => (
							<img
								key={slide.src}
								src={slide.src}
								srcSet={slide.srcSet}
								sizes="100vw"
								alt=""
								width={2560}
								height={1440}
								fetchPriority={index === 0 ? 'high' : 'low'}
								loading={index === 0 ? 'eager' : 'lazy'}
								decoding="async"
								onLoad={
									index === 0
										? (event) => revealWhenDecoded(event.currentTarget)
										: undefined
								}
								onError={index === 0 ? () => setMediaReady(true) : undefined}
								className={[
									'absolute inset-0 h-full w-full object-cover object-[40%_center]',
									'transition-opacity duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
									index === active ? 'opacity-100' : 'opacity-0'
								].join(' ')}
							/>
						))}
					</div>
				</div>

				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(8_14_24/0.82)_0%,rgb(8_14_24/0.55)_14%,rgb(8_14_24/0.12)_34%,rgb(11_16_21/0)_58%,rgb(11_16_21/0.45)_100%)]" />
			</div>

			<div className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-8 pt-28 sm:px-8 sm:pb-12">
				<div className="mx-auto w-full max-w-[1400px]">
					<div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-14">
						<div className="lg:col-span-7">
							<h1 className="font-minecraft-sc text-[3rem] leading-[1.1] text-ink sm:text-[4rem] xl:text-[5rem]">
								<span className="hero-line">
									<span style={{ '--d': '80ms' } as CSSProperties}>技术驱动的</span>
								</span>
								<span className="hero-line">
									<span style={{ '--d': '180ms' } as CSSProperties}>
										Minecraft <span className="whitespace-nowrap">服务器</span>
									</span>
								</span>
							</h1>

							<p
								className="hero-in mt-7 max-w-[46ch] text-base leading-[1.85] text-ink-soft sm:text-lg"
								style={{ '--d': '280ms' } as CSSProperties}
							>
								我们是一个技术驱动的公益、玩法生存服务器。这里和谐温馨且充满灵感与创造，随时欢迎你的到来。
							</p>
						</div>

						<div className="flex w-full flex-col gap-3 lg:col-span-5 lg:items-end">
							{heroActions.map((link, index) => (
								<div
									key={link.label}
									className="hero-in w-full max-w-[24rem]"
									style={{ '--d': `${380 + index * 90}ms` } as CSSProperties}
								>
									<ActionLink {...link} />
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
