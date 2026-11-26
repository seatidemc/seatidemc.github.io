import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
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

const PILL_GLASS =
	'pointer-events-none absolute inset-0 rounded-full border border-white/15 bg-[linear-gradient(180deg,rgb(255_255_255/0.22),rgb(255_255_255/0.1))]';

/** Glass the active nav item carries, moving between items as the section changes. */
const ACTIVE_PILL = `${PILL_GLASS} shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_10px_-4px_rgb(0_0_0/0.45)]`;

/** The same glass over the white join button. White light disappears on white, so this layer is a
 *  smoked lens instead: a tint deep enough to read, a gloss across the upper left, a lit rim and a
 *  hairline edge. The button stays the brightest note in the bar, with the glass visibly on it. */
const JOIN_PILL =
	'pointer-events-none absolute inset-0 rounded-full border border-[rgb(9_14_20/0.12)] bg-[linear-gradient(135deg,rgb(255_255_255/0.65)_0%,rgb(255_255_255/0)_45%),linear-gradient(180deg,rgb(9_14_20/0.13),rgb(9_14_20/0.22))] shadow-[inset_0_1px_0_rgb(255_255_255/0.95),inset_0_0_0_1px_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(255_255_255/0.3),inset_0_0_16px_-2px_rgb(255_255_255/0.4),0_1px_3px_rgb(9_14_20/0.16)]';

export function Nav() {
	const [barActive, setBarActive] = useState(false);
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState('');

	/** Where the glass sits, whether it is lit, and whether this mount should fade in. */
	const [pill, setPill] = useState({ section: '', shown: false, fresh: false });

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
			if (event.key === 'Escape') setOpen(false);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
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
						layout
						transition={morph}
						inert={!barActive || undefined}
						aria-hidden={!barActive || undefined}
						className={[
							'hidden items-center gap-0.5 transition-opacity duration-300 md:flex',
							barActive ? 'opacity-100' : 'pointer-events-none opacity-0'
						].join(' ')}
					>
						{navLinks.map((link) => {
							const isActive = active === link.href.slice(1);
							return (
								<a
									key={link.href}
									href={link.href}
									onClick={() => selectSection(link.href.slice(1))}
									aria-current={isActive ? 'true' : undefined}
									className={[
										'relative flex items-center rounded-full px-3 py-2 text-[13.5px] font-medium transition-colors duration-300',
										isActive
											? 'text-white'
											: 'text-white/65 hover:bg-white/5 hover:text-white'
									].join(' ')}
								>
									{pill.section === link.href.slice(1) ? (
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
							{open ? <X size={18} /> : <Menu size={18} />}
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