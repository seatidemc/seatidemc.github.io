import { ExternalLink, Users } from "pixelarticons/react";
import { teamMembers } from "@/content/home";
import type { TeamMember } from "@/content/home";
import { Reveal } from "@/components/motion/Reveal";
import { Glass } from "@/components/ui/Glass";
import { SectionTitle } from "@/components/ui/SectionTitle";

/** Feathers the section's ambient glow into the canvas, so neither edge leaves a seam. */
const GLOW_MASK =
  "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)";

/** A member's round portrait; without an avatar it falls back to the first character of the name. */
function MemberAvatar({ member }: { member: TeamMember }) {
  if (member.avatar) {
    return (
      <img
        src={member.avatar}
        alt=""
        width={56}
        height={56}
        loading="lazy"
        decoding="async"
        className="size-14 shrink-0 rounded-full border border-white/15 object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="grid size-14 shrink-0 place-items-center rounded-full border border-white/12 bg-[linear-gradient(160deg,rgb(78_161_255/0.15),rgb(48_82_158/0.08))] font-minecraft-sc text-[20px] leading-none text-ink"
    >
      {member.name.slice(0, 1)}
    </span>
  );
}

/** One member's card: portrait, name and role, a short bio, then the areas they cover. */
function MemberCard({ member, delay }: { member: TeamMember; delay: number }) {
  return (
    <Reveal variant="scale" delay={delay} className="h-full">
      <Glass
        tone={0.06}
        blur={12}
        className="flex h-full flex-col rounded-glass p-6"
      >
        <div className="flex items-center gap-4">
          <MemberAvatar member={member} />
          <div className="min-w-0">
            <h3 className="text-[17px] font-semibold leading-tight text-ink">
              {member.name}
              {member.nameNote ? (
                <span className="ml-1 font-normal text-ink-faint">
                  {member.nameNote}
                </span>
              ) : null}
            </h3>
            <p className="mt-1 text-[13px] text-ink-faint">{member.role}</p>
          </div>
        </div>

        <p className="mt-5 flex-1 text-[14px] leading-[1.85] text-ink-soft sm:text-[15px]">
          {member.bio}
        </p>

        {member.focus?.length ? (
          <ul className="mt-5 flex flex-wrap gap-2">
            {member.focus.map((area) => (
              <li
                key={area}
                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[12px] text-ink-faint"
              >
                {area}
              </li>
            ))}
          </ul>
        ) : null}

        {member.links?.length ? (
          <ul className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/8 pt-4">
            {member.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-[12.5px] text-ink-faint transition-colors hover:text-ink"
                >
                  {link.label}
                  <ExternalLink
                    width={13}
                    height={13}
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </Glass>
    </Reveal>
  );
}

/** A cool haze that reaches above the section, so the departing stage dissolves into it. */
const SEAM_HAZE =
  "radial-gradient(54% 46% at 50% 60%, rgb(46 112 168 / 0.055), transparent 72%)";
const SEAM_MASK =
  "linear-gradient(to bottom, transparent 0%, black 42%, black 76%, transparent 100%)";

export function Team() {
  return (
    <section id="team" className="relative py-[clamp(4.5rem,9vw,8rem)]">
      {/* Carries the cool light up over the stage's own foot fade, bridging the two sections. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[30vh] h-[58vh]"
        style={{
          background: SEAM_HAZE,
          maskImage: SEAM_MASK,
          WebkitMaskImage: SEAM_MASK,
        }}
      />
      {/* A quiet cool glow behind the cards, dissolving into the canvas before the FAQ. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(28rem_18rem_at_32%_38%,rgb(46_112_168/0.08),transparent_72%),radial-gradient(24rem_16rem_at_74%_64%,rgb(48_82_158/0.055),transparent_74%)]"
        style={{ maskImage: GLOW_MASK, WebkitMaskImage: GLOW_MASK }}
      />
      <div className="relative mx-auto w-full max-w-[1100px] px-5">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-14">
          {/* The heading keeps to its own column beside the cards on wide screens. */}
          <Reveal variant="left" className="mt-8 lg:w-[36%] lg:shrink-0">
            <SectionTitle
              align="left"
              prefixIcon={Users}
              prefixIconEndColor="#ffcf1e"
              description="SEATiDE 由几名玩家在业余时间共同维护：游戏里的世界、服务器背后的技术，以及你正在浏览的这个网站，都来自他们。"
            >
              运营团队
            </SectionTitle>
          </Reveal>

          {/* Two across below the split, then one per row beside the heading. */}
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {teamMembers.map((member, index) => (
              <MemberCard
                key={member.name}
                member={member}
                delay={index * 90}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
