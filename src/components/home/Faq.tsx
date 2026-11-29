import { useId, useState } from 'react';
import { CircleQuestion, Plus } from 'pixelarticons/react';
import { Reveal } from '@/components/motion/Reveal';
import { Glass } from '@/components/ui/Glass';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { faqs, siteLinks } from '@/content/home';

/** The canvas colour the section head fades out of, carrying the feature backdrop's foot fade on. */
const HEAD_FADE = 'linear-gradient(to bottom, var(--color-canvas) 0%, transparent 100%)';

export function Faq() {
	const [openIndex, setOpenIndex] = useState<number | null>(null);
	const baseId = useId();

	return (
		<section id="faq" className="relative py-[clamp(4.5rem,9vw,8rem)]">
			{/* The feature backdrop above dissolves into the canvas; the section head picks that same
			    canvas up and lets it go, so the two backgrounds meet in one gradient. */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 h-[clamp(7rem,16vh,14rem)]"
				style={{ background: HEAD_FADE }}
			/>
			<div className="relative mx-auto w-full max-w-[900px] px-5">
				<Reveal className="mt-8 mb-12">
					<SectionTitle
						align="center"
						prefixIcon={CircleQuestion}
						prefixIconEndColor="#4ea1ff"
					>
						常见问题
					</SectionTitle>
				</Reveal>

				<div className="flex flex-col gap-3">
					{faqs.map((faq, index) => {
						const isOpen = openIndex === index;
						const buttonId = `${baseId}-q-${index}`;
						const panelId = `${baseId}-a-${index}`;

						return (
							<Reveal key={faq.question} delay={index * 70}>
								<Glass tone={0.06} blur={12} className="card-press overflow-hidden rounded-glass">
									<h3>
										<button
											type="button"
											id={buttonId}
											aria-expanded={isOpen}
											aria-controls={panelId}
											onClick={() => setOpenIndex(isOpen ? null : index)}
											className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left"
										>
											<span className="text-[15px] font-medium text-ink sm:text-[16px]">
												{faq.question}
											</span>
											<Plus
												width={18}
												height={18}
												shapeRendering="crispEdges"
												aria-hidden="true"
												className={`shrink-0 text-ink-faint transition-transform duration-300 ease-out ${isOpen ? 'rotate-45' : ''}`}
											/>
										</button>
									</h3>
									<div
										id={panelId}
										role="region"
										aria-labelledby={buttonId}
										inert={!isOpen}
										className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
									>
										<div className="overflow-hidden">
											<p className="px-6 pb-6 text-[14px] leading-[1.85] text-ink-soft sm:text-[15px]">
												{faq.answer}
											</p>
										</div>
									</div>
								</Glass>
							</Reveal>
						);
					})}
				</div>

				<Reveal variant="fade" delay={120}>
					<p className="mt-7 text-center text-[13px] text-ink-faint">
						更多问题，欢迎查阅{' '}
						<a
							href={siteLinks.wiki}
							target="_blank"
							rel="noreferrer noopener"
							className="text-ink-soft underline decoration-brand/50 decoration-1 underline-offset-4 transition-colors hover:text-ink"
						>
							服务器文档
						</a>
					</p>
				</Reveal>
			</div>
		</section>
	);
}