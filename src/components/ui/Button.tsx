import type { ReactNode } from 'react';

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
	'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium leading-none transition duration-300 ease-out cursor-pointer select-none';

const variants: Record<Variant, string> = {
	primary:
		'bg-ink text-canvas shadow-[0_14px_34px_-14px_rgb(20_30_45/0.65)] hover:-translate-y-0.5 hover:bg-[#23262e] active:translate-y-0',
	glass:
		'glass glass-interactive text-ink',
	deep:
		'border border-white/25 bg-white/10 text-white hover:bg-white/18',
	light:
		'bg-white text-ink shadow-[0_14px_34px_-16px_rgb(0_0_0/0.5)] hover:-translate-y-0.5 hover:bg-white/90',
	link: 'px-0 py-0 text-ink-soft hover:text-ink'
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
	const classes = `${variant === 'link' ? '' : base} ${variants[variant]} ${className}`;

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