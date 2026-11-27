import { useEffect, useRef, useState } from 'react';
import type { ComponentType, CSSProperties, SVGProps } from 'react';
import { useReducedMotion } from 'motion/react';
import { useInView } from '@/components/motion/useInView';

/** Milliseconds between the characters as a title types itself out. */
const TYPE_STEP = 45;

export type SectionTitleAlign = 'left' | 'center' | 'right';

const ALIGN: Record<SectionTitleAlign, string> = {
	left: 'text-left',
	center: 'text-center',
	right: 'text-right'
};

type SectionTitleProps = {
	/** The title's plain text; it is typed out once the title scrolls into view. */
	children: string;
	align?: SectionTitleAlign;
	className?: string;
	/** An icon that trails the title, riding just past the last typed character. */
	icon?: ComponentType<SVGProps<SVGSVGElement>>;
	/** Colour the trailing icon settles on once typing completes. */
	iconEndColor?: string;
	/** Milliseconds to wait after the title enters view before typing starts. */
	delay?: number;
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
	delay = 0,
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

	/** The icon holds its plain pulse while the title types, then settles on its own colour. */
	const typed = count >= children.length;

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
				{children.slice(0, count)}
				{Icon ? (
					<Icon
						shapeRendering="crispEdges"
						style={
							typed && iconEndColor
								? ({
										color: iconEndColor,
										'--title-icon-end': iconEndColor
									} as CSSProperties)
								: undefined
						}
						className={[
							'ml-[0.25em] inline-block size-[0.95em] translate-y-[0.12em] align-baseline',
							typed ? 'title-icon-end text-ink-faint' : 'title-icon-pulse text-ink-faint'
						].join(' ')}
					/>
				) : null}
			</span>
		</h2>
	);
}