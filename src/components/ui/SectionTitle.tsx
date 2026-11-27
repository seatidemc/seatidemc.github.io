import { useEffect, useRef, useState } from 'react';
import type { ComponentType, CSSProperties, SVGProps } from 'react';
import { useReducedMotion } from 'motion/react';
import { useInView } from '@/components/motion/useInView';

/** Milliseconds between the characters as a title types itself out. */
const TYPE_STEP = 45;

/** How opaque the icon's settled glow is, as a fraction of its end colour. */
const GLOW_ALPHA = 0.65;

/**
 * The end colour softened for the icon's glow. Engines only tween a drop-shadow's colour when it
 * is written in legacy sRGB (hex or rgb()); a modern colour function like color-mix() inside an
 * animated filter is resolved to a broken legacy colour, and the halo paints near-black. So the
 * glow colour is premixed here and passed to CSS as a plain hex or rgba() value.
 */
function glowColor(color: string, alpha = GLOW_ALPHA): string {
	const value = color.trim();
	const hex = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value);
	if (hex) {
		let digits = hex[1];
		if (digits.length <= 4) digits = [...digits].map((digit) => digit + digit).join('');
		if (digits.length === 8) digits = digits.slice(0, 6);
		const a = Math.round(alpha * 255)
			.toString(16)
			.padStart(2, '0');
		return `#${digits}${a}`;
	}
	const fn = /^rgba?\(([^)]+)\)$/i.exec(value);
	if (fn) {
		const channels = fn[1].split(/[\s,/]+/).filter(Boolean);
		if (channels.length >= 3) return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`;
	}
	return `rgba(255, 255, 255, ${alpha})`;
}

export type SectionTitleAlign = 'left' | 'center' | 'right';

const ALIGN: Record<SectionTitleAlign, string> = {
	left: 'text-left',
	center: 'text-center',
	right: 'text-right'
};

type TitleIconProps = {
	Icon: ComponentType<SVGProps<SVGSVGElement>>;
	/** Colour the icon settles on once typing completes. */
	endColor?: string;
	typed: boolean;
	className: string;
};

/**
 * The icon holds its plain pulse while the title types, then settles on its own colour and blooms
 * a soft glow of that colour. It rides just past the typed characters rather than sitting in the
 * layout copy, so the heading never reflows while typing.
 */
function TitleIcon({ Icon, endColor, typed, className }: TitleIconProps) {
	return (
		<Icon
			shapeRendering="crispEdges"
			style={
				typed && endColor
					? ({
							color: endColor,
							'--title-icon-end': endColor,
							'--title-icon-glow': glowColor(endColor)
						} as CSSProperties)
					: undefined
			}
			className={[
				'inline-block size-[0.95em] translate-y-[0.12em] align-baseline',
				className,
				typed ? 'title-icon-end text-ink-faint' : 'title-icon-pulse text-ink-faint'
			].join(' ')}
		/>
	);
}

type SectionTitleProps = {
	/** The title's plain text; it is typed out once the title scrolls into view. */
	children: string;
	align?: SectionTitleAlign;
	className?: string;
	/** An icon that trails the title, riding just past the last typed character. */
	icon?: ComponentType<SVGProps<SVGSVGElement>>;
	/** Colour the trailing icon settles on once typing completes. */
	iconEndColor?: string;
	/** An icon that leads the title, sitting just before the first typed character. */
	prefixIcon?: ComponentType<SVGProps<SVGSVGElement>>;
	/** Colour the leading icon settles on once typing completes. */
	prefixIconEndColor?: string;
	/** Milliseconds to wait after the title enters view before typing starts. */
	delay?: number;
	/**
	 * Scrub for a reverse-typing exit: 0 keeps the title whole, 1 has typed it all away. The parent
	 * drives it (for the story section, from scroll), so the exit follows the gesture and rewinds
	 * if the page is scrolled back. It only takes effect once the title has finished typing.
	 */
	exitProgress?: number;
	/** Called once the title has finished typing (immediately for reduced-motion users). */
	onDone?: () => void;
};

/**
 * A section heading with a plain typewriter reveal. The full text is always present for layout and
 * assistive technology; only the visible copy fills in, so the heading never reflows while typing.
 * Reduced-motion users get it whole at once.
 */
export function SectionTitle({
	children,
	align = 'left',
	className,
	icon: Icon,
	iconEndColor,
	prefixIcon: PrefixIcon,
	prefixIconEndColor,
	delay = 0,
	exitProgress,
	onDone
}: SectionTitleProps) {
	const reduced = useReducedMotion();
	const { ref, inView } = useInView<HTMLHeadingElement>();
	const [count, setCount] = useState(0);
	const doneRef = useRef(false);

	useEffect(() => {
		if (reduced) {
			setCount(children.length);
			return;
		}
		if (!inView) return;

		setCount(0);
		let typed = 0;
		let interval = 0;
		const start = window.setTimeout(() => {
			interval = window.setInterval(() => {
				typed += 1;
				setCount(typed);
				if (typed >= children.length) window.clearInterval(interval);
			}, TYPE_STEP);
		}, delay);
		return () => {
			window.clearTimeout(start);
			window.clearInterval(interval);
		};
	}, [children, inView, reduced, delay]);

	useEffect(() => {
		if (!onDone || doneRef.current) return;
		if (count < children.length) return;
		doneRef.current = true;
		onDone();
	}, [count, children.length, onDone]);

	/** The icon holds its plain pulse while the title types, then settles on its own colour and glows. */
	const typed = count >= children.length;

	/**
	 * While a scrub is supplied the exit types back from the end of the line, one whole character
	 * at a time. It waits for the typewriter to finish, so the title is never eaten mid-reveal.
	 */
	const exit = Math.min(Math.max(exitProgress ?? 0, 0), 1);
	const shown =
		typed && exitProgress !== undefined
			? Math.max(0, children.length - Math.ceil(exit * children.length))
			: count;

	return (
		<h2
			ref={ref}
			className={[
				// Pixel bitmaps scale cleanly only at whole multiples of 16px: 32px on phones, 64px up.
				'font-minecraft-sc relative text-[2rem] leading-[1.1] text-ink sm:text-[4rem]',
				ALIGN[align],
				className
			]
				.filter(Boolean)
				.join(' ')}
		>
			<span className="sr-only">{children}</span>
			<span className="invisible" aria-hidden="true">
				{children}
			</span>
			<span className="absolute inset-0" aria-hidden="true">
				{PrefixIcon && shown > 0 ? (
					<TitleIcon
						Icon={PrefixIcon}
						endColor={prefixIconEndColor}
						typed={typed}
						className="mr-[0.25em]"
					/>
				) : null}
				{children.slice(0, shown)}
				{Icon && shown > 0 ? (
					<TitleIcon
						Icon={Icon}
						endColor={iconEndColor}
						typed={typed}
						className="ml-[0.25em]"
					/>
				) : null}
			</span>
		</h2>
	);
}