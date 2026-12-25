import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PostPage } from './PostPage';
import type { PostMeta, PostModule } from './posts';

const post: PostMeta = {
  slug: 'example',
  title: 'Example',
  summary: 'An example post.',
  date: '2026-11-04',
  tags: [],
  readingMinutes: 1,
  sections: [],
};
const module: PostModule = { default: () => null, frontmatter: post, toc: [] };

describe('PostPage', () => {
  it('says when a post was last updated', () => {
    render(<PostPage post={{ ...post, updated: '2026-12-25' }} module={module} />);
    expect(screen.getByText('updated').nextElementSibling).toHaveTextContent('25 December 2026');
  });

  it('shows only the publication date on a post that has not changed', () => {
    render(<PostPage post={post} module={module} />);
    expect(screen.getByText('published')).toBeInTheDocument();
    expect(screen.queryByText('updated')).toBeNull();
  });
});
