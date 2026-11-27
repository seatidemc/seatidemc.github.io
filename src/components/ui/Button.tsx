import type { ReactNode } from 'react';
import { GlassButton } from '@/components/ui/GlassButton';

type Variant = 'primary' | 'glass' | 'deep' | 'light' | 'link';

type ButtonProps = {
	href?: string;
	variant?: Variant;
	onClick?: () => void;
	className?: string;
	children: ReactNode;
	external?: boolean;
	'aria-label'?: string;
};

const base =
	'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium leading-none cursor-pointer select-none';

const variants: Record<Variant, string> = {
	glass: '',
	primary:
		'bg-ink text-canvas shadow-[0_14px_34px_-14px_rgb(0_0_0/0.65)] hover:scale-[1.03] hover:bg-white',
	deep: 'border border-white/25 bg-white/10 text-white hover:scale-[1.03] hover:bg-white/18',
	light:
		'bg-white text-[#14161b] shadow-[0_14px_34px_-16px_rgb(0_0_0/0.5)] hover:scale-[1.03] hover:bg-white/90',
	link: 'text-ink-soft hover:text-ink'
};

export function Button({
	href,
	variant = 'primary',
	onClick,
	className = '',
	children,
	external,
	'aria-label': ariaLabel
}: ButtonProps) {
	if (variant === 'glass') {
		return (
			<GlassButton
				as={href ? 'a' : 'button'}
				href={href}
				target={external ? '_blank' : undefined}
				rel={external ? 'noreferrer noopener' : undefined}
				onClick={onClick}
				aria-label={ariaLabel}
				tone={0.14}
				blur={14}
				lift={0}
				growth={0.035}
				className={`${base} ${className}`}
			>
				{children}
			</GlassButton>
		);
	}

	const classes = `${variant === 'link' ? '' : `tap-scale ${base}`} ${variants[variant]} ${className}`;

	if (href) {
		return (
			<a
				href={href}
				onClick={onClick}
				className={classes}
				aria-label={ariaLabel}
				target={external ? '_blank' : undefined}
				rel={external ? 'noreferrer noopener' : undefined}
			>
				{children}
			</a>
		);
	}

	return (
		<button type="button" onClick={onClick} className={classes} aria-label={ariaLabel}>
			{children}
		</button>
	);
}