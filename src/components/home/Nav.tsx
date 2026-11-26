import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { navLinks } from '@/content/home';

export function Nav() {
	const [scrolled, setScrolled] = useState(false);
	const [open, setOpen] = useState(false);

	useEffect(() => {
		let raf = 0;
		const onScroll = () => {
			if (raf) return;
			raf = requestAnimationFrame(() => {
				raf = 0;
				setScrolled(window.scrollY > 24);
			});
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			if (raf) cancelAnimationFrame(raf);
		};
	}, []);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setOpen(false);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, []);

	return (
		<header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
			<nav
				aria-label="主导航"
				className={[
					'mx-auto flex max-w-[1400px] items-center justify-between gap-3 rounded-full px-3 py-2 transition-all duration-500 sm:px-4',
					scrolled ? 'glass glass-nav' : 'border border-transparent'
				].join(' ')}
			>
				<a href="#top" className="flex items-center gap-2 pl-1 pr-2">
					<img src="/seatide.svg" alt="" width={26} height={26} className="h-[26px] w-[26px]" />
					<span className="text-[15px] font-semibold tracking-tight text-ink">SEATiDE</span>
				</a>

				<div className="hidden items-center gap-1 md:flex">
					{navLinks.map((link) => (
						<a
							key={link.href}
							href={link.href}
							className="rounded-full px-3.5 py-2 text-[14px] text-ink-soft transition-colors hover:bg-white/45 hover:text-ink"
						>
							{link.label}
						</a>
					))}
				</div>

				<div className="flex items-center gap-2">
					<a
						href="#join"
						className="hidden rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-canvas transition hover:bg-[#23262e] sm:inline-flex"
					>
						加入
					</a>
					<button
						type="button"
						className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-white/45 md:hidden"
						aria-label={open ? '关闭菜单' : '打开菜单'}
						aria-expanded={open}
						aria-controls="mobile-nav"
						onClick={() => setOpen((value) => !value)}
					>
						{open ? <X size={19} /> : <Menu size={19} />}
					</button>
				</div>
			</nav>

			{open && (
				<div
					id="mobile-nav"
					className="glass mx-auto mt-2 max-w-[1400px] rounded-3xl p-3 md:hidden"
				>
					<div className="flex flex-col">
						{navLinks.map((link) => (
							<a
								key={link.href}
								href={link.href}
								onClick={() => setOpen(false)}
								className="rounded-2xl px-4 py-3 text-[15px] text-ink-soft transition hover:bg-white/45 hover:text-ink"
							>
								{link.label}
							</a>
						))}
						<a
							href="#join"
							onClick={() => setOpen(false)}
							className="mt-1 rounded-2xl bg-ink px-4 py-3 text-[15px] font-medium text-canvas"
						>
							加入
						</a>
					</div>
				</div>
			)}
		</header>
	);
}