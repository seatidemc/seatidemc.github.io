import { ArrowRight, ArrowUpRight } from 'lucide-react';

export type ActionLinkProps = {
	href: string;
	label: string;
	note: string;
	primary?: boolean;
	external?: boolean;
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
	className = ''
}: ActionLinkProps) {
	const Arrow = external ? ArrowUpRight : ArrowRight;

	return (
		<a
			href={href}
			target={external ? '_blank' : undefined}
			rel={external ? 'noreferrer noopener' : undefined}
			className={[
				'tap-scale group flex w-full items-center justify-between gap-6 rounded-[1.4rem] text-left hover:scale-[1.02]',
				primary
					? 'bg-white px-6 py-5 text-[#14161b] shadow-[0_20px_50px_-24px_rgb(0_0_0/0.7)] hover:bg-white/90'
					: 'border border-white/20 bg-white/8 px-5 py-4 text-white hover:bg-white/14',
				className
			].join(' ')}
		>
			<span className="flex flex-col gap-1.5">
				<span className={`${primary ? 'text-[17px]' : 'text-[15px]'} font-medium leading-none`}>
					{label}
				</span>
				<span
					className={`text-[12px] leading-none ${primary ? 'text-[#14161b]/55' : 'text-white/50'}`}
				>
					{note}
				</span>
			</span>
			<Arrow
				size={primary ? 20 : 17}
				strokeWidth={2}
				className={`shrink-0 transition-transform duration-300 ${
					external
						? 'group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
						: 'group-hover:translate-x-0.5'
				}`}
			/>
		</a>
	);
}