import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About — Nepalese Palate Journal',
  description: 'About Nepalese Palate Journal — premium editorial platform for hotel and restaurant reviews.',
};

export default function AboutPage() {
  return (
    <>
      <div className="bg-parchment border-b border-stone-warm py-16 md:py-24">
        <div className="max-w-article mx-auto px-6 md:px-8 text-center">
          <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-4">About</p>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-charcoal mb-6">
            Nepalese Palate Journal
          </h1>
          <p className="font-display text-2xl font-light italic text-charcoal-light leading-relaxed">
            Where exceptional stays and extraordinary meals become stories worth telling.
          </p>
        </div>
      </div>

      <div className="max-w-reading mx-auto px-6 md:px-8 py-16 md:py-24 prose-editorial">
        <p>
          Nepalese Palate Journal is a premium editorial platform dedicated to the art of hospitality. We believe that every exceptional hotel, outstanding restaurant, and memorable dining experience deserves to be documented with care and shared with the world.
        </p>

        <p>
          Our team of writers and editors travel extensively to bring you honest, in-depth reviews of the hospitality experiences worth knowing about — from hidden neighbourhood gems to celebrated fine dining destinations, intimate boutique hotels to architectural masterpieces.
        </p>

        <h2>Our Philosophy</h2>

        <p>
          We believe in editorial integrity above all else. Every review is written after a genuine visit, every recommendation is made because we truly believe it offers something exceptional. We are not influenced by complimentary stays or meals.
        </p>

        <p>
          Great hospitality is about more than just luxury — it&apos;s about thoughtful design, genuine warmth, excellent execution, and memorable moments. These are the stories we seek to tell.
        </p>
      </div>
    </>
  );
}
