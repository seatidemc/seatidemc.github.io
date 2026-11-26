import type { ReactNode } from 'react';
import { Glass } from '@/components/ui/Glass';

type GlassButtonProps = {
	as?: 'a' | 'button';
	href?: string;
	target?: string;
	rel?: string;
	type?: 'button' | 'submit';
	onClick?: () => void;
	tone?: number;
	blur?: number;
	lift?: number;
	growth?: number;
	className?: string;
	children: ReactNode;
	'aria-label'?: string;
	'aria-expanded'?: boolean;
	'aria-controls'?: string;
	'aria-current'?: 'true' | 'page';
};

/**
 * A glass surface shaped like a control: the pointer lights it and a press dips it. Surfaces that
 * are only read (cards, panes) use `Glass` directly; anything the page treats as a button goes
 * through here, so every glass control answers with the same press.
 */
export function GlassButton({ as = 'button', className = '', ...props }: GlassButtonProps) {
	return <Glass as={as} className={`glass-button ${className}`} {...props} />;
}