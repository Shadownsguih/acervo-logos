import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { supabase } from "@/lib/supabase";
import { createAdminClient } from "@/lib/supabase-admin";
import { createClient } from "@/lib/supabase-server";
import HomeMostReadCarousel from "@/app/components/home-most-read-carousel";
import HomeRecentReadingCard from "@/app/components/home-recent-reading-card";
import { getOrCreateDailyBibleVerse } from "@/lib/daily-bible-verse";
import DailyVerseShareButton from "@/app/components/daily-verse-share-button";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type FavoriteCategory = {
  name: string;
  slug: string | null;
};

type FavoriteMaterialRaw = {
  created_at: string;
  materials:
    | {
        id: string;
        title: string;
        description: string | null;
        categories: FavoriteCategory[] | FavoriteCategory | null;
      }
    | Array<{
        id: string;
        title: string;
        description: string | null;
        categories: FavoriteCategory[] | FavoriteCategory | null;
      }>
    | null;
};

type FavoriteMaterial = {
  created_at: string;
  material: {
    id: string;
    title: string;
    description: string | null;
    category: FavoriteCategory | null;
  } | null;
};

function splitDailyDevotionalInsight(insight: string) {
  const normalized = String(insight ?? "").trim();

  if (!normalized) {
    return { title: "", body: "" };
  }

  const [titlePart, ...bodyParts] = normalized.split(/\n\s*\n/);
  const title = titlePart.trim();
  const body = bodyParts.join("\n\n").trim();

  if (!body) {
    return { title: "", body: normalized };
  }

  return { title, body };
}

function normalizeDailyPrayer(value: string | null | undefined) {
  return String(value ?? "").trim();
}

function normalizeDailyClosingThought(value: string | null | undefined) {
  return String(value ?? "").trim();
}

function getDevotionalLabel(source?: string | null) {
  const normalized = String(source ?? "").trim().toLowerCase();

  if (normalized === "pao diario") {
    return "Devocional Pão Diário";
  }

  if (normalized === "spurgeon") {
    return "Devocional Dia e Noite";
  }

  return normalized ? `Devocional ${String(source).trim()}` : "Devocional do dia";
}

function getMaterialPreview(description: string | null) {
  const normalized = String(description ?? "").replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "Material salvo para retomar depois.";
  }

  if (normalized.length <= 140) {
    return normalized;
  }

  return `${normalized.slice(0, 140).trim()}...`;
}

function normalizeFavoriteMaterial(
  item: FavoriteMaterialRaw
): FavoriteMaterial | null {
  const materialSource = Array.isArray(item.materials)
    ? item.materials[0] ?? null
    : item.materials;

  if (!materialSource) {
    return null;
  }

  const categorySource = Array.isArray(materialSource.categories)
    ? materialSource.categories[0] ?? null
    : materialSource.categories;

  return {
    created_at: item.created_at,
    material: {
      id: materialSource.id,
      title: materialSource.title,
      description: materialSource.description,
      category: categorySource
        ? {
            name: categorySource.name,
            slug: categorySource.slug,
          }
        : null,
    },
  };
}

export default async function HomePage() {
  noStore();

  const authClient = await createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  const isLoggedIn = Boolean(user);

  const primaryHref = isLoggedIn ? "/categorias" : "/planos";
  const primaryLabel = isLoggedIn
    ? "Acessar categorias"
    : "Assinar agora — R$ 15/mês";

  const secondaryHref = isLoggedIn ? "/categorias" : "#acervo";
  const secondaryLabel = "Ver o que tem no acervo";

  const heroDescription = isLoggedIn
    ? "Sua biblioteca digital já está pronta para continuar a leitura, consultar a Bíblia, estudar PDFs e organizar seus materiais favoritos."
    : "Bíblia em 13 traduções e uma biblioteca teológica completa, tudo em um só lugar.";

  const heroHelperText = isLoggedIn
    ? "Retome seus estudos, abra suas categorias e continue de onde você parou."
    : "Prepare seus sermões e aprofunde seus estudos com comentários, dicionários, esboços e apoio inteligente — por apenas R$ 15/mês, sem precisar gastar comprando livro por livro.";

  const ctaEyebrow = isLoggedIn ? "Seu acervo" : "Comece agora";
  const ctaTitle = isLoggedIn ? "Continue de onde você parou" : "Comece sua jornada de estudos";
  const ctaDescription = isLoggedIn
    ? "Seu ambiente de estudo já está liberado. Abra as categorias, retome leituras salvas e siga estudando com mais profundidade."
    : "Crie sua conta ou escolha seu plano para consultar a Bíblia, explorar centenas de materiais em PDF e montar sua própria biblioteca teológica.";
  const ctaButtonLabel = isLoggedIn ? "Acessar categorias" : "Assinar agora — R$ 15/mês";

  const dailyVerse = isLoggedIn ? await getOrCreateDailyBibleVerse() : null;
  const dailyDevotional = dailyVerse
    ? splitDailyDevotionalInsight(dailyVerse.insight)
    : null;
  const dailyPrayer = normalizeDailyPrayer(dailyVerse?.prayer);
  const dailyClosingThought = normalizeDailyClosingThought(
    dailyVerse?.closing_thought
  );
  const devotionalLabel = getDevotionalLabel(dailyVerse?.source);
  const adminSupabase = isLoggedIn ? createAdminClient() : null;

  const [{ data: materiais, error: materiaisError }, favoriteResult] =
    await Promise.all([
      supabase
        .from("materials")
        .select("id, title, description, views")
        .order("views", { ascending: false })
        .order("title", { ascending: true })
        .limit(9),
      isLoggedIn && adminSupabase && user
        ? adminSupabase
            .from("material_favorites")
            .select(
              `
                created_at,
                materials (
                  id,
                  title,
                  description,
                  categories (
                    name,
                    slug
                  )
                )
              `
            )
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(4)
        : Promise.resolve({ data: [], error: null }),
    ]);

  const favoriteMaterials = ((favoriteResult?.data ?? []) as FavoriteMaterialRaw[])
    .map(normalizeFavoriteMaterial)
    .filter((item): item is FavoriteMaterial => item !== null);

  if (materiaisError) {
    return (
      <main className="min-h-screen bg-[#05060a] px-4 py-12 text-white sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold sm:text-4xl">Acervo Logos</h1>
          <p className="mt-4 text-red-400">
            Erro ao carregar o conteúdo da página inicial.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#05060a] text-white">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[#05060a]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(20,30,70,0.18),transparent_32%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(245,158,11,0.10),transparent_20%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.03),transparent_24%)]" />
      </div>

      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-16 lg:py-24">
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(320px,430px)] xl:gap-20">
            <div className="relative">
              <div className="absolute left-1/2 top-6 h-20 w-20 -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl md:left-12 md:translate-x-0 md:h-32 md:w-32" />
              <div className="absolute left-1/2 top-16 h-16 w-16 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl md:left-28 md:translate-x-0 md:h-24 md:w-24" />

              <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center md:mx-0 md:items-start md:text-left">
                <h1 className="max-w-4xl text-[2rem] font-bold leading-[1.02] tracking-tight sm:text-5xl md:text-6xl xl:text-7xl">
                  Estude com profundidade em um{" "}
                  <span className="bg-gradient-to-r from-white via-amber-200 to-amber-400 bg-clip-text text-transparent">
                    acervo teológico digital
                  </span>
                </h1>

                <p className="mt-4 max-w-2xl text-[14px] leading-6 text-zinc-300 sm:mt-6 sm:text-lg sm:leading-8">
                  {heroDescription}
                </p>

                <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400 sm:mt-5 sm:leading-7">
                  {heroHelperText}
                </p>

                {isLoggedIn ? (
                  <>
                    {dailyVerse ? (
                      <div className="relative mt-7 w-full max-w-2xl overflow-hidden rounded-[26px] border border-amber-300/15 bg-[linear-gradient(135deg,rgba(245,158,11,0.16)_0%,rgba(255,255,255,0.05)_38%,rgba(15,23,42,0.72)_100%)] p-[1px] shadow-[0_24px_80px_-34px_rgba(245,158,11,0.5)] sm:rounded-[30px]">
                        <div className="relative overflow-hidden rounded-[25px] bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.16),transparent_28%),linear-gradient(160deg,rgba(10,12,18,0.96),rgba(13,17,28,0.96))] px-4 py-4 sm:rounded-[29px] sm:px-6 sm:py-6">
                          <div className="pointer-events-none absolute -right-10 top-0 h-28 w-28 rounded-full bg-amber-300/10 blur-3xl" />
                          <div className="pointer-events-none absolute bottom-0 left-0 h-24 w-24 rounded-full bg-indigo-400/10 blur-3xl" />

                          <div className="relative flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1 text-left">
                              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/15 bg-amber-300/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200 sm:text-[11px]">
                                <span className="inline-block h-2 w-2 rounded-full bg-amber-300" />
                                <span>{devotionalLabel}</span>
                              </div>

                              <p className="mt-4 text-[15px] leading-7 text-white sm:text-[1.35rem] sm:leading-9">
                                <span className="mr-1 text-xl leading-none text-amber-300/80 sm:text-3xl">
                                  &quot;
                                </span>
                                {dailyVerse.text}
                                <span className="ml-1 text-xl leading-none text-amber-300/80 sm:text-3xl">
                                  &quot;
                                </span>
                              </p>

                              <div className="mt-5 flex flex-wrap items-center gap-3">
                                <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-100 sm:text-sm">
                                  {dailyVerse.reference}
                                </span>

                                <span className="inline-flex rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400 sm:text-xs">
                                  {dailyVerse.version}
                                </span>
                              </div>

                              <details className="group mt-5 rounded-[22px] border border-white/10 bg-white/[0.04]">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left">
                                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200/90">
                                    Mostrar {devotionalLabel}
                                  </span>
                                  <span className="text-lg text-amber-200/80 transition group-open:rotate-45">
                                    +
                                  </span>
                                </summary>

                                <div className="border-t border-white/10 px-4 py-4">
                                  {dailyDevotional?.title ? (
                                    <h3 className="text-center text-xl font-bold leading-tight text-white sm:text-2xl">
                                      {dailyDevotional.title}
                                    </h3>
                                  ) : null}

                                  <div className="mx-auto max-w-2xl">
                                    <p className="mt-4 text-left text-sm leading-7 text-zinc-200 [text-wrap:pretty] sm:text-[15px] sm:leading-8">
                                      {dailyDevotional?.body || dailyVerse.insight}
                                    </p>
                                  </div>

                                  {dailyPrayer ? (
                                    <div className="mx-auto mt-6 max-w-2xl">
                                      <div className="relative overflow-hidden rounded-[24px] border border-amber-300/12 bg-[linear-gradient(180deg,rgba(245,158,11,0.08),rgba(255,255,255,0.02))] px-5 py-5">
                                        <div className="pointer-events-none absolute left-1/2 top-0 h-16 w-24 -translate-x-1/2 rounded-full bg-amber-300/10 blur-2xl" />
                                        <div className="relative">
                                          <div className="mx-auto flex max-w-fit items-center gap-3">
                                            <span className="h-px w-8 bg-amber-300/35" />
                                            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-200/80">
                                              Oração
                                            </p>
                                            <span className="h-px w-8 bg-amber-300/35" />
                                          </div>
                                          <p className="mt-3 text-left text-[15px] italic leading-8 text-amber-50/95 sm:text-base">
                                            {dailyPrayer}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  ) : null}

                                  {dailyClosingThought ? (
                                    <div className="mx-auto mt-6 max-w-2xl border-t border-white/10 pt-6">
                                      <div className="mb-3 flex max-w-fit items-center gap-3">
                                        <span className="h-px w-10 bg-white/10" />
                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-300/70" />
                                        <span className="h-px w-10 bg-white/10" />
                                      </div>
                                      <blockquote className="border-l-2 border-amber-300/55 pl-4 text-left text-lg font-bold leading-8 text-white sm:text-[1.35rem] sm:leading-9">
                                        {dailyClosingThought}
                                      </blockquote>
                                    </div>
                                  ) : null}

                                  <DailyVerseShareButton
                                    source={dailyVerse.source}
                                    reference={dailyVerse.reference}
                                    version={dailyVerse.version}
                                    verse={dailyVerse.verse}
                                    text={dailyVerse.text}
                                    insight={dailyVerse.insight}
                                    prayer={dailyVerse.prayer}
                                    closingThought={dailyVerse.closing_thought}
                                  />
                                </div>
                              </details>
                            </div>

                            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-300/10 bg-amber-300/10 text-sm font-semibold text-amber-200 shadow-lg shadow-black/20 sm:flex sm:h-14 sm:w-14 sm:text-base">
                              AD
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-7 grid w-full max-w-md gap-3 sm:mt-8 sm:max-w-none sm:grid-cols-2 md:max-w-md">
                      <Link
                        href="/categorias"
                        className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-amber-300 md:text-base"
                      >
                        Acessar categorias
                      </Link>

                      <Link
                        href="/perfil#favoritos-salvos"
                        className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white transition hover:bg-white/[0.06] md:text-base"
                      >
                        Meus favoritos
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="mt-7 flex w-full max-w-md flex-col gap-3 sm:mt-10">
                    <Link
                      href={primaryHref}
                      className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-amber-300 md:text-base"
                    >
                      {primaryLabel}
                    </Link>

                    <Link
                      href={secondaryHref}
                      className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white transition hover:bg-white/[0.06] md:text-base"
                    >
                      {secondaryLabel}
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-3 rounded-[1.75rem] bg-amber-400/5 blur-2xl sm:-inset-5 sm:rounded-[2rem]" />
              <div className="relative">
                <HomeMostReadCarousel
                  materials={materiais ?? []}
                  isLoggedIn={isLoggedIn}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {!isLoggedIn ? (
        <section className="border-b border-white/10 bg-white/[0.02]">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <p className="text-center text-sm leading-7 text-zinc-300">
              Leia no celular ou no computador · Atendimento humano e liberação rápida pelo WhatsApp.
            </p>
          </div>
        </section>
      ) : null}

      {!isLoggedIn ? (
        <section className="border-b border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
            <div className="grid gap-4 md:grid-cols-3 md:gap-6">
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-6">
                <p className="text-sm font-medium text-white">Leitura organizada</p>
                <p className="mt-3 text-sm leading-6 text-zinc-400 sm:leading-7">
                  Leia livros e apostilas em PDF direto na tela,
                  sem precisar baixar arquivos soltos e sempre retomando de onde parou.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-6">
                <p className="text-sm font-medium text-white">
                  Ferramentas de estudo
                </p>
                <p className="mt-3 text-sm leading-6 text-zinc-400 sm:leading-7">
                  Consulte a Bíblia em 13 traduções sem sair da página, salve trechos favoritos,
                   faça anotações e conte com a Logos IA para tirar dúvidas.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-6">
                <p className="text-sm font-medium text-white">
                  Acesso pela sua conta
                </p>
                <p className="mt-3 text-sm leading-6 text-zinc-400 sm:leading-7">
                 Entre com sua conta de qualquer dispositivo para acessar toda a biblioteca,
                 baixar materiais e manter seus estudos sempre salvos.
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {isLoggedIn ? (
        <section className="border-b border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_360px]">
              <div className="rounded-[1.75rem] border border-white/10 bg-[linear-gradient(160deg,rgba(13,17,28,0.96),rgba(17,24,39,0.94))] p-5 sm:rounded-[2rem] sm:p-8 md:p-10">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-xs uppercase tracking-[0.3em] text-amber-400 sm:text-sm">
                      Meus favoritos
                    </p>

                    <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl md:mt-4 md:text-3xl">
                      Seus materiais salvos ficam sempre a um clique
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-zinc-400 sm:mt-4 sm:text-base sm:leading-7">
                      Retome leituras importantes com mais rapidez e mantenha seu
                      acervo pessoal sempre acessível.
                    </p>
                  </div>

                  <div className="w-full md:w-auto">
                    <Link
                      href="/perfil#favoritos-salvos"
                      className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-amber-400/25 bg-amber-400/10 px-6 py-3 text-sm font-semibold text-amber-300 transition hover:bg-amber-400/15 sm:text-base md:w-auto"
                    >
                      Ver todos os favoritos
                    </Link>
                  </div>
                </div>

                {favoriteMaterials.length > 0 ? (
                  <div className="mt-6 grid gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-2">
                    {favoriteMaterials.map((favorite) =>
                      favorite.material ? (
                        <article
                          key={`${favorite.material.id}:${favorite.created_at}`}
                          className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 transition hover:bg-white/[0.06] sm:rounded-[28px] sm:p-5"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                                  Favorito
                                </span>

                                {favorite.material.category?.name ? (
                                  <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-400">
                                    {favorite.material.category.name}
                                  </span>
                                ) : null}
                              </div>

                              <h3 className="mt-3 text-base font-semibold text-white sm:mt-4 sm:text-lg">
                                {favorite.material.title}
                              </h3>

                              <p className="mt-2 text-sm leading-6 text-zinc-400 sm:mt-3">
                                {getMaterialPreview(
                                  favorite.material.description
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-3 sm:mt-5">
                            <Link
                              href={`/material/${favorite.material.id}`}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-amber-300"
                            >
                              Abrir material
                            </Link>

                            <Link
                              href={`/ler/${favorite.material.id}`}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                            >
                              Ler agora
                            </Link>
                          </div>
                        </article>
                      ) : null
                    )}
                  </div>
                ) : (
                  <div className="mt-6 rounded-[24px] border border-dashed border-white/10 bg-white/[0.03] p-5 text-sm leading-7 text-zinc-400 sm:mt-8 sm:rounded-[28px] sm:p-6">
                    Você ainda não salvou materiais nos favoritos. Use o coração
                    nos cards do acervo ou dentro da página do material para
                    montar sua própria estante.
                  </div>
                )}
              </div>

              <HomeRecentReadingCard />
            </div>
          </div>
        </section>
      ) : null}

      {!isLoggedIn ? (
        <section id="acervo" className="border-b border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                10 categorias para estudar a Bíblia com profundidade
              </h2>
              <p className="mt-4 text-sm leading-7 text-zinc-400 sm:text-base">
                Do comentário bíblico ao esboço de sermão: encontre rápido o material
                certo para o seu estudo, sua pregação ou sua aula.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Bíblias de Estudo", "Bíblias com notas, mapas e ferramentas para ir além da leitura."],
                ["Comentários Bíblicos", "Explicação versículo a versículo para entender o texto no seu contexto."],
                ["Teologia", "Doutrina, sistemática e os grandes temas da fé cristã."],
                ["Sermões e Pregação", "Mensagens e estudos para inspirar e preparar suas pregações."],
                ["Esboços Bíblicos", "Estruturas prontas para montar sermões e estudos com clareza."],
                ["Vida Cristã", "Crescimento espiritual, oração, família e vida prática com Deus."],
                ["História da Igreja", "A caminhada do povo de Deus ao longo dos séculos."],
                ["Missões", "Evangelismo, missiologia e o chamado para alcançar vidas."],
                ["Ministério Pastoral", "Cuidado, liderança e os desafios do pastoreio."],
                ["Apologética", "Respostas firmes e bíblicas para defender a fé."],
              ].map(([name, description]) => (
                <div key={name} className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-sm font-semibold text-amber-200">{name}</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{description}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-amber-300/15 bg-amber-300/[0.05] p-6">
                <h3 className="text-lg font-bold text-white">
                  Área Pastoral: seu sermonário organizado num só lugar
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-300">
                  Prepare, guarde e encontre seus sermões sem se perder em cadernos e
                  arquivos espalhados. Você organiza suas pregações, volta nelas quando
                  precisar e estuda com a Bíblia e os comentários sempre à mão.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <h3 className="text-lg font-bold text-white">
                  Devocional Dia e Noite, todos os dias
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-300">
                  Comece o dia na Palavra e termine o dia na Palavra, com uma leitura
                  para a manhã e outra para a noite, direto no seu acervo.
                </p>
              </div>
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/planos"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-amber-300 sm:text-base"
              >
                Assinar e acessar o acervo completo
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 sm:p-8 md:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs uppercase tracking-[0.3em] text-amber-400 sm:text-sm">
                  {ctaEyebrow}
                </p>

                <h2 className="mt-4 text-2xl font-bold text-white md:text-3xl">
                  {ctaTitle}
                </h2>

                <p className="mt-4 text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
                  {ctaDescription}
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 md:w-auto">
                <Link
                  href={primaryHref}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-amber-300 sm:text-base md:w-auto"
                >
                  {ctaButtonLabel}
                </Link>
                {!isLoggedIn ? (
                  <Link
                    href="/login"
                    className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white transition hover:bg-white/[0.06] sm:text-base md:w-auto"
                  >
                    Já tenho conta — fazer login
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
