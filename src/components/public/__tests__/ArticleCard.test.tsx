import React from 'react';
import { render, screen } from '@testing-library/react';
import ArticleCard from '@/components/public/ArticleCard';

const mockArticle = {
  title: 'Test Article',
  slug: 'test-article',
  excerpt: 'An excerpt',
  featuredImage: '/test.jpg',
  featuredImageAlt: 'Test image',
  publishedAt: new Date().toISOString(),
  readingTime: 3,
  author: { name: 'Author' },
  category: { slug: 'story', name: 'Story' },
};

test('renders article title', () => {
  render(<ArticleCard article={mockArticle as any} />);
  expect(screen.getByText('Test Article')).toBeInTheDocument();
});
