import { Blocks, Link, Sparkles, Users } from 'pixelarticons/react';
import { milestones } from '@/content/home';

/** The present milestone, whose photograph and copy open the stage. */
export const PRESENT = milestones[milestones.length - 1];

export const SUFFIX = '的我们，是一个基于Paper服务端的生存玩法公益服务器。';
export const SUFFIX_LENGTH = SUFFIX.length;

export const YEAR_CLASS = 'font-minecraft-sc leading-none';

export const TITLE_TEXT =
	'font-minecraft-sc text-[2.5rem] text-white [text-shadow:0_2px_10px_rgb(0_0_0/0.45)] md:text-[clamp(3rem,5.5vw,4.5rem)]';

/** The title's white bloom. It sits on the painted copy alone: a filter over the hidden layout copy would paint its glow. */
export const TITLE_GLOW = 'drop-shadow-[0_0_18px_rgb(255_255_255/0.45)]';

export const SCENE_TEXT =
	'font-minecraft-sc text-[1.5rem] text-white drop-shadow-[0_0_16px_rgb(255_255_255/0.4)] [text-shadow:0_2px_10px_rgb(0_0_0/0.45)] md:text-[clamp(2rem,2.8vw,2.5rem)]';

/** Icon and accent each scene's label settles on, pulled from its backdrop: autumn amber, grass green, cherry pink, web blue. */
export const SCENE_META = [
	{ Icon: Users, color: '#efb64a' },
	{ Icon: Blocks, color: '#8fd66e' },
	{ Icon: Sparkles, color: '#f2a9d1' },
	{ Icon: Link, color: '#6ec1ff' }
];