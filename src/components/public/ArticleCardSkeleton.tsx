export default function ArticleCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col gap-4">
          <div className="skeleton aspect-[4/3] w-full" />
          <div className="skeleton h-3 w-20" />
          <div className="skeleton h-5 w-full" />
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-3 w-32" />
        </div>
      ))}
    </div>
  );
}
