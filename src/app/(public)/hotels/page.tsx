import CategoryListPage from '@/components/public/CategoryListPage';

export const dynamic = 'force-static';

export default async function HotelsPage() {
  return <CategoryListPage slug="hotels" />;
}
