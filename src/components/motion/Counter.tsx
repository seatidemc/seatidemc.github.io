import { useEffect, useState } from 'react';
import { useInView } from './useInView';

type CounterProps = {
	from?: number;
	to: number;
	duration?: number;
	format?: (value: number) => string;
	className?: string;
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Counts from `from` to `to` once it enters the viewport. */
export function Counter({ from = 0, to, duration = 1300, format, className }: CounterProps) {
	const { ref, inView } = useInView<HTMLSpanElement>();
	const [value, setValue] = useState(from);

	useEffect(() => {
		if (!inView) return;

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce) {
			setValue(to);
			return;
		}

		let frame = 0;
		let start: number | null = null;

		const tick = (now: number) => {
			if (start === null) start = now;
			const progress = Math.min(1, (now - start) / duration);
			setValue(Math.round(from + (to - from) * easeOutCubic(progress)));
			if (progress < 1) frame = requestAnimationFrame(tick);
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [inView, from, to, duration]);

	return (
		<span ref={ref} className={className}>
			{format ? format(value) : value}
		</span>
	);
}