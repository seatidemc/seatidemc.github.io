import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Glass } from '@/components/ui/Glass';
import { siteLinks } from '@/content/home';

export function Hero() {
	const ref = useRef<HTMLElement>(null);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const narrow = window.matchMedia('(max-width: 767px)').matches;
		if (reduce || narrow) return;

		let raf = 0;
		const onScroll = () => {
			if (raf) return;
			raf = requestAnimationFrame(() => {
				raf = 0;
				const offset = Math.min(window.scrollY, window.innerHeight);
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
					<img
						src="/img/hero-1280.webp"
						srcSet="/img/hero-1280.webp 1280w, /img/hero-2560.webp 2560w"
						sizes="100vw"
						alt=""
						width={2560}
						height={1440}
						fetchPriority="high"
						decoding="async"
						className="h-full w-full object-cover object-[40%_center]"
					/>
				</div>

				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(8_14_24/0.82)_0%,rgb(8_14_24/0.55)_14%,rgb(8_14_24/0.12)_34%,rgb(11_16_21/0)_58%,rgb(11_16_21/0.28)_100%)]" />
			</div>

			<div className="relative flex min-h-[100svh] flex-col justify-end px-3 pb-3 pt-24 sm:px-5 sm:pb-5">
				<div className="mx-auto w-full max-w-[1400px]">
					<Glass tone={0.1} blur={18} className="rounded-[2rem] p-6 sm:p-8 lg:p-10">
						<div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
							<div className="lg:col-span-7">
								<p
									className="hero-in flex items-center gap-2.5 text-[13px] tracking-[0.06em] text-ink-soft"
									style={{ '--d': '0ms' } as CSSProperties}
								>
									<span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
									始于 2017 · 公益原版生存
								</p>

								<h1 className="mt-5 text-[clamp(2.35rem,6vw,4.75rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-ink">
									<span className="hero-line">
										<span style={{ '--d': '80ms' } as CSSProperties}>高效运行的</span>
									</span>
									<span className="hero-line">
										<span style={{ '--d': '180ms' } as CSSProperties}>
											Minecraft <span className="whitespace-nowrap">服务器</span>
										</span>
									</span>
								</h1>
							</div>

							<div className="flex flex-col justify-end gap-6 lg:col-span-5">
								<p
									className="hero-in max-w-[46ch] text-[15px] leading-[1.85] text-ink-soft sm:text-[16px]"
									style={{ '--d': '280ms' } as CSSProperties}
								>
									基于阿里云 ECS 抢占式实例，玩家主导、没有复杂权限体系。尽情探索、建造，和一群志同道合的人一起玩下去。
								</p>

								<div
									className="hero-in flex flex-wrap items-center gap-3"
									style={{ '--d': '380ms' } as CSSProperties}
								>
									<Button href="#join" variant="primary">
										立即加入
										<ArrowRight size={16} strokeWidth={2} />
									</Button>
									<Button href="#faq" variant="glass">
										常见问题
									</Button>
								</div>

								<div
									className="hero-in flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/15 pt-4 text-[13px] text-ink-faint"
									style={{ '--d': '480ms' } as CSSProperties}
								>
									<span className="inline-flex items-center gap-2 text-ink-soft">
										<span
											className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-500"
											aria-hidden="true"
										/>
										运行中
									</span>
									<span className="text-ink-faint/50" aria-hidden="true">
										·
									</span>
									<span className="font-medium text-ink-soft">{siteLinks.domain}</span>
									<span className="text-ink-faint/50" aria-hidden="true">
										·
									</span>
									<span>最新正式版</span>
								</div>
							</div>
						</div>
					</Glass>
				</div>
			</div>
		</section>
	);
}