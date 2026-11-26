import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { Glass } from '@/components/ui/Glass';
import { joinLinks } from '@/content/home';

export function Join() {
	return (
		<section id="join" className="relative overflow-hidden">
			<div className="absolute inset-0" aria-hidden="true">
				<img
					src="/img/night.webp"
					alt=""
					width={1920}
					height={984}
					loading="lazy"
					decoding="async"
					className="h-full w-full object-cover"
				/>
				<div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(10_16_26/0.42),rgb(10_16_26/0.58))]" />
			</div>

			<div className="relative mx-auto w-full max-w-[1100px] px-5 py-[clamp(5rem,10vw,8rem)]">
				<Reveal variant="scale">
					<Glass tone="deep" className="rounded-panel p-7 sm:p-10 lg:p-14">
						<div className="flex flex-col gap-9 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
							<div>
								<h2 className="text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-white">
									加入 SEATiDE
								</h2>
								<p className="mt-4 max-w-[34ch] text-[15px] leading-[1.8] text-white/70">
									要开始游戏，你需要 IP 地址与白名单，可能还需要一个客户端。
								</p>
							</div>

							<div className="flex flex-wrap gap-3">
								{joinLinks.map((link) => (
									<Button
										key={link.label}
										href={link.href}
										variant={link.primary ? 'light' : 'deep'}
										external
									>
										{link.label}
										<ArrowUpRight size={16} strokeWidth={2} />
									</Button>
								))}
							</div>
						</div>
					</Glass>
				</Reveal>
			</div>
		</section>
	);
}