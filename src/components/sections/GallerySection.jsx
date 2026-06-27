export default function GallerySection({ products }) {
  const images = [
    "/assets/hero-bottle-gallery.png",
    ...products.flatMap((product) => product.images || []),
  ].slice(0, 7);

  return (
    <section id="lookbook" className="scroll-reveal bg-parchment/60 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-kicker">Gallery / Lookbook</p>
          <h2 className="section-title">Textures, patterns, and cozy corners.</h2>
        </div>

        <div className="mt-10 grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] lg:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={`${image}-${index}`}
              className={`overflow-hidden rounded-[8px] bg-white shadow-premium ${
                index === 0 ? "col-span-2 row-span-2" : ""
              }`}
            >
              <img
                src={image}
                alt=""
                className="h-full w-full object-cover transition duration-700 hover:scale-105"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
