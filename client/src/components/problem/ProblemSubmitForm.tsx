import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check, Send } from "lucide-react";
import { useSession } from "@/api/auth";
import { languagesQuery } from "@/api/catalog";
import { ApiError } from "@/api/client";
import {
  submissionQuery,
  submitCode,
  submitErrorCodes,
} from "@/api/submissions";
import type { ProblemDetail } from "@/api/types";
import ProblemHeading from "@/components/problem/ProblemHeading";
import SectionTitle from "@/components/problem/SectionTitle";
import Button from "@/components/ui/Button";
import Layer from "@/components/ui/Layer";
import Popover from "@/components/ui/Popover";
import SelectButton from "@/components/ui/SelectButton";
import { useCopy, type Copy } from "@/i18n";
import { getCodeDraft, setCodeDraft, type CodeDraft } from "@/lib/drafts";
import { getCodeLanguage, setCodeLanguage } from "@/lib/preferences";

function submitErrorText(
  error: Error,
  messages: Copy["problem"]["submitErrors"],
) {
  if (error instanceof ApiError) {
    switch (error.code) {
      case submitErrorCodes.noTestData:
        return messages.noTestData;
      case submitErrorCodes.languageDisabled:
        return messages.languageDisabled;
      case submitErrorCodes.codeTooLong:
        return messages.codeTooLong;
    }
  }
  return error.message;
}

type ProblemSubmitFormProps = { problem: ProblemDetail };

/** Shown in place of the statement; a successful submit opens the submission's page. */
export default function ProblemSubmitForm({ problem }: ProblemSubmitFormProps) {
  const copy = useCopy();
  const { signedIn } = useSession();

  return (
    <Layer as="article" className="flex flex-col gap-9 px-10 py-8">
      <ProblemHeading problem={problem} />
      {signedIn ? (
        <SubmitSection problemId={problem.id} />
      ) : (
        <section className="flex flex-col gap-3.5">
          <SectionTitle>{copy.problem.submit}</SectionTitle>
          <p className="text-meta text-fg-subtle">
            {copy.problem.signInToSubmit}
            <Link
              to="/login"
              className="ml-2 text-accent-strong hover:underline"
            >
              {copy.problem.signIn}
            </Link>
          </p>
        </section>
      )}
    </Layer>
  );
}

function SubmitSection({ problemId }: { problemId: number }) {
  const copy = useCopy();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const {
    data: languages,
    error: languagesError,
    refetch: refetchLanguages,
  } = useQuery(languagesQuery);
  const [draft, setDraft] = useState<CodeDraft>(
    () => getCodeDraft(problemId) ?? { language: getCodeLanguage(), code: "" },
  );
  // A stored language the server has turned off since falls back to the first one offered.
  const language =
    languages?.find((item) => item.code === draft.language) ?? languages?.[0];
  const languageName = language?.displayName ?? copy.problem.noLanguages;

  const mutation = useMutation({
    mutationFn: submitCode,
    onSuccess: (submission) => {
      // The submission page then shows the response at once and polls it from there.
      queryClient.setQueryData(
        submissionQuery(submission.id).queryKey,
        submission,
      );
      void queryClient.invalidateQueries({ queryKey: ["submissions"] });
    },
  });
  // Success also counts: the button stays disabled until the submission page replaces this one.
  const submitting = mutation.isPending || mutation.isSuccess;
  const canSubmit =
    language !== undefined && draft.code.trim() !== "" && !submitting;

  // An error describes the code it was given for, not the edited one.
  function clearResult() {
    if (!mutation.isPending) mutation.reset();
  }

  function changeDraft(change: Partial<CodeDraft>) {
    const next = { ...draft, ...change };
    setDraft(next);
    setCodeDraft(problemId, next);
    clearResult();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!language) return;
    mutation.mutate(
      { problemId, language: language.code, code: draft.code },
      {
        // Here rather than in useMutation, so it doesn't fire if the user has left the page meanwhile.
        onSuccess: (submission) =>
          navigate({
            to: "/submissions/$submissionId",
            params: { submissionId: submission.id },
          }),
      },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-form-section-gap"
    >
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-4">
          <SectionTitle>{copy.problem.submit}</SectionTitle>
          {/* relative: the end-aligned panel lines up with this wrapper's right edge. */}
          <div className="relative flex items-center gap-2.5">
            <span aria-hidden="true" className="text-label text-fg-muted">
              {copy.problem.language}
            </span>
            {languages ? (
              <Popover
                label={copy.problem.language}
                align="end"
                className="flex w-40 flex-col gap-0.5 p-1.5"
                trigger={(props) => (
                  <SelectButton
                    {...props}
                    label={languageName}
                    aria-label={copy.select.current(
                      copy.problem.language,
                      languageName,
                    )}
                    disabled={languages.length === 0}
                  />
                )}
              >
                {(close) =>
                  languages.map((item) => {
                    const selected = item.code === language?.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          changeDraft({ language: item.code });
                          setCodeLanguage(item.code);
                          close();
                        }}
                        className={`flex items-center gap-2.5 rounded-control
                          px-2.5 py-2 text-left text-label hover:bg-hover ${
                            selected ? "text-accent-strong" : "text-fg"
                          }`}
                      >
                        <span className="flex-1">{item.displayName}</span>
                        {selected && <Check size={14} />}
                      </button>
                    );
                  })
                }
              </Popover>
            ) : (
              !languagesError && (
                <div
                  className="h-9 w-24 animate-pulse rounded-control
                    bg-layer-inner"
                />
              )
            )}
          </div>
        </div>
        <textarea
          value={draft.code}
          onChange={(event) => changeDraft({ code: event.target.value })}
          aria-label={copy.problem.code}
          placeholder={copy.problem.codePlaceholder}
          rows={20}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="resize-y rounded-tile border border-line bg-code px-4
            py-3.5 font-mono text-code-block text-fg outline-none
            placeholder:font-sans placeholder:text-fg-subtle focus:ring-2
            focus:ring-accent-ring"
        />
      </div>
      <div className="flex items-center justify-end gap-4">
        {!languages && languagesError ? (
          <p className="mr-auto text-meta text-status-wa">
            {languagesError.message}
            <button
              type="button"
              onClick={() => refetchLanguages()}
              className="ml-2 text-accent-strong hover:underline"
            >
              {copy.problem.retry}
            </button>
          </p>
        ) : (
          mutation.isError && (
            <p role="alert" className="mr-auto text-meta text-status-wa">
              {submitErrorText(mutation.error, copy.problem.submitErrors)}
            </p>
          )
        )}
        <Button type="submit" size="lg" disabled={!canSubmit}>
          <Send size={18} />
          {submitting ? copy.problem.submitting : copy.problem.submitCode}
        </Button>
      </div>
    </form>
  );
}
