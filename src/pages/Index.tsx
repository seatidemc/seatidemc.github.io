import { Bento } from '@/components/home/Bento';
import { Faq } from '@/components/home/Faq';
import { Features } from '@/components/home/Features';
import { Hero } from '@/components/home/Hero';
import { Join } from '@/components/home/Join';
import { Nav } from '@/components/home/Nav';
import { Team } from '@/components/home/Team';
import { Timeline } from '@/components/home/Timeline';

export default function Index() {
	return (
		<>
			<a
				href="#main"
				className="sr-only rounded-full bg-ink px-4 py-2 text-canvas focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
			>
				跳到正文
			</a>
			<Nav />
			<main id="main" tabIndex={-1}>
				<Hero />
				<Bento />
				<Timeline />
				<Features />
				<Team />
				<Faq />
				<Join />
			</main>
		</>
	);
}