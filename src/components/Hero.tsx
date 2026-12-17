import { useState, useEffect, useCallback } from "react";
import styled, { keyframes, css } from "styled-components";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { colors, fonts, media, spacing } from "../styles/theme";
import { hero } from "../data/content";
import { useTranslation } from "../i18n";
import Lightbox from "./shared/Lightbox";

// 合成だけで描ける opacity と transform を動かす。filter などを足すと毎フレーム描き直しになり、動きがカクつく
const heroElementIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const EASE_OUT_EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";

const heroEntrance = (delay: number, duration: number) => css`
  opacity: 0;
  animation: ${heroElementIn} ${duration}ms ${EASE_OUT_EXPO} ${delay}ms both;

  @media (prefers-reduced-motion: reduce) {
    opacity: 1;
    animation: none;
    transform: none;
  }
`;

const webpSrcSet = (base: string, widths: readonly number[]): string =>
  widths.map((width) => `${base}-${width}w.webp ${width}w`).join(", ");

const SCREENSHOT_WIDTHS = [800, 1200, 2400] as const;
const SCREENSHOT_FULL_WIDTH = 2400;
// 元の画像の縦横比。読み込み前から高さを確保するために img に指定する
const SCREENSHOT_SIZE = { width: 3464, height: 2024 } as const;
// Container の最大幅と、section の左右の余白に合わせる
const SCREENSHOT_SIZES =
  "(min-width: 1264px) 1200px, (min-width: 768px) calc(100vw - 4rem), calc(100vw - 3rem)";

const heroScreenshots = [
  "BeatMist - Library",
  "BeatMist - Format Conversion",
  "BeatMist - Track Selection",
  "BeatMist - Settings",
].map((alt, index) => {
  const base = `/images/hero-screenshot-${index + 1}`;
  return {
    src: `${base}-${SCREENSHOT_FULL_WIDTH}w.webp`,
    srcSet: webpSrcSet(base, SCREENSHOT_WIDTHS),
    alt,
  };
});

const APP_ICON_BASE = "/images/app-icon";
const APP_ICON_WIDTHS = [440, 660, 880] as const;
// AppIconBg の表示幅と合わせる
const APP_ICON_SIZES =
  "(min-width: 1280px) 440px, (min-width: 1024px) 380px, (min-width: 768px) 320px, 220px";

const heroBgRadialsStyle = {
  background: [
    "radial-gradient(ellipse 50% 35% at 55% 10%, #F22ED6 0%, rgba(242, 46, 214, 0.3) 40%, transparent 70%)",
    "radial-gradient(ellipse 30% 25% at 10% 30%, rgba(242, 46, 214, 0.35) 0%, transparent 65%)",
    "radial-gradient(ellipse 25% 20% at 90% 20%, rgba(242, 46, 214, 0.25) 0%, transparent 60%)",
  ].join(", "),
};

const Container = styled.div`
  position: relative;
  z-index: 3;
  max-width: ${spacing.containerMax};
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1.5rem;

  ${media.md} {
    gap: 2rem;
  }

  ${media.lg} {
    gap: 2.5rem;
  }
`;

const Headline = styled.h1`
  font-family: ${fonts.heading};
  font-size: 5rem;
  font-weight: 700;
  letter-spacing: -0.05em;
  line-height: 1.0;
  background: linear-gradient(
    135deg,
    ${colors.textPrimary} 0%,
    ${colors.textPrimary} 30%,
    ${colors.accentHover} 100%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter:
    drop-shadow(0 0 6px rgba(0, 0, 0, 0.8))
    drop-shadow(0 0 20px rgba(0, 0, 0, 0.5))
    drop-shadow(0 0 48px rgba(242, 46, 214, 0.25));

  ${media.md} {
    font-size: 7rem;
  }

  ${media.lg} {
    font-size: 8.5rem;
    letter-spacing: -0.06em;
  }

  ${media.xl} {
    font-size: 10rem;
  }
`;

const Tagline = styled.p`
  ${heroEntrance(350, 700)}
  font-size: 1.625rem;
  line-height: 1.7;
  color: ${colors.textPrimary};
  font-weight: 700;
  text-shadow:
    0 0 16px rgba(0, 0, 0, 1),
    0 0 40px rgba(0, 0, 0, 0.9),
    0 2px 6px rgba(0, 0, 0, 1),
    0 0 80px rgba(0, 0, 0, 0.6);
  max-width: 600px;
  white-space: pre-line;

  ${media.md} {
    font-size: 2.125rem;
    max-width: 700px;
  }

  ${media.lg} {
    font-size: 2.5rem;
    max-width: 800px;
  }

  ${media.xl} {
    font-size: 2.75rem;
  }
`;

const AccentText = styled.span`
  color: ${colors.accent};
`;

const HeadlineWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5rem 0;
  ${heroEntrance(200, 800)}

  ${media.md} {
    padding: 7rem 0;
  }

  ${media.lg} {
    padding: 9rem 0;
  }
`;

const AppIconBg = styled.img`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 220px;
  height: 220px;
  pointer-events: none;
  user-select: none;

  ${media.md} {
    width: 320px;
    height: 320px;
  }

  ${media.lg} {
    width: 380px;
    height: 380px;
  }

  ${media.xl} {
    width: 440px;
    height: 440px;
  }
`;

const Subtext = styled.p`
  ${heroEntrance(500, 700)}
  font-size: 1.0625rem;
  line-height: 1.8;
  color: ${colors.textPrimary};
  font-weight: 500;
  letter-spacing: 0.02em;
  text-shadow:
    0 0 16px rgba(0, 0, 0, 1),
    0 0 40px rgba(0, 0, 0, 0.9),
    0 2px 6px rgba(0, 0, 0, 1),
    0 0 80px rgba(0, 0, 0, 0.6);
  max-width: 600px;
  white-space: pre-line;

  ${media.md} {
    font-size: 1.2rem;
  }

  ${media.lg} {
    font-size: 1.3rem;
  }

  ${media.xl} {
    font-size: 1.4rem;
  }
`;

const MobileBr = styled.br`
  ${media.md} {
    display: none;
  }
`;

const CtaButton = styled.a`
  ${heroEntrance(650, 600)}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 1.125rem 2.75rem;
  font-size: 1.2rem;
  font-family: ${fonts.heading};
  font-weight: 700;
  letter-spacing: 0.03em;
  color: ${colors.textOnAccent};
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  position: relative;
  border-radius: 0.75rem;
  background: ${colors.accent};
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    background: ${colors.accentHover};
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  }

  &:active {
    transform: translateY(0);
    background: #2AB0B4;
  }

  &:focus-visible {
    outline: 2px solid ${colors.accentHover};
    outline-offset: 3px;
  }

  ${media.md} {
    padding: 1.25rem 3rem;
    font-size: 1.3rem;
  }

  ${media.lg} {
    padding: 1.375rem 3.25rem;
    font-size: 1.375rem;
  }
`;

const CarouselViewport = styled.div`
  ${heroEntrance(800, 700)}
  overflow: hidden;
  width: 100%;
  margin-top: 0.5rem;
`;

const CarouselContainer = styled.div`
  display: flex;
`;

const CarouselSlide = styled.div`
  flex: 0 0 100%;
  min-width: 0;
  display: flex;
  justify-content: center;
`;

const SlideImageWrapper = styled.div`
  width: 100%;
  max-width: ${spacing.containerMax};
  border-radius: 0.75rem;
  border: 1px solid ${colors.border};
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  overflow: hidden;
  cursor: pointer;
`;

const SlideImage = styled.img`
  width: 100%;
  height: auto;
  display: block;
  transform: scale(1.06) translateY(2%);
`;

const LightboxImage = styled.img`
  width: 100%;
  max-height: calc(90vh - 4rem);
  object-fit: contain;
  border-radius: 0.5rem;
`;

const Dots = styled.div`
  ${heroEntrance(800, 700)}
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 2rem;
`;

const Dot = styled.button<{ $active: boolean }>`
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  padding: 0;
  background-color: ${({ $active }) =>
    $active ? colors.accent : colors.border};
  transition: background-color 0.3s;

  &:hover {
    background-color: ${({ $active }) =>
      $active ? colors.accentHover : colors.borderHover};
  }
`;

type LightboxState = { src: string; alt: string } | null;

export default function Hero() {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightbox, setLightbox] = useState<LightboxState>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center" },
    [
      Autoplay({
        delay: 5000,
        stopOnInteraction: true,
        stopOnMouseEnter: true,
      }),
      WheelGesturesPlugin(),
    ],
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  const goTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  return (
    <section data-hero>
      <div data-hero-bg="radials" style={heroBgRadialsStyle} />
      <picture data-hero-bg="picture">
        <source
          type="image/webp"
          srcSet="/images/hero-bg-960w.webp 960w, /images/hero-bg.webp 1920w"
          sizes="100vw"
        />
        <img
          data-fade-in="hero-bg-ready"
          src="/images/hero-bg.webp"
          alt=""
          width={1920}
          height={1080}
          fetchPriority="high"
          decoding="auto"
          draggable={false}
        />
      </picture>
      <div data-hero-bg="fade" />
      <Container>
        <HeadlineWrapper>
          <AppIconBg
            data-fade-in="hero-icon-ready"
            sizes={APP_ICON_SIZES}
            srcSet={webpSrcSet(APP_ICON_BASE, APP_ICON_WIDTHS)}
            src={`${APP_ICON_BASE}-880w.webp`}
            alt=""
            aria-hidden="true"
          />
          <Headline>{hero.headline}</Headline>
        </HeadlineWrapper>
        <Tagline>
          {t("DJのための")}
          <MobileBr />
          {t("プロフェッショナルな")}
          {"\n"}
          <AccentText>{t("音源ライブラリ管理ツール")}</AccentText>
        </Tagline>
        <Subtext>
          {t("楽曲をCDJごとの対応フォーマットに")}
          <MobileBr />
          {t("自動変換。")}
          {"\n"}
          {t("rekordboxのプレイリスト、マイタグも")}
          {"\n"}
          {t("一括で編集可能です。")}
        </Subtext>
        <CtaButton href={hero.cta.href}>{t(hero.cta.label)}</CtaButton>
        <CarouselViewport ref={emblaRef}>
          <CarouselContainer>
            {heroScreenshots.map((screenshot) => (
              <CarouselSlide key={screenshot.src}>
                <SlideImageWrapper
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setLightbox({ src: screenshot.src, alt: screenshot.alt })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLightbox({ src: screenshot.src, alt: screenshot.alt });
                    }
                  }}
                >
                  <SlideImage
                    sizes={SCREENSHOT_SIZES}
                    srcSet={screenshot.srcSet}
                    src={screenshot.src}
                    {...SCREENSHOT_SIZE}
                    alt={screenshot.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </SlideImageWrapper>
              </CarouselSlide>
            ))}
          </CarouselContainer>
        </CarouselViewport>
        <Dots>
          {heroScreenshots.map((screenshot, i) => (
            <Dot
              key={screenshot.src}
              $active={i === selectedIndex}
              onClick={() => goTo(i)}
              aria-label={`Screenshot ${i + 1}`}
            />
          ))}
        </Dots>
      </Container>
      {lightbox && (
        <Lightbox
          onClose={() => setLightbox(null)}
          ariaLabel={lightbox.alt}
          maxWidth="1200px"
        >
          <LightboxImage src={lightbox.src} alt={lightbox.alt} />
        </Lightbox>
      )}
    </section>
  );
}
