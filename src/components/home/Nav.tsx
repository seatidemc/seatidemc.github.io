import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Close, Menu } from 'pixelarticons/react';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { GlassSheen, useGlassHover } from '@/components/glassHover';
import { Glass } from '@/components/ui/Glass';
import { navLinks } from '@/content/home';

const sectionIds = [...navLinks.map((link) => link.href.slice(1)), 'join'];

/** Scroll distance, in pixels, at which the bar condenses into the capsule. */
const COMPACT_AT = 24;

/** Smooth morph of the nav box as it condenses into the capsule. */
const MORPH = { duration: 0.65, ease: [0.22, 1, 0.36, 1] } as const;

/** Spring the active pill travels on between nav items. */
const SLIDER_SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.7 } as const;

/** Fade of the glass as it first enters and as it leaves the sections, in milliseconds. */
const PILL_FADE = 240;
const PILL_FADE_TRANSITION = { duration: 0.24, ease: [0.22, 1, 0.36, 1] } as const;

/** How long a clicked section keeps the slider before scroll position takes over again. */
const CLICK_HOLD = 1600;

/** Pixels the pointer must travel before a press on the active pill becomes a drag. */
const DRAG_THRESHOLD = 4;

/** Spring the pill snaps on when a drag is released over an item. */
const DRAG_SNAP = { type: 'spring', stiffness: 420, damping: 36, mass: 0.7 } as const;

/** Spring the dragged pill changes width on as it moves between items of different widths. */
const DRAG_WIDTH = { type: 'spring', stiffness: 520, damping: 42, mass: 0.6 } as const;

const PILL_SURFACE =
	'rounded-full border border-white/15 bg-[linear-gradient(180deg,rgb(255_255_255/0.22),rgb(255_255_255/0.1))] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_10px_-4px_rgb(0_0_0/0.45)]';

/** Glass the active nav item carries, moving between items as the section changes. */
const ACTIVE_PILL = `pointer-events-none absolute inset-0 ${PILL_SURFACE}`;

/** The same glass while it is held: it leaves its item and follows the pointer. */
const DRAGGED_PILL = `pointer-events-none absolute left-0 top-0 ${PILL_SURFACE}`;

/** The same glass over the white join button. White light disappears on white, so this layer is a
 *  smoked lens instead: a tint deep enough to read, a gloss across the upper left, a lit rim and a
 *  hairline edge. The button stays the brightest note in the bar, with the glass visibly on it. */
const JOIN_PILL =
	'pointer-events-none absolute inset-0 rounded-full border border-[rgb(9_14_20/0.12)] bg-[linear-gradient(135deg,rgb(255_255_255/0.65)_0%,rgb(255_255_255/0)_45%),linear-gradient(180deg,rgb(9_14_20/0.13),rgb(9_14_20/0.22))] shadow-[inset_0_1px_0_rgb(255_255_255/0.95),inset_0_0_0_1px_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(255_255_255/0.3),inset_0_0_16px_-2px_rgb(255_255_255/0.4),0_1px_3px_rgb(9_14_20/0.16)]';

/** One nav item's box in the list, in layout pixels. */
type ItemBox = { left: number; width: number; top: number; height: number };

/** A pill being dragged: where the press began, which item it is over, and the item boxes. */
type PillDrag = {
	pointerId: number;
	startX: number;
	/** Pointer distance from the pill's left edge, so the pill does not jump under the finger. */
	grab: number;
	moved: boolean;
	index: number;
	items: ItemBox[];
};

export function Nav() {
	const [barActive, setBarActive] = useState(false);
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState('');

	/** Where the glass sits, whether it is lit, and whether this mount should fade in. */
	const [pill, setPill] = useState({ section: '', shown: false, fresh: false });

	/** The list and its items, measured while the active pill is being dragged. */
	const listRef = useRef<HTMLDivElement | null>(null);
	const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
	const dragRef = useRef<PillDrag | null>(null);
	/** Set for the click a drag leaves behind, so the release does not also click its item. */
	const suppressClick = useRef(false);
	/** Stops the snap a released pill is travelling on, if one is still running. */
	const settleRef = useRef<(() => void) | null>(null);
	/** Bumped whenever a drag starts or is cancelled, so a stale snap cannot land or navigate. */
	const dragEpoch = useRef(0);

	/** Index of the item the dragged pill is over, or null when the pill is at rest. */
	const [dragIndex, setDragIndex] = useState<number | null>(null);
	const dragX = useMotionValue(0);
	const dragWidth = useMotionValue(0);
	const dragTop = useMotionValue(0);
	const dragHeight = useMotionValue(0);
	const dragScale = useMotionValue(1);

	/** Section the scroll position last reported, readable without an extra render. */
	const scrollActive = useRef('');
	/** Section a click asked for; it keeps the slider until the page catches up. */
	const pinned = useRef<string | null>(null);
	const pinTimer = useRef<number | null>(null);

	const unpin = useCallback(() => {
		if (pinTimer.current !== null) {
			window.clearTimeout(pinTimer.current);
			pinTimer.current = null;
		}
		pinned.current = null;
	}, []);

	/** Answer a click at once, then hand the slider back to scroll position. */
	const selectSection = (id: string) => {
		unpin();
		setActive(id);
		if (scrollActive.current === id) return;
		pinned.current = id;
		pinTimer.current = window.setTimeout(() => {
			pinTimer.current = null;
			pinned.current = null;
			setActive(scrollActive.current);
		}, CLICK_HOLD);
	};

	const reduced = useReducedMotion();
	const presence = useMotionValue(0);
	// The bar answers the pointer with light but never grows or lifts: zero growth and lift keep
	// the capsule planted, so only its tint, rims and specular sheen react.
	const glass = useGlassHover({ presence, tone: 0.12, blur: 20, lift: 0, growth: 0 });
	const morph = reduced ? { duration: 0 } : MORPH;
	const slider = reduced ? { duration: 0 } : SLIDER_SPRING;
	const pillTransition = reduced ? { duration: 0 } : { ...slider, opacity: PILL_FADE_TRANSITION };

	/** Item whose centre lies nearest the pointer, measured along the list. */
	const nearestItem = (x: number, items: ItemBox[]) => {
		let nearest = 0;
		let distance = Infinity;
		items.forEach((item, index) => {
			const next = Math.abs(x - (item.left + item.width / 2));
			if (next < distance) {
				nearest = index;
				distance = next;
			}
		});
		return nearest;
	};

	/** A press on the lit item holds its pill, ready to be dragged across the others. */
	const startPillDrag = (event: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
		// A new press starts a new interaction; only the click a drag leaves behind is blocked.
		suppressClick.current = false;
		if (!barActive || dragRef.current) return;
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		if (pill.section !== navLinks[index].href.slice(1)) return;
		if (!listRef.current) return;

		// A press before the last release finished snapping takes the pill back from the snap.
		dragEpoch.current += 1;
		if (settleRef.current) {
			settleRef.current();
			settleRef.current = null;
			dragScale.set(1);
			setDragIndex(null);
		}

		// Layout pixels, not screen boxes: the item under the press may be mid-scale, and the pill
		// should leave at its resting size.
		const items = itemRefs.current.map((el) => ({
			left: el?.offsetLeft ?? 0,
			width: el?.offsetWidth ?? 0,
			top: el?.offsetTop ?? 0,
			height: el?.offsetHeight ?? 0
		}));
		const listLeft = listRef.current.getBoundingClientRect().left;
		dragRef.current = {
			pointerId: event.pointerId,
			startX: event.clientX,
			grab: event.clientX - (listLeft + items[index].left),
			moved: false,
			index,
			items
		};
		event.currentTarget.setPointerCapture(event.pointerId);
	};

	const movePillDrag = (event: ReactPointerEvent<HTMLAnchorElement>) => {
		const drag = dragRef.current;
		if (!drag || drag.pointerId !== event.pointerId) return;

		if (!drag.moved) {
			if (Math.abs(event.clientX - drag.startX) < DRAG_THRESHOLD) return;
			// The pill leaves its item only once the pointer commits to a drag.
			drag.moved = true;
			const source = drag.items[drag.index];
			dragX.set(source.left);
			dragWidth.set(source.width);
			dragTop.set(source.top);
			dragHeight.set(source.height);
			setDragIndex(drag.index);
			// The item is held at its press scale; the pill leaves at that size and settles open.
			if (!reduced) {
				dragScale.set(0.96);
				animate(dragScale, 1, { duration: 0.16, ease: [0.22, 1, 0.36, 1] });
			}
		}

		const list = listRef.current;
		if (!list) return;
		const localX = event.clientX - list.getBoundingClientRect().left;
		dragX.set(
			Math.min(
				Math.max(localX - drag.grab, 0),
				Math.max(0, list.clientWidth - dragWidth.get())
			)
		);

		const index = nearestItem(localX, drag.items);
		if (index !== drag.index) {
			drag.index = index;
			animate(dragWidth, drag.items[index].width, reduced ? { duration: 0 } : DRAG_WIDTH);
			setDragIndex(index);
		}
	};

	/** Sit the pill on the item it was released over, then go there. */
	const finishPillDrag = (index: number, epoch: number) => {
		// A fresh drag or a cancel took over before the snap landed.
		if (dragRef.current || epoch !== dragEpoch.current) return;
		const id = navLinks[index].href.slice(1);
		setDragIndex(null);
		// Move the glass in the same commit the dragged pill leaves, so the handoff has no gap.
		setPill({ section: id, shown: true, fresh: false });
		selectSection(id);
		document.getElementById(id)?.scrollIntoView({
			behavior: reduced ? 'auto' : 'smooth',
			block: 'start'
		});
		const { href } = navLinks[index];
		if (window.location.hash !== href) window.history.pushState(null, '', href);
	};

	const endPillDrag = (event: ReactPointerEvent<HTMLAnchorElement>) => {
		const drag = dragRef.current;
		if (!drag || drag.pointerId !== event.pointerId) return;
		dragRef.current = null;

		if (!drag.moved) {
			setDragIndex(null);
			return;
		}

		// Releasing over an item also raises a click; it must not undo where the pill went. A fresh
		// press clears the flag, and the timer catches the click if the release spawned none.
		suppressClick.current = true;
		window.setTimeout(() => {
			suppressClick.current = false;
		}, 500);

		const index = drag.index;
		const epoch = dragEpoch.current;
		if (reduced) {
			finishPillDrag(index, epoch);
			return;
		}
		const item = drag.items[index];
		const snapX = animate(dragX, item.left, DRAG_SNAP);
		const snapWidth = animate(dragWidth, item.width, DRAG_SNAP);
		settleRef.current = () => {
			snapX.stop();
			snapWidth.stop();
		};
		void Promise.all([snapX, snapWidth]).then(() => {
			settleRef.current = null;
			finishPillDrag(index, epoch);
		});
	};

	const cancelPillDrag = (pointerId?: number) => {
		const drag = dragRef.current;
		// A capture lost after a release arrives once the pill is already snapping; leave it be.
		if (pointerId !== undefined && (!drag || drag.pointerId !== pointerId)) return;
		dragRef.current = null;
		settleRef.current?.();
		settleRef.current = null;
		dragEpoch.current += 1;
		setDragIndex(null);
	};

	useEffect(() => {
		const controls = animate(presence, barActive ? 1 : 0, {
			duration: reduced ? 0 : 0.6,
			ease: [0.22, 1, 0.36, 1]
		});
		return () => controls.stop();
	}, [barActive, presence, reduced]);

	useEffect(() => {
		if (!barActive) setOpen(false);
	}, [barActive]);

	// The glass fades in with the first section and out when the page leaves them; moving between
	// sections keeps it lit, so the slider still only travels. It stays mounted a beat longer than
	// `active` so the fade-out has somewhere to play.
	useEffect(() => {
		if (active !== '') {
			setPill((prev) =>
				prev.section === active
					? { ...prev, shown: true }
					: { section: active, shown: true, fresh: prev.section === '' }
			);
			return;
		}

		setPill((prev) => (prev.section === '' ? prev : { ...prev, shown: false }));
		const timer = window.setTimeout(() => {
			setPill((prev) =>
				prev.shown || prev.section === '' ? prev : { section: '', shown: false, fresh: false }
			);
		}, PILL_FADE);
		return () => window.clearTimeout(timer);
	}, [active]);

	useEffect(() => {
		let raf = 0;
		const update = () => {
			raf = 0;

			setBarActive(window.scrollY > COMPACT_AT);

			const marker = window.scrollY + 140;
			let current = '';
			for (const id of sectionIds) {
				const el = document.getElementById(id);
				if (!el) continue;
				const top = el.getBoundingClientRect().top + window.scrollY;
				if (top <= marker) current = id;
			}
			const atBottom =
				window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 16;
			if (atBottom) current = 'join';

			scrollActive.current = current;

			// A click moves the slider right away. While the page glides to the
			// clicked section, scroll keeps reporting the section it is passing
			// through, so stay on the click until the scroll catches up.
			if (pinned.current !== null) {
				if (pinned.current !== current) return;
				unpin();
			}
			setActive(current);
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			if (raf) cancelAnimationFrame(raf);
			unpin();
		};
	}, [unpin]);

	// Scrolling by hand overrides a click in flight: let scroll position win again.
	useEffect(() => {
		const release = () => {
			if (pinned.current !== null) unpin();
		};
		const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];
		const onKey = (event: KeyboardEvent) => {
			if (keys.includes(event.key)) release();
		};
		window.addEventListener('wheel', release, { passive: true });
		window.addEventListener('pointerdown', release, { passive: true });
		window.addEventListener('keydown', onKey);
		return () => {
			window.removeEventListener('wheel', release);
			window.removeEventListener('pointerdown', release);
			window.removeEventListener('keydown', onKey);
			unpin();
		};
	}, [unpin]);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== 'Escape') return;
			setOpen(false);
			cancelPillDrag();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, []);

	// The capsule is gone at the top of the page; a held pill goes back to its item with it.
	useEffect(() => {
		if (!barActive) cancelPillDrag();
	}, [barActive]);

	// A drag's item boxes belong to the layout it began in, and a pointer lost to another window
	// never sends its release.
	useEffect(() => {
		const cancel = () => cancelPillDrag();
		window.addEventListener('resize', cancel);
		window.addEventListener('blur', cancel);
		return () => {
			window.removeEventListener('resize', cancel);
			window.removeEventListener('blur', cancel);
		};
	}, []);

	return (
		<header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
			<motion.div
				layout
				transition={morph}
				className={[
					'relative mx-auto',
					barActive ? 'w-fit max-w-[calc(100vw-1.5rem)]' : 'w-full max-w-[1400px]'
				].join(' ')}
			>
				<motion.span
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 rounded-full bg-[rgb(9_14_20/0.55)]"
					initial={{ opacity: 0 }}
					animate={{ opacity: barActive ? 1 : 0 }}
					transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
				/>
				<motion.nav
					aria-label="主导航"
					style={glass.style}
					{...glass.handlers}
					className="relative flex w-full items-center justify-between rounded-full border p-1.5"
				>
					<motion.span
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 rounded-full"
						style={{ opacity: presence }}
					>
						<GlassSheen sheen={glass.sheen} />
					</motion.span>

					<motion.a
						layout
						transition={morph}
						href="#top"
						className="flex shrink-0 items-center gap-2 pl-2 pr-1"
					>
						<img src="/seatide.svg" alt="" width={24} height={24} className="h-6 w-6" />
						<span className="text-[14px] font-semibold tracking-tight text-white">SEATiDE</span>
					</motion.a>

					<motion.span
						layout
						transition={morph}
						aria-hidden="true"
						className={[
							'mx-1 hidden h-5 w-px bg-white/12 transition-opacity duration-300 md:block',
							barActive ? 'opacity-100' : 'opacity-0'
						].join(' ')}
					/>

					<motion.div
						ref={listRef}
						layout
						transition={morph}
						inert={!barActive || undefined}
						aria-hidden={!barActive || undefined}
						className={[
							'relative hidden items-center gap-0.5 transition-opacity duration-300 md:flex',
							barActive ? 'opacity-100' : 'pointer-events-none opacity-0',
							dragIndex !== null ? 'select-none' : ''
						].join(' ')}
					>
						{dragIndex !== null ? (
							<motion.span
								aria-hidden="true"
								style={{
									x: dragX,
									width: dragWidth,
									top: dragTop,
									height: dragHeight,
									scale: dragScale
								}}
								className={DRAGGED_PILL}
							/>
						) : null}
						{navLinks.map((link, index) => {
							const id = link.href.slice(1);
							const isActive = active === id;
							// While the pill is held, the item it is over takes the light instead.
							const lit = dragIndex !== null ? dragIndex === index : isActive;
							const holding = dragIndex === null && barActive && pill.section === id;
							return (
								<a
									key={link.href}
									ref={(el) => {
										itemRefs.current[index] = el;
									}}
									href={link.href}
									// Links are natively draggable; a native link drag would cancel the pointer
									// stream that moves the pill.
									draggable={false}
									onPointerDown={(event) => startPillDrag(event, index)}
									onPointerMove={movePillDrag}
									onPointerUp={endPillDrag}
									onPointerCancel={(event) => cancelPillDrag(event.pointerId)}
									onLostPointerCapture={(event) => cancelPillDrag(event.pointerId)}
									onClick={(event) => {
										if (suppressClick.current) {
											event.preventDefault();
											return;
										}
										selectSection(id);
									}}
									aria-current={isActive ? 'true' : undefined}
									className={[
										'relative flex items-center rounded-full px-3 py-2 text-[13.5px] font-medium tap-scale',
										lit ? 'text-white' : 'text-white/65',
										dragIndex !== null
											? 'cursor-grabbing'
											: holding
												? 'cursor-grab active:cursor-grabbing touch-pan-y'
												: '',
										dragIndex === null && !lit ? 'hover:bg-white/5 hover:text-white' : ''
									].join(' ')}
								>
									{holding ? (
										<motion.span
											layoutId="nav-active"
											initial={pill.fresh ? { opacity: 0 } : false}
											animate={{ opacity: pill.shown ? 1 : 0 }}
											transition={pillTransition}
											className={ACTIVE_PILL}
											aria-hidden="true"
										/>
									) : null}
									<span className="relative z-10">{link.label}</span>
								</a>
							);
						})}
					</motion.div>

					<motion.a
						layout
						transition={morph}
						href="#join"
						onClick={() => selectSection('join')}
						aria-current={active === 'join' ? 'true' : undefined}
						className="tap-scale relative ml-1 inline-flex shrink-0 items-center justify-center rounded-full bg-white px-3.5 py-2 text-[13px] font-medium text-[#14161b] shadow-[0_2px_10px_-4px_rgb(0_0_0/0.45)] hover:scale-[1.03]"
					>
						{barActive && pill.section === 'join' ? (
							<motion.span
								layoutId="nav-active"
								initial={pill.fresh ? { opacity: 0 } : false}
								animate={{ opacity: pill.shown ? 1 : 0 }}
								transition={pillTransition}
								className={JOIN_PILL}
								aria-hidden="true"
							/>
						) : null}
						<span className="relative z-10">加入</span>
					</motion.a>

					{barActive ? (
						<motion.button
							layout
							transition={morph}
							type="button"
							className="tap-scale ml-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10 hover:scale-[1.03] md:hidden"
							aria-label={open ? '关闭菜单' : '打开菜单'}
							aria-expanded={open}
							aria-controls="mobile-nav"
							onClick={() => setOpen((value) => !value)}
						>
							{open ? (
								<Close width={18} height={18} shapeRendering="crispEdges" />
							) : (
								<Menu width={18} height={18} shapeRendering="crispEdges" />
							)}
						</motion.button>
					) : null}
				</motion.nav>
			</motion.div>

			{open && barActive && (
				<div className="relative mx-auto mt-2 w-[min(22rem,calc(100vw-1.5rem))] md:hidden">
					<span
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 rounded-[1.6rem] bg-[rgb(9_14_20/0.62)]"
					/>
					<Glass
						id="mobile-nav"
						interactive={false}
						tone={0.12}
						blur={20}
						className="relative w-full overflow-hidden rounded-[1.6rem] p-1.5"
					>
						<div className="flex flex-col">
							{navLinks.map((link) => {
								const isActive = active === link.href.slice(1);
								return (
									<a
										key={link.href}
										href={link.href}
										aria-current={isActive ? 'true' : undefined}
										onClick={() => {
											selectSection(link.href.slice(1));
											setOpen(false);
										}}
										className={[
											'rounded-[1.1rem] px-4 py-3 text-[15px] tap-scale hover:scale-[1.01]',
											isActive
												? 'bg-white/10 text-white'
												: 'text-white/65 hover:bg-white/5 hover:text-white'
										].join(' ')}
									>
										{link.label}
									</a>
								);
							})}
						</div>
					</Glass>
				</div>
			)}
		</header>
	);
}