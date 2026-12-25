import React, { useMemo } from 'react';
import { ArrowLeft, ExternalLink, Rss } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Github } from '../components/ui/BrandIcons';
import { PROJECTS } from '../data/constants';
import { POSTS, postUrl, type PostMeta, type PostModule } from './posts';
import { formatDate } from './format';
import { mdxComponents } from './mdx-components';
import { ContentsRail } from './ContentsRail';

interface PostPageProps {
  post: PostMeta;
  module: PostModule;
}

export const PostPage: React.FC<PostPageProps> = ({ post, module }) => {
  const Content = module.default;
  const sections = useMemo(
    () =>
      module.toc
        .flatMap((entry) => (entry.depth === 2 ? [entry] : (entry.children ?? [])))
        .filter((entry) => entry.depth === 2 && entry.id),
    [module]
  );
  const project = PROJECTS.find((p) => p.id === post.project);
  const index = POSTS.findIndex((p) => p.slug === post.slug);
  const newer = index > 0 ? POSTS[index - 1] : undefined;
  const older = index >= 0 ? POSTS[index + 1] : undefined;

  return (
    <article className="post">
      <header className="post-head">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
          <a
            href="/blog"
            className="inline-flex items-center gap-1 hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            ~/blog
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-700 dark:text-zinc-300">{post.slug}</span>
        </p>
        <h1 className="mt-4 text-3xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {post.title}
        </h1>
        <p className="post-dek mt-4 text-lg md:text-xl leading-relaxed text-zinc-600 dark:text-zinc-400">
          {post.summary}
        </p>
        <dl className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
          <div className="inline-flex items-center gap-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2 py-1">
            <dt className="text-zinc-500 dark:text-zinc-400">published</dt>
            <dd className="text-zinc-800 dark:text-zinc-200">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </dd>
          </div>
          {post.updated && (
            <div className="inline-flex items-center gap-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2 py-1">
              <dt className="text-zinc-500 dark:text-zinc-400">updated</dt>
              <dd className="text-zinc-800 dark:text-zinc-200">
                <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </dd>
            </div>
          )}
          <div className="inline-flex items-center gap-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2 py-1">
            <dt className="text-zinc-500 dark:text-zinc-400">read</dt>
            <dd className="text-zinc-800 dark:text-zinc-200">{post.readingMinutes} min</dd>
          </div>
          {project && (
            <div className="inline-flex items-center gap-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2 py-1">
              <dt className="text-zinc-500 dark:text-zinc-400">project</dt>
              <dd>
                <a
                  href="#about-the-project"
                  className="text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  {project.name}
                </a>
              </dd>
            </div>
          )}
        </dl>
        {post.tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Tags">
            {post.tags.map((t) => (
              <li key={t}>
                <Badge className="border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400">
                  #{t}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </header>

      <div className="post-grid">
        {sections.length > 0 && <ContentsRail sections={sections} />}
        <div className="post-body">
          <Content components={mdxComponents} />
        </div>
      </div>

      <footer className="post-end">
        {project && (
          <section
            className="post-project overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm dark:shadow-none"
            aria-labelledby="about-the-project"
          >
            <p className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              The project
            </p>
            <div className="p-5">
              <h2
                id="about-the-project"
                className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
              >
                About {project.name}
              </h2>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">{project.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <Badge
                    key={tech}
                    className="border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
                  >
                    {tech}
                  </Badge>
                ))}
              </div>
              <ul className="post-project-links">
                {project.links?.repo && (
                  <li>
                    <a href={project.links.repo}>
                      <Github className="icon" aria-hidden="true" />
                      Read the source
                    </a>
                  </li>
                )}
                {project.links?.demo && (
                  <li>
                    <a href={project.links.demo}>
                      <ExternalLink className="icon" aria-hidden="true" />
                      Try {project.name}
                    </a>
                  </li>
                )}
                <li>
                  <a href="/#projects">See it among my other projects</a>
                </li>
              </ul>
            </div>
          </section>
        )}

        <nav className="post-pager" aria-label="More posts">
          {older && (
            <a href={postUrl(older.slug)} rel="prev">
              <span className="post-pager-label">Older</span>
              {older.title}
            </a>
          )}
          {newer && (
            <a href={postUrl(newer.slug)} rel="next">
              <span className="post-pager-label">Newer</span>
              {newer.title}
            </a>
          )}
          <a href="/blog">
            <span className="post-pager-label">All posts</span>
            Build notes
          </a>
          <a href="/blog/rss.xml">
            <span className="post-pager-label">Follow along</span>
            <span className="inline-flex items-center gap-1.5">
              <Rss className="h-4 w-4" aria-hidden="true" /> RSS feed
            </span>
          </a>
        </nav>
      </footer>
    </article>
  );
};
