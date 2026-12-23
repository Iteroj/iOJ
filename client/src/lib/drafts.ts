/** What the submit form holds for one problem; `language` is a `Language.code` the server may have turned off since. */
export type CodeDraft = { language: string | null; code: string };

// In memory only: a reload clears them.
const drafts = new Map<number, CodeDraft>();

export function getCodeDraft(problemId: number) {
  return drafts.get(problemId);
}

/** Kept outside the form because a successful submit leaves the problem page, which unmounts it. */
export function setCodeDraft(problemId: number, draft: CodeDraft) {
  drafts.set(problemId, draft);
}
