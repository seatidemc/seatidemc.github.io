import type { ElementType, PointerEvent, ReactNode } from 'react';
import { useRef } from 'react';

type GlassProps = {
	as?: ElementType;
	tone?: 'light' | 'deep';
	interactive?: boolean;
	className?: string;
	children?: ReactNode;
	id?: string;
	href?: string;
	target?: string;
	rel?: string;
	role?: string;
	'aria-label'?: string;
	onClick?: () => void;
};

/**
 * Liquid-glass surface. `interactive` adds a pointer-tracked specular sheen
 * (driven by --mx/--my). The rect is cached per pointer entry so the move
 * handler never triggers layout.
 */
export function Glass({
	as: Tag = 'div',
	tone = 'light',
	interactive = false,
	className = '',
	children,
	...rest
}: GlassProps) {
	const rectRef = useRef<DOMRect | null>(null);

	const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
		if (!interactive || event.pointerType !== 'mouse') return;
		rectRef.current = event.currentTarget.getBoundingClientRect();
	};

	const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
		if (!interactive || event.pointerType !== 'mouse') return;
		const rect = rectRef.current;
		if (!rect) return;
		const el = event.currentTarget;
		el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
		el.style.setProperty('--my', `${event.clientY - rect.top}px`);
	};

	const classes = ['glass', tone === 'deep' && 'glass-deep', interactive && 'glass-interactive', className]
		.filter(Boolean)
		.join(' ');

	return (
		<Tag
			className={classes}
			onPointerEnter={handlePointerEnter}
			onPointerMove={handlePointerMove}
			{...rest}
		>
			{children}
		</Tag>
	);
}