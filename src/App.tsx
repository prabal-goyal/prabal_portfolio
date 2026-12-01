import { BookOpen, Code, Link, Mail, Phone } from 'lucide-react';
import { ExternalLink } from './components/ExternalLink';
import { RoleBlock } from './components/Experience';
import { PlainLink } from './components/PlainLink';
import { ProjectCard } from './components/ProjectCard';
import { Reveal } from './components/Reveal';
import { Section } from './components/Section';
import { Tag } from './components/Tag';
import { Typewriter } from './components/Typewriter';
import { about, contact, education, name, projects, roleLine, roles, skillGroups, tagline } from './content/profile';
import { useWikiTrail } from './wiki/context';
import { WikiPanel } from './wiki/WikiPanel';
import { WikiProvider } from './wiki/WikiProvider';
import { WikiText } from './wiki/WikiText';

const ROLE_REVEAL_DELAY_MS = 80;
const ROLE_REVEAL_STEP_MS = 40;

function Header() {
  return (
    <header className="mb-20">
      <div className="motion-safe:animate-fade-down">
        <h1 className="mb-4 text-3xl font-bold tracking-tight text-ink md:text-4xl">{name}</h1>
        <p className="max-w-md text-sm leading-relaxed">
          <span className="text-muted">{roleLine}</span>
          <Typewriter text={tagline} />
        </p>
      </div>
      <div className="motion-safe:animate-fade-in-late">
        <div className="mt-6 flex flex-wrap gap-4 text-xs text-muted">
          <PlainLink href={`mailto:${contact.email}`}>
            <Mail size={13} aria-hidden="true" /> {contact.email}
          </PlainLink>
          <ExternalLink href={contact.github}>
            <Code size={13} aria-hidden="true" /> github.com/prabal-goyal
          </ExternalLink>
          <ExternalLink href={contact.linkedin}>
            <Link size={13} aria-hidden="true" /> linkedin.com/in/prabal-goyal
          </ExternalLink>
        </div>
        <p className="mt-6 flex gap-2 text-[11px] leading-relaxed text-muted">
          <BookOpen size={13} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <span>
            Click any word to look it up. Dotted terms have my own notes, and every word in a definition is
            clickable too.
          </span>
        </p>
      </div>
    </header>
  );
}

function About() {
  return (
    <Section title="About">
      <Reveal delay={100}>
        <div className="space-y-4 text-sm leading-[1.8] text-body">
          <p>
            <WikiText text={about.intro} />
          </p>
          <p>
            <WikiText text={about.focusLead} />
            <span className="font-semibold text-accent">
              <WikiText text={about.focusHighlight} />
            </span>
            <WikiText text={about.focusTail} />
          </p>
        </div>
      </Reveal>
    </Section>
  );
}

function Skills() {
  return (
    <Section title="Systems">
      <Reveal delay={80}>
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          {skillGroups.map((group) => (
            <div key={group.label}>
              <span className="mb-2 block text-[10px] font-semibold tracking-wider text-accent uppercase opacity-80">
                {group.label}
              </span>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item, index) => (
                  <Tag key={item} label={item} index={index} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

function EducationSection() {
  return (
    <Section title="Education">
      <Reveal delay={80}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-sm font-bold text-ink">{education.degree}</h3>
          <span className="text-xs text-muted">{education.period}</span>
        </div>
        <p className="mt-1 text-sm text-body">
          {education.school} · {education.detail}
        </p>
      </Reveal>
    </Section>
  );
}

function Footer() {
  return (
    <Reveal>
      <footer className="border-t border-line pt-12">
        <div className="flex flex-wrap gap-6 text-xs text-muted">
          <PlainLink href={`tel:${contact.phone.replace(/\s/g, '')}`}>
            <Phone size={12} aria-hidden="true" /> {contact.phone}
          </PlainLink>
          <PlainLink href={`mailto:${contact.email}`}>{contact.email}</PlainLink>
          <ExternalLink href={contact.github}>GitHub</ExternalLink>
          <ExternalLink href={contact.linkedin}>LinkedIn</ExternalLink>
          <ExternalLink href={contact.arcade}>Arcade version</ExternalLink>
        </div>
      </footer>
    </Reveal>
  );
}

function Page() {
  const wikiOpen = useWikiTrail().length > 0;
  return (
    // While the wiki is a bottom sheet (narrow screens), pad the page so the sheet never hides the end of it.
    <div className={`min-h-screen bg-paper font-mono text-ink ${wikiOpen ? 'pb-[55vh] min-[1440px]:pb-0' : ''}`}>
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 bg-linear-to-r from-transparent via-accent to-transparent motion-safe:animate-fade-in-bar" />
      <main className="mx-auto max-w-[680px] px-6 py-20 md:py-28">
        <Header />
        <About />
        <Section title="Experience">
          <div className="space-y-12">
            {roles.map((role, index) => (
              <RoleBlock key={role.title} role={role} delay={ROLE_REVEAL_DELAY_MS + index * ROLE_REVEAL_STEP_MS} />
            ))}
          </div>
        </Section>
        <Section title="Projects">
          <div className="space-y-12">
            {projects.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </Section>
        <Skills />
        <EducationSection />
        <Footer />
      </main>
      <WikiPanel />
    </div>
  );
}

export default function App() {
  return (
    <WikiProvider>
      <Page />
    </WikiProvider>
  );
}
