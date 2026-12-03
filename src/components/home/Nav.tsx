import { useEffect, useState } from 'react';
import { Close, Menu } from 'pixelarticons/react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { GlassSheen, useGlassHover } from '@/components/glassHover';
import { navLinks } from '@/content/home';
import { MobileMenu } from './nav/MobileMenu';
import { RollingLabel } from './nav/RollingLabel';
import { useActiveSection } from './nav/useActiveSection';
import { usePillDrag } from './nav/usePillDrag';
import {
	ACTIVE_PILL,
	EASE_SOFT,
	HELD_PILL,
	HELD_SURFACE,
	JOIN_INDEX,
	JOIN_LINK,
	JOIN_PILL,
	MORPH,
	PILL_FADE_TRANSITION,
	PILL_SURFACE,
	SLIDER_SPRING
} from './nav/config';

export function Nav() {
	const { barActive, active, pill, setPill, selectSection } = useActiveSection();
	const [open, setOpen] = useState(false);
	// Below `md` the link list is hidden, so the condensed bar names the section it is on instead.
	// 加入 needs no entry: the white button already carries it.
	const activeIndex = navLinks.findIndex((link) => link.href === `#${active}`);
	const activeLabel = activeIndex >= 0 ? navLinks[activeIndex].label : undefined;

	const reduced = useReducedMotion();
	const presence = useMotionValue(0);
	// The bar answers the pointer with light but never grows or lifts: zero growth and lift keep
	// the capsule planted, so only its tint, rims and specular sheen react.
	const glass = useGlassHover({ presence, tone: 0.12, blur: 20, lift: 0, growth: 0 });
	const morph = reduced ? { duration: 0 } : MORPH;
	const slider = reduced ? { duration: 0 } : SLIDER_SPRING;
	const pillTransition = reduced ? { duration: 0 } : { ...slider, opacity: PILL_FADE_TRANSITION };

	/** A drag settles the glass and the section in the same commit, so the handoff has no gap. */
	const onSelect = (id: string) => {
		setPill({ section: id, shown: true, fresh: false });
		selectSection(id);
	};

	const {
		navRef,
		listRef,
		itemRefs,
		joinRef,
		dragIndex,
		dragX,
		dragWidth,
		dragTop,
		dragHeight,
		dragScale,
		suppressClick,
		cancelPillDrag,
		handlers
	} = usePillDrag({ barActive, pillSection: pill.section, reduced, onSelect });

	/** 加入 carries its glass until the pill is held, which then carries it instead. */
	const holdingJoin = barActive && pill.section === 'join' && dragIndex === null;

	useEffect(() => {
		const controls = animate(presence, barActive ? 1 : 0, {
			duration: reduced ? 0 : 0.6,
			ease: EASE_SOFT
		});
		return () => controls.stop();
	}, [barActive, presence, reduced]);

	useEffect(() => {
		if (!barActive) setOpen(false);
	}, [barActive]);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== 'Escape') return;
			setOpen(false);
			cancelPillDrag();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [cancelPillDrag]);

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
					transition={{ duration: reduced ? 0 : 0.5, ease: EASE_SOFT }}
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
							<span className={`${HELD_SURFACE} ${PILL_SURFACE}`} />
						</motion.span>
					) : null}

					{/* Menu trigger and logo travel as one group, so `justify-between` spends the row's
					    slack after the brand rather than between the trigger and it. */}
					<motion.div layout transition={morph} className="flex shrink-0 items-center gap-0.5">
						{barActive ? (
							<motion.button
								layout
								transition={morph}
								type="button"
								className="tap-scale inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10 hover:scale-[1.03] md:hidden"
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

						<motion.a
							layout
							transition={morph}
							href="#top"
							className="flex shrink-0 items-center gap-2 pl-0.5 pr-1 md:pl-2"
						>
							<img src="/seatide.svg" alt="" width={24} height={24} className="h-6 w-6" />
							<span className="text-[14px] font-semibold tracking-tight text-white">SEATiDE</span>
						</motion.a>
					</motion.div>

					{activeLabel ? (
						<motion.span
							layout
							transition={morph}
							className="relative ml-2.5 mr-1.5 min-w-0 md:hidden"
						>
							<span aria-hidden="true" className={ACTIVE_PILL} />
							<span className="relative z-10 block px-3.5 py-2 text-[13px] font-medium text-white">
								<RollingLabel label={activeLabel} index={activeIndex} />
							</span>
						</motion.span>
					) : null}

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
									{...handlers(index)}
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
						{...handlers(JOIN_INDEX)}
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
				</motion.nav>
			</motion.div>

			<AnimatePresence>
				{open && barActive ? (
					<MobileMenu active={active} onSelect={selectSection} onClose={() => setOpen(false)} />
				) : null}
			</AnimatePresence>
		</header>
	);
}