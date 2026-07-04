import { useMemo, useState } from "react";
import {
  Brain,
  Code2,
  Layers,
  Rocket,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { SubmitTypeMenu } from "@/features/layout/SubmitTypeMenu";

const CATEGORY_ICONS: Record<string, typeof Sparkles> = {
  IA: Brain,
  "Dev Tools": Code2,
  SaaS: Layers,
  Product: Rocket,
  Startup: Users,
};

type TrendTopic = {
  name: string;
  growth: string;
  volume: string;
  category: string;
  summary: string;
};

type TrendingFeedProps = {
  topics: TrendTopic[];
  openSubmit: () => void;
  openSubmitNeed?: () => void;
};

export function TrendingFeed({ topics, openSubmit, openSubmitNeed }: TrendingFeedProps) {
  const [category, setCategory] = useState("all");
  const categories = useMemo(() => ["all", ...new Set(topics.map((t) => t.category))], [topics]);

  const filtered = category === "all" ? topics : topics.filter((t) => t.category === category);

  return (
    <div className="xp-page trending-page">
      <header className="trending-head">
        <div className="trending-head-main">
          <TrendingUp size={18} strokeWidth={1.75} />
          <h1>Trending</h1>
          <span className="trending-head-meta">{filtered.length} signaux</span>
        </div>
        <SubmitTypeMenu
          variant="nav"
          label="Tester une idée"
          onSelectIdea={openSubmit}
          onSelectNeed={openSubmitNeed ?? openSubmit}
        />
      </header>

      <div className="xp-filter-row">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`xp-filter-pill ${category === cat ? "is-active" : ""}`}
            onClick={() => setCategory(cat)}
          >
            {cat === "all" ? "Tout" : cat}
          </button>
        ))}
      </div>

      <div className="trending-grid">
        {filtered.map((topic) => {
          const Icon = CATEGORY_ICONS[topic.category] || Sparkles;
          return (
            <article className="trend-card" key={topic.name}>
              <div className="trend-card-top">
                <span className="trend-card-icon">
                  <Icon size={18} strokeWidth={1.75} />
                </span>
                <span className="trend-growth">
                  <Zap size={12} />
                  {topic.growth}
                </span>
              </div>
              <h3>{topic.name}</h3>
              <p>{topic.summary}</p>
              <footer className="trend-card-foot">
                <span>{topic.volume}/mois</span>
                <span className="trend-category">{topic.category}</span>
              </footer>
            </article>
          );
        })}
      </div>
    </div>
  );
}
