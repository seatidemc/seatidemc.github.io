import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Close, Menu } from 'pixelarticons/react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { GlassSheen, useGlassHover } from '@/components/glassHover';
import { Glass } from '@/components/ui/Glass';
import { navLinks } from '@/content/home';

/** The white join button: the slider's last stop, drawn beside the section links rather than in the list. */
const JOIN_LINK = { label: '加入', href: '#join' };

/** Every item the slider may rest on, in bar order: the section links, then 加入. */
const navItems = [...navLinks, JOIN_LINK];

/** Position of 加入 among the slider's targets. */
const JOIN_INDEX = navLinks.length;

const sectionIds = navItems.map((link) => link.href.slice(1));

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

/** The 加入 glass: white light disappears on white, so this layer is a smoked lens instead. A
 *  tint deep enough to read, a gloss across the upper left, a lit rim and a hairline edge. The
 *  button stays the brightest note in the bar, with the glass visibly on it. */
const JOIN_SURFACE =
	'rounded-full border border-[rgb(9_14_20/0.12)] bg-[linear-gradient(135deg,rgb(255_255_255/0.65)_0%,rgb(255_255_255/0)_45%),linear-gradient(180deg,rgb(9_14_20/0.13),rgb(9_14_20/0.22))] shadow-[inset_0_1px_0_rgb(255_255_255/0.95),inset_0_0_0_1px_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(255_255_255/0.3),inset_0_0_16px_-2px_rgb(255_255_255/0.4),0_1px_3px_rgb(9_14_20/0.16)]';

/** Glass the active nav item carries, moving between items as the section changes. */
const ACTIVE_PILL = `pointer-events-none absolute inset-0 ${PILL_SURFACE}`;

/** The same glass over the white join button. */
const JOIN_PILL = `pointer-events-none absolute inset-0 ${JOIN_SURFACE}`;

/** A pill being dragged: laid out in the bar's own coordinates, above the join face. */
const HELD_PILL = 'pointer-events-none absolute left-0 top-0 z-[1]';

/** The two surfaces of a held pill; it crossfades between them over 加入's white face. */
const HELD_SURFACE = 'absolute inset-0';

/** One nav item's box, in the bar's layout pixels. */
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
	/** Left edge of the first item and right edge of the last, in the bar's layout space. */
	left: number;
	right: number;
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
	/** 加入 sits beside the list; the held pill measures it too, so it can travel there. */
	const joinRef = useRef<HTMLAnchorElement | null>(null);
	/** The bar itself: the held pill is laid out in its space and passes over every item. */
	const navRef = useRef<HTMLElement | null>(null);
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
	/** 加入's box for the current drag, so the held glass can tell when it is on the white face. */
	const dragJoinLeft = useMotionValue(Number.POSITIVE_INFINITY);
	const dragJoinWidth = useMotionValue(1);
	/** Share of the held pill lying over 加入's white face; its glass swaps as it crosses. */
	const dragJoinMix = useTransform<number, number>(
		[dragX, dragWidth, dragJoinLeft, dragJoinWidth],
		([x, width, left, joinWidth]) =>
			Math.min(Math.max((x + width - left) / joinWidth, 0), 1)
	);
	const dragGlassFade = useTransform(dragJoinMix, (value) => 1 - value);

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

	/** 加入 carries its glass until the pill is held, which then carries it instead. */
	const holdingJoin = barActive && pill.section === 'join' && dragIndex === null;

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

	/** Record 加入's box for the drag about to run, in the bar's layout space. */
	const setJoinBox = (items: ItemBox[]) => {
		const join = items[JOIN_INDEX];
		dragJoinLeft.set(join ? join.left : Number.POSITIVE_INFINITY);
		dragJoinWidth.set(join ? join.width : 1);
	};

	/** A press on the lit item holds its pill, ready to be dragged across the others. */
	const startPillDrag = (event: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
		// A new press starts a new interaction; only the click a drag leaves behind is blocked.
		suppressClick.current = false;
		if (!barActive || dragRef.current) return;
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		if (pill.section !== navItems[index].href.slice(1)) return;
		const list = listRef.current;
		// The links are only laid out once the bar condenses; narrower than that there is no slider.
		if (!list || !list.offsetWidth) return;

		// A press before the last release finished snapping takes the pill back from the snap.
		dragEpoch.current += 1;
		if (settleRef.current) {
			settleRef.current();
			settleRef.current = null;
			dragScale.set(1);
			setDragIndex(null);
		}

		// Layout pixels, not screen boxes: the item under the press may be mid-scale, and the pill
		// should leave at its resting size. Boxes are measured in the bar's own space, so the pill can
		// travel from the first link all the way onto 加入 without passing a boundary.
		const nav = navRef.current;
		if (!nav) return;
		const baseLeft = list.offsetLeft;
		const baseTop = list.offsetTop;
		const items = itemRefs.current.map((el) => ({
			left: baseLeft + (el?.offsetLeft ?? 0),
			width: el?.offsetWidth ?? 0,
			top: baseTop + (el?.offsetTop ?? 0),
			height: el?.offsetHeight ?? 0
		}));
		// 加入 sits beside the list rather than in it; it is already measured against the bar.
		const join = joinRef.current;
		if (join) {
			items.push({
				left: join.offsetLeft,
				width: join.offsetWidth,
				top: join.offsetTop,
				height: join.offsetHeight
			});
		}
		// A press that resolves to no measured item has nothing to hold.
		if (!items[index]) return;
		const navLeft = nav.getBoundingClientRect().left + nav.clientLeft;
		dragRef.current = {
			pointerId: event.pointerId,
			startX: event.clientX,
			grab: event.clientX - (navLeft + items[index].left),
			moved: false,
			index,
			items,
			left: Math.min(...items.map((item) => item.left)),
			right: Math.max(...items.map((item) => item.left + item.width))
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
			setJoinBox(drag.items);
			setDragIndex(drag.index);
			// The item is held at its press scale; the pill leaves at that size and settles open.
			if (!reduced) {
				dragScale.set(0.96);
				animate(dragScale, 1, { duration: 0.16, ease: [0.22, 1, 0.36, 1] });
			}
		}

		const nav = navRef.current;
		if (!nav) return;
		const localX = event.clientX - (nav.getBoundingClientRect().left + nav.clientLeft);
		dragX.set(
			Math.min(
				Math.max(localX - drag.grab, drag.left),
				Math.max(drag.left, drag.right - dragWidth.get())
			)
		);

		const index = nearestItem(localX, drag.items);
		if (index !== drag.index) {
			drag.index = index;
			const target = drag.items[index];
			const reshape = reduced ? { duration: 0 } : DRAG_WIDTH;
			animate(dragWidth, target.width, reshape);
			// 加入 sits at a slightly different height than the links; follow it as well.
			animate(dragTop, target.top, reshape);
			animate(dragHeight, target.height, reshape);
			setDragIndex(index);
		}
	};

	/** Sit the pill on the item it was released over, then go there. */
	const finishPillDrag = (index: number, epoch: number) => {
		// A fresh drag or a cancel took over before the snap landed.
		if (dragRef.current || epoch !== dragEpoch.current) return;
		const id = navItems[index].href.slice(1);
		setDragIndex(null);
		// Move the glass in the same commit the dragged pill leaves, so the handoff has no gap.
		setPill({ section: id, shown: true, fresh: false });
		selectSection(id);
		document.getElementById(id)?.scrollIntoView({
			behavior: reduced ? 'auto' : 'smooth',
			block: 'start'
		});
		const { href } = navItems[index];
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
		const item = drag.items[index];
		if (reduced) {
			finishPillDrag(index, epoch);
			return;
		}
		const snapX = animate(dragX, item.left, DRAG_SNAP);
		const snapWidth = animate(dragWidth, item.width, DRAG_SNAP);
		const snapTop = animate(dragTop, item.top, DRAG_SNAP);
		const snapHeight = animate(dragHeight, item.height, DRAG_SNAP);
		settleRef.current = () => {
			snapX.stop();
			snapWidth.stop();
			snapTop.stop();
			snapHeight.stop();
		};
		void Promise.all([snapX, snapWidth, snapTop, snapHeight]).then(() => {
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
					ref={navRef}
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

					{/* The held pill lives on the bar itself, not in the list, so it can travel the whole
					    row: above 加入's white face, under every item's label. */}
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
							className={HELD_PILL}
						>
							{/* The glass swaps as the pill crosses onto 加入: white light would vanish on white. */}
							<motion.span
								style={{ opacity: dragGlassFade }}
								className={`${HELD_SURFACE} ${PILL_SURFACE}`}
							/>
							<motion.span
								style={{ opacity: dragJoinMix }}
								className={`${HELD_SURFACE} ${JOIN_SURFACE}`}
							/>
						</motion.span>
					) : null}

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
							// Its own layer above the held pill, so labels always read over the glass.
							'relative z-[2] hidden items-center gap-0.5 transition-opacity duration-300 md:flex',
							barActive ? 'opacity-100' : 'pointer-events-none opacity-0',
							dragIndex !== null ? 'select-none' : ''
						].join(' ')}
					>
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
						ref={joinRef}
						href={JOIN_LINK.href}
						// The white button is the slider's last stop, so it holds and drags like a link.
						draggable={false}
						onPointerDown={(event) => startPillDrag(event, JOIN_INDEX)}
						onPointerMove={movePillDrag}
						onPointerUp={endPillDrag}
						onPointerCancel={(event) => cancelPillDrag(event.pointerId)}
						onLostPointerCapture={(event) => cancelPillDrag(event.pointerId)}
						onClick={(event) => {
							if (suppressClick.current) {
								event.preventDefault();
								return;
							}
							selectSection('join');
						}}
						aria-current={active === 'join' ? 'true' : undefined}
						className={[
							'tap-scale relative ml-1 inline-flex shrink-0 items-center justify-center rounded-full bg-white px-3.5 py-2 text-[13px] font-medium text-[#14161b] shadow-[0_2px_10px_-4px_rgb(0_0_0/0.45)]',
							dragIndex !== null
								? 'cursor-grabbing'
								: holdingJoin
									? 'cursor-grab active:cursor-grabbing touch-pan-y'
									// No hover scale while the pill is held: the transform would lift the
									// button and its label out of the layer the pill passes under.
									: 'hover:scale-[1.03]'
						].join(' ')}
					>
						{holdingJoin ? (
							<motion.span
								layoutId="nav-active"
								initial={pill.fresh ? { opacity: 0 } : false}
								animate={{ opacity: pill.shown ? 1 : 0 }}
								transition={pillTransition}
								className={JOIN_PILL}
								aria-hidden="true"
							/>
						) : null}
						<span className="relative z-10">{JOIN_LINK.label}</span>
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