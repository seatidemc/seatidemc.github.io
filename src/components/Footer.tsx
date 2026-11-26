import { siteLinks } from '@/content/home';

export default function Footer() {
	return (
		<footer className="border-t border-ink/8 bg-canvas-deep/50">
			<div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-4 px-5 py-8 text-[13px] text-ink-faint sm:flex-row">
				<div className="flex items-center gap-2.5">
					<img src="/seatide.svg" alt="" width={20} height={20} className="h-5 w-5 opacity-90" />
					<span>
						<span className="text-ink-faint">© 2017–2026</span> SEATiDE
					</span>
				</div>

				<div className="flex items-center gap-6">
					<a
						href={siteLinks.wiki}
						target="_blank"
						rel="noreferrer noopener"
						className="transition-colors hover:text-ink"
					>
						服务器文档
					</a>
					<a
						href={siteLinks.github}
						target="_blank"
						rel="noreferrer noopener"
						className="transition-colors hover:text-ink"
					>
						GitHub
					</a>
				</div>
			</div>
		</footer>
	);
}