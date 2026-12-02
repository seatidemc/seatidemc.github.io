export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
	{ label: '配置', href: '#specs' },
	{ label: '历程', href: '#story' },
	{ label: '特色', href: '#world' },
	{ label: '团队', href: '#team' },
	{ label: '常见问题', href: '#faq' }
];

export type Milestone = {
	year: string;
	title: string;
	body: string;
	image: string;
	imageAlt: string;
};

export const milestones: Milestone[] = [
	{
		year: '2017',
		title: 'LANDLiFE',
		body: '一个小型模组服务器。空岛主城，以及用 DreamWeaver 模板搭起来的网站。',
		image: '/img/era/2017.webp',
		imageAlt: '2017 年空岛主城的截图'
	},
	{
		year: '2019',
		title: 'SoTap 子服务器',
		body: 'SEATiDE 正式成立，作为 SoTap 的子服务器独立运行，主打周目模组玩法，峰值 12 人。',
		image: '/img/era/2019-2023-1.webp',
		imageAlt: 'SoTap 子服务器时期的截图'
	},
	{
		year: '2024',
		title: 'Seati',
		body: 'SoTap 解散后独立运行，全面转向阿里云抢占式实例；同年 9 月解散。',
		image: '/img/era/2024-1.webp',
		imageAlt: 'Seati 时期的服务器截图'
	},
	{
		year: '2025',
		title: 'SEATiDE_pre',
		body: '重组为公益原版插件服务器，以迭代后的技术运行。',
		image: '/img/era/2025-1.webp',
		imageAlt: 'SEATiDE_pre 时期的服务器截图'
	},
	{
		year: '现在',
		title: 'SEATiDE',
		body: '如今，服务器以公益原版插件服的形态持续运行：世界永久保存，版本紧跟 Mojang 正式版。',
		image: '/img/era/present.webp',
		imageAlt: '当前服务器的截图'
	}
];

export type SceneItem = {
	keyword: string;
	texture: string;
	name: string;
};

export type Scene = {
	label: string;
	body: string;
	image: string;
	items: SceneItem[];
};

// 物品材质来自 Minecraft 26.3 客户端 assets/minecraft/textures/item（16×16 透明 PNG）
export const scenes: Scene[] = [
	{
		label: '简单的社群',
		body: '这里没有复杂的圈层或权限组，管理员的概念也被淡化，只为你提供纯粹的游戏体验。',
		image: '/img/scenes/simple-community.webp',
		items: [
			{ keyword: '权限组', texture: 'trial_key', name: '试炼钥匙' },
			{ keyword: '游戏体验', texture: 'experience_bottle', name: '附魔之瓶' }
		]
	},
	{
		label: '尽情发挥',
		body: '无论是白手起家的硬核生存，还是收集材料去建筑，乃至构造整个服务器的交运基础设施，我们欢迎任何形式的创造。',
		image: '/img/scenes/creation.webp',
		items: [
			{ keyword: '白手起家', texture: 'wooden_pickaxe', name: '木镐' },
			{ keyword: '收集材料', texture: 'bundle', name: '收纳袋' },
			{ keyword: '交运基础设施', texture: 'minecart', name: '矿车' }
		]
	},
	{
		label: '不止原版',
		body: '在原版生存的基础上，我们加入了与世界观相融的额外游戏内容供你来探索和体验，并会不定期地增添全新内容。',
		image: '/img/scenes/beyond-vanilla.webp',
		items: [
			{ keyword: '世界观', texture: 'filled_map', name: '地图' },
			{ keyword: '探索', texture: 'spyglass', name: '望远镜' },
			{ keyword: '体验', texture: 'experience_bottle', name: '附魔之瓶' }
		]
	},
	{
		label: '互联互通',
		body: '游戏之外，我们开发了专门服务于玩家的网页，随时随地都可以通过浏览器查看游戏数据、分享游戏体验和参与游戏交互。',
		image: '/img/scenes/interconnect.webp',
		items: [
			{ keyword: '网页', texture: 'paper', name: '纸' },
			{ keyword: '随时随地', texture: 'compass_00', name: '指南针' },
			{ keyword: '浏览器', texture: 'chrome', name: 'Chrome' }
		]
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

/** 一位运营团队成员。字段都可直接增删：不填 `since`、`focus`、`links` 时，卡片会自动略去对应区域。 */
export type TeamMember = {
	/** 显示名，可以是昵称或游戏 ID。 */
	name: string;
	/** 一行职务，例如「服务器运营」「开发与架构」。 */
	role: string;
	/** 一两句话：主要负责什么，或在这个服务器里做些什么。 */
	bio: string;
	/** 加入年份，写成 `'2019'` 这样。 */
	since?: string;
	/** 负责的领域，显示为卡片底部的小标签。 */
	focus?: string[];
	/**
	 * 可选头像路径，放在 `public/img/team/` 下，例如 `/img/team/xxx.webp`。
	 * 不填时用名字的第一个字显示为圆形字标。
	 */
	avatar?: string;
	/** 可选的外链，例如 GitHub 或个人主页。 */
	links?: { label: string; href: string }[];
};

// 目前是两条模板。运营团队预计会有 2 名成员，替换下面的名字、职务和简介即可。
export const teamMembers: TeamMember[] = [
	{
		name: '成员一',
		role: '服务器运营',
		bio: '负责日常运营与白名单审核，也维护服务器文档，并把玩家的反馈带回到每一次更新里。',
		since: '2019',
		focus: ['日常运营', '白名单', '文档维护']
	},
	{
		name: '成员二',
		role: '开发与架构',
		bio: '维护服务器端与网页平台，跟进游戏版本，负责云实例的调度与那些看不见的底层工具。',
		since: '2021',
		focus: ['服务端', '网页平台', '实例调度']
	}
];

export type HeroSlide = {
	/** The 1280-wide variant. */
	src: string;
	/** Responsive candidates for the banner background. */
	srcSet: string;
};

export const heroSlides: HeroSlide[] = [
	{
		src: '/img/hero/basalt-dock-1280.webp',
		srcSet: '/img/hero/basalt-dock-1280.webp 1280w, /img/hero/basalt-dock-2560.webp 2560w'
	},
	{
		src: '/img/hero/starlit-cabins-1280.webp',
		srcSet: '/img/hero/starlit-cabins-1280.webp 1280w, /img/hero/starlit-cabins-2560.webp 2560w'
	},
	{
		src: '/img/hero/plains-fields-1280.webp',
		srcSet: '/img/hero/plains-fields-1280.webp 1280w, /img/hero/plains-fields-2560.webp 2560w'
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
	github: 'https://github.com/seatidemc'
};