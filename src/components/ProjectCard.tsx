import { Cpu, Package, Terminal, type LucideIcon } from 'lucide-react';
import type { Project, ProjectIcon } from '../content/profile';
import { WikiText } from '../wiki/WikiText';
import { BulletList } from './Experience';
import { ExternalLink } from './ExternalLink';
import { Reveal } from './Reveal';
import { TagList } from './Tag';

const ICONS: Record<ProjectIcon, LucideIcon> = { terminal: Terminal, cpu: Cpu, package: Package };

export function ProjectCard({ project }: { project: Project }) {
  const Icon = ICONS[project.icon];
  return (
    <Reveal delay={60}>
      <article>
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
          <Icon size={16} className="text-accent opacity-60" aria-hidden="true" />
          <h3 className="text-sm font-bold text-ink">
            <WikiText text={project.name} />
          </h3>
          <span className="text-[10px] text-muted">{project.tagline}</span>
        </div>
        <div className="mb-3 text-sm leading-relaxed text-body">
          <p>
            <WikiText text={project.description} />
          </p>
          {project.highlights && <BulletList items={project.highlights} />}
        </div>
        <TagList labels={project.stack} />
        <div className="mt-3 flex gap-4 text-xs">
          {project.links.map((link) => (
            <ExternalLink key={link.href} href={link.href}>
              {link.label}
            </ExternalLink>
          ))}
        </div>
      </article>
    </Reveal>
  );
}
