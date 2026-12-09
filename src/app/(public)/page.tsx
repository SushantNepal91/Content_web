import { Suspense } from 'react';
import { Metadata } from 'next';
import HeroSection from '@/components/public/home/HeroSection';
import FeaturedGrid from '@/components/public/home/FeaturedGrid';
import CategoryExplorer from '@/components/public/home/CategoryExplorer';
import LatestStories from '@/components/public/home/LatestStories';
import InstagramSection from '@/components/public/home/InstagramSection';
import PopularStories from '@/components/public/home/PopularStories';
import NewsletterSection from '@/components/public/NewsletterSection';
import ArticleCardSkeleton from '@/components/public/ArticleCardSkeleton';

export const metadata: Metadata = {
  title: 'Nepalese Food Critic — Hospitality & Food Editorial',
  description: 'Discover Nepali hotels, restaurants, and culinary experiences through editorial reviews and curated stories.',
};

export const revalidate = 300; // Revalidate every 5 minutes

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<div className="h-screen bg-charcoal animate-pulse" />}>
        <HeroSection />
      </Suspense>

      <Suspense fallback={<div className="py-20 max-w-wide mx-auto px-6"><ArticleCardSkeleton count={3} /></div>}>
        <FeaturedGrid />
      </Suspense>

      <CategoryExplorer />

      <Suspense fallback={<div className="py-20 max-w-wide mx-auto px-6"><ArticleCardSkeleton count={6} /></div>}>
        <LatestStories />
      </Suspense>

      <NewsletterSection />

      <Suspense fallback={<div className="py-20 max-w-wide mx-auto px-6"><ArticleCardSkeleton count={3} /></div>}>
        <PopularStories />
      </Suspense>

      {/* <InstagramSection /> */}
    </>
  );
}
