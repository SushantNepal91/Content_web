import { revalidatePath } from 'next/cache';

/**
 * Type-to-list-page mapping.
 * When an article of a given type is created/updated/deleted,
 * we purge the corresponding list page on Vercel's CDN.
 */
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
 *
 * @param articleSlug  The article's slug (used for the detail page URL)
 * @param categorySlug The category's slug (used for the /<category>/<slug> URL)
 * @param articleType  The article's type field (used to pick the list page)
 */
export async function revalidateArticlePages(
  articleSlug: string,
  categorySlug: string,
  articleType: string
) {
  // Home page
  revalidatePath('/');

  // Article detail page
  revalidatePath(`/${categorySlug}/${articleSlug}`);

  // Category list page (e.g. /cafes, /hotels)
  const listPath = TYPE_PATHS[articleType];
  if (listPath) revalidatePath(listPath);

  // /category/<slug> alternate route
  revalidatePath(`/category/${categorySlug}`);

  // Browse / search pages
  revalidatePath('/browse-stories');
  revalidatePath('/search');
}
