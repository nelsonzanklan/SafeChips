import { MapPin, ShieldAlert } from "lucide-react";
import type { SimilarLandscape } from "@/features/ideas/lib/similarTools";

type SimilarHonestPanelProps = {
  landscape: SimilarLandscape;
};

export function SimilarHonestPanel({ landscape }: SimilarHonestPanelProps) {
  return (
    <section className="similar-honest-panel" aria-labelledby="similar-honest-title">
      <div className="similar-honest-verdict">
        <div className="similar-honest-icon" aria-hidden="true">
          <ShieldAlert size={22} strokeWidth={2.25} />
        </div>
        <div>
          <p className="similar-honest-eyebrow">Verdict brutal</p>
          <h4 id="similar-honest-title">{landscape.headline.title}</h4>
          <p className="similar-honest-body">{landscape.headline.body}</p>
        </div>
      </div>

      <div className="similar-segments">
        <header>
          <MapPin size={16} aria-hidden="true" />
          <h5>Segments où tu peux jouer à la place</h5>
          <p>Pivots réalistes — pas « battre le géant », mais occuper un créneau qu&apos;il ignore.</p>
        </header>
        <ol className="similar-segments-list">
          {landscape.segmentPivots.map((pivot) => (
            <li key={pivot.title}>
              <strong>{pivot.title}</strong>
              <p>{pivot.description}</p>
              <span className="similar-segment-icp">ICP : {pivot.icp}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
