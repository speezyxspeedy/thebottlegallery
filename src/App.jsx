import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Instagram,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import ForgotPasswordPage from "./auth/ForgotPasswordPage";
import ResetPasswordPage from "./auth/ResetPasswordPage";
import SignInPage from "./auth/SignInPage";
import SignUpPage from "./auth/SignUpPage";
import ProtectedRoute, {
  PublicOnlyRoute,
} from "./components/auth/ProtectedRoute";
import AuthNotice from "./components/auth/AuthNotice";
import {
  categories,
  cleanRoutes,
  customOrderFields,
  navItems,
  trustPoints,
} from "./data/siteContent";
import {
  addEnquiry,
  getSiteSettings,
  subscribeToCatalogProducts,
} from "./lib/catalogStore";
import {
  classNames,
  formatPrice,
  getContactEmail,
  getHomepageContent,
  getInstagramUrl,
  getShopLink,
  getWhatsAppLink,
  hasWhatsAppNumber,
  isExternalUrl,
  setSiteSettings,
  trackEvent,
} from "./lib/utils";
import { useAuth } from "./hooks/useAuth";
import DashboardPage from "./pages/DashboardPage";

const AdminPage = lazy(() => import("./pages/AdminPage"));

const routeLabels = {
  "/signin": "Sign In",
  "/signup": "Sign Up",
  "/forgot-password": "Forgot Password",
  "/reset-password": "Reset Password",
  "/dashboard": "Dashboard",
  "/admin": "Admin Panel",
  "/thank-you": "Thank You",
};

function normalizePath(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return cleanRoutes.includes(clean) ? clean : "/";
}

export default function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  const [catalog, setCatalog] = useState([]);
  const [startupError, setStartupError] = useState("");
  const [, refreshSettingsRender] = useState(0);
  const { user, isAdmin, signOut } = useAuth();

  useEffect(() => {
    function onPopState() {
      setPath(normalizePath(window.location.pathname));
    }

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeToCatalogProducts(
      (products) => {
        if (!active) return;
        setCatalog(products);
        setStartupError("");
      },
      (error) => {
        console.error("[Supabase] Catalog subscription", error);
        // Silently fail catalog loading, do not block the website with a banner
      },
    );

    getSiteSettings()
      .then((settings) => {
        if (!active) return;
        setSiteSettings(settings);
        refreshSettingsRender((value) => value + 1);
      })
      .catch((error) => {
        console.warn("[Supabase] Settings load failed (optional feature)", error);
        // Optional feature failure should not show a red banner
      });

    function onTrack(event) {
      const { eventName, payload } = event.detail || {};
      if (eventName === "WhatsApp Click") {
        const item = payload?.product || payload?.category || "General";
        addEnquiry(item, "Clicked WhatsApp Link").catch((error) => {
          console.error("[Supabase] Enquiry insert", error);
        });
      }
    }

    window.addEventListener("tbg:track", onTrack);
    return () => {
      active = false;
      unsubscribe?.();
      window.removeEventListener("tbg:track", onTrack);
    };
  }, []);

  const publicProducts = useMemo(
    () => catalog.filter((product) => product.availability === "Active"),
    [catalog]
  );

  useEffect(() => {
    const activeCategory = categories.find(
      (category) => path === `/products/${category.slug}`,
    );
    const label =
      activeCategory?.name ||
      navItems.find((item) => item.href === path)?.label ||
      routeLabels[path] ||
      "Home";
    document.title =
      path === "/"
        ? "TBG | Handmade Art, Custom Creations & Thoughtful Gifts"
        : `${label} | TBG`;
  }, [path]);

  function navigate(href) {
    const url = new URL(href, window.location.origin);
    const nextPath = normalizePath(url.pathname);

    window.history.pushState({}, "", `${nextPath}${url.hash}`);
    setPath(nextPath);
    trackEvent("PageView", { path: nextPath });

    window.requestAnimationFrame(() => {
      if (url.hash) {
        document.querySelector(url.hash)?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const activeCategory = useMemo(
    () => categories.find((category) => path === `/products/${category.slug}`),
    [path],
  );

  async function handleLogout() {
    try {
      await signOut();
      navigate("/");
    } catch (logoutError) {
      console.error(logoutError);
    }
  }

  const isAdminRoute = path === "/admin";

  return (
    <div className="min-h-screen bg-porcelain text-espresso">
      {!isAdminRoute && (
        <Header
          path={path}
          user={user}
          isAdmin={isAdmin}
          onNavigate={navigate}
          onLogout={handleLogout}
        />
      )}
      <main>
        {startupError && (
          <section className="bg-boho-radial px-4 pt-24 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <AuthNotice>{startupError}</AuthNotice>
            </div>
          </section>
        )}
        {path === "/" && <HomePage products={publicProducts} onNavigate={navigate} />}
        {path === "/products" && <ProductsPage products={publicProducts} onNavigate={navigate} />}
        {activeCategory && (
          <CategoryPage category={activeCategory} products={publicProducts} onNavigate={navigate} />
        )}
        {path === "/custom-orders" && <CustomOrdersPage onNavigate={navigate} />}
        {path === "/about" && <AboutPage onNavigate={navigate} />}
        {path === "/contact" && <ContactPage onNavigate={navigate} />}
        {path === "/signin" && (
          <PublicOnlyRoute onNavigate={navigate}>
            <SignInPage onNavigate={navigate} />
          </PublicOnlyRoute>
        )}
        {path === "/signup" && (
          <PublicOnlyRoute onNavigate={navigate}>
            <SignUpPage onNavigate={navigate} />
          </PublicOnlyRoute>
        )}
        {path === "/forgot-password" && (
          <PublicOnlyRoute onNavigate={navigate}>
            <ForgotPasswordPage onNavigate={navigate} />
          </PublicOnlyRoute>
        )}
        {path === "/reset-password" && (
          <ResetPasswordPage onNavigate={navigate} />
        )}
        {path === "/dashboard" && (
          <ProtectedRoute onNavigate={navigate}>
            <DashboardPage onNavigate={navigate} />
          </ProtectedRoute>
        )}
        {path === "/admin" && (
          <ProtectedRoute adminOnly onNavigate={navigate}>
            <Suspense fallback={<AdminLoading />}>
              <AdminPage onNavigate={navigate} />
            </Suspense>
          </ProtectedRoute>
        )}
        {path === "/thank-you" && <ThankYouPage onNavigate={navigate} />}
      </main>
      {!isAdminRoute && (
        <>
          <Footer onNavigate={navigate} />
          <FloatingWhatsApp onNavigate={navigate} />
        </>
      )}
    </div>
  );
}

function AdminLoading() {
  return (
    <section className="grid min-h-screen place-items-center bg-ink px-4 text-center text-porcelain">
      <div className="rounded-[8px] border border-white/10 bg-white/10 p-8 shadow-premium">
        <p className="text-sm font-extrabold uppercase tracking-[0.24em] text-champagne">
          TBG Admin
        </p>
        <h1 className="mt-3 font-display text-4xl text-white">Loading CMS</h1>
      </div>
    </section>
  );
}

function Header({ path, user, isAdmin, onNavigate, onLogout }) {
  const [open, setOpen] = useState(false);

  function handleNavigate(href) {
    setOpen(false);
    onNavigate(href);
  }

  function handleLogout() {
    setOpen(false);
    onLogout();
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-espresso/10 bg-porcelain/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <SiteLink
          href="/"
          onNavigate={handleNavigate}
          className="flex min-w-0 items-center gap-3"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] bg-ink font-display text-lg text-champagne shadow-glow">
            TBG
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-xl leading-none text-ink">
              The Bottle Gallery
            </span>
            <span className="block truncate text-[10px] font-bold uppercase tracking-[0.24em] text-bronze">
              Handmade art studio
            </span>
          </span>
        </SiteLink>

        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <SiteLink
              key={item.href}
              href={item.href}
              onNavigate={handleNavigate}
              aria-current={path === item.href ? "page" : undefined}
              className={classNames(
                "text-sm font-semibold transition hover:text-ink",
                path === item.href ? "text-ink" : "text-espresso/68",
              )}
            >
              {item.label}
            </SiteLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <SiteLink
            href={getShopLink()}
            onNavigate={handleNavigate}
            trackName="Etsy Shop Click"
            className="inline-flex min-h-10 items-center gap-2 rounded-[8px] border border-espresso/10 bg-white/70 px-4 text-sm font-bold text-espresso transition hover:bg-ink hover:text-porcelain"
          >
            <Store className="h-4 w-4" />
            Shop Etsy
          </SiteLink>
          <SiteLink
            href={getWhatsAppLink("a custom TBG order")}
            onNavigate={handleNavigate}
            trackName="WhatsApp Click"
            className="inline-flex min-h-10 items-center gap-2 rounded-[8px] bg-ink px-4 text-sm font-bold text-porcelain transition hover:bg-bronze"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </SiteLink>
          {user ? (
            <>
              <SiteLink
                href="/dashboard"
                onNavigate={handleNavigate}
                className="inline-flex min-h-10 items-center gap-2 rounded-[8px] border border-espresso/10 bg-white/70 px-4 text-sm font-bold text-espresso transition hover:bg-ink hover:text-porcelain"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </SiteLink>
              {isAdmin && (
                <SiteLink
                  href="/admin"
                  onNavigate={handleNavigate}
                  className="inline-flex min-h-10 items-center gap-2 rounded-[8px] border border-champagne/50 bg-champagne/30 px-4 text-sm font-bold text-ink transition hover:bg-champagne"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </SiteLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-10 items-center gap-2 rounded-[8px] border border-espresso/10 bg-white/70 px-4 text-sm font-bold text-espresso transition hover:bg-ink hover:text-porcelain"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <SiteLink
              href="/signin"
              onNavigate={handleNavigate}
              className="inline-flex min-h-10 items-center gap-2 rounded-[8px] border border-espresso/10 bg-white/70 px-4 text-sm font-bold text-espresso transition hover:bg-ink hover:text-porcelain"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </SiteLink>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-espresso/10 bg-white/70 text-ink lg:hidden"
          aria-label="Open menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-espresso/10 bg-porcelain px-4 pb-4 lg:hidden">
          <div className="grid gap-2 pt-3">
            {navItems.map((item) => (
              <SiteLink
                key={item.href}
                href={item.href}
                onNavigate={handleNavigate}
                className="rounded-[8px] px-3 py-3 text-sm font-semibold text-espresso hover:bg-white"
              >
                {item.label}
              </SiteLink>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <SiteLink
                href={getShopLink()}
                onNavigate={handleNavigate}
                trackName="Etsy Shop Click"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[8px] border border-espresso/10 bg-white px-3 text-sm font-bold text-ink"
              >
                <Store className="h-4 w-4" />
                Etsy
              </SiteLink>
              <SiteLink
                href={getWhatsAppLink("a custom TBG order")}
                onNavigate={handleNavigate}
                trackName="WhatsApp Click"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[8px] bg-ink px-3 text-sm font-bold text-porcelain"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </SiteLink>
            </div>
            <div className="grid gap-2 pt-2">
              {user ? (
                <>
                  <SiteLink
                    href="/dashboard"
                    onNavigate={handleNavigate}
                    className="rounded-[8px] bg-white px-3 py-3 text-sm font-semibold text-espresso"
                  >
                    Dashboard
                  </SiteLink>
                  {isAdmin && (
                    <SiteLink
                      href="/admin"
                      onNavigate={handleNavigate}
                      className="rounded-[8px] bg-champagne/45 px-3 py-3 text-sm font-semibold text-espresso"
                    >
                      Admin Panel
                    </SiteLink>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-[8px] bg-ink px-3 py-3 text-left text-sm font-semibold text-porcelain"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <SiteLink
                    href="/signin"
                    onNavigate={handleNavigate}
                    className="rounded-[8px] bg-white px-3 py-3 text-sm font-semibold text-espresso"
                  >
                    Sign In
                  </SiteLink>
                  <SiteLink
                    href="/signup"
                    onNavigate={handleNavigate}
                    className="rounded-[8px] bg-ink px-3 py-3 text-sm font-semibold text-porcelain"
                  >
                    Sign Up
                  </SiteLink>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function HomePage({ products, onNavigate }) {
  return (
    <>
      <HeroSection onNavigate={onNavigate} />
      <CategorySection onNavigate={onNavigate} />
      <FeaturedProductsSection products={products} onNavigate={onNavigate} />
      <CustomOrderSection onNavigate={onNavigate} />
      <EtsySection onNavigate={onNavigate} />
      <AboutSnapshot onNavigate={onNavigate} />
      <WhyChooseSection />
      <ContactSection onNavigate={onNavigate} compact />
    </>
  );
}

function HeroSection({ onNavigate }) {
  const hero = getHomepageContent();
  return (
    <section className="relative min-h-[82svh] overflow-hidden bg-ink pt-16 text-porcelain">
      <img
        src={hero.heroBackgroundImage || "/assets/hero-bottle-gallery.png"}
        alt="Handmade bottle art, mandala art, mirror art, and warm decor by TBG"
        className="absolute inset-0 h-full w-full object-cover opacity-[.82]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,12,10,.9),rgba(15,12,10,.64)_42%,rgba(15,12,10,.18)),linear-gradient(0deg,rgba(15,12,10,.84),transparent_46%)]" />
      <div className="relative mx-auto flex min-h-[calc(82svh-4rem)] max-w-7xl items-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-champagne">
            {hero.heroKicker}
          </p>
          <h1 className="mt-5 font-display text-6xl leading-[0.95] text-white sm:text-7xl lg:text-8xl">
            {hero.heroTitle}
          </h1>
          <p className="mt-5 max-w-2xl font-display text-3xl leading-tight text-porcelain sm:text-4xl">
            {hero.heroSubtitle}
          </p>
          <p className="mt-5 max-w-2xl text-base leading-8 text-porcelain/84 sm:text-lg">
            {hero.heroCopy}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <SiteLink
              href={getShopLink()}
              onNavigate={onNavigate}
              trackName="Etsy Shop Click"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] bg-champagne px-6 text-sm font-extrabold uppercase tracking-[0.14em] text-ink transition hover:bg-porcelain"
            >
              <Store className="h-4 w-4" />
              {hero.heroPrimaryLabel}
            </SiteLink>
            <SiteLink
              href={getWhatsAppLink("a custom handmade TBG order")}
              onNavigate={onNavigate}
              trackName="Custom Order Click"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] border border-white/35 bg-white/12 px-6 text-sm font-extrabold uppercase tracking-[0.14em] text-white backdrop-blur transition hover:bg-white hover:text-ink"
            >
              <MessageCircle className="h-4 w-4" />
              {hero.heroSecondaryLabel}
            </SiteLink>
          </div>
          <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
            {["Handmade pieces", "Personalized gifting", "Direct enquiry"].map(
              (item) => (
                <div
                  key={item}
                  className="border-l-2 border-champagne/80 bg-ink/28 px-4 py-3 text-sm font-semibold text-porcelain/86 backdrop-blur"
                >
                  {item}
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductsPage({ products, onNavigate }) {
  return (
    <>
      <PageHero
        kicker="Shop / Products"
        title="Browse handcrafted categories and featured TBG pieces."
        copy="Explore available styles, then enquire on WhatsApp or visit Etsy for ready listings."
        icon={ShoppingBag}
      />
      <CategorySection onNavigate={onNavigate} />
      <FeaturedProductsSection products={products} onNavigate={onNavigate} showAll />
      <EtsySection onNavigate={onNavigate} />
    </>
  );
}

function CategoryPage({ category, products, onNavigate }) {
  const categoryProducts = products.filter(
    (product) => product.category === category.name,
  );

  return (
    <>
      <PageHero
        kicker="Product Category"
        title={category.name}
        copy={category.description}
        icon={Palette}
      />
      <section className="bg-porcelain py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductGrid
            products={categoryProducts}
            onNavigate={onNavigate}
          />
        </div>
      </section>
      <CustomOrderSection onNavigate={onNavigate} />
    </>
  );
}

function CustomOrdersPage({ onNavigate }) {
  return (
    <>
      <PageHero
        kicker="Custom Orders"
        title="Personalized art and gifts made around your idea."
        copy="Share the product type, size, color theme, message, occasion, deadline, budget, and any reference image. TBG can guide the final piece through WhatsApp."
        icon={HeartHandshake}
      />
      <CustomOrderSection onNavigate={onNavigate} detailed />
      <ContactSection onNavigate={onNavigate} compact />
    </>
  );
}

function AboutPage({ onNavigate }) {
  return (
    <>
      <PageHero
        kicker="About TBG"
        title="A warm handmade brand for custom art, decor, and thoughtful gifts."
        copy="TBG focuses on personalized, handcrafted products that feel special without feeling out of reach."
        icon={Sparkles}
      />
      <AboutSnapshot onNavigate={onNavigate} detailed />
      <WhyChooseSection />
    </>
  );
}

function ContactPage({ onNavigate }) {
  return (
    <>
      <PageHero
        kicker="Contact"
        title="Tell TBG what you want to create."
        copy="Use WhatsApp for the quickest custom order discussion, or connect through Instagram and Etsy."
        icon={MessageCircle}
      />
      <ContactSection onNavigate={onNavigate} />
    </>
  );
}

function ThankYouPage({ onNavigate }) {
  return (
    <section className="min-h-[82svh] bg-boho-radial px-4 pb-16 pt-32 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-[8px] bg-ink text-champagne shadow-glow">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <p className="section-kicker mt-8">Thank You</p>
        <h1 className="mt-4 font-display text-5xl leading-tight text-ink sm:text-6xl">
          Thanks for your interest in TBG.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-espresso/72">
          Continue on WhatsApp, visit Etsy, or browse more products whenever
          you are ready.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <SiteLink
            href={getWhatsAppLink("a custom TBG order")}
            onNavigate={onNavigate}
            trackName="WhatsApp Click"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] bg-ink px-6 text-sm font-extrabold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze"
          >
            <MessageCircle className="h-4 w-4" />
            Continue on WhatsApp
          </SiteLink>
          <SiteLink
            href="/products"
            onNavigate={onNavigate}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] border border-espresso/15 bg-white px-6 text-sm font-extrabold uppercase tracking-[0.14em] text-ink transition hover:border-champagne"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </SiteLink>
        </div>
      </div>
    </section>
  );
}

function PageHero({ kicker, title, copy, icon: Icon }) {
  return (
    <section className="bg-ink px-4 pb-16 pt-32 text-porcelain sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-champagne">
            {kicker}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-tight text-white sm:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-porcelain/78">
            {copy}
          </p>
        </div>
        <div className="hidden justify-self-end lg:block">
          <div className="grid h-40 w-40 place-items-center rounded-[8px] border border-white/15 bg-white/8 text-champagne shadow-glow">
            <Icon className="h-16 w-16" />
          </div>
        </div>
      </div>
    </section>
  );
}

function CategorySection({ onNavigate }) {
  return (
    <section id="categories" className="bg-porcelain py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Product Categories"
          title="Shop by custom art, gifting, decor, and occasion."
          copy="Choose a style, explore the details, and start a direct enquiry for the piece you have in mind."
        />
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <CategoryCard
              key={category.slug}
              category={category}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoryCard({ category, onNavigate }) {
  return (
    <article className="group overflow-hidden rounded-[8px] border border-espresso/10 bg-white shadow-premium transition hover:-translate-y-1 hover:border-champagne/70">
      <div className="aspect-[4/3] overflow-hidden bg-parchment">
        <img
          src={category.image}
          alt={`${category.name} by TBG`}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="space-y-4 p-5">
        <h3 className="font-display text-2xl leading-tight text-ink">
          {category.name}
        </h3>
        <p className="min-h-16 text-sm leading-6 text-espresso/70">
          {category.description}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SiteLink
            href={`/products/${category.slug}`}
            onNavigate={onNavigate}
            trackName="ViewContent"
            trackPayload={{ category: category.name }}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[8px] border border-espresso/15 bg-white px-4 text-sm font-bold text-espresso transition hover:border-champagne"
          >
            View Products
          </SiteLink>
          <SiteLink
            href={getWhatsAppLink(category.name)}
            onNavigate={onNavigate}
            trackName="WhatsApp Click"
            trackPayload={{ category: category.name }}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[8px] bg-ink px-4 text-sm font-bold text-porcelain transition hover:bg-bronze"
          >
            Enquire Now
          </SiteLink>
        </div>
      </div>
    </article>
  );
}

function FeaturedProductsSection({ products, onNavigate, showAll = false }) {
  const displayProducts = showAll
    ? products
    : products.filter((product) => product.featured).slice(0, 4);

  return (
    <section id="featured" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Featured Products"
          title="Featured pieces for quick enquiry and gifting ideas."
          copy="Each piece can be explored, personalized, or used as a starting point for a custom request."
        />
        <div className="mt-9">
          <ProductGrid products={displayProducts} onNavigate={onNavigate} />
        </div>
      </div>
    </section>
  );
}

function ProductGrid({ products, onNavigate }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
}

function ProductCard({ product, onNavigate }) {
  const image = product.images?.[0] || product.image || "/assets/hero-bottle-gallery.png";
  const priceLabel =
    product.priceLabel ||
    (Number(product.offerPrice || product.price || 0) > 0
      ? formatPrice(product.offerPrice || product.price)
      : "Price on request");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[8px] border border-espresso/10 bg-porcelain shadow-premium transition hover:-translate-y-1 hover:border-champagne/70">
      <div className="aspect-[4/5] overflow-hidden bg-parchment">
        <img
          src={image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-bronze">
          {product.category}
        </p>
        <h3 className="mt-2 font-display text-2xl leading-tight text-ink">
          {product.name}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-espresso/70">
          {product.description}
        </p>
        <p className="mt-4 text-sm font-extrabold text-ink">
          {priceLabel}
        </p>
        <div className="mt-5 grid gap-2">
          <SiteLink
            href={getWhatsAppLink(product.name)}
            onNavigate={onNavigate}
            trackName="WhatsApp Click"
            trackPayload={{ product: product.name }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[8px] bg-ink px-4 text-sm font-bold text-porcelain transition hover:bg-bronze"
          >
            <MessageCircle className="h-4 w-4" />
            Enquire on WhatsApp
          </SiteLink>
          <SiteLink
            href={getShopLink()}
            onNavigate={onNavigate}
            trackName="Etsy Shop Click"
            trackPayload={{ product: product.name }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[8px] border border-espresso/15 bg-white px-4 text-sm font-bold text-espresso transition hover:border-champagne"
          >
            <Store className="h-4 w-4" />
            View on Etsy
          </SiteLink>
        </div>
      </div>
    </article>
  );
}

function CustomOrderSection({ onNavigate, detailed = false }) {
  return (
    <section className="bg-ink py-16 text-porcelain sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[.95fr_1fr] lg:items-center lg:px-8">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-champagne">
            Custom Orders
          </p>
          <h2 className="mt-3 font-display text-4xl leading-tight text-white sm:text-5xl">
            Share your idea, reference, and budget. TBG will shape it into a
            handmade piece.
          </h2>
          <p className="mt-5 text-base leading-8 text-porcelain/76">
            Customers can request custom artwork, personalized gifts, name
            plates, home decor accents, and occasion-ready pieces through a
            direct WhatsApp conversation.
          </p>
          {detailed && (
            <p className="mt-4 text-base leading-8 text-porcelain/76">
              Share your references and choices clearly so the final design can
              be planned around the person, space, or occasion.
            </p>
          )}
          <SiteLink
            href={getWhatsAppLink(
              "a custom order",
              "I can share product type, size, theme, budget, and timeline.",
            )}
            onNavigate={onNavigate}
            trackName="Custom Order Click"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] bg-champagne px-6 text-sm font-extrabold uppercase tracking-[0.14em] text-ink transition hover:bg-porcelain"
          >
            <MessageCircle className="h-4 w-4" />
            Start Custom Order
          </SiteLink>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {customOrderFields.map((field) => (
            <div
              key={field}
              className="flex min-h-16 items-center gap-3 rounded-[8px] border border-white/12 bg-white/8 px-4 text-sm font-semibold text-porcelain/88"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-champagne" />
              {field}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EtsySection({ onNavigate }) {
  return (
    <section id="etsy-shop" className="bg-porcelain py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_.85fr] lg:items-center lg:px-8">
        <div>
          <p className="section-kicker">Etsy Shop</p>
          <h2 className="section-title">
            Shop available TBG products on Etsy.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-espresso/72">
            For ready listings, Etsy can handle browsing and purchase flow while
            this website builds trust and brings customers into the TBG brand.
          </p>
          <SiteLink
            href={getShopLink()}
            onNavigate={onNavigate}
            trackName="Etsy Shop Click"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] bg-ink px-6 text-sm font-extrabold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze"
          >
            <Store className="h-4 w-4" />
            Visit Etsy Shop
          </SiteLink>
        </div>
        <div className="overflow-hidden rounded-[8px] border border-espresso/10 bg-white shadow-premium">
          <img
            src="/assets/hero-bottle-gallery.png"
            alt="TBG handmade decor collection"
            className="h-full min-h-72 w-full object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

function AboutSnapshot({ onNavigate, detailed = false }) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[.85fr_1fr] lg:items-center lg:px-8">
        <div className="overflow-hidden rounded-[8px] border border-espresso/10 shadow-premium">
          <img
            src="/assets/hero-bottle-gallery.png"
            alt="Warm handmade TBG products arranged together"
            className="h-full min-h-80 w-full object-cover"
            loading="lazy"
          />
        </div>
        <div>
          <p className="section-kicker">About TBG</p>
          <h2 className="section-title">
            Creative handmade products with a personal, thoughtful finish.
          </h2>
          <p className="mt-5 text-base leading-8 text-espresso/72">
            TBG is a handmade and custom art brand focused on personalized
            pieces, thoughtful gifts, and handcrafted decor. Every piece is
            planned with care, detail, and a warm visual style that feels
            premium without becoming distant.
          </p>
          {detailed && (
            <p className="mt-4 text-base leading-8 text-espresso/72">
              The tone is warm, creative, and trustworthy, with products shaped
              around the people and moments they are made for.
            </p>
          )}
          <SiteLink
            href="/custom-orders"
            onNavigate={onNavigate}
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] border border-espresso/15 bg-porcelain px-6 text-sm font-extrabold uppercase tracking-[0.14em] text-ink transition hover:border-champagne"
          >
            Explore Custom Orders
            <ArrowRight className="h-4 w-4" />
          </SiteLink>
        </div>
      </div>
    </section>
  );
}

function WhyChooseSection() {
  return (
    <section className="bg-porcelain py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Why Choose TBG"
          title="A small-brand feel with clear, trustworthy enquiry paths."
          copy="The site is designed for browsing, comparison, and quick contact before full e-commerce is added."
        />
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trustPoints.map((point) => (
            <div
              key={point}
              className="flex min-h-24 items-center gap-4 rounded-[8px] border border-espresso/10 bg-white px-5 shadow-premium"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[8px] bg-verdigris/20 text-ink">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl leading-tight text-ink">
                {point}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection({ onNavigate, compact = false }) {
  const [notice, setNotice] = useState("");

  function submitContact(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = [
      `Name: ${data.get("name") || "-"}`,
      `Phone/WhatsApp: ${data.get("phone") || "-"}`,
      `Product interest: ${data.get("interest") || "-"}`,
      `Message: ${data.get("message") || "-"}`,
    ].join(" | ");

    if (!hasWhatsAppNumber()) {
      setNotice("Official WhatsApp number is not configured yet.");
      return;
    }

    trackEvent("Lead", { source: "contact_form" });
    window.open(
      getWhatsAppLink("a TBG enquiry", message),
      "_blank",
      "noopener,noreferrer",
    );
    event.currentTarget.reset();
    onNavigate("/thank-you");
  }

  return (
    <section id="contact" className="bg-boho-radial py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[.9fr_1fr] lg:px-8">
        <div>
          <p className="section-kicker">Contact</p>
          <h2 className="section-title">
            WhatsApp, Instagram, Etsy, or a quick enquiry form.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-espresso/72">
            Share your idea, deadline, budget, and reference details. TBG can
            help with custom artwork, personalized gifts, decor, and occasion
            orders.
          </p>
          <div className="mt-8 grid gap-3">
            <ContactLine
              icon={MessageCircle}
              label="WhatsApp"
              href={getWhatsAppLink("a TBG order")}
              onNavigate={onNavigate}
              trackName="WhatsApp Click"
              value="Start enquiry"
            />
            <ContactLine
              icon={Instagram}
              label="Instagram"
              href={getInstagramUrl()}
              value="@thebottlegallery"
            />
            <ContactLine
              icon={Store}
              label="Etsy"
              href={getShopLink()}
              onNavigate={onNavigate}
              trackName="Etsy Shop Click"
              value="Shop available products"
            />
            {!compact && (
              <ContactLine
                icon={Mail}
                label="Email"
                href={getContactEmail() ? `mailto:${getContactEmail()}` : "/contact"}
                onNavigate={onNavigate}
                value={getContactEmail() || "Email can be added later"}
              />
            )}
          </div>
        </div>

        <form
          onSubmit={submitContact}
          className="rounded-[8px] border border-white/70 bg-white/72 p-5 shadow-premium backdrop-blur sm:p-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="form-label">Name</span>
              <input
                className="form-input"
                name="name"
                type="text"
                placeholder="Your name"
                required
              />
            </label>
            <label>
              <span className="form-label">Phone/WhatsApp number</span>
              <input
                className="form-input"
                name="phone"
                type="tel"
                placeholder="Your number"
                required
              />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="form-label">Product interest</span>
            <select className="form-input" name="interest" defaultValue="">
              <option value="" disabled>
                Select one
              </option>
              {categories.map((category) => (
                <option key={category.slug} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-4 block">
            <span className="form-label">Message</span>
            <textarea
              className="form-input min-h-32 py-3"
              name="message"
              placeholder="Size, color/theme, occasion, deadline, budget, or reference idea"
              required
            />
          </label>
          {notice && (
            <p className="mt-4 rounded-[8px] border border-bronze/20 bg-porcelain px-4 py-3 text-sm font-semibold text-bronze">
              {notice}
            </p>
          )}
          <button
            type="submit"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-ink px-6 text-sm font-extrabold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze"
          >
            <MessageCircle className="h-4 w-4" />
            Submit Enquiry
          </button>
        </form>
      </div>
    </section>
  );
}

function ContactLine({ icon: Icon, label, value, href, onNavigate, trackName }) {
  return (
    <SiteLink
      href={href}
      onNavigate={onNavigate}
      trackName={trackName}
      className="flex min-h-16 items-center gap-4 rounded-[8px] border border-white/70 bg-white/70 p-4 shadow-premium transition hover:border-champagne"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[8px] bg-ink text-champagne">
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-extrabold uppercase tracking-[0.18em] text-bronze">
          {label}
        </span>
        <span className="block truncate font-semibold text-ink">{value}</span>
      </span>
    </SiteLink>
  );
}

function Footer({ onNavigate }) {
  const footer = getHomepageContent();
  return (
    <footer className="border-t border-espresso/10 bg-ink py-10 text-porcelain">
      <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="font-display text-3xl text-white">TBG</p>
          <p className="mt-1 max-w-xl text-sm leading-6 text-porcelain/64">
            {footer.footerText}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {navItems.map((item) => (
            <SiteLink
              key={item.href}
              href={item.href}
              onNavigate={onNavigate}
              className="inline-flex min-h-10 items-center rounded-[8px] border border-white/12 px-3 text-sm font-semibold text-porcelain/82 transition hover:bg-white hover:text-ink"
            >
              {item.label}
            </SiteLink>
          ))}
        </div>
      </div>
    </footer>
  );
}

function FloatingWhatsApp({ onNavigate }) {
  return (
    <SiteLink
      href={getWhatsAppLink("a custom TBG order")}
      onNavigate={onNavigate}
      trackName="WhatsApp Click"
      aria-label="Start WhatsApp enquiry"
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-[8px] bg-[#25d366] text-white shadow-premium transition hover:-translate-y-1"
    >
      <MessageCircle className="h-6 w-6" />
    </SiteLink>
  );
}

function SectionHeading({ kicker, title, copy }) {
  return (
    <div className="max-w-3xl">
      <p className="section-kicker">{kicker}</p>
      <h2 className="section-title">{title}</h2>
      {copy && <p className="mt-5 text-base leading-8 text-espresso/72">{copy}</p>}
    </div>
  );
}

function SiteLink({
  href,
  onNavigate,
  children,
  className,
  trackName,
  trackPayload,
  onClick,
  ...props
}) {
  const external = isExternalUrl(href);

  function handleClick(event) {
    trackEvent(trackName, trackPayload);
    onClick?.(event);

    if (event.defaultPrevented || external || !href?.startsWith("/")) {
      return;
    }

    event.preventDefault();
    onNavigate?.(href);
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={className}
      {...props}
    >
      {children}
    </a>
  );
}
