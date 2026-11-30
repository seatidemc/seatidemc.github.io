import { siteLinks } from '@/content/home';

export default function Footer() {
	return (
		<footer className="relative bg-canvas-deep">
			{/* The page fades into the footer's deep canvas above the boundary, so there is no seam. */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 bottom-full h-24 bg-[linear-gradient(to_bottom,rgb(7_10_14/0)_0%,rgb(7_10_14/0.4)_50%,rgb(7_10_14)_100%)]"
			/>
			<div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-4 px-5 py-8 text-[13px] text-ink-faint sm:flex-row">
				<p>
					<span className="text-ink-faint">© 2026</span> SEATiDE
				</p>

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