import { HeroSearch } from "../search/HeroSearch";
import heroImage from "../../assets/hero.webp";

export function HeroSection() {
  return (
    <section className="relative isolate">
      <img src={heroImage} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" fetchpriority="high" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/70 via-ink/45 to-ink/75" aria-hidden="true" />
      <div className="container flex min-h-[560px] flex-col justify-end pb-10 pt-24 sm:min-h-[620px] sm:pb-14">
        <div className="max-w-2xl text-white">
          <p className="eyebrow !text-white/80">Ricardo Tavares · Corretor de imóveis</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] !text-white sm:text-5xl lg:text-6xl">
            Onde seus sonhos ganham um endereço.
          </h1>
          <p className="mt-4 max-w-lg text-base text-white/85 sm:text-lg">
            Consultoria personalizada com quem entende do Rio. Encontre o imóvel certo para comprar ou alugar.
          </p>
        </div>
        <div className="mt-8 max-w-4xl">
          <HeroSearch />
        </div>
      </div>
    </section>
  );
}
