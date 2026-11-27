import { Cloud, Cpu, ExternalLink, MemoryStick, SpeedFast } from 'pixelarticons/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { useInView } from '@/components/motion/useInView';
import { Glass } from '@/components/ui/Glass';

const valueClass = 'font-semibold leading-none tracking-[-0.045em] text-ink';

function Card({
	delay,
	className,
	active,
	children
}: {
	delay: number;
	className: string;
	active: boolean;
	children: ReactNode;
}) {
	return (
		<Reveal variant="scale" delay={delay} active={active} className={className}>
			<Glass className="flex h-full flex-col justify-between gap-6 rounded-glass p-6">
				{children}
			</Glass>
		</Reveal>
	);
}

/** Shared figure size for the birth-year and daily-cost cards. */
const figureSize = 'text-[clamp(2.05rem,3.3vw,2.8rem)]';

/** Hero figure size shared by the bandwidth card and the TiLab tile. */
const heroSize = 'text-[clamp(2.5rem,4.4vw,3.4rem)]';

/** Hero unit size, pinned so it renders the same next to any figure. */
const heroUnitSize = 'text-[clamp(1.875rem,3.3vw,2.55rem)]';

/** Secondary line sized against its hero figure. */
const heroUnitClass = `${heroUnitSize} font-medium tracking-normal text-ink-faint`;

/** Small secondary label above or beside a figure. */
const subheadClass =
	'text-[clamp(1.25rem,1.95vw,1.65rem)] font-medium leading-tight tracking-[-0.02em] text-ink-faint';

/** CPU model size, shared by the vendor line and the model line. */
const modelSize = 'text-[clamp(1.7rem,2.8vw,2.4rem)]';

/** CPU model line, the primary figure of the CPU card. */
const modelClass = `${modelSize} font-semibold leading-tight tracking-[-0.03em] text-ink`;

/** Vendor label above a CPU model, sized with the model line itself. */
const modelSubheadClass = `${modelSize} font-medium leading-tight tracking-[-0.02em] text-ink-faint`;

const sinceClass = `${figureSize} font-semibold leading-[1.15] tracking-[-0.045em]`;

/** Feather the local glow into the page so the section has no hard seam at either edge. */
const GLOW_MASK =
	'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)';

type TrendPoint = [number, number];

/** Steps of the daily-cost line, in percent of the card, descending left to right. */
const TREND_POINTS: TrendPoint[] = [
	[-26, -19],
	[-8, 1],
	[4, 19],
	[15, 31],
	[24, 50],
	[35, 59],
	[41, 77],
	[54, 96],
	[73, 118]
];

/** Samples drawn between two steps, so each segment carries its own small wobble. */
const TREND_SAMPLES = 14;

/** Point at `t` along one step: flat at both elbows, with a ripple that fades out at each end. */
function trendSample(from: TrendPoint, to: TrendPoint, t: number): TrendPoint {
	const mid = (from[0] + to[0]) / 2;
	const u = 1 - t;
	const x = from[0] * u ** 3 + 3 * mid * t * u + to[0] * t ** 3;
	const rise = 3 * t * t - 2 * t * t * t;
	const ripple =
		Math.sin(t * Math.PI) * (Math.sin(t * 17 + from[1] * 0.7) * 0.7 + Math.sin(t * 7.3) * 0.45);
	return [x, from[1] + (to[1] - from[1]) * rise + ripple];
}

const TREND_CURVE = TREND_POINTS.reduce<TrendPoint[]>((curve, to, index, points) => {
	if (index === 0) return [to];
	for (let i = 1; i <= TREND_SAMPLES; i += 1) {
		curve.push(trendSample(points[index - 1], to, i / TREND_SAMPLES));
	}
	return curve;
}, []);

const TREND_PATH = TREND_CURVE.map(
	([x, y], index) => `${index ? 'L' : 'M'} ${x.toFixed(2)} ${y.toFixed(2)}`
).join(' ');

/** Same curve closed well below the card, so the fill shades the space under the line. */
const TREND_AREA = `${TREND_PATH} L ${TREND_CURVE[TREND_CURVE.length - 1][0].toFixed(2)} 132 L ${TREND_CURVE[0][0].toFixed(2)} 132 Z`;

/** Last dot still inside the card; it marks where the line leaves the frame. */
const TREND_HEAD = TREND_POINTS.reduce(
	(head, [x, y], index) => (x > 0 && x < 100 && y > 0 && y < 100 ? index : head),
	0
);

/** Full-bleed trend line behind the daily figure, which sits on the card's right centre. */
function DailyTrend({ label, value }: { label: string; value: string }) {
	return (
		<>
			<div className="pointer-events-none absolute inset-0">
				<svg
					viewBox="0 0 100 100"
					preserveAspectRatio="none"
					aria-hidden="true"
					className="absolute inset-0 h-full w-full"
				>
					<defs>
						<linearGradient
							id="daily-trend-stroke"
							x1="-26"
							y1="0"
							x2="73"
							y2="0"
							gradientUnits="userSpaceOnUse"
						>
							<stop offset="0" stopColor="rgba(255,255,255,0.03)" />
							<stop offset="0.5" stopColor="rgba(255,255,255,0.26)" />
							<stop offset="1" stopColor="rgba(255,255,255,0.82)" />
						</linearGradient>
						<linearGradient
							id="daily-trend-fill"
							x1="0"
							y1="-24"
							x2="0"
							y2="104"
							gradientUnits="userSpaceOnUse"
						>
							<stop offset="0" stopColor="rgba(255,255,255,0.16)" />
							<stop offset="0.6" stopColor="rgba(255,255,255,0.05)" />
							<stop offset="1" stopColor="rgba(255,255,255,0)" />
						</linearGradient>
					</defs>
					<path d={TREND_AREA} fill="url(#daily-trend-fill)" stroke="none" />
					<path
						d={TREND_PATH}
						fill="none"
						stroke="url(#daily-trend-stroke)"
						strokeWidth={1.6}
						strokeLinecap="round"
						strokeLinejoin="round"
						vectorEffect="non-scaling-stroke"
					/>
				</svg>
				{TREND_POINTS.map(([x, y], index) => (
					<span
						key={index}
						aria-hidden="true"
						className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
							index === TREND_HEAD
								? 'size-2.5 bg-white shadow-[0_0_16px_4px_rgba(255,255,255,0.4)]'
								: 'size-1.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.45)]'
						}`}
						style={{ left: `${x}%`, top: `${y}%` }}
					/>
				))}
			</div>
			<div className="relative flex h-full w-full flex-col items-end justify-center p-6 text-right">
				<span className={`${figureSize} font-medium leading-[1.15] text-ink-faint`}>
					{label}
				</span>
				<p className={`mt-1 ${sinceClass} whitespace-nowrap text-ink`}>
					<span className={`mr-0.5 align-baseline ${heroUnitSize} font-medium text-ink-soft`}>$</span>
					{value}
				</p>
			</div>
		</>
	);
}

export function Bento() {
	/** The whole board watches for entry once, so its cards cascade as one left-top to right-bottom run. */
	const { ref: boardRef, inView: boardInView } = useInView<HTMLDivElement>();
	/** The board holds back until the heading above has finished typing. */
	const [titleDone, setTitleDone] = useState(false);
	const boardReady = boardInView && titleDone;

	return (
		<section id="specs" className="relative overflow-hidden py-[clamp(4.5rem,9vw,8rem)]">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(30rem_20rem_at_18%_24%,rgb(46_112_168/0.32),transparent_70%),radial-gradient(26rem_18rem_at_86%_42%,rgb(158_106_30/0.22),transparent_72%),radial-gradient(30rem_22rem_at_48%_102%,rgb(48_82_158/0.34),transparent_74%)]"
				style={{ maskImage: GLOW_MASK, WebkitMaskImage: GLOW_MASK }}
			/>
			<div className="relative mx-auto w-full max-w-[1200px] px-5">
				<SectionTitle
					align="left"
					className="mb-10"
					icon={Cloud}
					iconEndColor="#ff8c00"
					delay={200}
					onDone={() => setTitleDone(true)}
				>
					基于阿里云 ECS 抢占式实例
				</SectionTitle>

				<div
					ref={boardRef}
					className="grid grid-cols-1 gap-4 sm:grid-cols-6 lg:grid-cols-12 lg:auto-rows-[minmax(158px,auto)]"
				>
					{/* CPU 型号 — 左上第 1 张 */}
					<Card delay={0} active={boardReady} className="sm:col-span-6 lg:col-span-6 lg:row-span-2">
						<div className="flex h-full flex-col justify-between gap-4">
							<span className="sr-only">CPU 型号</span>
							<Cpu
								width={32}
								height={32}
								shapeRendering="crispEdges"
								aria-hidden="true"
								className="text-ink-faint opacity-70"
							/>
							<div className="flex flex-col gap-5">
								<div>
									<div className={modelSubheadClass}>
										Intel® Xeon®
									</div>
									<div className={`mt-1.5 ${modelClass}`}>
										Platinum 8269 CY
										<span className={`ml-2 align-baseline ${heroUnitClass}`}>
											×4
										</span>
									</div>
								</div>
								<div>
									<div className={modelSubheadClass}>
										Intel® Xeon®
									</div>
									<div className={`mt-1.5 ${modelClass}`}>
										Granite Rapids
										<span className={`ml-2 align-baseline ${heroUnitClass}`}>
											×4
										</span>
									</div>
								</div>
							</div>
						</div>
					</Card>

					{/* 峰值带宽 — 第 1 行，左起第 2 张 */}
					<Card delay={70} active={boardReady} className="sm:col-span-3 lg:col-span-3">
						<span className="sr-only">峰值带宽</span>
						<SpeedFast
							width={32}
							height={32}
							shapeRendering="crispEdges"
							aria-hidden="true"
							className="text-ink-faint opacity-70"
						/>
						<div className={`${valueClass} ${heroSize}`}>
							100
							<span className={`ml-2 align-baseline ${heroUnitClass}`}>
								Mbps
							</span>
						</div>
					</Card>

					{/* 运行内存 — 第 1 行，左起第 3 张 */}
					<Card delay={140} active={boardReady} className="sm:col-span-3 lg:col-span-3">
						<span className="sr-only">运行内存</span>
						<MemoryStick
							width={32}
							height={32}
							shapeRendering="crispEdges"
							aria-hidden="true"
							className="text-ink-faint opacity-70"
						/>
						<div className={`${valueClass} text-[clamp(2.5rem,4.4vw,3.4rem)]`}>
							8–64
							<span className={`ml-2 align-baseline ${heroUnitClass}`}>
								GiB
							</span>
						</div>
					</Card>

					{/* TiLab — 第 2 行 */}
					<Reveal
						variant="scale"
						delay={210}
						active={boardReady}
						className="sm:col-span-6 lg:col-span-6"
					>
						<Glass
							as="a"
							href="https://lab.seatide.net"
							target="_blank"
							rel="noreferrer noopener"
							className="group relative flex h-full flex-col overflow-hidden rounded-glass p-6"
						>
							<span className="sr-only">运行平台</span>
							<ExternalLink
								width={17}
								height={17}
								shapeRendering="crispEdges"
								aria-hidden="true"
								className="absolute right-6 top-6 text-ink-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
							/>
							<div className={`flex flex-1 flex-col items-center justify-center text-center ${heroSize}`}>
								<div
									className="font-recursive-casual font-semibold leading-none tracking-[-0.01em] text-ink"
									style={{ fontVariationSettings: '"CASL" 1, "wght" 700, "slnt" -8, "MONO" 0' }}
								>
									TiLab
								</div>
								<div className={`mt-2 ${subheadClass}`}>强力驱动</div>
							</div>
						</Glass>
					</Reveal>

					{/* 始于 2017 — 第 3 行左侧 */}
					<Card delay={280} active={boardReady} className="sm:col-span-6 lg:col-span-5">
						<div className="relative flex h-full flex-col items-start justify-end">
							<img
								src="/seatide.svg"
								alt=""
								width={72}
								height={72}
								className="absolute right-0 top-0 h-18 w-18 opacity-90"
							/>
							<div className={`${sinceClass} text-ink-faint`}>始于</div>
							<div className={`mt-1 ${sinceClass} text-ink`}>2017</div>
						</div>
					</Card>

					{/* 照片 — 第 3 行右侧 */}
					<Reveal
						variant="scale"
						delay={350}
						active={boardReady}
						className="sm:col-span-6 lg:col-span-7 lg:row-span-2"
					>
						<div className="group relative h-full min-h-[220px] overflow-hidden rounded-glass border border-white/15 shadow-[0_12px_22px_-14px_rgb(0_0_0/0.6),0_40px_54px_-22px_rgb(0_0_0/0.7)]">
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

					{/* 日均成本 — 第 4 行 */}
					<Reveal variant="scale" delay={420} active={boardReady} className="sm:col-span-6 lg:col-span-5">
						<Glass className="h-full overflow-hidden rounded-glass">
							<DailyTrend label="日均成本" value="0.35" />
						</Glass>
					</Reveal>
				</div>
			</div>
		</section>
	);
}