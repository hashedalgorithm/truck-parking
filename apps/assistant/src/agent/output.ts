import { z } from 'zod';

const MAX_ANSWER_CHARS = 2000;

const jsonAnswerSchema = z.object({ message: z.string() });

// Small models sometimes wrap the answer in a code fence or JSON; the answer is plain text.
export function extractAnswer(content: string): string | undefined {
  let text = content.replace(/```(?:json)?/gi, '').trim();
  if (text.startsWith('{')) {
    try {
      const parsed = jsonAnswerSchema.safeParse(JSON.parse(text));
      if (parsed.success) text = parsed.data.message.trim();
    } catch {
      // not JSON, keep the text
    }
  }
  return text ? text.slice(0, MAX_ANSWER_CHARS) : undefined;
}

export const REPAIR_PROMPT =
  'Your answer was empty. Reply with a short plain-text answer for the operator (1 to 3 sentences). No JSON.';

export const NUDGE_PROMPT =
  'You answered without calling a tool. For any question about parking requests, spots, times or rules you must call a tool first: list_requests, requests_for_tonight, find_unusual_requests, list_parking_spots, get_request, propose_status_update or search_knowledge. Call the right tool now.';

export const EXAMPLE_QUESTIONS = [
  'Which requests are pending?',
  'Show me all approved tankers',
  'Which requests are scheduled for tonight?',
  'Are there any unusually long requests?',
];
