import type { FormEvent } from "react";
import { ValidationSection } from "@/features/ideas/components/project/sections/ValidationSection";
import { AiReviewSection } from "@/features/ideas/components/project/sections/AiReviewSection";
import type { Item, User } from "@/shared/types";

type NeedChallengeSectionProps = {
  item: Item;
  user: User;
  openAi: () => void;
  submitItemSignal: (event: FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
};

export function NeedChallengeSection({ item, user, openAi, submitItemSignal }: NeedChallengeSectionProps) {
  return (
    <div className="need-challenge-stack" id="need-challenge">
      <ValidationSection item={item} user={user} submitItemSignal={submitItemSignal} />
      <AiReviewSection item={item} openAi={openAi} entityKind="need" />
    </div>
  );
}
