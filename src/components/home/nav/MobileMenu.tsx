import { Glass } from '@/components/ui/Glass';
import { navLinks } from '@/content/home';

type MobileMenuProps = {
	/** Section the nav currently reports. */
	active: string;
	onSelect: (id: string) => void;
	onClose: () => void;
};

/** The condensed bar's menu below `md`; each row selects its section and closes the panel. */
export function MobileMenu({ active, onSelect, onClose }: MobileMenuProps) {
	return (
		<div className="relative mx-auto mt-2 w-[min(22rem,calc(100vw-1.5rem))] md:hidden">
			<span
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 rounded-[1.6rem] bg-[rgb(9_14_20/0.62)]"
			/>
			<Glass
				id="mobile-nav"
				interactive={false}
				tone={0.12}
				blur={20}
				className="relative w-full overflow-hidden rounded-[1.6rem] p-1.5"
			>
				<div className="flex flex-col">
					{navLinks.map((link) => {
						const id = link.href.slice(1);
						const isActive = active === id;
						return (
							<a
								key={link.href}
								href={link.href}
								aria-current={isActive ? 'true' : undefined}
								onClick={() => {
									onSelect(id);
									onClose();
								}}
								className={[
									'rounded-[1.1rem] px-4 py-3 text-[15px] tap-scale hover:scale-[1.01]',
									isActive
										? 'bg-white/10 text-white'
										: 'text-white/65 hover:bg-white/5 hover:text-white'
								].join(' ')}
							>
								{link.label}
							</a>
						);
					})}
				</div>
			</Glass>
		</div>
	);
}