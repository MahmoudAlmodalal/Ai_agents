import { PROMPT_LIBRARY } from '@/src/lib/promptLibrary';
import { dashboardPromptRevision } from '@/src/lib/dashboardPromptPayload';

// Only public authored prompts. No learner records or request parameters are used.
export const dynamic = 'force-static';
export const dynamicParams = false;

const payload = JSON.stringify(PROMPT_LIBRARY);
const revision = dashboardPromptRevision(payload);

export function generateStaticParams() {
  return [{ revision }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ revision: string }> }) {
  if ((await params).revision !== revision) {
    return new Response(null, { status: 404 });
  }
  return new Response(payload, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
