import { ArrowRight, Award, ExternalLink, Glasses, GraduationCap, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { coLeader, featuredProjects, teamLead, teamMembers, type TeamMember } from '../content/team';
import { Reveal } from '../components/motion';

function SkillChips({ skills }: { skills: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Skills">
      {skills.map((s) => (
        <li key={s} className="max-w-full rounded-full border border-[#2B3D5C] bg-[#0D1423] px-2.5 py-1 text-[11px] font-medium break-words text-[#CBD5E1]">
          {s}
        </li>
      ))}
    </ul>
  );
}

function RoleBadge({ role }: { role: TeamMember['role'] }) {
  const cls = role === 'Team Lead'
    ? 'border-cyan-500/50 bg-cyan-500/12 text-cyan-200'
    : role === 'Co-Leader'
      ? 'border-blue-500/50 bg-blue-500/12 text-blue-200'
      : 'border-[#2B3D5C] bg-[#0D1423] text-[#94A3B8]';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ${cls}`}>
      <Award size={12} aria-hidden /> {role}
    </span>
  );
}

/**
 * One consistent photo frame for every member (lead, co-leader, members):
 * same square container, same treatment. The photograph itself is
 * object-contain — complete, uncropped, undistorted, centered — whatever
 * its original aspect ratio. The letterbox area is filled with a blurred,
 * darkened copy of the same photo (decorative only) over the theme surface,
 * so frames look uniform without cutting off heads, hands or body parts.
 */
function PhotoFrame({ member, eager = false }: { member: TeamMember; eager?: boolean }) {
  return (
    <div className="relative aspect-square w-full min-w-0 overflow-hidden bg-[#0D1423]">
      {/* Inline height:100% because the global unlayered `img{height:auto}`
          in index.css would otherwise override Tailwind's layered h-full
          and let each photo's natural aspect stretch the square frame. */}
      <img src={member.photo} alt="" aria-hidden loading={eager ? undefined : 'lazy'}
        style={{ height: '100%' }}
        className="absolute inset-0 w-full scale-110 object-cover opacity-35 blur-2xl" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#080D18]/30 via-transparent to-[#080D18]/45" aria-hidden />
      <img src={member.photo} alt={member.photoAlt} loading={eager ? undefined : 'lazy'}
        style={{ height: '100%' }}
        className="absolute inset-0 w-full object-contain object-center" />
    </div>
  );
}

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <article className="sx-card sx-card-hover group flex h-full min-w-0 flex-col overflow-hidden transition-transform duration-300 sm:hover:-translate-y-1">
      <PhotoFrame member={member} />
      <div className="min-w-0 flex-1 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="min-w-0 text-lg font-bold break-words">{member.name}</h3>
          <RoleBadge role={member.role} />
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-[13px] text-[#94A3B8]">
          <GraduationCap size={15} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
          <span className="min-w-0 break-words">{member.education}</span>
        </p>
        <p className="mt-3 text-sm leading-relaxed break-words text-[#CBD5E1]">{member.bio}</p>
        {member.highlight && (
          <p className="mt-3 flex items-start gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/8 px-3.5 py-2.5 text-[13px] leading-relaxed break-words text-cyan-100">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
            <span className="min-w-0">{member.highlight}</span>
          </p>
        )}
        <div className="mt-4"><SkillChips skills={member.skills} /></div>
      </div>
    </article>
  );
}

export function Team() {
  return (
    <>
      <section className="sx-ambient relative overflow-hidden">
        <div className="sx-grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <Reveal className="relative mx-auto max-w-7xl px-4 pt-12 pb-10 text-center sm:px-6 sm:pt-16">
          <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">Our Team</p>
          <h1 className="sx-display mt-4 break-words">The people behind SHIELD-X</h1>
          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-[#94A3B8]">
            A student team building an AI-assisted application security platform — combining
            software engineering, artificial intelligence and cybersecurity.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl min-w-0 px-4 pb-14 sm:px-6 sm:pb-16" aria-label="Team members">
        {/* Team Lead — prominent */}
        <Reveal><article className="sx-card group grid min-w-0 overflow-hidden md:grid-cols-[380px_1fr] [&>*]:min-w-0">
          <div className="min-w-0 bg-[#0D1423] md:flex md:items-center">
            <PhotoFrame member={teamLead} eager />
          </div>
          <div className="min-w-0 p-5 sm:p-9">
            <RoleBadge role={teamLead.role} />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight break-words sm:text-4xl">{teamLead.name}</h2>
            <p className="mt-3 flex items-start gap-1.5 text-sm text-[#94A3B8]">
              <GraduationCap size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <span className="min-w-0 break-words">{teamLead.education}</span>
            </p>
            <p className="mt-4 max-w-2xl leading-relaxed break-words text-[#CBD5E1]">{teamLead.bio}</p>
            <div className="mt-6"><SkillChips skills={teamLead.skills} /></div>
            {teamLead.highlight && (
              <p className="mt-6 flex items-start gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/8 px-4 py-3 text-sm leading-relaxed text-cyan-100">
                <Sparkles size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
                <span className="min-w-0 break-words">{teamLead.highlight}</span>
              </p>
            )}
          </div>
        </article></Reveal>

        {/* Co-Leader — clear secondary leadership */}
        <Reveal delay={60}><article className="sx-card sx-card-hover group mt-6 grid min-w-0 overflow-hidden transition-transform duration-300 sm:grid-cols-[280px_1fr] sm:hover:-translate-y-0.5 [&>*]:min-w-0">
          <div className="min-w-0 bg-[#0D1423] sm:flex sm:items-center">
            <PhotoFrame member={coLeader} />
          </div>
          <div className="min-w-0 p-5 sm:p-7">
            <RoleBadge role={coLeader.role} />
            <h2 className="mt-3.5 text-2xl font-extrabold tracking-tight break-words">{coLeader.name}</h2>
            <p className="mt-2.5 flex items-start gap-1.5 text-sm text-[#94A3B8]">
              <GraduationCap size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <span className="min-w-0 break-words">{coLeader.education}</span>
            </p>
            <p className="mt-3.5 max-w-2xl leading-relaxed break-words text-[#CBD5E1]">{coLeader.bio}</p>
            <div className="mt-5"><SkillChips skills={coLeader.skills} /></div>
          </div>
        </article></Reveal>

        {/* Remaining members */}
        <div className="mt-6 grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
          {teamMembers.map((m, i) => (
            <Reveal key={m.name} delay={i * 60} className="h-full"><MemberCard member={m} /></Reveal>
          ))}
        </div>

        {/* Products & Projects */}
        <div className="mt-12 sm:mt-16">
          <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">Products &amp; Projects</p>
          <Reveal><h2 className="sx-h1 mt-3 break-words">Featured work</h2></Reveal>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 [&>*]:min-w-0">
            {featuredProjects.map((project, i) => (
              <Reveal key={project.name} delay={i * 60} className="h-full">
              <article className="sx-card sx-card-hover flex h-full min-w-0 flex-col p-5 transition-transform duration-300 sm:p-7 sm:hover:-translate-y-1">
                <div className="flex flex-col items-start gap-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2B3D5C] bg-[#0D1423] text-[#22D3EE]">
                    {project.name === 'SHIELD-X'
                      ? <ShieldCheck size={20} aria-hidden />
                      : <Glasses size={20} aria-hidden />}
                  </span>
                  <span className="min-w-0 text-xs font-medium tracking-wide break-words text-[#94A3B8] uppercase min-[420px]:text-right">
                    {project.category}
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-extrabold tracking-tight break-words">{project.name}</h3>
                <p className="mt-3 leading-relaxed break-words text-[#CBD5E1]">{project.description}</p>
                {project.contributors && (
                  <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-[#94A3B8]">
                    <Users size={15} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
                    <span className="min-w-0 break-words">{project.contributors}</span>
                  </p>
                )}
                {project.status && (
                  <p className="mt-2 text-sm text-[#94A3B8]">{project.status}</p>
                )}
                {project.link && (
                  <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <a href={project.link.href}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#22D3EE] transition hover:underline">
                      {project.link.label} <ArrowRight size={15} aria-hidden />
                    </a>
                    <a href="https://shieldx-by-st.vercel.app/" target="_blank" rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium break-all text-[#94A3B8] transition hover:text-white">
                      Live site <ExternalLink size={14} aria-hidden />
                    </a>
                  </p>
                )}
              </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
