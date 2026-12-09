import CategoryListPage from '@/components/public/CategoryListPage';

export const dynamic = 'force-static';

export default async function RestaurantsPage() {
  return <CategoryListPage slug="restaurants" />;
}
