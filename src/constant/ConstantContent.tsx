import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import config from './config.json';
import downloads from './data/downloads.json';
import data from './data/mods.json';
import ServerStatus from './ServerStatus';

interface ModLink {
	modrinth: string | null;
	source: string | null;
	issues: string | null;
}

interface Mod {
	id: string;
	name: string;
	jarName: string;
	nameZh: string | null;
	mcmodUrl: string | null;
	version: string;
	description: string;
	authors: string[];
	license: string | null;
	icon: string | null;
	jar: string;
	links: ModLink;
	downloads: number | null;
	categories: string[];
}

const SERVER = {
	name: '永恒潮汐 ConstantSeatide',
	address: 'const.seatide.net',
	intro: '永恒潮汐是一个小型模组服务器，基于阿里云 ECS 包月实例',
	loader: 'Fabric',
	minecraft: '1.20.1',
	verify: '正版，无白名单',
} as const;

const mods = (data as { mods: Mod[] }).mods;

const LINK_CLASS =
	'text-blue-600 no-underline hover:text-blue-700 hover:underline';

function formatSize(bytes: number | null | undefined): string | null {
	if (!bytes || bytes <= 0) return null;
	if (bytes >= 1048576) return `${Math.round(bytes / 1048576)} MB`;
	if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${bytes} B`;
}

function formatDownloads(n: number): string {
	if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
	if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
	return String(n);
}

function modHaystack(mod: Mod): string {
	return [mod.name, mod.nameZh ?? '', mod.description, mod.id, ...mod.authors]
		.join(' ')
		.toLowerCase();
}

async function copyText(text: string): Promise<boolean> {
	try {
		if (navigator.clipboard?.writeText && window.isSecureContext) {
			await navigator.clipboard.writeText(text);
			return true;
		}
	} catch {
		/* fall through to legacy path */
	}
	try {
		const ta = document.createElement('textarea');
		ta.value = text;
		ta.setAttribute('readonly', '');
		ta.style.position = 'fixed';
		ta.style.opacity = '0';
		document.body.append(ta);
		ta.select();
		const ok = document.execCommand('copy');
		ta.remove();
		return ok;
	} catch {
		return false;
	}
}

function CopyIcon() {
	return (
		<svg
			viewBox="0 0 16 16"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.4"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<rect x="5.5" y="5.5" width="8" height="8" rx="1" />
			<path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
		</svg>
	);
}

function CheckIcon() {
	return (
		<svg
			viewBox="0 0 16 16"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M3 8.5 6.5 12 13 4.5" />
		</svg>
	);
}

function CopyButton({ text, label }: { text: string; label: string }) {
	const [copied, setCopied] = useState(false);
	const timerRef = useRef<number | undefined>(undefined);

	useEffect(
		() => () => {
			if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
		},
		[],
	);

	async function handleClick() {
		const ok = await copyText(text);
		if (!ok) return;
		setCopied(true);
		if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
		timerRef.current = window.setTimeout(() => {
			timerRef.current = undefined;
			setCopied(false);
		}, 1500);
	}

	return (
		<button
			className={`inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0.5 leading-[0] hover:text-blue-600 active:text-blue-600 ${
				copied ? 'text-blue-600' : 'text-slate-400'
			}`}
			type="button"
			aria-label={label}
			title={copied ? '已复制' : label}
			onClick={() => void handleClick()}
		>
			{copied ? <CheckIcon /> : <CopyIcon />}
		</button>
	);
}

function DownloadSize({
	bytes,
	muted = false,
}: {
	bytes: number | null | undefined;
	muted?: boolean;
}) {
	const label = formatSize(bytes);
	if (!label) return null;
	return (
		<span
			className={
				muted
					? 'ml-[5px] font-normal text-slate-500'
					: 'ml-[5px] font-normal text-white/[0.72]'
			}
		>
			{label}
		</span>
	);
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
	return (
		<a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
			{children}
		</a>
	);
}

function ActionLink({
	href,
	variant = 'secondary',
	external = false,
	children,
}: {
	href: string;
	variant?: 'primary' | 'secondary';
	external?: boolean;
	children: ReactNode;
}) {
	return (
		<a
			href={href}
			target={external ? '_blank' : undefined}
			rel={external ? 'noopener noreferrer' : undefined}
			className={`download-btn inline-block border px-3.5 py-[7px] text-[13px] leading-[1.4] font-bold no-underline hover:no-underline ${
				variant === 'primary'
					? 'border-blue-600 bg-blue-600 text-white hover:border-blue-700 hover:bg-blue-700 hover:text-white active:border-blue-800 active:bg-blue-800 active:text-white'
					: 'border-slate-200 bg-white text-blue-600 hover:border-blue-600 hover:bg-slate-50 hover:text-blue-700 active:border-blue-700 active:bg-slate-200 active:text-blue-700'
			}`}
		>
			{children}
		</a>
	);
}

function InfoItem({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="info-item py-3.5 pr-4">
			<dt className="mb-0.5 text-[12px] tracking-[0.02em] text-slate-500">{label}</dt>
			<dd className="m-0 flex items-center gap-1.5 text-[16px] font-semibold text-slate-900">
				{children}
			</dd>
		</div>
	);
}

function ModIcon({ mod }: { mod: Mod }) {
	return (
		<div
			className="mod-icon flex size-12 items-center justify-center overflow-hidden border border-slate-200 bg-slate-50 text-[18px] font-semibold text-slate-500"
			aria-hidden="true"
		>
			{mod.icon ? (
				<img
					src={mod.icon}
					alt=""
					width={48}
					height={48}
					loading="lazy"
					decoding="async"
					className="block size-full object-contain"
				/>
			) : (
				mod.name.replace(/^[^A-Za-z0-9]+/, '').charAt(0).toUpperCase()
			)}
		</div>
	);
}

function ModItem({ mod }: { mod: Mod }) {
	const title = mod.nameZh ? (
		<>
			{mod.nameZh}{' '}
			<span className="text-[13px] font-normal text-slate-500 group-hover:text-blue-600">
				{mod.name}
			</span>
		</>
	) : (
		mod.name
	);

	return (
		<li className="mod grid grid-cols-[48px_minmax(0,1fr)] gap-4 border-t border-slate-200 py-4 last:border-b">
			<ModIcon mod={mod} />
			<div className="min-w-0">
				<div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
					<h3 className="m-0 text-[15px] leading-[1.4] font-semibold">
						{mod.links.modrinth ? (
							<a
								href={mod.links.modrinth}
								target="_blank"
								rel="noopener noreferrer"
								className="group text-slate-900 no-underline hover:text-blue-600 hover:underline"
							>
								{title}
							</a>
						) : (
							title
						)}
					</h3>
					<span className="font-mono text-[12px] text-slate-500">
						{mod.version}
					</span>
				</div>
				{mod.description ? (
					<p className="mt-[3px] text-[13.5px] text-slate-600">
						{mod.description}
					</p>
				) : null}
				<div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[12px] text-slate-500">
					{mod.authors.length > 0 && <span>{mod.authors.join(', ')}</span>}
					{mod.downloads != null && (
						<span>{formatDownloads(mod.downloads)} 下载</span>
					)}
					{mod.links.modrinth && (
						<ExternalLink href={mod.links.modrinth}>Modrinth</ExternalLink>
					)}
					{mod.mcmodUrl && <ExternalLink href={mod.mcmodUrl}>MC百科</ExternalLink>}
					{mod.links.source && <ExternalLink href={mod.links.source}>源码</ExternalLink>}
					{mod.links.issues && (
						<ExternalLink href={mod.links.issues}>问题反馈</ExternalLink>
					)}
				</div>
			</div>
		</li>
	);
}

function InfoSection() {
	return (
		<section aria-label="服务器基本信息">
			<dl className="info-list m-0 grid grid-cols-4 border-y border-slate-200">
				<InfoItem label="服务器地址">
					<span>{SERVER.address}</span>
					<CopyButton text={SERVER.address} label="复制服务器地址" />
				</InfoItem>
				<InfoItem label="游戏版本">
					<span>{SERVER.loader}</span>
					<span>{SERVER.minecraft}</span>
				</InfoItem>
				<InfoItem label="模组数量">{mods.length}</InfoItem>
				<InfoItem label="验证方式">{SERVER.verify}</InfoItem>
			</dl>
		</section>
	);
}

function ModList() {
	const [query, setQuery] = useState('');
	const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
	const filteredMods = mods.filter(
		(mod) => terms.length === 0 || terms.every((term) => modHaystack(mod).includes(term)),
	);

	return (
		<section aria-label="模组列表" className="mt-10">
			<div className="mods-head mb-3.5 flex items-baseline justify-between gap-4">
				<h2 className="m-0 text-[17px] font-semibold">模组列表</h2>
				<input
					type="search"
					id="mod-filter"
					placeholder="搜索模组英文或中文名"
					aria-label="搜索模组英文或中文名"
					autoComplete="off"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					className="filter w-[200px] max-w-[50%] appearance-none rounded-none border border-slate-200 bg-white px-2 py-[5px] text-[13px] text-slate-900 placeholder:text-slate-400"
				/>
			</div>
			<ol className="m-0 list-none p-0" id="mod-list">
				{filteredMods.map((mod) => (
					<ModItem key={mod.id} mod={mod} />
				))}
			</ol>
			{filteredMods.length === 0 && (
				<p className="my-6 text-[14px] text-slate-500" id="no-result">
					没有匹配的模组。
				</p>
			)}
		</section>
	);
}

export default function ConstantContent() {
	return (
		<div className="page mx-auto max-w-[880px] px-6 pb-16">
			<header className="site-header pt-14 pb-7">
				<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
					<h1 className="m-0 text-[30px] leading-[1.2] font-bold tracking-[-0.02em]">
						{SERVER.name}
					</h1>
					<ServerStatus />
				</div>
				<p className="mt-2 text-[14px] text-slate-500">{SERVER.intro}</p>
				<div className="mt-4 flex flex-wrap gap-2.5">
					<ActionLink href={config.mrpackUrl} variant="primary">
						下载 Modrinth 整合包
						<DownloadSize bytes={downloads.mrpack?.size} />
					</ActionLink>
					<ActionLink href={config.modpackUrl}>
						下载模组包
						<DownloadSize bytes={downloads.modpack?.size} muted />
					</ActionLink>
					<ActionLink href="http://8.140.38.95:8123" external>
						网页地图
					</ActionLink>
					<ActionLink href="https://moon.seatide.net/topic/constant" external>
						月球板块
					</ActionLink>
					<ActionLink href="/constant/changelog">更新日志</ActionLink>
				</div>
			</header>
			<main>
				<InfoSection />
				<ModList />
			</main>
		</div>
	);
}
