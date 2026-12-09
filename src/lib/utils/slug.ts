import slugify from 'slugify';

export function generateSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    trim: true,
  });
}

export async function ensureUniqueSlug(
  slug: string,
  model: { findOne: (query: object) => Promise<unknown> },
  excludeId?: string
): Promise<string> {
  let uniqueSlug = slug;
  let counter = 1;

  while (true) {
    const query: Record<string, unknown> = { slug: uniqueSlug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const existing = await model.findOne(query);
    if (!existing) break;

    uniqueSlug = `${slug}-${counter}`;
    counter++;
  }

  return uniqueSlug;
}

export function calculateReadingTime(blocks: Array<{ type: string; content?: string; quote?: string }>): number {
  const wordsPerMinute = 200;
  let totalWords = 0;

  blocks.forEach((block) => {
    if (block.type === 'text' && block.content) {
      // Strip HTML tags and count words
      const plainText = block.content.replace(/<[^>]*>/g, ' ');
      const words = plainText.trim().split(/\s+/).filter(Boolean);
      totalWords += words.length;
    } else if (block.type === 'quote' && block.quote) {
      const words = block.quote.trim().split(/\s+/).filter(Boolean);
      totalWords += words.length;
    }
  });

  return Math.max(1, Math.ceil(totalWords / wordsPerMinute));
}
