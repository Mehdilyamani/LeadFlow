'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Bath,
  BedDouble,
  Building2,
  Check,
  ChevronDown,
  Compass,
  KeyRound,
  MapPin,
  Maximize2,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react'
import { DemoBrandMark, useDemoBrand } from './demoBranding'
import { getBrandHref, getWhatsAppUrl, isModernDemoBrand } from './demoBrands'
import type { Property } from './lib/properties'

export type DemoLocationCard = {
  name: string
  subtitle: string
  image: string
}

const CITIES: DemoLocationCard[] = [
  {
    name: 'Alger',
    subtitle: 'Hydra · El Biar · Ben Aknoun',
    image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Bay%20of%20Algiers%20by%20night.jpg?width=1400',
  },
  {
    name: 'Oran',
    subtitle: 'Canastel · Akid Lotfi · Gambetta',
    image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/ORAN%20City%20%26%20Coast.jpg?width=1400',
  },
  {
    name: 'Constantine',
    subtitle: 'Zouaghi · Nouvelle Ville · El Khroub',
    image: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Pont%20de%20Sidi%20M%27Cid%2004.jpg?width=1400",
  },
  {
    name: 'Annaba',
    subtitle: 'Seraïdi · Chapuis · Corniche',
    image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Ras%20el%20hamra%2C%20annaba%20Beach.jpg?width=1400',
  },
]

function getServices(isMoroccoBrand: boolean) {
  return [
    {
      icon: KeyRound,
      eyebrow: 'Acquisition',
      title: 'Trouver le bon bien',
      description:
        'Une sélection ciblée selon votre style de vie, votre budget et vos priorités, avec un accompagnement jusqu’à la signature.',
    },
    {
      icon: Building2,
      eyebrow: 'Commercialisation',
      title: 'Valoriser votre propriété',
      description: `Positionnement, présentation et diffusion de votre bien auprès d’acquéreurs qualifiés ${isMoroccoBrand ? 'au Maroc' : 'en Algérie'} et à l’international.`,
    },
    {
      icon: TrendingUp,
      eyebrow: 'Investissement',
      title: 'Décider avec clarté',
      description:
        'Lecture du marché, potentiel de valorisation et sélection d’opportunités cohérentes avec vos objectifs patrimoniaux.',
    },
  ]
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

function useMobileAutoCarousel(
  itemCount: number,
  intervalMs = 5200,
  enabled = true,
  continuous = false,
  continuousSpeed = 14,
  resumeAfterInteractionMs: number | null = null,
) {
  const carouselRef = useRef<HTMLDivElement>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const lastFrameRef = useRef<number | null>(null)
  const continuousPositionRef = useRef(0)
  const directionRef = useRef<1 | -1>(1)
  const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [pausedByUser, setPausedByUser] = useState(false)

  const clearAutoSlide = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    lastFrameRef.current = null
  }, [])

  const stopAutoSlide = useCallback(() => {
    clearAutoSlide()
    setPausedByUser(true)
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current)
    if (resumeAfterInteractionMs !== null) {
      resumeTimeoutRef.current = setTimeout(() => {
        resumeTimeoutRef.current = null
        setPausedByUser(false)
      }, resumeAfterInteractionMs)
    }
  }, [clearAutoSlide, resumeAfterInteractionMs])

  useEffect(() => () => {
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current)
  }, [])

  useEffect(() => {
    const carouselElement = carouselRef.current
    const mobileQuery = window.matchMedia('(max-width: 639px)')
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    if (continuous && carouselElement) {
      carouselElement.style.setProperty('scroll-snap-type', 'none')
      carouselElement.style.setProperty('scroll-behavior', 'auto')
    }

    const advance = () => {
      const carousel = carouselRef.current
      if (!carousel || document.hidden) return

      const cards = Array.from(carousel.children) as HTMLElement[]
      if (cards.length < 2) return

      const visibleCenter = carousel.scrollLeft + carousel.clientWidth / 2
      let currentIndex = 0
      let closestDistance = Number.POSITIVE_INFINITY

      cards.forEach((card, index) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2
        const distance = Math.abs(cardCenter - visibleCenter)

        if (distance < closestDistance) {
          closestDistance = distance
          currentIndex = index
        }
      })

      const nextCard = cards[(currentIndex + 1) % cards.length]
      const centeredPosition = nextCard.offsetLeft - (carousel.clientWidth - nextCard.offsetWidth) / 2

      carousel.scrollTo({
        left: Math.max(0, Math.min(centeredPosition, carousel.scrollWidth - carousel.clientWidth)),
        behavior: 'smooth',
      })
    }

    const glide = (timestamp: number) => {
      const carousel = carouselRef.current
      if (!carousel) return

      if (!document.hidden) {
        const previousTimestamp = lastFrameRef.current ?? timestamp
        const elapsed = Math.min(timestamp - previousTimestamp, 50)
        const maxScroll = Math.max(0, carousel.scrollWidth - carousel.clientWidth)

        if (maxScroll > 0) {
          let nextPosition = continuousPositionRef.current
            + directionRef.current * continuousSpeed * (elapsed / 1000)

          if (nextPosition >= maxScroll) {
            nextPosition = maxScroll
            directionRef.current = -1
          } else if (nextPosition <= 0) {
            nextPosition = 0
            directionRef.current = 1
          }

          continuousPositionRef.current = nextPosition
          carousel.scrollLeft = nextPosition
        }
      }

      lastFrameRef.current = timestamp
      animationFrameRef.current = requestAnimationFrame(glide)
    }

    const syncAutoSlide = () => {
      clearAutoSlide()

      if (
        !enabled ||
        pausedByUser ||
        (!continuous && !mobileQuery.matches) ||
        reducedMotionQuery.matches ||
        itemCount < 2
      ) {
        return
      }

      if (continuous) {
        const carousel = carouselRef.current
        continuousPositionRef.current = carousel?.scrollLeft ?? 0
        directionRef.current = 1
        animationFrameRef.current = requestAnimationFrame(glide)
      } else {
        intervalRef.current = setInterval(advance, intervalMs)
      }
    }

    syncAutoSlide()
    mobileQuery.addEventListener('change', syncAutoSlide)
    reducedMotionQuery.addEventListener('change', syncAutoSlide)

    return () => {
      clearAutoSlide()
      carouselElement?.style.removeProperty('scroll-snap-type')
      carouselElement?.style.removeProperty('scroll-behavior')
      mobileQuery.removeEventListener('change', syncAutoSlide)
      reducedMotionQuery.removeEventListener('change', syncAutoSlide)
    }
  }, [clearAutoSlide, continuous, continuousSpeed, enabled, intervalMs, itemCount, pausedByUser])

  return { carouselRef, stopAutoSlide }
}

function Reveal({
  children,
  delay = 0,
  offsetY = 24,
  className = '',
}: {
  children: React.ReactNode
  delay?: number
  offsetY?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: offsetY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function AgencyLogo({ light = false }: { light?: boolean }) {
  const demoBrand = useDemoBrand()

  return (
    <span className="inline-flex items-center gap-3">
      <DemoBrandMark
        className="h-10 w-10 rounded-full object-contain"
        fallback={
          <span
            className={`grid h-10 w-10 place-items-center rounded-full border text-[11px] font-semibold tracking-[0.16em] ${
              light
                ? 'border-white/20 bg-white/10 text-white'
                : 'border-[#c8b28d]/60 bg-[#f7f1e7] text-[#7a5c2f]'
            }`}
          >
            MA
          </span>
        }
      />
      {demoBrand?.logoVariant !== 'wordmark' && <span className="leading-none">
        <span
          className={`block text-[13px] font-semibold tracking-[0.17em] ${
            light ? 'text-white' : 'text-[#17221f]'
          }`}
        >
          {demoBrand?.agencyName.toUpperCase() ?? 'MAISON ATLAS'}
        </span>
        <span
          className={`mt-1 block text-[8px] font-medium uppercase tracking-[0.31em] ${
            light ? 'text-white/45' : 'text-[#8a7660]'
          }`}
        >
          Immobilier
        </span>
      </span>}
    </span>
  )
}

export default function HomeClient({
  properties,
  locations = CITIES,
  heroImage = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1800&q=88',
  featureImage = 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1400&q=85',
  heroEyebrow,
  heroTitle = 'Des lieux rares.',
  heroAccent = 'Des décisions justes.',
  heroAccentStyle = 'serif',
  heroDescription,
  transactionLabel,
  compactMobileHero = false,
  instantHeroText = false,
  propertyCardRevealOffset = 24,
  autoSlideEnabled = true,
  continuousAutoSlide = false,
  continuousSlideSpeed = 14,
  autoSlideResumeDelayMs = null,
  autoSlideIntervalMs = 5200,
}: {
  properties: Property[]
  locations?: DemoLocationCard[]
  heroImage?: string
  featureImage?: string
  heroEyebrow?: string
  heroTitle?: string
  heroAccent?: string
  heroAccentStyle?: 'serif' | 'sans'
  heroDescription?: string
  transactionLabel?: string
  compactMobileHero?: boolean
  instantHeroText?: boolean
  propertyCardRevealOffset?: number
  autoSlideEnabled?: boolean
  continuousAutoSlide?: boolean
  continuousSlideSpeed?: number
  autoSlideResumeDelayMs?: number | null
  autoSlideIntervalMs?: number
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const demoBrand = useDemoBrand()
  const immoBuiltBrand = isModernDemoBrand(demoBrand) ? demoBrand : null
  const agencyName = demoBrand?.agencyName ?? 'Maison Atlas Immobilier'
  const shortAgencyName = demoBrand?.agencyName ?? 'Maison Atlas'
  const city = immoBuiltBrand?.city
  const displayPhone = immoBuiltBrand?.displayPhone ?? '+213 550 12 34 56'
  const phoneNumber = immoBuiltBrand?.whatsappNumber ?? '213550123456'
  const phoneHref = `tel:+${phoneNumber}`
  const whatsappUrl = immoBuiltBrand
    ? getWhatsAppUrl(immoBuiltBrand)
    : 'https://wa.me/213550123456?text=Bonjour%2C%20je%20souhaite%20des%20informations%20aupr%C3%A8s%20de%20Maison%20Atlas%20Immobilier.'
  const homeHref = immoBuiltBrand ? getBrandHref(immoBuiltBrand, '/') : '/site'
  const propertiesHref = immoBuiltBrand ? getBrandHref(immoBuiltBrand, '/biens') : '/biens'
  const currency = immoBuiltBrand ? 'MAD' : 'DZD'
  const country = immoBuiltBrand ? 'Maroc' : 'Algérie'
  const services = getServices(Boolean(immoBuiltBrand))
  const propertiesCarousel = useMobileAutoCarousel(
    properties.length,
    autoSlideIntervalMs,
    autoSlideEnabled,
    continuousAutoSlide,
    continuousSlideSpeed,
    autoSlideResumeDelayMs,
  )
  const citiesCarousel = useMobileAutoCarousel(
    locations.length,
    autoSlideIntervalMs,
    autoSlideEnabled,
    continuousAutoSlide,
    continuousSlideSpeed,
    autoSlideResumeDelayMs,
  )

  return (
    <main className="brand-secondary-text min-h-screen overflow-x-hidden bg-[#f7f5f0] text-[#17221f] selection:bg-[#b9945f] selection:text-white">
      <header className="brand-secondary-bg fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#101916]/85 text-white backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1380px] items-center justify-between px-4 sm:h-[76px] sm:px-8 lg:px-10">
          <Link href={homeHref} aria-label={`Accueil ${agencyName}`}>
            <AgencyLogo light />
          </Link>

          <nav className="hidden items-center gap-8 text-[12px] font-medium tracking-wide text-white/70 md:flex">
            <Link href={propertiesHref} className="transition-colors hover:text-white">
              Nos biens
            </Link>
            <button onClick={() => scrollTo('expertise')} className="transition-colors hover:text-white">
              Expertise
            </button>
            <button onClick={() => scrollTo('villes')} className="transition-colors hover:text-white">
              Villes
            </button>
            <button onClick={() => scrollTo('contact')} className="transition-colors hover:text-white">
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={phoneHref}
              className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2.5 text-[11px] font-semibold text-white transition-all hover:bg-white hover:text-[#17221f] sm:inline-flex"
            >
              <Phone className="h-3.5 w-3.5" /> {displayPhone}
            </a>
            <button
              onClick={() => setMenuOpen((value) => !value)}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/8 md:hidden"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-t border-white/10 bg-[#101916] px-5 py-5 md:hidden"
          >
            <div className="mx-auto flex max-w-[1380px] flex-col gap-1 text-sm text-white/85">
              <Link href={propertiesHref} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 hover:bg-white/5">
                Nos biens
              </Link>
              <button onClick={() => { scrollTo('expertise'); setMenuOpen(false) }} className="rounded-xl px-3 py-3 text-left hover:bg-white/5">
                Expertise
              </button>
              <button onClick={() => { scrollTo('villes'); setMenuOpen(false) }} className="rounded-xl px-3 py-3 text-left hover:bg-white/5">
                Villes
              </button>
              <button onClick={() => { scrollTo('contact'); setMenuOpen(false) }} className="rounded-xl px-3 py-3 text-left hover:bg-white/5">
                Contact
              </button>
            </div>
          </motion.div>
        )}
      </header>

      <section className="brand-secondary-bg relative min-h-[100svh] overflow-hidden bg-[#101916] text-white sm:min-h-[92vh]">
        <motion.div
          initial={{ scale: 1.06, opacity: 0.75 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={heroImage}
            alt={city ? `Bien immobilier à ${city}` : 'Villa contemporaine en Algérie'}
            fill
            priority
            className={`object-cover ${compactMobileHero ? 'scale-[1.14] object-[56%_center] sm:scale-100 sm:object-center' : ''}`}
            sizes="100vw"
          />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,20,17,.88)_0%,rgba(12,20,17,.63)_43%,rgba(12,20,17,.17)_72%,rgba(12,20,17,.28)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101916]/80 via-transparent to-[#101916]/30" />

        <div className={`relative mx-auto flex min-h-[100svh] max-w-[1380px] px-4 sm:min-h-[92vh] sm:items-end sm:px-8 sm:pb-20 sm:pt-32 lg:px-10 lg:pb-24 ${compactMobileHero ? 'items-center pb-6 pt-[88px]' : 'items-end pb-10 pt-28'}`}>
          <div className="grid w-full gap-12 lg:grid-cols-[1.12fr_.88fr] lg:items-end">
            <div className="max-w-3xl">
              <motion.div
                initial={instantHeroText ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="mb-4 flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#d7b57c] sm:mb-6 sm:text-[10px] sm:tracking-[0.28em]"
              >
                <span className="h-px w-9 bg-[#d7b57c]/70" /> {heroEyebrow ?? `Immobilier résidentiel ${city ? `à ${city}` : 'en Algérie'}`}
              </motion.div>

              <motion.h1
                initial={instantHeroText ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-3xl text-[clamp(2.45rem,12vw,2.875rem)] font-medium leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-[78px]"
              >
                {heroTitle}
                <br />
                <span
                  className={`brand-primary-text text-[#d7b57c] ${
                    heroAccentStyle === 'sans'
                      ? 'font-sans font-medium not-italic tracking-[-0.025em]'
                      : 'font-serif font-normal italic'
                  }`}
                >
                  {heroAccent}
                </span>
              </motion.h1>

              <motion.p
                initial={instantHeroText ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.3 }}
                className="mt-5 max-w-xl text-[14px] leading-6 text-white/68 sm:mt-7 sm:text-base sm:leading-8"
              >
                {heroDescription ?? (city
                  ? `Une sélection de villas, appartements et propriétés à ${city}.`
                  : 'Villas, appartements de standing, penthouses et demeures sélectionnés à Alger, Oran, Constantine et Annaba.')}
              </motion.p>

              <motion.div
                initial={instantHeroText ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.42 }}
                className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row"
              >
                <Link
                  href={propertiesHref}
                  className="brand-primary-bg brand-secondary-text group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d7b57c] px-6 py-3.5 text-[12px] font-bold text-[#17221f] transition-all hover:-translate-y-0.5 hover:bg-[#e4c691] sm:w-auto"
                >
                  Découvrir les propriétés
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <button
                  onClick={() => scrollTo('contact')}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/8 px-6 py-3.5 text-[12px] font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/14 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" /> Parler de votre projet
                </button>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="hidden justify-self-end rounded-[24px] border border-white/14 bg-[#101916]/48 p-5 backdrop-blur-xl lg:block lg:w-[390px]"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#d7b57c]">Votre recherche</p>
                  <p className="mt-1 text-sm font-medium text-white">Un bien qui vous ressemble</p>
                </div>
                <Search className="h-4.5 w-4.5 text-white/45" />
              </div>
              <div className="grid grid-cols-2 gap-3 py-4">
                {[
                  ['Ville', city ?? 'Alger'],
                  ['Type', 'Villa'],
                  ['Budget', 'Sur mesure'],
                  ['Projet', 'Achat'],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-white/8 px-4 py-3">
                    <p className="text-[9px] uppercase tracking-[0.16em] text-white/35">{label}</p>
                    <p className="mt-1.5 flex items-center justify-between text-xs font-semibold text-white">
                      {value} <ChevronDown className="h-3 w-3 text-white/35" />
                    </p>
                  </div>
                ))}
              </div>
              <button
                onClick={() => scrollTo('contact')}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold text-[#17221f] transition-transform hover:-translate-y-0.5"
              >
                Confier ma recherche <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#17221f]/8 bg-white">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 divide-y divide-[#17221f]/8 px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-10">
          {(city ? [
            [city, `Une sélection immobilière centrée sur ${city}`],
            [transactionLabel ?? 'Vente · Location', 'Des biens présentés avec leurs informations essentielles'],
            ['Conseil · Accompagnement', 'Un échange clair du premier contact à la visite'],
          ] : [
            ['Alger · Oran', 'Une sélection dans les marchés les plus recherchés'],
            ['Constantine · Annaba', 'Une présence pensée pour vos projets en Algérie'],
            ['Vente · Location · Conseil', 'Un accompagnement clair du premier échange à la signature'],
          ]).map(([title, text]) => (
            <div key={title} className="px-0 py-6 md:px-7 lg:px-9">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8b6b3f]">{title}</p>
              <p className="mt-2 max-w-sm text-[13px] leading-5 text-[#58615d]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1380px] px-4 py-14 sm:px-8 sm:py-20 md:py-28 lg:px-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#9a743f]">Sélection actuelle</p>
              <h2 className="text-3xl font-medium leading-[1.08] tracking-[-0.04em] text-[#17221f] sm:text-4xl md:text-[52px]">
                Des propriétés choisies pour leur caractère.
              </h2>
            </div>
            <Link href={propertiesHref} className="group inline-flex w-fit items-center gap-2 text-[12px] font-bold text-[#76562c]">
              Voir tous les biens
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </Reveal>

        <div
          ref={propertiesCarousel.carouselRef}
          role="region"
          aria-label="Propriétés à la une"
          onPointerDown={propertiesCarousel.stopAutoSlide}
          onTouchStart={propertiesCarousel.stopAutoSlide}
          onWheel={propertiesCarousel.stopAutoSlide}
          onKeyDown={propertiesCarousel.stopAutoSlide}
          onFocusCapture={propertiesCarousel.stopAutoSlide}
          className={`-mx-4 mt-9 flex snap-x snap-mandatory scroll-smooth gap-4 overflow-x-auto overscroll-x-contain px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-12 sm:gap-6 ${
            continuousAutoSlide
              ? 'sm:mx-0 sm:px-0'
              : 'sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0'
          }`}
        >
          {properties.map((property, index) => (
            <Reveal
              key={property.id}
              delay={index * 0.08}
              offsetY={propertyCardRevealOffset}
              className={`shrink-0 ${
                continuousAutoSlide
                  ? 'w-[84vw] max-w-[400px] snap-start sm:w-[44vw] lg:w-[30%]'
                  : `max-w-[400px] lg:w-auto lg:max-w-none ${autoSlideEnabled ? 'w-[86vw] snap-center' : 'w-[84vw] snap-start'}`
              }`}
            >
              <Link
                href={immoBuiltBrand ? getBrandHref(immoBuiltBrand, `/biens/${property.id}`) : `/biens/${property.id}`}
                className="group block overflow-hidden rounded-[24px] border border-[#17221f]/8 bg-white shadow-[0_18px_55px_rgba(23,34,31,0.06)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_26px_70px_rgba(23,34,31,0.11)]"
              >
                <div className="relative h-[270px] overflow-hidden sm:h-[330px]">
                  <Image
                    src={property.image}
                    alt={property.title}
                    fill
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.045]"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                  {property.badge && (
                    <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
                      {property.badge}
                    </span>
                  )}
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/90">
                      <MapPin className="h-3.5 w-3.5 text-[#e3c58f]" /> {property.location}
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#17221f] transition-transform duration-300 group-hover:rotate-45">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#9a743f]">{property.type}</p>
                      <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em] text-[#17221f]">{property.title}</h3>
                    </div>
                    <p className="whitespace-nowrap text-right text-sm font-bold text-[#17221f]">
                      {property.price}
                      <span className="mt-0.5 block text-[9px] font-medium tracking-[0.12em] text-[#8b918e]">{currency}</span>
                    </p>
                  </div>
                  <div className="mt-5 flex items-center gap-5 border-t border-[#17221f]/8 pt-4 text-[11px] text-[#68716d]">
                    <span className="inline-flex items-center gap-1.5"><BedDouble className="h-3.5 w-3.5 text-[#9a743f]" /> {property.beds} ch.</span>
                    <span className="inline-flex items-center gap-1.5"><Bath className="h-3.5 w-3.5 text-[#9a743f]" /> {property.baths} sdb</span>
                    <span className="inline-flex items-center gap-1.5"><Maximize2 className="h-3.5 w-3.5 text-[#9a743f]" /> {property.area}</span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="villes" className="brand-secondary-bg bg-[#111a17] py-14 text-white sm:py-20 md:py-28">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-10">
          <Reveal>
            <div className="max-w-2xl">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d7b57c]">Nos territoires</p>
              <h2 className="text-3xl font-medium leading-[1.08] tracking-[-0.04em] sm:text-4xl md:text-[52px]">
                {city ? `Les adresses à découvrir à ${city}.` : 'Quatre villes, quatre façons d’habiter l’Algérie.'}
              </h2>
            </div>
          </Reveal>

          <div
            ref={citiesCarousel.carouselRef}
            role="region"
            aria-label="Villes couvertes"
          onPointerDown={citiesCarousel.stopAutoSlide}
          onTouchStart={citiesCarousel.stopAutoSlide}
            onWheel={citiesCarousel.stopAutoSlide}
            onKeyDown={citiesCarousel.stopAutoSlide}
            onFocusCapture={citiesCarousel.stopAutoSlide}
            className={`-mx-4 mt-9 flex snap-x snap-mandatory scroll-smooth gap-4 overflow-x-auto overscroll-x-contain px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-12 sm:gap-6 sm:px-0 ${
              continuousAutoSlide
                ? ''
                : 'sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4'
            }`}
          >
            {locations.map((location, index) => (
              <Reveal
                key={location.name}
                delay={index * 0.06}
                className={`shrink-0 ${
                  continuousAutoSlide
                    ? 'w-[76vw] max-w-[330px] snap-start sm:w-[40vw] lg:w-[22%]'
                    : `max-w-[330px] sm:w-auto sm:max-w-none ${autoSlideEnabled ? 'w-[78vw] snap-center' : 'w-[76vw] snap-start'}`
                }`}
              >
                <button
                  onClick={() => scrollTo('contact')}
                  className="group relative block h-[360px] w-full overflow-hidden rounded-[24px] text-left sm:h-[420px]"
                >
                  {location.image.includes('commons.wikimedia.org') ? (
                    // Wikimedia is intentionally kept as a lazy native image because it is outside the Next image allowlist.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={location.image}
                      alt={`Vue de ${location.name}`}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-[1.06]"
                    />
                  ) : (
                    <Image
                      src={location.image}
                      alt={`Vue de ${location.name}`}
                      fill
                      className="object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-[1.06]"
                      sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/10" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-2xl font-medium tracking-[-0.03em]">{location.name}</p>
                    <p className="mt-1.5 text-[11px] text-white/60">{location.subtitle}</p>
                    <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#e1c795]">
                      Explorer <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="expertise" className="bg-white py-14 sm:py-20 md:py-28">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-10">
          <div className="grid gap-10 sm:gap-14 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#9a743f]">Notre approche</p>
                <h2 className="max-w-lg text-3xl font-medium leading-[1.08] tracking-[-0.04em] sm:text-4xl md:text-[52px]">
                  L’immobilier, avec plus de précision et moins de bruit.
                </h2>
                <p className="mt-6 max-w-md text-[14px] leading-7 text-[#68716d]">
                  Nous privilégions la qualité de la sélection, la connaissance du marché et une relation directe. Chaque projet commence par une vraie compréhension de vos critères.
                </p>
              </div>
            </Reveal>

            <div className="space-y-4">
              {services.map((service, index) => (
                <Reveal key={service.title} delay={index * 0.06}>
                  <div className="group grid gap-5 rounded-[22px] border border-[#17221f]/8 bg-[#f7f5f0] p-5 transition-all duration-500 hover:border-[#b9945f]/40 hover:bg-white hover:shadow-[0_22px_60px_rgba(23,34,31,0.07)] sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6 sm:rounded-[24px] sm:p-8">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-[#17221f] text-[#e0c28c]">
                      <service.icon className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#9a743f]">{service.eyebrow}</p>
                      <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em]">{service.title}</h3>
                      <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[#68716d]">{service.description}</p>
                    </div>
                    <ArrowUpRight className="hidden h-5 w-5 text-[#8b6b3f] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 sm:block" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1380px] px-4 py-14 sm:px-8 sm:py-20 md:py-28 lg:px-10">
        <div className="grid overflow-hidden rounded-[30px] bg-[#e9e2d6] lg:grid-cols-2">
          <div className="relative min-h-[300px] sm:min-h-[420px] lg:min-h-[560px]">
            <Image
              src={featureImage}
              alt="Intérieur résidentiel haut de gamme"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="flex items-center px-5 py-10 sm:px-10 sm:py-12 md:p-14 lg:p-16">
            <Reveal>
              <div className="max-w-xl">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#17221f] text-[#e1c795]">
                  <Compass className="h-4.5 w-4.5" />
                </span>
                <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.25em] text-[#8b6b3f]">Une relation sur mesure</p>
                <h2 className="mt-3 text-3xl font-medium leading-[1.08] tracking-[-0.04em] sm:text-4xl md:text-[48px]">
                  Votre projet ne devrait jamais ressembler à un formulaire.
                </h2>
                <p className="mt-6 text-[14px] leading-7 text-[#5f6965]">
                  Expliquez-nous ce que vous recherchez. Nous vous aidons à préciser vos critères et à identifier les biens qui méritent réellement votre attention.
                </p>
                <button
                  onClick={() => scrollTo('contact')}
                  className="group mt-8 inline-flex items-center gap-2 rounded-full bg-[#17221f] px-6 py-3.5 text-[12px] font-bold text-white transition-all hover:-translate-y-0.5"
                >
                  Échanger avec un conseiller
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="contact" className="brand-secondary-bg bg-[#111a17] px-4 py-14 text-white sm:px-8 sm:py-20 md:py-28 lg:px-10">
        <div className="mx-auto grid max-w-[1380px] gap-9 sm:gap-12 lg:grid-cols-[1fr_.85fr] lg:items-center">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d7b57c]">Parlons de votre projet</p>
              <h2 className="mt-4 text-[34px] font-medium leading-[1.04] tracking-[-0.045em] sm:text-5xl md:text-[64px]">
                Une recherche, un bien à vendre, une question ?
              </h2>
              <p className="mt-6 max-w-xl text-[14px] leading-7 text-white/55">
                Notre conseiller immobilier est disponible pour comprendre votre besoin et vous orienter vers la bonne prochaine étape.
              </p>
              <div className="mt-8 flex flex-wrap gap-4 text-[11px] text-white/55">
                <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#d7b57c]" /> Réponse personnalisée</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-[#d7b57c]" /> Échange confidentiel</span>
                <span className="inline-flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-[#d7b57c]" /> Disponible en ligne</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="rounded-[26px] border border-white/12 bg-white/6 p-5 backdrop-blur-sm sm:p-7">
              <div className="flex items-center gap-4 border-b border-white/10 pb-5">
                <span className="brand-primary-bg brand-secondary-text grid h-12 w-12 place-items-center rounded-full bg-[#d7b57c] text-[#17221f]">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Conseiller {shortAgencyName}</p>
                  <p className="mt-1 text-[11px] text-white/40">Disponible pour votre recherche immobilière</p>
                </div>
              </div>
              <div className="mt-5 rounded-2xl rounded-bl-sm bg-white px-4 py-3.5 text-[13px] leading-6 text-[#4e5a55] shadow-xl">
                Bonjour, dites-moi simplement ce que vous recherchez : ville, type de bien, budget et délai.
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-[11px] text-white/45">
                <span>Contactez directement notre équipe</span>
                <ArrowRight className="h-4 w-4 text-[#d7b57c]" />
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/8 px-4 py-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/12 sm:text-[11px]"
              >
                <MessageCircle className="h-4 w-4" /> Continuer sur WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="brand-secondary-bg border-t border-white/8 bg-[#0c1311] px-5 py-12 text-white/45 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1380px]">
          <div className="grid gap-10 md:grid-cols-[1fr_auto_auto]">
            <div>
              <AgencyLogo light />
              <p className="mt-5 max-w-sm text-[12px] leading-6 text-white/40">
                Immobilier résidentiel {city ? `à ${city}` : 'en Algérie'}. Sélection de propriétés, conseil et accompagnement personnalisé.
              </p>
            </div>

            <div className="text-[12px]">
              <p className="mb-4 font-semibold text-white">Navigation</p>
              <Link href={propertiesHref} className="mb-2.5 block transition-colors hover:text-white">Nos biens</Link>
              <button onClick={() => scrollTo('expertise')} className="mb-2.5 block transition-colors hover:text-white">Expertise</button>
              <button onClick={() => scrollTo('villes')} className="mb-2.5 block transition-colors hover:text-white">Villes</button>
            </div>

            <div className="text-[12px]">
              <p className="mb-4 font-semibold text-white">Contact</p>
              <a href={phoneHref} className="mb-2.5 block transition-colors hover:text-white">{displayPhone}</a>
              {!immoBuiltBrand && <a href="mailto:contact@maisonatlas.dz" className="mb-2.5 block transition-colors hover:text-white">contact@maisonatlas.dz</a>}
              <p>{city ?? 'Alger'}, {country}</p>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/8 pt-6 text-[10px] text-white/25 sm:flex-row">
            <p>© 2026 {agencyName}. Tous droits réservés.</p>
            <p>{city ?? 'Alger · Oran · Constantine · Annaba'}</p>
          </div>
        </div>
      </footer>

    </main>
  )
}
