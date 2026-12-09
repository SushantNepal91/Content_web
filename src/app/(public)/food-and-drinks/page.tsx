import CategoryListPage from '@/components/public/CategoryListPage';

export const revalidate = 300;

export default async function FoodAndDrinksPage() {
  return <CategoryListPage slug="food-and-drinks" />;
}
