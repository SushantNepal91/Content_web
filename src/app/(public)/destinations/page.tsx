import dynamic from 'next/dynamic';
import CategoryListPage from '@/components/public/CategoryListPage';
const DestinationsList = dynamic(() => import('@/components/public/DestinationsList'), { ssr: false });

export const revalidate = 300;

const DestinationsMapClient = dynamic(() => import('@/components/public/DestinationsMapClient'), { ssr: false });

export default async function DestinationsPage() {
  return (
    <>
      <DestinationsMapClient />
      <div className="mt-8">
        <DestinationsList />
      </div>
    </>
  );
}
