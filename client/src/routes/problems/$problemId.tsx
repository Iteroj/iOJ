import { useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Link,
  createFileRoute,
  stripSearchParams,
  useRouter,
  type ParsedLocation,
} from "@tanstack/react-router";
import { z } from "zod";
import { ApiError } from "@/api/client";
import { problemErrorCodes, problemQuery } from "@/api/problems";
import ProblemInfoCard from "@/components/problem/ProblemInfoCard";
import ProblemSkeleton from "@/components/problem/ProblemSkeleton";
import ProblemStatement from "@/components/problem/ProblemStatement";
import ProblemSubmitForm from "@/components/problem/ProblemSubmitForm";
import ProblemTagsCard from "@/components/problem/ProblemTagsCard";
import RecentSubmissionsCard from "@/components/problem/RecentSubmissionsCard";
import Layer from "@/components/ui/Layer";
import ScrollToTopButton from "@/components/ui/ScrollToTopButton";
import { useCopy } from "@/i18n";
import {
  problemSearchDefaults,
  problemSearchSchema,
  type ProblemView,
} from "@/lib/problem";

// null renders the not-found state here instead of the router's bare 404.
const problemIdSchema = z.coerce
  .number()
  .int()
  .positive()
  .nullable()
  .catch(null);

export const Route = createFileRoute("/problems/$problemId")({
  params: {
    parse: ({ problemId }) => ({ problemId: problemIdSchema.parse(problemId) }),
    stringify: ({ problemId }) => ({ problemId: String(problemId) }),
  },
  validateSearch: problemSearchSchema,
  // Keep the statement at /problems/16 instead of /problems/16?view=statement.
  search: { middlewares: [stripSearchParams(problemSearchDefaults)] },
  staticData: { pageWidth: "reading" },
  component: ProblemDetailPage,
  // The component chunk carries KaTeX and highlight.js; without this the router stays on the
  // previous page until it downloads. The page then keeps the same skeleton until the problem
  // loads, so a zero minimum cannot flash. The skeleton and the search schema are imported, not
  // declared here: see the Fast Refresh entry in docs/client/RULES.md.
  pendingComponent: ProblemSkeleton,
  pendingMs: 0,
  pendingMinMs: 0,
});

type ViewSwitch = {
  pathChanged: boolean;
  fromLocation?: ParsedLocation;
  toLocation: ParsedLocation;
};

function switchesView(event: ViewSwitch, from: ProblemView, to: ProblemView) {
  const viewOf = (location: ParsedLocation) =>
    problemSearchSchema.parse(location.search).view;
  return (
    !event.pathChanged &&
    event.fromLocation !== undefined &&
    viewOf(event.fromLocation) === from &&
    viewOf(event.toLocation) === to
  );
}

// The router scrolls every navigation to the top from its own onRendered listener, after the
// page's effects have run; a listener added later runs after it, so restoring here sticks.
function useStatementPosition() {
  const router = useRouter();
  useEffect(() => {
    let statementY = 0;
    const stopSaving = router.subscribe("onBeforeNavigate", (event) => {
      if (switchesView(event, "statement", "submit")) {
        statementY = window.scrollY;
      }
    });
    const stopRestoring = router.subscribe("onRendered", (event) => {
      if (switchesView(event, "submit", "statement")) {
        window.scrollTo(0, statementY);
      }
    });
    return () => {
      stopSaving();
      stopRestoring();
    };
  }, [router]);
}

function ProblemDetailPage() {
  const copy = useCopy();
  const { problemId } = Route.useParams();
  if (problemId === null) {
    return <Message>{copy.problem.notFound}</Message>;
  }
  // Keyed so another problem starts with an empty submit form.
  return <ProblemDetail key={problemId} id={problemId} />;
}

function ProblemDetail({ id }: { id: number }) {
  const copy = useCopy();
  const { view } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: problem, error, refetch } = useQuery(problemQuery(id));
  useStatementPosition();

  if (error) {
    const known =
      error instanceof ApiError &&
      (error.code === problemErrorCodes.notFound ||
        error.code === problemErrorCodes.unavailable);
    if (known) {
      return (
        <Message>
          {error.code === problemErrorCodes.notFound
            ? copy.problem.notFound
            : copy.problem.unavailable}
        </Message>
      );
    }
    return (
      <Message
        action={
          <button
            type="button"
            onClick={() => refetch()}
            className="text-accent-strong hover:underline"
          >
            {copy.problem.retry}
          </button>
        }
      >
        {error.message}
      </Message>
    );
  }

  if (!problem) return <ProblemSkeleton />;

  return (
    <div className="flex items-start gap-5 max-lg:flex-col">
      {/* Both stay mounted, so switching keeps the parsed statement and the draft code. */}
      <div className="min-w-0 flex-1 max-lg:w-full">
        <div hidden={view !== "statement"}>
          <ProblemStatement problem={problem} />
        </div>
        <div hidden={view !== "submit"}>
          <ProblemSubmitForm problem={problem} />
        </div>
      </div>
      <aside
        className="flex w-82.5 shrink-0 flex-col gap-grid-gap max-lg:w-full"
      >
        <ProblemInfoCard
          problem={problem}
          view={view}
          onViewChange={(next) =>
            navigate({
              search: (prev) => ({ ...prev, view: next }),
              replace: true,
            })
          }
        />
        <ProblemTagsCard tags={problem.tags} />
        <RecentSubmissionsCard
          problemId={problem.id}
          timeLimitMs={problem.timeLimitMs}
        />
      </aside>
      <ScrollToTopButton />
    </div>
  );
}

type MessageProps = {
  children: ReactNode;
  /** Defaults to a link back to the problem list. */
  action?: ReactNode;
};

function Message({ children, action }: MessageProps) {
  const copy = useCopy();
  return (
    <Layer
      as="article"
      className="flex flex-col items-center gap-2 px-12 py-16 text-meta
        text-fg-muted"
    >
      <p>{children}</p>
      {action ?? (
        <Link to="/problems" className="text-accent-strong hover:underline">
          {copy.problem.backToList}
        </Link>
      )}
    </Layer>
  );
}
