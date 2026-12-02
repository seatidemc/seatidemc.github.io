import type { CSSProperties, ElementType, PointerEvent, ReactNode } from 'react';
import { useInView } from './useInView';

export type RevealVariant = 'up' | 'left' | 'right' | 'fade' | 'scale';

const offsets: Record<RevealVariant, CSSProperties> = {
	up: { '--rv-y': '22px' } as CSSProperties,
	left: { '--rv-x': '-28px' } as CSSProperties,
	right: { '--rv-x': '28px' } as CSSProperties,
	fade: {},
	scale: { '--rv-scale': '0.96', '--rv-y': '10px' } as CSSProperties
};

type RevealProps = {
	as?: ElementType;
	variant?: RevealVariant;
	delay?: number;
	duration?: number;
	id?: string;
	className?: string;
	style?: CSSProperties;
	/** Drive the reveal from a parent (e.g. a whole board) instead of this element's own viewport entry. */
	active?: boolean;
	/** Pointer entry on the rendered root, for boards that track which tile the pointer is over. */
	onPointerEnter?: (event: PointerEvent<HTMLElement>) => void;
	/** Pointer exit from the rendered root, for boards that release their focused tile. */
	onPointerLeave?: (event: PointerEvent<HTMLElement>) => void;
	children?: ReactNode;
};

export function Reveal({
	as: Tag = 'div',
	variant = 'up',
	delay = 0,
	duration,
	id,
	className,
	style,
	active,
	onPointerEnter,
	onPointerLeave,
	children
}: RevealProps) {
	// When a parent owns visibility, this element needs no observer of its own.
	const { ref, inView } = useInView<HTMLElement>(active === undefined);
	const visible = active ?? inView;

	const vars = {
		...offsets[variant],
		'--rv-delay': `${delay}ms`,
		...(duration ? { '--rv-duration': `${duration}ms` } : {}),
		...style
	} as CSSProperties;

	return (
		<Tag
			ref={ref}
			id={id}
			className={className}
			style={vars}
			data-reveal={variant}
			data-visible={visible ? 'true' : 'false'}
			onPointerEnter={onPointerEnter}
			onPointerLeave={onPointerLeave}
		>
			{children}
		</Tag>
	);
}