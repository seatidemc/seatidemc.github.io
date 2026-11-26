import { ArrowUpRight, Cpu } from 'lucide-react';
import type { ReactNode } from 'react';
import { Counter } from '@/components/motion/Counter';
import { Reveal } from '@/components/motion/Reveal';
import { Glass } from '@/components/ui/Glass';

const labelClass = 'text-[13px] font-medium tracking-[0.01em] text-ink-faint';
const valueClass = 'font-semibold leading-none tracking-[-0.045em] tabular-nums text-ink';

function CardLabel({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
	return (
		<div className={`flex items-center gap-2 ${labelClass}`}>
			{icon}
			<span>{children}</span>
		</div>
	);
}

function Card({
	delay,
	className,
	children,
	interactive = true,
	glassClassName = ''
}: {
	delay: number;
	className: string;
	children: ReactNode;
	interactive?: boolean;
	glassClassName?: string;
}) {
	return (
		<Reveal variant="scale" delay={delay} className={className}>
			<Glass
				interactive={interactive}
				className={`flex h-full flex-col justify-between gap-6 rounded-glass p-6 ${glassClassName}`}
			>
				{children}
			</Glass>
		</Reveal>
	);
}

const ticks = Array.from({ length: 8 }, (_, index) => index);

export function Bento() {
	return (
		<section id="specs" className="relative overflow-hidden py-[clamp(4.5rem,9vw,8rem)]">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(30rem_20rem_at_18%_24%,rgb(186_222_232/0.7),transparent_70%),radial-gradient(26rem_18rem_at_86%_42%,rgb(255_225_175/0.62),transparent_72%),radial-gradient(30rem_22rem_at_48%_102%,rgb(210_229_200/0.7),transparent_74%)]"
			/>
			<div className="relative mx-auto w-full max-w-[1200px] px-5">
				<Reveal className="mb-7 flex flex-wrap items-end justify-between gap-3">
					<h2 className="text-[clamp(1.6rem,3vw,2.15rem)] font-semibold tracking-[-0.02em] text-ink">
						服务器配置
					</h2>
				</Reveal>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-6 lg:grid-cols-12 lg:auto-rows-[minmax(158px,auto)]">
					{/* CPU 型号 */}
					<Card
						delay={0}
						className="sm:col-span-6 lg:col-span-5 lg:row-span-2"
					>
						<CardLabel icon={<Cpu size={15} strokeWidth={1.8} />}>CPU 型号</CardLabel>
						<div className="flex flex-col gap-5">
							<div>
								<div className="text-[clamp(1rem,1.5vw,1.25rem)] font-medium leading-tight tracking-[-0.02em] text-ink-faint">
									Intel® Xeon®
								</div>
								<div className="mt-1 text-[clamp(1.35rem,2.2vw,1.85rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
									Platinum 8269 CY
								</div>
							</div>
							<div className="h-px w-full bg-ink/8" />
							<div>
								<div className="text-[clamp(1rem,1.5vw,1.25rem)] font-medium leading-tight tracking-[-0.02em] text-ink-faint">
									Intel® Xeon®
								</div>
								<div className="mt-1 text-[clamp(1.35rem,2.2vw,1.85rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
									Granite Rapids
								</div>
							</div>
						</div>
					</Card>

					{/* vCPU */}
					<Card delay={70} className="sm:col-span-3 lg:col-span-3">
						<CardLabel>vCPU</CardLabel>
						<div>
							<div className={`${valueClass} text-[clamp(2.5rem,4.4vw,3.4rem)]`}>
								<Counter from={0} to={2} />
								<span className="px-1 text-ink-faint">–</span>
								<Counter from={0} to={8} />
							</div>
							<div className="mt-5 flex gap-1.5" aria-hidden="true">
								{ticks.map((tick) => (
									<span
										key={tick}
										className={`h-1.5 flex-1 rounded-full ${tick < 2 ? 'bg-ink/12' : 'bg-brand/65'}`}
									/>
								))}
							</div>
						</div>
					</Card>

					{/* 运行内存 */}
					<Card delay={140} className="sm:col-span-3 lg:col-span-4">
						<CardLabel>运行内存</CardLabel>
						<div>
							<div className={`${valueClass} text-[clamp(2.5rem,4.4vw,3.4rem)]`}>
								<Counter from={0} to={8} />
								<span className="px-1 text-ink-faint">–</span>
								<Counter from={0} to={64} />
								<span className="ml-2 align-baseline text-[0.36em] font-medium tracking-normal text-ink-faint">
									GiB
								</span>
							</div>
							<div className="mt-5 flex gap-1.5" aria-hidden="true">
								{ticks.map((tick) => (
									<span
										key={tick}
										className="h-1.5 flex-1 rounded-full bg-sea/45"
										style={{ opacity: 0.35 + tick * 0.09 }}
									/>
								))}
							</div>
						</div>
					</Card>

					{/* 日均消耗 */}
					<Card
						delay={210}
						className="sm:col-span-3 lg:col-span-3"
						glassClassName="bg-[linear-gradient(145deg,rgb(255_241_214/0.82),rgb(255_250_240/0.55))]"
					>
						<CardLabel>日均消耗</CardLabel>
						<div className={`${valueClass} text-[clamp(2.9rem,5vw,3.9rem)]`}>
							<span className="mr-0.5 align-baseline text-[0.5em] font-medium text-ink-soft">￥</span>
							<Counter from={0} to={2} />
						</div>
					</Card>

					{/* TiLab */}
					<Reveal variant="scale" delay={280} className="sm:col-span-3 lg:col-span-4">
						<Glass
							as="a"
							interactive
							href="https://lab.seatide.net"
							target="_blank"
							rel="noreferrer noopener"
							className="group relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-glass p-6"
						>
							<span
								aria-hidden="true"
								className="pointer-events-none absolute -bottom-16 -right-12 h-44 w-44 rounded-full border border-white/70"
							/>
							<span
								aria-hidden="true"
								className="pointer-events-none absolute -bottom-8 -right-4 h-28 w-28 rounded-full border border-white/70"
							/>
							<div className="flex items-start justify-between">
								<CardLabel>运行平台</CardLabel>
								<ArrowUpRight
									size={17}
									strokeWidth={1.8}
									className="text-ink-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
								/>
							</div>
							<div>
								<div className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold leading-none tracking-[-0.03em] text-ink">
									TiLab
								</div>
								<div className="mt-2 text-[13px] text-ink-faint">强力驱动</div>
							</div>
						</Glass>
					</Reveal>

					{/* 始于 2017 */}
					<Card delay={350} className="sm:col-span-6 lg:col-span-5">
						<div className="flex items-start justify-between">
							<CardLabel>始于</CardLabel>
							<img
								src="/seatide.svg"
								alt=""
								width={56}
								height={56}
								className="h-12 w-12 opacity-90"
							/>
						</div>
						<div className={`${valueClass} text-[clamp(3rem,5.2vw,4.1rem)]`}>2017</div>
					</Card>

					{/* 照片 */}
					<Reveal variant="scale" delay={420} className="sm:col-span-6 lg:col-span-7">
						<div className="group relative h-full min-h-[220px] overflow-hidden rounded-glass border border-white/60 shadow-[0_24px_60px_-30px_rgb(20_30_45/0.35)]">
							<img
								src="/img/tide-pier.webp"
								alt="面向温带海洋方向的木质栈桥"
								width={1200}
								height={616}
								loading="lazy"
								decoding="async"
								className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.035]"
							/>
							<div
								aria-hidden="true"
								className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(20_30_45/0.28),transparent_55%)]"
							/>
						</div>
					</Reveal>
				</div>
			</div>
		</section>
	);
}