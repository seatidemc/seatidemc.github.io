import { Reveal } from '@/components/motion/Reveal';
import { useInView } from '@/components/motion/useInView';
import { Glass } from '@/components/ui/Glass';
import { timeline } from '@/content/home';

function TimelineRail() {
	const { ref, inView } = useInView<HTMLDivElement>();
	return (
		<div
			ref={ref}
			data-visible={inView ? 'true' : 'false'}
			className="rail rail-fade absolute left-0 right-[calc(25%-1.5rem)] top-[6px] hidden h-px bg-ink/15 lg:block"
			aria-hidden="true"
		/>
	);
}

function TimelineRailMobile() {
	const { ref, inView } = useInView<HTMLDivElement>();
	return (
		<div
			ref={ref}
			data-visible={inView ? 'true' : 'false'}
			className="rail-y absolute bottom-1 left-[5px] top-2 w-px bg-ink/15 sm:hidden"
			aria-hidden="true"
		/>
	);
}

export function Story() {
	return (
		<section id="story" className="relative overflow-hidden py-[clamp(4.5rem,9vw,8rem)]">
			<div className="relative mx-auto w-full max-w-[1100px] px-5">
				<Reveal>
					<Glass className="rounded-panel px-6 py-10 text-center sm:px-12 sm:py-14">
						<p className="mx-auto max-w-[26em] text-[clamp(1.3rem,2.7vw,2.05rem)] leading-[1.62] tracking-[-0.015em] text-ink">
							SEATiDE<span className="text-ink-faint">（读音“C 态”）</span>
							是一个始于 2017 年的 Minecraft 玩家社群，现为基于 Paper 服务端的公益原版生存服务器。
						</p>
					</Glass>
				</Reveal>

				<div className="relative mt-14 lg:mt-16">
					<TimelineRail />
					<TimelineRailMobile />
					<div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
						{timeline.map((entry, index) => (
							<Reveal key={entry.year} delay={index * 110} className="relative">
								<div className="flex items-center gap-3">
									<span
										className="h-3 w-3 rounded-full bg-brand ring-4 ring-[#f7f5f0]/70"
										aria-hidden="true"
									/>
								</div>
								<div className="mt-4">
									<div className="text-[clamp(1.15rem,1.7vw,1.4rem)] font-semibold tracking-[-0.02em] text-ink">
										{entry.year}
									</div>
									<div className="mt-1 text-[15px] font-medium text-ink">{entry.title}</div>
									<p className="mt-2 max-w-[30ch] text-[14px] leading-[1.8] text-ink-soft">
										{entry.body}
									</p>
								</div>
							</Reveal>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}