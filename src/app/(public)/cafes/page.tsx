import CategoryListPage from '@/components/public/CategoryListPage';

export const revalidate = 60;

export default async function CafesPage() {
  return <CategoryListPage slug="cafes" />;
}
