import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { joinLinks } from '@/content/home';
import type { JoinLink } from '@/content/home';

/** Feathers the backdrop into the canvas at the top and foot of the section. */
const BACKDROP_MASK =
	'linear-gradient(to bottom, transparent 0%, black 16%, black 86%, transparent 100%)';

/** One way in: a two-line button, the primary one larger and lighter. */
function JoinButton({ link }: { link: JoinLink }) {
	const primary = link.primary === true;

	return (
		<a
			href={link.href}
			target="_blank"
			rel="noreferrer noopener"
			className={[
				'tap-scale group flex w-full items-center justify-between gap-6 rounded-[1.4rem] text-left hover:scale-[1.02]',
				primary
					? 'bg-white px-6 py-5 text-[#14161b] shadow-[0_20px_50px_-24px_rgb(0_0_0/0.7)] hover:bg-white/90'
					: 'border border-white/20 bg-white/8 px-5 py-4 text-white hover:bg-white/14'
			].join(' ')}
		>
			<span className="flex flex-col gap-1.5">
				<span
					className={`${primary ? 'text-[17px]' : 'text-[15px]'} font-medium leading-none`}
				>
					{link.label}
				</span>
				<span
					className={`text-[12px] leading-none ${primary ? 'text-[#14161b]/55' : 'text-white/50'}`}
				>
					{link.note}
				</span>
			</span>
			<ArrowUpRight
				size={primary ? 20 : 17}
				strokeWidth={2}
				className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
			/>
		</a>
	);
}

export function Join() {
	return (
		<section id="join" className="relative overflow-hidden">
			<div
				className="absolute inset-0"
				aria-hidden="true"
				style={{ maskImage: BACKDROP_MASK, WebkitMaskImage: BACKDROP_MASK }}
			>
				<img
					src="/img/night.webp"
					alt=""
					width={1920}
					height={984}
					loading="lazy"
					decoding="async"
					className="h-full w-full object-cover"
				/>
				<div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(8_13_20/0.5),rgb(8_13_20/0.64))]" />
				<div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(8_13_20/0.4),transparent_55%,rgb(8_13_20/0.35))]" />
			</div>

			<div className="relative mx-auto w-full max-w-[1100px] px-5 py-[clamp(6rem,12vw,9rem)]">
				<div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
					<Reveal variant="up" className="max-w-[34rem]">
						<h2 className="text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-white">
							加入 SEATiDE
						</h2>
						<p className="mt-4 max-w-[34ch] text-[15px] leading-[1.8] text-white/70">
							要开始游戏，你需要 IP 地址与白名单，可能还需要一个客户端。
						</p>
					</Reveal>

					<Reveal
						variant="up"
						delay={120}
						className="flex w-full max-w-[24rem] flex-col gap-3 lg:shrink-0"
					>
						{joinLinks.map((link) => (
							<JoinButton key={link.label} link={link} />
						))}
					</Reveal>
				</div>
			</div>
		</section>
	);
}