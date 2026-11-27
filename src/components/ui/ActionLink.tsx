import { ArrowRight, ExternalLink } from 'pixelarticons/react';
import { GlassButton } from '@/components/ui/GlassButton';

export type ActionLinkProps = {
	href: string;
	label: string;
	note?: string;
	primary?: boolean;
	external?: boolean;
	/** Draw the row as a glass surface, as the FAQ and bento cards are drawn. */
	glass?: boolean;
	className?: string;
};

/**
 * One way in, split into label and note: the primary row is larger and lighter than the rest.
 * External destinations point up and away; in-page anchors point forward.
 */
export function ActionLink({
	href,
	label,
	note,
	primary = false,
	external = false,
	glass = false,
	className = ''
}: ActionLinkProps) {
	const Arrow = external ? ExternalLink : ArrowRight;
	const row = 'group flex w-full items-center justify-between gap-6 rounded-[1.4rem] text-left';

	const body = (
		<>
			<span className="flex flex-col gap-1.5">
				<span className="text-[17px] font-medium leading-none">
					{label}
				</span>
				{note ? (
					<span
						className={`text-[12px] leading-none ${primary ? 'text-[#14161b]/55' : 'text-white/50'}`}
					>
						{note}
					</span>
				) : null}
			</span>
			<Arrow
				width={20}
				height={20}
				shapeRendering="crispEdges"
				className={`shrink-0 transition-transform duration-300 ${
					external
						? 'group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
						: 'group-hover:translate-x-0.5'
				}`}
			/>
		</>
	);

	if (glass) {
		return (
			<GlassButton
				as="a"
				href={href}
				target={external ? '_blank' : undefined}
				rel={external ? 'noreferrer noopener' : undefined}
				className={`${row} px-6 py-5 text-white ${className}`}
			>
				{body}
			</GlassButton>
		);
	}

	return (
		<a
			href={href}
			target={external ? '_blank' : undefined}
			rel={external ? 'noreferrer noopener' : undefined}
			className={[
				'tap-scale',
				row,
				'hover:scale-[1.02]',
				primary
					? 'bg-white px-6 py-5 text-[#14161b] shadow-[0_20px_50px_-24px_rgb(0_0_0/0.7)] hover:bg-white/90'
					: 'border border-white/20 bg-white/8 px-6 py-5 text-white hover:bg-white/14',
				className
			].join(' ')}
		>
			{body}
		</a>
	);
}