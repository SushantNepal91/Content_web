import CategoryListPage from '@/components/public/CategoryListPage';

export const revalidate = 60;

export default async function HotelsPage() {
  return <CategoryListPage slug="hotels" />;
}
