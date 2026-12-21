export type CompletionLink = {
  id: string;
  name: string;
  url: string;
};

export type CompletionState = {
  message: string;
  links: CompletionLink[];
};
