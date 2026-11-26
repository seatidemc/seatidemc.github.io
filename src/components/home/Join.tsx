import { Reveal } from '@/components/motion/Reveal';
import { ActionLink } from '@/components/ui/ActionLink';
import { joinLinks } from '@/content/home';

/** Feathers the backdrop into the canvas at the top and foot of the section. */
const BACKDROP_MASK =
	'linear-gradient(to bottom, transparent 0%, black 16%, black 86%, transparent 100%)';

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
							<ActionLink key={link.label} {...link} />
						))}
					</Reveal>
				</div>
			</div>
		</section>
	);
}