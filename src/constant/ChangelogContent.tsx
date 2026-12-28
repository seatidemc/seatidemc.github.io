import { Link } from '@tanstack/react-router';

import { changelogEntries } from './changelog';

export default function ChangelogContent() {
	return (
		<div className="page mx-auto max-w-[880px] px-6 pb-16">
			<header className="site-header pt-14 pb-7">
				<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
					<h1 className="m-0 text-[30px] leading-[1.2] font-bold tracking-[-0.02em]">
						更新日志
					</h1>
					<Link
						to="/constant"
						className="text-[13px] text-blue-600 no-underline hover:text-blue-700 hover:underline"
					>
						← 返回首页
					</Link>
				</div>
			</header>
			<main>
				{changelogEntries.length > 0 ? (
					<ol className="changelog-list m-0 list-none p-0">
						{changelogEntries.map((entry) => (
							<li key={entry.date} className="changelog-entry">
								<h2 className="changelog-date m-0 text-[17px] leading-[1.4] font-semibold text-slate-900">
									{entry.date}
								</h2>
								<div
									className="changelog-body"
									dangerouslySetInnerHTML={{ __html: entry.html }}
								/>
							</li>
						))}
					</ol>
				) : (
					<p className="my-6 text-[14px] text-slate-500">暂无更新日志。</p>
				)}
			</main>
		</div>
	);
}
