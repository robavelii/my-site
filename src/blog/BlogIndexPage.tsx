import React from 'react';
import { ArrowRight, BookOpen, Rss } from 'lucide-react';
import { PROJECTS } from '../data/constants';
import { Badge } from '../components/ui/Badge';
import { SectionHeader } from '../components/ui/SectionHeader';
import { POSTS, postUrl } from './posts';
import { formatDate } from './format';

const card =
  'border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 shadow-sm dark:shadow-none';
const barLabel =
  'font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400';
const tag =
  'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400';

/** The blog's front page, in the site's own language: a section header, cards and mono labels. */
export const BlogIndexPage: React.FC = () => {
  const [latest, ...earlier] = POSTS;
  const project = latest && PROJECTS.find((p) => p.id === latest.project);

  return (
    <div className="container mx-auto px-4 max-w-6xl">
      <p className="mb-6 inline-flex items-center gap-2 rounded border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 px-2.5 py-1 font-mono text-xs text-zinc-600 dark:text-zinc-400">
        <span aria-hidden="true">&gt;_</span> cat ~/blog/README
      </p>
      <SectionHeader eyebrow="Build notes" title="Blog" icon={BookOpen} />
      <p className="-mt-2 mb-10 max-w-2xl text-zinc-600 dark:text-zinc-400">
        What I built, how it works, what broke, what I’d keep.
      </p>

      {latest && (
        <article className={`${card} overflow-hidden`}>
          <div className="flex items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 px-5 py-3">
            <span className={barLabel}>Latest</span>
            <time
              dateTime={latest.date}
              className="font-mono text-xs text-zinc-500 dark:text-zinc-400"
            >
              {formatDate(latest.date)}
            </time>
          </div>

          <div className="grid gap-8 p-5 md:p-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="min-w-0">
              <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 text-balance">
                <a
                  href={postUrl(latest.slug)}
                  className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  {latest.title}
                </a>
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
                {latest.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge className={tag}>{latest.readingMinutes} min read</Badge>
                {project && <Badge className={tag}>project: {project.name}</Badge>}
                {latest.tags.map((t) => (
                  <Badge key={t} className={tag}>
                    #{t}
                  </Badge>
                ))}
              </div>

              <a
                href={postUrl(latest.slug)}
                className="mt-8 inline-flex items-center gap-2 rounded-md bg-zinc-900 px-5 py-3 text-sm font-medium text-zinc-50 shadow-sm transition-colors hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <span className="font-mono">[R]</span> Read the post
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {latest.sections.length > 0 && (
              <nav
                aria-label={`Sections of ${latest.title}`}
                className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 self-start"
              >
                <p
                  className={`${barLabel} border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 px-4 py-2.5`}
                >
                  What’s in it
                </p>
                <ol className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {latest.sections.map((section, i) => (
                    <li
                      key={section}
                      className="flex gap-3 px-4 py-2.5 text-sm text-zinc-700 dark:text-zinc-300"
                    >
                      <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 pt-0.5 tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {section}
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        </article>
      )}

      {earlier.length > 0 && (
        <section aria-labelledby="earlier-posts" className={`${card} mt-10 overflow-hidden`}>
          <h2 id="earlier-posts" className="sr-only">
            Earlier posts
          </h2>
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th scope="col" className={`${barLabel} px-5 py-3 font-medium w-40`}>
                  Date
                </th>
                <th scope="col" className={`${barLabel} px-5 py-3 font-medium`}>
                  Earlier posts
                </th>
                <th
                  scope="col"
                  className={`${barLabel} px-5 py-3 font-medium text-right hidden sm:table-cell`}
                >
                  Read
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {earlier.map((post) => (
                <tr
                  key={post.slug}
                  className="transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/30"
                >
                  <td className="px-5 py-4 align-top font-mono text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                  </td>
                  <td className="px-5 py-4">
                    <a
                      href={postUrl(post.slug)}
                      className="font-medium text-zinc-900 dark:text-zinc-100 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                    >
                      {post.title}
                    </a>
                    <p className="mt-1 text-zinc-600 dark:text-zinc-400">{post.summary}</p>
                  </td>
                  <td className="px-5 py-4 align-top text-right font-mono text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap hidden sm:table-cell">
                    {post.readingMinutes} min
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <p className="mt-8 font-mono text-xs text-zinc-500 dark:text-zinc-400">
        <a
          href="/blog/rss.xml"
          className="inline-flex items-center gap-1.5 hover:text-emerald-700 dark:hover:text-emerald-400"
        >
          <Rss className="h-3.5 w-3.5" aria-hidden="true" /> Subscribe by RSS
        </a>
      </p>
    </div>
  );
};
