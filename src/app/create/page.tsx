import { createQuiz } from "@/features/quizzes/actions";
import { requireUser } from "@/server/auth/session";

import { Bloop } from "@/components/brand/bloop";
import { SubmitButton } from "@/components/shared/submit-button";

export const metadata = { title: "Create a quiz" };

/** Creating on a button press (not on GET) keeps crawlers and prefetchers from spawning empty drafts. */
export default async function CreatePage() {
  await requireUser();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 text-center">
      <Bloop mood="happy" />
      <h1 className="text-4xl font-bold">Ready to build?</h1>
      <p className="text-muted-foreground">We&apos;ll start you off with an empty draft. Add at least 5 questions to publish.</p>
      <form action={createQuiz}>
        <SubmitButton size="lg" pendingLabel="Setting up…">
          Start a new quiz
        </SubmitButton>
      </form>
    </div>
  );
}
