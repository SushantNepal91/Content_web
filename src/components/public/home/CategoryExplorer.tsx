import Link from 'next/link';
import SmartImage from '@/components/shared/SmartImage';

const categories = [
	{
		name: 'Hotels',
		slug: 'hotels',
		href: '/hotels',
		description: 'Luxury stays & boutique escapes',
		image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
	},
	{
		name: 'Restaurants',
		slug: 'restaurants',
		href: '/restaurants',
		description: 'Fine dining & local favorites',
		image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
	},
	{
		name: 'Cafés',
		slug: 'cafes',
		href: '/cafes',
		description: 'Coffee culture & cozy corners',
		image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80',
	},
	{
		name: 'Food & Drink',
		slug: 'food-and-drinks',
		href: '/food-and-drinks',
		description: 'Culinary journeys & tastings',
		image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80',
	},
];

export default function CategoryExplorer() {
	return (
		<section className="py-16 md:py-24 bg-parchment">
			<div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
				{/* Header */}
				<div className="text-center mb-12 md:mb-16">
					<p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-3">
						Explore by Category
					</p>
					<h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-semibold text-charcoal">
						Find your next story
					</h2>
				</div>

				{/* Category grid */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
					{categories.map((cat) => (
						<Link
							key={cat.slug}
							href={cat.href}
							className="group flex flex-col items-center text-center gap-3 p-4 hover:bg-ivory transition-colors duration-300"
						>
							{/* Image circle */}
							<div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-2 border-stone-warm group-hover:border-gold transition-colors duration-300">
								<SmartImage
									src={cat.image}
									alt={cat.name}
									fill
									className="object-cover transition-transform duration-700 group-hover:scale-110"
									sizes="80px"
								/>
							</div>

							<div>
								<h3 className="font-serif text-sm md:text-base font-semibold text-charcoal group-hover:text-gold transition-colors">
									{cat.name}
								</h3>
								<p className="text-2xs font-sans text-stone-dark mt-0.5 line-clamp-1">
									{cat.description}
								</p>
							</div>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
