import { revalidatePath } from 'next/cache';

const TYPE_PATHS: Record<string, string> = {
  cafe: '/cafes',
  hotel: '/hotels',
  restaurant: '/restaurants',
  story: '/stories',
  food: '/food-and-drinks',
  travel: '/destinations',
  editorial: '/stories',
};

/**
 * Purge all pages that could be affected by an article change.
 * Called after create, update (including publish), and delete.
 */
export async function revalidateArticlePages(
  articleSlug: string,
  categorySlug: string,
  articleType: string
) {
  // Home page
  revalidatePath('/', 'page');

  // Article detail page — both the page itself and its layout
  revalidatePath(`/${categorySlug}/${articleSlug}`, 'page');
  revalidatePath(`/${categorySlug}/${articleSlug}`, 'layout');

  // Category list page (e.g. /cafes, /hotels)
  const listPath = TYPE_PATHS[articleType];
  if (listPath) {
    revalidatePath(listPath, 'page');
    revalidatePath(listPath, 'layout');
  }

  // /category/<slug> alternate route
  revalidatePath(`/category/${categorySlug}`, 'page');

  // Browse / search pages
  revalidatePath('/browse-stories', 'page');
  revalidatePath('/search', 'page');
}
