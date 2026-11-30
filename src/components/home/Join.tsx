import { Reveal } from '@/components/motion/Reveal';
import { ActionLink } from '@/components/ui/ActionLink';
import { SeatideMoonIcon } from '@/components/ui/SeatideMoonIcon';
import { SectionTitle } from '@/components/ui/SectionTitle';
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
					<Reveal variant="up" className="mt-8 mb-10 max-w-[38rem] lg:flex-1">
						{/* The heading scales to this block's width (not the viewport's), so the moon mark
						    and "加入 SEATiDE" stay on one line even if the column gets narrow. */}
						<div className="[container-type:inline-size]">
							<SectionTitle
								align="left"
								prefixIcon={SeatideMoonIcon}
								prefixIconEndColor="#ffcf1e"
								textClassName="text-[min(2rem,13cqi)] sm:text-[min(4rem,13cqi)]"
							>
								加入 SEATiDE
							</SectionTitle>
						</div>
						<p className="mt-6 max-w-[30rem] text-[15px] leading-[1.8] text-white/70">
							要开始游戏，你需要 IP 地址与白名单，可能还需要一个客户端。
						</p>
					</Reveal>

					<Reveal
						variant="up"
						delay={120}
						className="flex w-full max-w-[24rem] flex-col gap-5 lg:shrink-0"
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