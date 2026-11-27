import type { CSSProperties, ElementType, ReactNode } from 'react';
import { useInView } from './useInView';

export type RevealVariant = 'up' | 'down' | 'left' | 'right' | 'fade' | 'scale' | 'blur' | 'clip';

const offsets: Record<RevealVariant, CSSProperties> = {
	up: { '--rv-y': '22px' } as CSSProperties,
	down: { '--rv-y': '-22px' } as CSSProperties,
	left: { '--rv-x': '-28px' } as CSSProperties,
	right: { '--rv-x': '28px' } as CSSProperties,
	fade: {},
	scale: { '--rv-scale': '0.96', '--rv-y': '10px' } as CSSProperties,
	blur: { '--rv-blur': '10px', '--rv-y': '8px' } as CSSProperties,
	clip: { '--rv-radius': '0px' } as CSSProperties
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
	children
}: RevealProps) {
	const { ref, inView } = useInView<HTMLElement>();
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
		>
			{children}
		</Tag>
	);
}