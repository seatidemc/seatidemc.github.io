import { useEffect } from 'react';
import { animate, motion, useIsPresent, useMotionValue, useReducedMotion } from 'motion/react';
import { Glass } from '@/components/ui/Glass';
import { navLinks } from '@/content/home';
import { MOBILE_MENU, MOBILE_MENU_FADE } from './config';

type MobileMenuProps = {
	/** Section the nav currently reports. */
	active: string;
	onSelect: (id: string) => void;
	onClose: () => void;
};

/** The condensed bar's menu below `md`; each row selects its section and closes the panel. */
export function MobileMenu({ active, onSelect, onClose }: MobileMenuProps) {
	const reduced = useReducedMotion();
	const transition = reduced ? { duration: 0 } : MOBILE_MENU;
	const fade = reduced ? { duration: 0 } : MOBILE_MENU_FADE;
	// The glass cannot fade with element opacity: any opacity below 1 forms a backdrop root and
	// switches its `backdrop-filter` off outright. Ramp the surface itself (tint, rims, blur) down
	// on the way out so the blurred backdrop dissolves instead of vanishing in one frame.
	const presence = useMotionValue(1);
	const isPresent = useIsPresent();

	useEffect(() => {
		const controls = animate(presence, isPresent ? 1 : 0, isPresent ? transition : fade);
		return () => controls.stop();
	}, [isPresent, presence, transition, fade]);

	return (
		<motion.div
			// Drops from under the bar, scaling up from the top edge; the exit retreats the same way
			// so the panel feels hinged to the trigger.
			// Opacity deliberately stays off this tree: any ancestor below 1 becomes a backdrop root
			// and kills the glass's `backdrop-filter` until the fade settles, making the blur snap
			// on at the end. The tint layers and rows fade instead, around the static glass.
			initial={reduced ? false : { y: -10, scale: 0.96 }}
			animate={{ y: 0, scale: 1 }}
			exit={{ y: -8, scale: 0.97 }}
			transition={transition}
			style={{ transformOrigin: 'top center' }}
			className="relative mx-auto mt-2 w-[min(22rem,calc(100vw-1.5rem))] md:hidden"
		>
			<motion.span
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 rounded-[1.6rem] bg-[rgb(9_14_20/0.62)]"
				initial={reduced ? false : { opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0, transition: fade }}
				transition={transition}
			/>
			<Glass
				id="mobile-nav"
				interactive={false}
				tone={0.12}
				blur={20}
				presence={presence}
				className="relative w-full overflow-hidden rounded-[1.6rem] p-1.5"
			>
				<motion.div
					className="flex flex-col"
					initial={reduced ? false : { opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0, transition: fade }}
					transition={transition}
				>
					{navLinks.map((link) => {
						const id = link.href.slice(1);
						const isActive = active === id;
						return (
							<a
								key={link.href}
								href={link.href}
								aria-current={isActive ? 'true' : undefined}
								onClick={() => {
									onSelect(id);
									onClose();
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
				</motion.div>
			</Glass>
		</motion.div>
	);
}
