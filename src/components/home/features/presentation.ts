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

/** The scene copy. Its mobile size is mirrored by SCENE_TEXT_MOBILE_PX in constants.ts, which the narrow layout uses to size the copy block. */
export const SCENE_TEXT =
	'font-minecraft-sc text-[2rem] text-white drop-shadow-[0_0_16px_rgb(255_255_255/0.4)] [text-shadow:0_2px_10px_rgb(0_0_0/0.45)] md:text-[clamp(2rem,2.8vw,2.5rem)]';

