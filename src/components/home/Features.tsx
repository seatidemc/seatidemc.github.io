import { Reveal } from '@/components/motion/Reveal';
import { Glass } from '@/components/ui/Glass';
import { features } from '@/content/home';

export function Features() {
	return (
		<section id="world" className="py-[clamp(4.5rem,9vw,8rem)]">
			<div className="mx-auto w-full max-w-[1200px] px-5">
				<Reveal className="mb-7">
					<h2 className="text-[clamp(1.6rem,3vw,2.15rem)] font-semibold tracking-[-0.02em] text-ink">
						玩法
					</h2>
				</Reveal>

				<div className="flex flex-col gap-6">
					{features.map((feature, index) => (
						<Glass key={feature.label} className="overflow-hidden rounded-panel">
							<div className="grid lg:grid-cols-2">
								<Reveal
									variant="clip"
									delay={60}
									className={[
										'relative order-1 min-h-[240px] sm:min-h-[300px] lg:min-h-[380px]',
										index % 2 === 1 ? 'lg:order-2' : ''
									].join(' ')}
								>
									<div className="reveal-clip absolute inset-0">
										<img
											src={feature.image}
											alt={feature.imageAlt}
											width={feature.width}
											height={feature.height}
											loading="lazy"
											decoding="async"
											className="h-full w-full object-cover"
										/>
									</div>
								</Reveal>

								<div
									className={[
										'order-2 flex flex-col justify-center gap-4 p-7 sm:p-10 lg:p-12',
										index % 2 === 1 ? 'lg:order-1' : ''
									].join(' ')}
								>
									<Reveal variant="up" delay={120}>
										<span className={`chip ${feature.labelClass}`}>{feature.label}</span>
									</Reveal>
									<Reveal variant="up" delay={190}>
										<h3 className="max-w-[16em] text-[clamp(1.5rem,2.6vw,2.15rem)] font-semibold leading-[1.3] tracking-[-0.025em] text-ink">
											{feature.title}
										</h3>
									</Reveal>
									<Reveal variant="up" delay={260}>
										<p className="max-w-[34em] text-[15px] leading-[1.85] text-ink-soft">
											{feature.body}
										</p>
									</Reveal>
								</div>
							</div>
						</Glass>
					))}
				</div>
			</div>
		</section>
	);
}