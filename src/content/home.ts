export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
	{ label: '配置', href: '#specs' },
	{ label: '历程', href: '#story' },
	{ label: '玩法', href: '#world' },
	{ label: '常见问题', href: '#faq' }
];

export type TimelineEntry = {
	year: string;
	title: string;
	body: string;
	/** Screenshots from this era, gathered into the backdrop while its card is hovered. */
	images?: string[];
	/** The stage the server is in right now; it closes the timeline. */
	present?: boolean;
};

export const timeline: TimelineEntry[] = [
	{
		year: '2017',
		title: 'LANDLiFE',
		body: '一个小型模组服务器。空岛主城，以及用 DreamWeaver 模板搭起来的网站。',
		images: ['/img/era/2017.webp']
	},
	{
		year: '2019–2023',
		title: 'SoTap 子服务器',
		body: 'SEATiDE 正式成立，作为 SoTap 的子服务器独立运行，主打周目模组玩法，峰值 12 人。',
		images: [
			'/img/era/2019-2023-1.webp',
			'/img/era/2019-2023-2.webp',
			'/img/era/2019-2023-3.webp',
			'/img/era/2019-2023-4.webp',
			'/img/era/2019-2023-5.webp',
			'/img/era/2019-2023-6.webp'
		]
	},
	{
		year: '2024',
		title: 'Seati',
		body: 'SoTap 解散后独立运行，全面转向阿里云抢占式实例；同年 9 月解散。',
		images: ['/img/era/2024-1.webp', '/img/era/2024-2.webp', '/img/era/2024-3.webp']
	},
	{
		year: '2025',
		title: 'SEATiDE_pre',
		body: '重组为公益原版插件服务器，以迭代后的技术运行。',
		images: [
			'/img/era/2025-1.webp',
			'/img/era/2025-2.webp',
			'/img/era/2025-3.webp',
			'/img/era/2025-4.webp'
		]
	},
	{
		year: '现在',
		title: '公益原版生存',
		body: 'SEATiDE（读音“C 态”）是一个始于 2017 年的 Minecraft 玩家社群，现为基于 Paper 服务端的公益原版生存服务器。',
		images: ['/img/era/present.webp'],
		present: true
	}
];

export type Feature = {
	label: string;
	labelClass: string;
	title: string;
	body: string;
	image: string;
	imageAlt: string;
	width: number;
	height: number;
};

export const features: Feature[] = [
	{
		label: '玩家主导',
		labelClass: 'text-amber-200 bg-amber-400/12',
		title: '作为一个游戏服务器，核心是“玩得开心”',
		body: '没有管理组，没有复杂权限体系。玩家是服务器运转的核心，服务器只是联机的媒介。',
		image: '/img/community.webp',
		imageAlt: '夜里在营地边聊天的玩家',
		width: 1600,
		height: 820
	},
	{
		label: '尽情发挥',
		labelClass: 'text-emerald-200 bg-emerald-400/10',
		title: '无限延伸的地图，提供无尽的创造空间',
		body: '生存、建筑、交通，任何形式的创造都欢迎。受限于现在的体量，暂时无法稳定承载大型红石电路。',
		image: '/img/world.webp',
		imageAlt: '从空中俯瞰的城镇',
		width: 1600,
		height: 900
	},
	{
		label: '高效运转',
		labelClass: 'text-sky-200 bg-sky-400/10',
		title: '基于阿里云 ECS 抢占式实例',
		body: '自 2023 年起以自研平台自动化管理，兼顾成本、性能与网络。',
		image: '/img/infrastructure.webp',
		imageAlt: '地狱中的交通与仓储设施',
		width: 1600,
		height: 820
	}
];

export type FaqEntry = { question: string; answer: string };

export const faqs: FaqEntry[] = [
	{
		question: '服务器 IP 地址是什么？',
		answer:
			'服务器运行时，可以用 play.seatide.net 加入。白名单需要申请，控制台可以查看运行状态与 IP 地址。'
	},
	{
		question: '服务器的游戏版本是多少？',
		answer: '无特殊情况会紧跟 Mojang 最新正式版本，具体版本见服务器状态页。'
	},
	{
		question: '服务器的配置是怎样的？',
		answer:
			'2–8 vCPU、8–64 GiB 内存，CPU 为 Intel Xeon Platinum 8269 CY 或 Granite Rapids，随实例自动选择与调整。'
	},
	{
		question: '服务器有客户端或整合包吗？',
		answer: '没有。原版启动器可以直接进入，也可以自备整合包。'
	},
	{
		question: '服务器是永久周目吗？',
		answer: '是，服务器是永久世界存档。'
	}
];

export type ActionLinkEntry = {
	label: string;
	href: string;
	note?: string;
	primary?: boolean;
	external?: boolean;
	glass?: boolean;
};

export const heroActions: ActionLinkEntry[] = [
	{ label: '立即加入', href: '#join', primary: true },
	{ label: '常见问题', href: '#faq', glass: true }
];

export const joinLinks: ActionLinkEntry[] = [
	{
		label: '填写白名单问卷',
		href: 'https://v.wjx.cn/vm/m93QvcR.aspx',
		note: '大约5分钟',
		primary: true,
		external: true
	},
	{ label: '加入 QQ 群', href: 'https://qm.qq.com/q/BiEEaafhFC', note: '1065909658', external: true, glass: true }
];

export const siteLinks = {
	wiki: 'https://seatidemc.github.io/wiki',
	console: 'https://lab.seatide.net',
	github: 'https://github.com/seatidemc',
	domain: 'play.seatide.net'
};