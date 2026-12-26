import config from './config.json';
import downloads from './data/downloads.json';
import data from './data/mods.json';
import { createServerStatus } from './status';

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

interface SiteData {
	generatedAt: string;
	server: {
		name: string;
		address: string;
		intro: string;
		loader: string;
		minecraft: string;
		modCount: number;
		verify: string;
	};
	mods: Mod[];
}

const site = data as SiteData;
const mods = site.mods;

function formatSize(bytes: number | null | undefined): string | null {
	if (!bytes || bytes <= 0) return null;
	if (bytes >= 1048576) return `${Math.round(bytes / 1048576)} MB`;
	if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${bytes} B`;
}

function downloadSize(bytes: number | null | undefined): HTMLElement | null {
	const label = formatSize(bytes);
	return label ? el('span', { class: 'download-size' }, label) : null;
}

function el<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	attrs: Record<string, string> = {},
	...children: (Node | string | null)[]
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
	for (const child of children) {
		if (child == null) continue;
		node.append(child);
	}
	return node;
}

function formatDownloads(n: number): string {
	if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
	if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
	return String(n);
}

function externalLink(label: string, href: string): HTMLAnchorElement {
	return el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, label);
}

const ICON_COPY = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/></svg>`;
const ICON_CHECK = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>`;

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

function copyButton(text: string, label: string, timers: Set<number>): HTMLButtonElement {
	const btn = el('button', {
		class: 'copy-btn',
		type: 'button',
		'aria-label': label,
		title: label,
	});
	btn.innerHTML = ICON_COPY;

	let timer: number | undefined;
	btn.addEventListener('click', async () => {
		const ok = await copyText(text);
		if (!ok) return;
		btn.classList.add('copied');
		btn.innerHTML = ICON_CHECK;
		btn.title = '已复制';
		if (timer !== undefined) {
			window.clearTimeout(timer);
			timers.delete(timer);
		}
		timer = window.setTimeout(() => {
			if (timer !== undefined) timers.delete(timer);
			timer = undefined;
			btn.classList.remove('copied');
			btn.innerHTML = ICON_COPY;
			btn.title = label;
		}, 1500);
		timers.add(timer);
	});
	return btn;
}

function renderIcon(mod: Mod): HTMLElement {
	const wrap = el('div', { class: 'mod-icon', 'aria-hidden': 'true' });
	if (mod.icon) {
		const img = el('img', {
			src: mod.icon,
			alt: '',
			width: '48',
			height: '48',
			loading: 'lazy',
			decoding: 'async',
		});
		wrap.append(img);
	} else {
		wrap.textContent = mod.name.replace(/^[^A-Za-z0-9]+/, '').charAt(0).toUpperCase();
	}
	return wrap;
}

function renderMod(mod: Mod): HTMLLIElement {
	const titleContent: (Node | string)[] = mod.nameZh
		? [mod.nameZh, ' ', el('span', { class: 'mod-name-en' }, mod.name)]
		: [mod.name];
	const heading = el('h3', { class: 'mod-name' });
	if (mod.links.modrinth) {
		heading.append(externalLink('', mod.links.modrinth));
		heading.firstElementChild!.append(...titleContent);
	} else {
		heading.append(...titleContent);
	}

	const metaParts: (Node | string)[] = [];
	if (mod.authors.length > 0) {
		metaParts.push(el('span', {}, mod.authors.join(', ')));
	}
	if (mod.downloads != null) {
		metaParts.push(el('span', {}, `${formatDownloads(mod.downloads)} 下载`));
	}
	if (mod.links.modrinth) metaParts.push(externalLink('Modrinth', mod.links.modrinth));
	if (mod.mcmodUrl) metaParts.push(externalLink('MC百科', mod.mcmodUrl));
	if (mod.links.source) metaParts.push(externalLink('源码', mod.links.source));
	if (mod.links.issues) metaParts.push(externalLink('问题反馈', mod.links.issues));

	const meta = el('div', { class: 'mod-meta' });
	for (const part of metaParts) {
		meta.append(el('span', { class: 'meta-item' }, part));
	}

	return el(
		'li',
		{
			class: 'mod',
			'data-search': [mod.name, mod.nameZh ?? '', mod.description, mod.id, ...mod.authors]
				.join(' ')
				.toLowerCase(),
		},
		renderIcon(mod),
		el(
			'div',
			{ class: 'mod-body' },
			el(
				'div',
				{ class: 'mod-title' },
				heading,
				el('span', { class: 'mod-version' }, mod.version),
			),
			mod.description ? el('p', { class: 'mod-desc' }, mod.description) : null,
			meta,
		),
	);
}

export function mountConstantPage(container: HTMLElement): () => void {
	const timers = new Set<number>();
	const s = site.server;

	const address = s.address ?? s.name;
	const info = el(
		'section',
		{ class: 'info', 'aria-label': '服务器基本信息' },
		el(
			'dl',
			{ class: 'info-list' },
			el(
				'div',
				{ class: 'info-item' },
				el('dt', {}, '服务器地址'),
				el(
					'dd',
					{ class: 'info-value' },
					el('span', {}, address),
					copyButton(address, '复制服务器地址', timers),
				),
			),
			el(
				'div',
				{ class: 'info-item' },
				el('dt', {}, '游戏版本'),
				el(
					'dd',
					{ class: 'info-value' },
					el('span', {}, s.loader),
					el('span', {}, s.minecraft),
				),
			),
			el(
				'div',
				{ class: 'info-item' },
				el('dt', {}, '模组数量'),
				el('dd', {}, String(s.modCount)),
			),
			el(
				'div',
				{ class: 'info-item' },
				el('dt', {}, '验证方式'),
				el('dd', {}, s.verify),
			),
		),
	);

	const list = el('ol', { class: 'mod-list', id: 'mod-list' });
	const fragment = document.createDocumentFragment();
	for (const mod of mods) fragment.append(renderMod(mod));
	list.append(fragment);

	const noResult = el('p', { class: 'empty', id: 'no-result', hidden: '' }, '没有匹配的模组。');

	const search = el('input', {
		type: 'search',
		class: 'filter',
		id: 'mod-filter',
		placeholder: '搜索模组英文或中文名',
		'aria-label': '搜索模组英文或中文名',
		autocomplete: 'off',
	});

	search.addEventListener('input', () => {
		const q = search.value.trim().toLowerCase();
		const terms = q.split(/\s+/).filter(Boolean);
		let visible = 0;
		for (const li of Array.from(list.children) as HTMLLIElement[]) {
			const haystack = li.dataset.search ?? '';
			const match = terms.every((t) => haystack.includes(t));
			li.hidden = !match;
			if (match) visible++;
		}
		noResult.hidden = visible > 0;
	});

	const status = createServerStatus();

	container.replaceChildren(
		el(
			'div',
			{ class: 'page' },
			el(
				'header',
				{ class: 'site-header' },
				el(
					'div',
					{ class: 'site-header-top' },
					el('h1', {}, s.name),
					status.element,
				),
				el('p', { class: 'intro' }, s.intro),
				el(
					'div',
					{ class: 'download-actions' },
					el(
						'a',
						{ class: 'download-btn', href: config.mrpackUrl },
						'下载 Modrinth 整合包',
						downloadSize(downloads.mrpack?.size),
					),
					el(
						'a',
						{ class: 'download-btn download-btn-outline', href: config.modpackUrl },
						'下载模组包',
						downloadSize(downloads.modpack?.size),
					),
				),
			),
			el(
				'main',
				{},
				info,
				el(
					'section',
					{ class: 'mods', 'aria-label': '模组列表' },
					el(
						'div',
						{ class: 'mods-head' },
						el('h2', {}, '模组列表'),
						search,
					),
					list,
					noResult,
				),
			),
		),
	);

	status.start();

	return () => {
		status.stop();
		for (const timer of timers) window.clearTimeout(timer);
		timers.clear();
		container.replaceChildren();
	};
}
