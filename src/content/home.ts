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
		body: '一个小型模组服务器，这段时期你可以看到种着奇花异草的空岛主城，以及用 DreamWeaver 模板搭起来的网站。',
		image: '/img/era/2017.webp',
		imageAlt: '2017 年空岛主城的截图'
	},
	{
		year: '2019',
		title: 'SoTap 子服务器',
		body: '潮汐服务器从这里开始，作为 SoTap 的子服务器运行，主打民主周目制模组玩法——一个周目玩完就删档、投票、换主题重新开始。',
		image: '/img/era/2019-2023-1.webp',
		imageAlt: 'SoTap 子服务器时期的截图'
	},
	{
		year: '2024',
		title: 'Seati',
		body: 'SoTap 解散后，Seatide 去掉“de”变为 Seati 独立运行，全面转向阿里云抢占式实例。由于玩家低迷，同年 9 月解散。',
		image: '/img/era/2024-1.webp',
		imageAlt: 'Seati 时期的服务器截图'
	},
	{
		year: '2025',
		title: 'SEATiDE_pre',
		body: '2025 年初，原服务器成员重组为一个纯净的原版生存服务器，运行在一台位于苏州的本地 Mac Mini 上，后又迁移到深圳的主机运行（确信）。',
		image: '/img/era/2025-1.webp',
		imageAlt: 'SEATiDE_pre 时期的服务器截图'
	},
	{
		year: '现在',
		title: 'SEATiDE',
		body: '如今，服务器借助迭代后的技术，以公益原版插件服的形态继续运行。世界永久保存，版本紧跟 Mojang 正式版，并会不定期向游戏中添加新玩法。',
		image: '/img/era/present.webp',
		imageAlt: '当前服务器的截图'
	}
];

export type SceneItem = {
	keyword: string;
	texture: string;
	name: string;
};

/**
 * 一个场景，也是特色部分的一屏。场景按数组顺序讲述，可自由增删：每个场景自带 label 卡片
 * 的文字与材质，以及自己的背景图、正文和正文里的关键词。
 */
export type Scene = {
	/** 场景的 label 卡片。 */
	label: {
		/** 卡片上的文字。 */
		text: string;
		/** 卡片图标：`public/img/items/` 下的 Minecraft 物品材质名（16×16 PNG）。 */
		texture: string;
		/** 材质对应的物品名，用作 hover 提示。 */
		name: string;
	};
	body: string;
	image: string;
	items: SceneItem[];
};

// 物品材质来自 Minecraft 26.3 客户端 assets/minecraft/textures/item（16×16 透明 PNG）
export const scenes: Scene[] = [
	{
		label: { text: '和谐的社群', texture: 'bell', name: '钟' },
		body: '这里没有复杂的圈层或权限组，管理员的概念也被淡化，只为你提供纯粹的游戏体验。',
		image: '/img/scenes/simple-community.webp',
		items: [
			{ keyword: '权限组', texture: 'trial_key', name: '试炼钥匙' },
			{ keyword: '游戏体验', texture: 'experience_bottle', name: '附魔之瓶' }
		]
	},
	{
		label: { text: '尽情发挥', texture: 'glow_item_frame', name: '荧光物品展示框' },
		body: '无论是白手起家的硬核生存，还是收集材料去建筑，乃至构造整个服务器交通，我们欢迎任何形式的创造。',
		image: '/img/scenes/creation.webp',
		items: [
			{ keyword: '白手起家', texture: 'wooden_pickaxe', name: '木镐' },
			{ keyword: '收集材料', texture: 'bundle', name: '收纳袋' },
			{ keyword: '服务器交通', texture: 'minecart', name: '矿车' }
		]
	},
	{
		label: { text: '不止原版', texture: 'amethyst_shard', name: '紫水晶碎片' },
		body: '在原版生存的基础上，开发团队会定期围绕世界观、结合玩家反馈向游戏添加新主题内容，当前正开发的是网络科技。',
		image: '/img/scenes/beyond-vanilla.webp',
		items: [
			{ keyword: '世界观', texture: 'filled_map', name: '地图' },
			{ keyword: '玩家反馈', texture: 'oak_sign', name: '橡木告示牌' },
			{ keyword: '网络科技', texture: 'copper_ingot', name: '铜锭' }
		]
	},
	{
		label: { text: '互联互通', texture: 'ender_pearl', name: '末影珍珠' },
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
		question: '有白名单吗？需要正版吗？',
		answer: '需要白名单和正版才能加入服务器。白名单可通过填写问卷获取（5 分钟内可完成且问卷题目没有对错之分）。正版可在 Mojang 官网购买。'
	},
	{
		question: '是常驻运行的吗？',
		answer: '不是。服务器基于阿里云抢占式实例，当服务器超过一个小时没有任何人上线时，将会关闭。之后如需上线，可在玩家中心自助开启服务器。开服用时约 3 分钟。'
	},
	{
		question: 'IP 地址是什么？',
		answer: '服务器的 IP 地址不固定，且只有在运行时才有可用的 IP 地址。你可以在玩家中心复制最新的 IP 地址，或者也可以用 play.seatide.net 域名加入。'
	},
	{
		question: '游戏版本是？',
		answer: '国际 Java 版 26.3。通常，我们会紧跟 Mojang 的最新版本，这取决于 Paper 服务端稳定版的推出速度。'
	},
	{
		question: '配置是怎样的？',
		answer: '整体上，服务器的配置为 2–8 核 vCPU、8–64 GiB 运行内存、100Mbps（峰值）国内 BGP 带宽。CPU 型号为英特尔至强二代、六代服务器 CPU。以上配置随当前玩家数量和世界运行需求动态调整。'
	},
	{
		question: '有客户端或整合包吗？',
		answer: '没有。原版启动器可以直接进入，也可以自备整合包。'
	},
	{
		question: '是永久周目吗？',
		answer: '是的，服务器是永久世界存档。'
	},
	{
		question: '有备份吗？',
		answer: '有的。分为本地备份和 OSS 备份两层，在服务器运行的实例机上每 5 分钟备份一次，OSS 上每 10 分钟备份一次。备份的内容只包含世界存档。'
	}
];

/** 一位运营团队成员。字段都可直接增删：不填 `since`、`focus`、`links` 时，卡片会自动略去对应区域。 */
export type TeamMember = {
	/** 显示名，可以是昵称或游戏 ID。 */
	name: string;
	/** 附在名字后的补充说明，显示为暗色，例如 `(Subilan)`。 */
	nameNote?: string;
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
		name: 'Haskell',
		// nameNote: '(Subilan)',
		role: 'Owner',
		bio: '负责服务器运行基础设施的开发和维护，以及所有网页前端的设计与实现等。',
		avatar: '/img/team/haskell.webp',
		focus: ['服务器', '网页前端', '玩家中心']
	},
	{
		name: 'litterwhite',
		role: 'Plugin Developer',
		avatar: '/img/team/litterwhite.webp',
		bio: '不定期提出新的游戏想法，不定期设计和开发新插件，实现新玩法。',
		focus: ['插件']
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
		href: 'https://lab.seatide.net/#/survey/apply',
		note: '大约 5 分钟',
		primary: true,
		external: true
	},
	{
		label: '加入 QQ 群',
		href: 'https://qm.qq.com/q/BiEEaafhFC',
		note: '1065909658',
		external: true,
		glass: true
	}
];

export const siteLinks = {
	wiki: 'https://wiki.seatide.net',
	aliyunmc: 'https://github.com/Subilan/go-aliyunmc',
	github: 'https://github.com/seatidemc'
};
