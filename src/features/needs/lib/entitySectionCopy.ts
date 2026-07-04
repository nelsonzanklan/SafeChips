import type { ItemEntityKind } from "@/shared/types/entity";

type SectionCopy = {
  eyebrow: string;
  title: string;
  lead: string;
};

export const ENTITY_SECTION_COPY: Record<
  ItemEntityKind,
  {
    validation: SectionCopy;
    aiReview: { eyebrow: string };
    alternatives: SectionCopy;
    stack: { heroEyebrow: string; heroTitle: (title: string) => string; heroLead: string };
    audience: { heroEyebrow: string; heroTitle: (title: string) => string; heroLead: string };
    wishlist: { heroEyebrow: string; heroTitle: (title: string) => string; heroLead: string };
  }
> = {
  idea: {
    validation: {
      eyebrow: "Preuves avant build",
      title: "Validation",
      lead: "Réponds par oui ou non — chaque réponse met à jour les indicateurs.",
    },
    aiReview: { eyebrow: "Investisseur + client + produit" },
    alternatives: {
      eyebrow: "Vrais leaders du marché",
      title: "Outils similaires",
      lead: "Les géants qui existent déjà — et où pivoter.",
    },
    stack: {
      heroEyebrow: "De l'idée à la prod",
      heroTitle: (t) => `Stack complète pour ${t}`,
      heroLead: "Build, CI/CD, production, marketing, stratégie, ops.",
    },
    audience: {
      heroEyebrow: "Qui paie, qui souffre",
      heroTitle: (t) => `Ta niche pour ${t}`,
      heroLead: "Le segment précis que tu vises en premier.",
    },
    wishlist: {
      heroEyebrow: "Avant le jour J",
      heroTitle: (t) => `Qui veut lancer ${t} avec toi`,
      heroLead: "Testeurs, early adopters, co-builders pour le lancement produit.",
    },
  },
  need: {
    validation: {
      eyebrow: "Le besoin est-il réel ?",
      title: "Validation du besoin",
      lead: "La communauté confirme ou challenge la douleur — avant de proposer des solutions.",
    },
    aiReview: { eyebrow: "Affiner · challenger · proposer" },
    alternatives: {
      eyebrow: "Ce qui existe déjà",
      title: "Solutions sur le marché",
      lead: "Outils et approches qui adressent déjà ce besoin — honnêteté avant de réinventer.",
    },
    stack: {
      heroEyebrow: "Comment le résoudre",
      heroTitle: (t) => `Plan de résolution — ${t}`,
      heroLead: "Étapes, outils, process et ressources pour satisfaire le besoin — pas une stack startup.",
    },
    audience: {
      heroEyebrow: "Qui vit ce besoin",
      heroTitle: (t) => `Contexte — ${t}`,
      heroLead: "Qui souffre, quand, à quelle fréquence, avec quel budget.",
    },
    wishlist: {
      heroEyebrow: "Résoudre ensemble",
      heroTitle: (t) => `Qui veut aider sur ${t}`,
      heroLead: "Experts, builders, personnes avec le même problème — pour affiner et prototyper.",
    },
  },
};
