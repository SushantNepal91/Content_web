import CategoryListPage from '@/components/public/CategoryListPage';

export const revalidate = 300;

export default async function StoryPage() {
  return <CategoryListPage slug="stories" />;
}
