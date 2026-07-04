export type NeedSolutionProposal = {
  id: string;
  title: string;
  approach: string;
  pros?: string;
  cons?: string;
  user_id?: number;
  author_name?: string;
  author_handle?: string;
  created_at?: string;
};

export type ItemNeedSolutions = {
  proposals?: NeedSolutionProposal[];
  updated_at?: string;
};
