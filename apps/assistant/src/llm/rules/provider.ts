import {
  LlmUnavailableError,
  type LlmMessage,
  type LlmProvider,
  type LlmReply,
  type ToolCall,
} from '../types';
import {
  clarifyAnswer,
  helpAnswer,
  knowledgeAnswer,
  listAnswer,
  negatedAnswer,
  noSpotAnswer,
  suggestionAnswer,
  tonightAnswer,
  unusualAnswer,
  VERBS,
  type Answer,
} from './answers';
import { parseIntent, type Intent } from './intent';
import { matchRequests } from './reference';
import {
  knowledgeOf,
  lastQuestion,
  latest,
  proposalOf,
  requestsOf,
  spotsOf,
  toolResultsOfTurn,
  unusualOf,
  type ToolResult,
} from './results';

type Step = { call: ToolCall } | { answer: Answer };

const ask = (name: string, args: Record<string, unknown> = {}): Step => ({
  call: { name, arguments: args },
});

const unreadable: Answer = {
  message: "I couldn't read the parking data right now. Please try again.",
  requestIds: [],
};

const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

const questionTokens = (question: string) =>
  new Set((question.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []).map(compact));

const done = (results: ToolResult[], name: string) => results.some((r) => r.toolName === name);

function suggestStep(
  intent: Extract<Intent, { kind: 'suggest' }>,
  question: string,
  results: ToolResult[],
): Step {
  const verb = VERBS[intent.status];
  if (!done(results, 'list_requests')) return ask('list_requests');
  const requests = requestsOf(latest(results, 'list_requests'));
  if (!requests) return { answer: unreadable };
  const matches = matchRequests(requests, question);
  const [target] = matches;
  if (!target || matches.length > 1) return { answer: clarifyAnswer(verb, matches) };

  let spotId: string | undefined;
  let spotLabel: string | undefined;
  let spotNamed = false;
  if (intent.status === 'approved') {
    if (!done(results, 'list_parking_spots')) {
      const zone = /\bzone ([a-z])\b/i.exec(question)?.[1]?.toUpperCase();
      return ask('list_parking_spots', {
        from: target.requestedFrom,
        until: target.requestedUntil,
        available: true,
        ...(zone && { zone }),
      });
    }
    const spots = spotsOf(latest(results, 'list_parking_spots')) ?? [];
    const named = spots.find((s) => questionTokens(question).has(compact(s.label)));
    const chosen = named ?? spots[0];
    if (!chosen) return { answer: noSpotAnswer(target) };
    spotId = chosen.id;
    spotLabel = chosen.label;
    spotNamed = Boolean(named);
  }

  if (!done(results, 'propose_status_update')) {
    return ask('propose_status_update', {
      requestId: target.id,
      status: intent.status,
      ...(spotId && { parkingSpotId: spotId }),
      reason: `Operator asked to ${verb} this request`,
    });
  }
  const outcome = proposalOf(latest(results, 'propose_status_update'));
  if (!outcome) return { answer: unreadable };
  return { answer: suggestionAnswer(target, intent.status, { ...outcome, spotLabel, spotNamed }) };
}

function plan(intent: Intent, question: string, results: ToolResult[]): Step {
  switch (intent.kind) {
    case 'list': {
      if (!done(results, 'list_requests')) {
        return ask('list_requests', {
          ...(intent.status && { status: intent.status }),
          ...(intent.truckType && { truckType: intent.truckType }),
        });
      }
      const found = requestsOf(latest(results, 'list_requests'));
      if (!found) return { answer: unreadable };
      const narrowed = matchRequests(found, question);
      return { answer: listAnswer(narrowed.length > 0 ? narrowed : found, intent) };
    }
    case 'tonight': {
      if (!done(results, 'requests_for_tonight')) return ask('requests_for_tonight');
      const found = requestsOf(latest(results, 'requests_for_tonight'));
      return { answer: found ? tonightAnswer(found) : unreadable };
    }
    case 'unusual': {
      if (!done(results, 'find_unusual_requests')) return ask('find_unusual_requests');
      const found = unusualOf(latest(results, 'find_unusual_requests'));
      return { answer: found ? unusualAnswer(found) : unreadable };
    }
    case 'knowledge': {
      if (!done(results, 'search_knowledge')) return ask('search_knowledge', { query: question });
      const found = knowledgeOf(latest(results, 'search_knowledge'));
      return { answer: found ? knowledgeAnswer(found) : helpAnswer() };
    }
    case 'suggest':
      return suggestStep(intent, question, results);
    case 'negated':
      return { answer: negatedAnswer() };
    case 'help':
      return { answer: helpAnswer() };
  }
}

function reply(step: Step): LlmReply {
  if ('call' in step) return { content: '', toolCalls: [step.call] };
  const { message, requestIds, examples } = step.answer;
  return {
    content: JSON.stringify({ message, requestIds, ...(examples && { examples }) }),
    toolCalls: [],
  };
}

// Deterministic provider: intent rules instead of a model, same tools and agent loop.
export function createRulesProvider(): LlmProvider {
  return {
    model: 'rules',
    embedModel: 'none',
    async chat(messages: LlmMessage[]) {
      const question = lastQuestion(messages);
      return reply(plan(parseIntent(question), question, toolResultsOfTurn(messages)));
    },
    async embed() {
      throw new LlmUnavailableError('The rules provider has no embeddings');
    },
    async status() {
      return { available: true, modelPresent: true };
    },
  };
}
