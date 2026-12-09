import { Cloud, Cpu, ExternalLink, MemoryStick, SpeedFast } from 'pixelarticons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type {
	ComponentType,
	CSSProperties,
	PointerEvent as ReactPointerEvent,
	ReactNode,
	SVGProps
} from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { useInView } from '@/components/motion/useInView';
import { Glass } from '@/components/ui/Glass';
import { siteLinks } from '@/content/home';

const valueClass = 'font-semibold leading-none tracking-[-0.045em] text-ink';

/** Tiles the focus effect can single out, in the order they sit on the board. */
type FocusKey = 'cpu' | 'bandwidth' | 'memory' | 'aliyunmc' | 'since' | 'photo' | 'cost';

/** One run of note copy; `strong` marks a keyword that reads in pure white. */
type NotePart = { text: string; strong?: boolean };

/** What the focus effect knows about the tile under the pointer. */
type FocusState = {
	key: FocusKey;
	/** Placeholder copy; per-card explanatory text will replace it later. */
	note: NotePart[];
	/** Viewport-space box the note occupies, measured against the focused tile. */
	box: CSSProperties;
	/** Which edge of the box the note text hugs. */
	align: 'start' | 'end' | 'center';
};

/** Placeholder annotations, one per tile: dim copy with one or two keywords in pure white. */
const FOCUS_NOTES: Record<FocusKey, NotePart[]> = {
	cpu: [
		{ text: '无论是经典的' },
		{ text: '至强铂金 CPU', strong: true },
		{ text: ' 还是强劲的' },
		{ text: '至强六代 CPU', strong: true },
		{ text: '，有需求就随时安排' }
	],
	bandwidth: [
		{ text: '采用国内 ' },
		{ text: 'BGP 100Mbps', strong: true },
		{ text: ' 峰值带宽，网络不再是瓶颈' }
	],
	memory: [
		{ text: '根据' },
		{ text: '活跃玩家数量', strong: true },
		{ text: '，我们可扩展到' },
		{ text: '至多 64GB', strong: true },
		{ text: '运行内存'}
	],
	aliyunmc: [
		{ text: '服务器由 ' },
		{ text: 'go-aliyunmc', strong: true },
		{ text: ' 强力驱动' }
	],
	since: [
		{ text: '丰富的开服经验：最早可追溯至 ' },
		{ text: '2017 年', strong: true },
		{ text: '的' },
		{ text: '领地生活服务器', strong: true }
	],
	photo: [
		{ text: '在这里留下属于' },
		{ text: '你的痕迹', strong: true },
		{ text: '，书写属于' },
		{ text: '你的故事', strong: true }
	],
	cost: [
		{ text: '通过' },
		{ text: '弹性调配', strong: true },
		{ text: '，我们可以避免长期空置带来的'},
		{ text: '无谓消耗', strong: true },
		{ text: '实现' },
		{ text: '较低的日成本', strong: true }
	]
};

/** Scrim fade time. The focused tile stays raised for its whole run so it never dips mid-fade. */
const FOCUS_FADE_MS = 380;

/** Backdrop blur the focus scrim settles at; it ramps up from zero with the scrim's fade. */
const FOCUS_BLUR = 4;

/**
 * Grace after the pointer leaves a tile before the focus drops. Long enough to cross the card
 * gap into the next tile without the scrim flickering, short enough to read as immediate.
 */
const RELEASE_GRACE_MS = 90;

/** Board gap (`gap-4`), and how many gaps the note sits off its tile. */
const NOTE_GAP = 16;
const NOTE_GAP_SCALE = 3;

/** Widest a note grows before it wraps further. */
const NOTE_MAX_WIDTH = 416;

/** Least side room worth using; below this the note moves above or below the tile instead. */
const NOTE_MIN_SIDE = 160;

const EASE_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Text alignment inside the note box. */
const NOTE_ALIGN = {
	start: 'items-center justify-start text-left',
	end: 'items-center justify-end text-right',
	center: 'items-center justify-center text-center'
} as const;

/**
 * Measure where the note sits: beside the tile, three card gaps away, centred on its height.
 * A tile spanning the board leaves no side room, so the note drops just below or above it and
 * spans the board instead.
 */
function placeNote(card: DOMRect, board: DOMRect, gap: number) {
	const roomRight = board.right - (card.right + gap);
	const roomLeft = card.left - gap - board.left;

	if (Math.max(roomRight, roomLeft) >= NOTE_MIN_SIDE) {
		if (roomRight >= roomLeft) {
			const width = Math.min(NOTE_MAX_WIDTH, roomRight);
			return {
				box: { left: card.right + gap, top: card.top, width, height: card.height },
				align: 'start' as const
			};
		}
		const width = Math.min(NOTE_MAX_WIDTH, roomLeft);
		return {
			box: { left: card.left - gap - width, top: card.top, width, height: card.height },
			align: 'end' as const
		};
	}

	const roomBelow = window.innerHeight - (card.bottom + gap);
	const roomAbove = card.top - gap;
	if (roomBelow >= roomAbove && roomBelow > 0) {
		return {
			box: { left: board.left, top: card.bottom + gap, width: board.width },
			align: 'center' as const
		};
	}
	return {
		box: {
			left: board.left,
			bottom: window.innerHeight - Math.max(gap, card.top - gap),
			width: board.width
		},
		align: 'center' as const
	};
}

/** Card icon: same size, pixel snapping and tone wherever a card leads with one. */
function CardIcon({ Icon }: { Icon: ComponentType<SVGProps<SVGSVGElement>> }) {
	return (
		<Icon
			width={32}
			height={32}
			shapeRendering="crispEdges"
			aria-hidden="true"
			className="text-ink-faint opacity-70"
		/>
	);
}

function Card({
	delay,
	className,
	active,
	focusKey,
	raised,
	onFocus,
	onRelease,
	children
}: {
	delay: number;
	className: string;
	active: boolean;
	focusKey: FocusKey;
	/** Whether this tile is the one the focus scrim lets through right now. */
	raised: boolean;
	onFocus: (event: ReactPointerEvent<HTMLElement>, key: FocusKey) => void;
	onRelease: (key: FocusKey) => void;
	children: ReactNode;
}) {
	return (
		<Reveal
			variant="scale"
			delay={delay}
			active={active}
			className={raised ? `${className} z-[60]` : className}
			onPointerEnter={(event) => onFocus(event, focusKey)}
			onPointerLeave={() => onRelease(focusKey)}
		>
			<Glass className="flex h-full flex-col justify-between gap-6 rounded-glass p-6">
				{children}
			</Glass>
		</Reveal>
	);
}

/** Shared figure size for the birth-year and daily-cost cards. */
const figureSize = 'text-[clamp(2.05rem,3.3vw,2.8rem)]';

/** Hero figure size shared by the bandwidth card. */
const heroSize = 'text-[clamp(2.5rem,4.4vw,3.4rem)]';

/** go-aliyunmc wordmark: a step down from the hero figure so the longer name still breathes. */
const aliyunmcSize = 'text-[clamp(2.15rem,3.7vw,2.95rem)]';

/** Hero unit size, pinned so it renders the same next to any figure. */
const heroUnitSize = 'text-[clamp(1.875rem,3.3vw,2.55rem)]';

/** Secondary line sized against its hero figure. */
const heroUnitClass = `${heroUnitSize} font-medium tracking-normal text-ink-faint`;

/** Small secondary label above or beside a figure. */
const subheadClass =
	'text-[clamp(1.25rem,1.95vw,1.65rem)] font-medium leading-tight tracking-[-0.02em] text-ink-faint';

/** CPU variants the instance pool draws from, one row each. */
const CPU_MODELS = [
	{ vendor: 'Intel® Xeon® Platinum', model: '8269 CY' },
	{ vendor: 'Intel® Xeon® 6', model: '6982P-C' }
];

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
					<span className={`mr-0.5 align-baseline ${heroUnitSize} font-medium text-ink-soft`}>¥</span>
					{value}
				</p>
			</div>
		</>
	);
}

export function Bento() {
	/** The whole board watches for entry once, so its cards cascade as one left-top to right-bottom run. */
	const { ref: boardRef, inView: boardInView } = useInView<HTMLDivElement>();
	const reduced = useReducedMotion();

	/** The tile under the pointer; the scrim and its annotation derive from it. */
	const [focus, setFocus] = useState<FocusState | null>(null);
	/** The tile the pointer is on, so the note can stay glued to it as the page scrolls. */
	const focusedEl = useRef<HTMLElement | null>(null);
	/** Pending release, so crossing a card gap does not blink the scrim off and on. */
	const releaseTimer = useRef<number | null>(null);
	/**
	 * The tile raised above the scrim. It outlives `focus` for one fade, so the tile that was
	 * focused does not drop under the scrim and blink dark before the scrim has finished leaving.
	 */
	const [raisedKey, setRaisedKey] = useState<FocusKey | null>(null);

	useEffect(() => {
		if (focus) {
			setRaisedKey(focus.key);
			return;
		}
		if (!raisedKey) return;
		const timer = window.setTimeout(() => setRaisedKey(null), FOCUS_FADE_MS);
		return () => window.clearTimeout(timer);
	}, [focus, raisedKey]);

	/** Stop a pending release; the pointer came back or moved straight onto another tile. */
	const cancelRelease = () => {
		if (releaseTimer.current !== null) {
			window.clearTimeout(releaseTimer.current);
			releaseTimer.current = null;
		}
	};

	useEffect(() => {
		return () => cancelRelease();
	}, []);

	/** Focus a tile and measure where its note sits: three gaps off its left or right edge. */
	const focusCard = (event: ReactPointerEvent<HTMLElement>, key: FocusKey) => {
		cancelRelease();

		const board = boardRef.current;
		if (!board) return;

		const bounds = board.getBoundingClientRect();
		const card = event.currentTarget.getBoundingClientRect();
		const gap = (Number.parseFloat(getComputedStyle(board).columnGap) || NOTE_GAP) * NOTE_GAP_SCALE;
		const { box, align } = placeNote(card, bounds, gap);

		focusedEl.current = event.currentTarget;
		setFocus({ key, note: FOCUS_NOTES[key], box, align });
	};

	/** Leaving the focused tile drops the focus; leaving a different tile leaves the current one. */
	const releaseFocus = (key: FocusKey) => {
		cancelRelease();
		releaseTimer.current = window.setTimeout(() => {
			releaseTimer.current = null;
			setFocus((current) => (current?.key === key ? null : current));
		}, RELEASE_GRACE_MS);
	};

	// The scrim is fixed to the viewport, so the note is measured in viewport space. Follow the
	// tile as the page moves, keeping the gap exact.
	const activeKey = focus?.key;
	useEffect(() => {
		if (!activeKey) return;
		const follow = () => {
			const board = boardRef.current;
			const card = focusedEl.current;
			if (!board || !card) return;
			const gap = (Number.parseFloat(getComputedStyle(board).columnGap) || NOTE_GAP) * NOTE_GAP_SCALE;
			const bounds = board.getBoundingClientRect();
			const { box, align } = placeNote(card.getBoundingClientRect(), bounds, gap);
			setFocus((current) => (current ? { ...current, box, align } : current));
		};
		window.addEventListener('scroll', follow, { passive: true });
		window.addEventListener('resize', follow);
		return () => {
			window.removeEventListener('scroll', follow);
			window.removeEventListener('resize', follow);
		};
	}, [activeKey]);

	return (
		<section id="specs" className="relative overflow-hidden py-[clamp(4.5rem,9vw,8rem)]">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(30rem_20rem_at_18%_24%,rgb(46_112_168/0.32),transparent_70%),radial-gradient(26rem_18rem_at_86%_42%,rgb(158_106_30/0.22),transparent_72%),radial-gradient(30rem_22rem_at_48%_102%,rgb(48_82_158/0.34),transparent_74%)]"
				style={{ maskImage: GLOW_MASK, WebkitMaskImage: GLOW_MASK }}
			/>
			<div className="relative mx-auto w-full max-w-[1200px] px-5">
				<div className="mb-10">
					<SectionTitle
						align="left"
						icon={Cloud}
						iconEndColor="#ff8c00"
						typing={false}
						description="服务器基于阿里云 ECS 抢占式实例，使用自主开发软件智能调度，在运营成本、灵活性、游戏性之间达到平衡。"
					>
						自研弹性云平台
					</SectionTitle>
				</div>

				<div
					ref={boardRef}
					className="relative grid grid-cols-2 gap-4 sm:grid-cols-6 lg:grid-cols-12 lg:auto-rows-[minmax(158px,auto)]"
				>
					{/* CPU 型号 — 左上第 1 张 */}
					<Card
						delay={0}
						active={boardInView}
						className="col-span-2 sm:col-span-6 lg:col-span-6 lg:row-span-2"
						focusKey="cpu"
						raised={raisedKey === 'cpu'}
						onFocus={focusCard}
						onRelease={releaseFocus}
					>
						<div className="flex h-full flex-col justify-between gap-4">
							<span className="sr-only">CPU 型号</span>
							<CardIcon Icon={Cpu} />
							<div className="flex flex-col gap-5">
								{CPU_MODELS.map(({ vendor, model }) => (
									<div key={model}>
										<div className={modelSubheadClass}>{vendor}</div>
										<div className={`mt-1.5 ${modelClass}`}>
											{model}
											<span className={`ml-2 align-baseline ${heroUnitClass}`}>×4</span>
										</div>
									</div>
								))}
							</div>
						</div>
					</Card>

					{/* 峰值带宽 — 第 1 行，左起第 2 张 */}
					<Card
						delay={70}
						active={boardInView}
						className="col-span-1 sm:col-span-3 lg:col-span-3"
						focusKey="bandwidth"
						raised={raisedKey === 'bandwidth'}
						onFocus={focusCard}
						onRelease={releaseFocus}
					>
						<span className="sr-only">峰值带宽</span>
						<CardIcon Icon={SpeedFast} />
						<div className={`${valueClass} ${heroSize}`}>
							100
							<span
								className={`ml-2 align-baseline max-sm:ml-0 max-sm:block max-sm:mt-1 ${heroUnitClass}`}
							>
								Mbps
							</span>
						</div>
					</Card>

					{/* 运行内存 — 第 1 行，左起第 3 张 */}
					<Card
						delay={140}
						active={boardInView}
						className="col-span-1 sm:col-span-3 lg:col-span-3"
						focusKey="memory"
						raised={raisedKey === 'memory'}
						onFocus={focusCard}
						onRelease={releaseFocus}
					>
						<span className="sr-only">运行内存</span>
						<CardIcon Icon={MemoryStick} />
						<div className={`${valueClass} ${heroSize}`}>
							8–64
							<span
								className={`ml-2 align-baseline max-sm:ml-0 max-sm:block max-sm:mt-1 ${heroUnitClass}`}
							>
								GiB
							</span>
						</div>
					</Card>

					{/* go-aliyunmc — 第 2 行 */}
					<Reveal
						variant="scale"
						delay={210}
						active={boardInView}
						className={`col-span-2 sm:col-span-6 lg:col-span-6 ${raisedKey === 'aliyunmc' ? 'z-[60]' : ''}`}
						onPointerEnter={(event) => focusCard(event, 'aliyunmc')}
						onPointerLeave={() => releaseFocus('aliyunmc')}
					>
						<Glass
							as="a"
							href={siteLinks.aliyunmc}
							target="_blank"
							rel="noreferrer noopener"
							className="group relative flex h-full flex-col overflow-hidden rounded-glass p-6"
						>
							<span className="sr-only">go-aliyunmc 项目主页</span>
							<ExternalLink
								width={17}
								height={17}
								shapeRendering="crispEdges"
								aria-hidden="true"
								className="absolute right-6 top-6 text-ink-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
							/>
							<div className={`flex flex-1 flex-col items-center justify-center text-center ${aliyunmcSize}`}>
								<div className="font-semibold leading-none tracking-[-0.01em] text-ink">
									go-aliyunmc
								</div>
								<div className={`mt-2 ${subheadClass}`}>强力驱动</div>
							</div>
						</Glass>
					</Reveal>

					{/* 始于 2017 — 第 3 行左侧 */}
					<Card
						delay={280}
						active={boardInView}
						className="col-span-2 sm:col-span-6 lg:col-span-5"
						focusKey="since"
						raised={raisedKey === 'since'}
						onFocus={focusCard}
						onRelease={releaseFocus}
					>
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
						active={boardInView}
						className={`col-span-2 sm:col-span-6 lg:col-span-7 lg:row-span-2 ${raisedKey === 'photo' ? 'z-[60]' : ''}`}
						onPointerEnter={(event) => focusCard(event, 'photo')}
						onPointerLeave={() => releaseFocus('photo')}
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
					<Reveal
						variant="scale"
						delay={420}
						active={boardInView}
						className={`col-span-2 sm:col-span-6 lg:col-span-5 ${raisedKey === 'cost' ? 'z-[60]' : ''}`}
						onPointerEnter={(event) => focusCard(event, 'cost')}
						onPointerLeave={() => releaseFocus('cost')}
					>
						<Glass className="h-full overflow-hidden rounded-glass">
							<DailyTrend label="日均成本" value="2.81" />
						</Glass>
					</Reveal>

					{/*
					 * Focus scrim, fixed to the viewport so the whole page falls back while one tile
					 * stays lit. The note is measured against that tile and rides one gap off its side.
					 */}
					<motion.div
						aria-hidden="true"
						className="bento-focus pointer-events-none fixed inset-0 z-50 select-none bg-canvas-deep/80"
						style={{
							backdropFilter: focus ? `blur(${FOCUS_BLUR}px)` : 'blur(0px)',
							WebkitBackdropFilter: focus ? `blur(${FOCUS_BLUR}px)` : 'blur(0px)'
						}}
						initial={false}
						animate={{ opacity: focus ? 1 : 0 }}
						transition={{ duration: reduced ? 0 : 0.36, ease: EASE_SOFT }}
					>
						<AnimatePresence mode="wait">
							{focus ? (
								<motion.div
									key={focus.key}
									className={`absolute flex ${NOTE_ALIGN[focus.align]}`}
									style={focus.box}
									initial={
										reduced ? { opacity: 0 } : { opacity: 0, y: 16, filter: 'blur(6px)' }
									}
									animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
									exit={
										reduced
											? { opacity: 0 }
											: {
													opacity: 0,
													y: -10,
													filter: 'blur(4px)',
													transition: { duration: 0.2, ease: 'easeIn' }
												}
									}
									transition={{ duration: reduced ? 0 : 0.42, ease: EASE_SOFT }}
								>
									<p className="w-full max-w-[min(26rem,100%)] text-4xl font-medium leading-[1.2] tracking-[-0.02em] text-balance text-ink-faint">
										{focus.note.map((part, index) =>
											part.strong ? (
												<span key={index} className="text-white">
													{part.text}
												</span>
											) : (
												part.text
											)
										)}
									</p>
								</motion.div>
							) : null}
						</AnimatePresence>
					</motion.div>
				</div>
			</div>
		</section>
	);
}
