import type {
  BootstrapData,
  Conversation,
  Item,
  Person,
  Post,
  Stats,
  User,
} from "@/shared/types";

/** Réponses API typées — miroir des endpoints backend */

export type BootstrapResponse = BootstrapData;

export type ItemResponse = { item: Item; user?: User };
export type ItemMutationResponse = { item: Item; stats: Stats };

export type CreateItemPayload = Record<string, string>;
export type SignalPayload = Record<string, string>;
export type CommentPayload = Record<string, string>;

export type StackPayload = { stack: Record<string, unknown> };
export type AudiencePayload = { audience: Record<string, unknown> };

export type PostMutationResponse = { post: Post; stats?: Stats };
export type CreatePostPayload = Record<string, string>;

export type FollowResponse = { person: Person; people: Person[]; stats: Stats };

export type ConversationResponse = { conversation: Conversation };
export type ConversationsResponse = { conversations: Conversation[] };
export type ConversationMutationResponse = {
  conversation: Conversation;
  conversations: Conversation[];
  stats?: Stats;
};

export type MessagePayload = Record<string, string>;

export type AiChallengeResponse = { item: Item; user: User; stats?: Stats };

export type TopupResponse = { user: User };
export type TopupPayload = { amount: number };
