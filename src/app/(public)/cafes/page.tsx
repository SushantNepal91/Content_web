import CategoryListPage from '@/components/public/CategoryListPage';

export const revalidate = 300;

export default async function CafesPage() {
  return <CategoryListPage slug="cafes" />;
}
