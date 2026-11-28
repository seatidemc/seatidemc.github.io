export type TimelineEntry = {
	year: string;
	title: string;
	body: string;
	images?: string[];
};

export const timeline: TimelineEntry[] = [
	{
		year: '2017',
		title: 'LANDLiFE',
		body: '一个小型模组服务器。空岛主城，以及用 DreamWeaver 模板搭起来的网站。',
		images: ['./era/2017.webp']
	},
	{
		year: '2019',
		title: 'SoTap 子服务器',
		body: 'SEATiDE 正式成立，作为 SoTap 的子服务器独立运行，主打周目模组玩法，峰值 12 人。',
		images: [
			'./era/2019-2023-1.webp',
			'./era/2019-2023-2.webp',
			'./era/2019-2023-3.webp',
			'./era/2019-2023-4.webp',
			'./era/2019-2023-5.webp',
			'./era/2019-2023-6.webp'
		]
	},
	{
		year: '2024',
		title: 'Seati',
		body: 'SoTap 解散后独立运行，全面转向阿里云抢占式实例；同年 9 月解散。',
		images: [
			'./era/2024-1.webp',
			'./era/2024-2.webp',
			'./era/2024-3.webp',
			'./era/2024-4.webp',
			'./era/2024-5.webp'
		]
	},
	{
		year: '2025',
		title: 'SEATiDE_pre',
		body: '重组为公益原版插件服务器，以迭代后的技术运行。',
		images: ['./era/2025-1.webp', './era/2025-2.webp', './era/2025-3.webp', './era/2025-4.webp']
	}
];