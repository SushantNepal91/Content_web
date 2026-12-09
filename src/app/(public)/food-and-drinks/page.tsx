import CategoryListPage from '@/components/public/CategoryListPage';

export const revalidate = 60;

export default async function FoodAndDrinksPage() {
  return <CategoryListPage slug="food-and-drinks" />;
}
