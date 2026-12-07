
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "3D Furniture Visualization",
    description:
      "Explore furniture products in interactive 3D before making a purchase.",
  },
  {
    number: "02",
    title: "Online Furniture Showroom",
    description:
      "Create your own digital showroom and showcase your furniture collection online.",
  },
  {
    number: "03",
    title: "Product Management",
    description:
      "Manage furniture products, images, pricing and 3D models from one dashboard.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#25251f]">
      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          Furni<span className="text-[#a47b43]">AR</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium md:flex">
          <a href="#features" className="hover:text-[#a47b43]">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-[#a47b43]">
            How It Works
          </a>
          <Link
            href="/store/alharam-furniture-a0be50e9"
            className="hover:text-[#a47b43]"
          >
            Live Demo
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden text-sm font-semibold sm:block"
          >
            Sign In
          </Link>

          <Link
            href="/signup"
            className="rounded-lg bg-[#25251f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a47b43]"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
        <div>
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-[#a47b43]">
            The Future of Furniture Shopping
          </p>

          <h1 className="max-w-xl text-5xl font-bold leading-tight tracking-tight md:text-6xl">
            Experience Furniture in a
            <span className="text-[#a47b43]"> Whole New Dimension.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-stone-600">
            Bring your furniture business online with interactive 3D
            visualization, digital showrooms and powerful product management.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="rounded-lg bg-[#25251f] px-7 py-4 font-semibold text-white transition hover:bg-[#a47b43]"
            >
              Start Your Business →
            </Link>

            <Link
              href="/store/alharam-furniture-a0be50e9"
              className="rounded-lg border border-stone-300 px-7 py-4 font-semibold transition hover:border-[#a47b43] hover:text-[#a47b43]"
            >
              Explore Live Demo
            </Link>
          </div>

          <p className="mt-6 text-sm text-stone-500">
            A smarter digital showroom experience for furniture businesses.
          </p>
        </div>

        {/* Visual showcase */}
        <div className="relative flex min-h-[390px] items-center justify-center overflow-hidden rounded-3xl bg-[#e9e3d8] p-8">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#d5c4a8] opacity-60 blur-2xl" />

          <div className="relative w-full max-w-md rounded-2xl border border-white/70 bg-white/80 p-5 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <span className="font-bold">3D Showroom Preview</span>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                Interactive
              </span>
            </div>

            <div className="flex h-56 items-center justify-center rounded-xl bg-[#f1eee8]">
              <div className="text-center">
                <div className="text-8xl">🛋️</div>
                <p className="mt-3 text-sm font-semibold text-stone-600">
                  Furniture in 3D
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <div>
                <p className="font-bold">Digital Furniture Store</p>
                <p className="mt-1 text-xs text-stone-500">
                  Explore products in 3D
                </p>
              </div>
              <span className="rounded-lg bg-[#25251f] px-4 py-2 text-sm text-white">
                View Demo
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#a47b43]">
              Platform Features
            </p>
            <h2 className="mt-4 text-4xl font-bold tracking-tight">
              Everything Your Furniture Business Needs
            </h2>
            <p className="mt-5 leading-7 text-stone-600">
              Manage your products and create a modern online shopping
              experience from one platform.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="rounded-2xl border border-stone-200 bg-[#faf9f6] p-8 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="text-sm font-bold text-[#a47b43]">
                  {feature.number}
                </span>
                <h3 className="mt-6 text-xl font-bold">
                  {feature.title}
                </h3>
                <p className="mt-4 leading-7 text-stone-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-[#a47b43]">
            Simple Process
          </p>

          <h2 className="mt-4 text-4xl font-bold">
            Get Your Furniture Business Online
          </h2>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            <div>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e9e3d8] text-xl font-bold">
                01
              </div>
              <h3 className="mt-5 text-xl font-bold">Create Account</h3>
              <p className="mt-3 text-stone-600">
                Sign up and create your business workspace.
              </p>
            </div>

            <div>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e9e3d8] text-xl font-bold">
                02
              </div>
              <h3 className="mt-5 text-xl font-bold">Add Products</h3>
              <p className="mt-3 text-stone-600">
                Upload product photos, details and 3D models.
              </p>
            </div>

            <div>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e9e3d8] text-xl font-bold">
                03
              </div>
              <h3 className="mt-5 text-xl font-bold">Launch Showroom</h3>
              <p className="mt-3 text-stone-600">
                Share your digital furniture showroom with customers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-[#25251f] px-8 py-16 text-center text-white md:px-16">
          <h2 className="text-3xl font-bold md:text-4xl">
            Ready to Transform Your Furniture Business?
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-stone-300">
            Build your digital showroom and give customers a better way
            to experience furniture.
          </p>

          <Link
            href="/signup"
            className="mt-8 inline-block rounded-lg bg-[#c39a62] px-8 py-4 font-semibold text-white transition hover:bg-[#a47b43]"
          >
            Get Started Today →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-stone-500 md:flex-row">
          <p>
            © 2026 FurniAR. All rights reserved.
          </p>
          <p>Bringing Furniture into the Digital World.</p>
        </div>
      </footer>
    </main>
  );
}
