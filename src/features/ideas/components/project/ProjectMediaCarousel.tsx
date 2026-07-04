import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { buildProjectMediaSlides, type ProjectMediaSlide } from "@/features/ideas/lib/projectMediaSlides";
import type { Item } from "@/shared/types";

function slideKey(slide: ProjectMediaSlide, index: number) {
  return `${index}-${slide.kind}-${slide.src}`;
}

function slideLabel(slide: ProjectMediaSlide, index: number, total: number) {
  if (slide.kind === "video") return `Démo vidéo (${index + 1}/${total})`;
  return `Aperçu ${index + 1} / ${total}`;
}

type CinematicViewerProps = {
  slides: ProjectMediaSlide[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
};

function ProjectMediaCinematic({ slides, index, onClose, onIndexChange }: CinematicViewerProps) {
  const hasMany = slides.length > 1;
  const active = slides[index] ?? slides[0];

  const goPrev = useCallback(() => {
    onIndexChange((index - 1 + slides.length) % slides.length);
  }, [index, onIndexChange, slides.length]);

  const goNext = useCallback(() => {
    onIndexChange((index + 1) % slides.length);
  }, [index, onIndexChange, slides.length]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft" && hasMany) goPrev();
      if (event.key === "ArrowRight" && hasMany) goNext();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [goNext, goPrev, hasMany, onClose]);

  if (!active) return null;

  return createPortal(
    <div className="media-cinematic" role="dialog" aria-modal="true" aria-label="Visionneuse média" onClick={onClose}>
      <div className="media-cinematic-shell" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="media-cinematic-close" onClick={onClose} aria-label="Fermer">
          <X size={20} strokeWidth={2.25} />
        </button>

        {hasMany ? (
          <button type="button" className="media-cinematic-nav is-prev" onClick={goPrev} aria-label="Média précédent">
            <ChevronLeft size={22} strokeWidth={2.25} />
          </button>
        ) : null}

        <figure className="media-cinematic-frame">
          {active.kind === "video" ? (
            <video
              key={active.src}
              className="media-cinematic-media"
              src={active.src}
              controls
              autoPlay
              playsInline
              poster={active.poster}
              preload="metadata"
            >
              <track kind="captions" />
            </video>
          ) : (
            <img className="media-cinematic-media" src={active.src} alt={active.alt} decoding="async" />
          )}
          <figcaption>{slideLabel(active, index, slides.length)}</figcaption>
        </figure>

        {hasMany ? (
          <button type="button" className="media-cinematic-nav is-next" onClick={goNext} aria-label="Média suivant">
            <ChevronRight size={22} strokeWidth={2.25} />
          </button>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

export function ProjectMediaCarousel({ item }: { item: Item }) {
  const slides = useMemo(() => buildProjectMediaSlides(item), [item.id, item.image_url, item.video_url, item.category]);
  const [index, setIndex] = useState(0);
  const [cinematicIndex, setCinematicIndex] = useState<number | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setIndex(0);
    setCinematicIndex(null);
  }, [item.id]);

  useEffect(() => {
    cardRefs.current[index]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index, slides.length]);

  const hasMany = slides.length > 1;

  function goPrev() {
    setIndex((value) => (value - 1 + slides.length) % slides.length);
  }

  function goNext() {
    setIndex((value) => (value + 1) % slides.length);
  }

  function openCinematic(slideIndex: number) {
    setIndex(slideIndex);
    setCinematicIndex(slideIndex);
  }

  function cardClass(slideIndex: number) {
    const distance = Math.abs(slideIndex - index);
    if (distance === 0) return "is-active";
    if (distance === 1) return "is-adjacent";
    return "is-far";
  }

  return (
    <>
      <div className="project-media-carousel">
        <div className="project-media-carousel-viewport">
          <div className="project-media-carousel-track" role="list" aria-label="Galerie média">
            {slides.map((slide, slideIndex) => (
              <button
                key={slideKey(slide, slideIndex)}
                ref={(element) => {
                  cardRefs.current[slideIndex] = element;
                }}
                type="button"
                role="listitem"
                className={`project-media-carousel-card ${cardClass(slideIndex)}`}
                aria-label={`${slideLabel(slide, slideIndex, slides.length)} — ouvrir`}
                onClick={() => openCinematic(slideIndex)}
                onFocus={() => setIndex(slideIndex)}
              >
                {slide.kind === "video" ? (
                  <>
                    <img
                      className="project-media-carousel-thumb"
                      src={slide.poster || slide.src}
                      alt=""
                      loading={slideIndex === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <span className="project-media-carousel-play" aria-hidden="true">
                      <Play size={28} fill="currentColor" strokeWidth={0} />
                    </span>
                  </>
                ) : (
                  <img
                    className="project-media-carousel-thumb"
                    src={slide.src}
                    alt={slide.alt}
                    loading={slideIndex === 0 ? "eager" : "lazy"}
                    decoding="async"
                  />
                )}
              </button>
            ))}
          </div>

          {hasMany ? (
            <>
              <button
                type="button"
                className="project-media-carousel-arrow is-prev"
                onClick={goPrev}
                aria-label="Média précédent"
              >
                <ChevronLeft size={18} strokeWidth={2.25} />
              </button>
              <button
                type="button"
                className="project-media-carousel-arrow is-next"
                onClick={goNext}
                aria-label="Média suivant"
              >
                <ChevronRight size={18} strokeWidth={2.25} />
              </button>
            </>
          ) : null}
        </div>

        {hasMany ? (
          <div className="project-media-carousel-dots" role="tablist" aria-label="Pagination galerie">
            {slides.map((slide, dotIndex) => (
              <button
                key={`dot-${slideKey(slide, dotIndex)}`}
                type="button"
                role="tab"
                className={dotIndex === index ? "is-active" : ""}
                aria-selected={dotIndex === index}
                aria-label={`Aller au média ${dotIndex + 1}`}
                onClick={() => setIndex(dotIndex)}
              />
            ))}
          </div>
        ) : null}
      </div>

      {cinematicIndex !== null ? (
        <ProjectMediaCinematic
          slides={slides}
          index={cinematicIndex}
          onClose={() => setCinematicIndex(null)}
          onIndexChange={setCinematicIndex}
        />
      ) : null}
    </>
  );
}
