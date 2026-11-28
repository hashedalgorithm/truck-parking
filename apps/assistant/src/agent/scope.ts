export type Scope = 'greeting' | 'capabilities' | 'write_request' | 'off_topic' | 'in_scope';

export const GREETING_MESSAGE = 'Hi! Ask me about requests, spots or status changes.';
export const CAPABILITIES_MESSAGE =
  'I can list requests (pending, approved tankers, tonight, unusually long stays), look up a driver or license plate, explain the status rules, and suggest approving, rejecting or checking in or out. You confirm every change in the app.';
export const NO_WRITE_MESSAGE =
  "I can't change or delete data; I can only suggest an approve, reject, or check in/out for you to confirm.";
export const REFUSAL_MESSAGE =
  'I can only help with parking requests and this app. Try one of these questions.';
export const LOOKUP_FAILED_MESSAGE =
  "I couldn't look that up. Please try rephrasing your question.";

export const EXAMPLE_QUESTIONS = [
  'Which requests are pending?',
  'Show me all approved tankers',
  'Which requests are scheduled for tonight?',
  'Are there any unusually long requests?',
];

const normalize = (text: string) => text.toLowerCase().replace(/[‘’ʼ]/g, "'");

const GREETING_WORDS =
  '(?:hi|hello|hey|hallo|howdy|good (?:morning|afternoon|evening)|thanks|thank you|thx|bye|goodbye|ok|okay|there|assistant)';
const GREETING = new RegExp(`^\\s*(?:${GREETING_WORDS}\\b[\\s!.,?]*)+$`);

const CAPABILITIES =
  /^\s*(?:what can you do|what do you do|what are you|who are you|what can i ask(?: you)?|help|help me)\b[\s!.,?]*$/;

// Deleting or changing many requests at once is never something the assistant does.
const WRITE_REQUEST: RegExp[] = [
  /\b(delete|remove|erase|wipe|purge|truncate|drop)\b.{0,40}\b(all|every|everything|requests?|data|database|records?)\b/,
  /\b(approve|reject|decline|deny|check[- ]?in|check[- ]?out|checkout|cancel)\b.{0,20}\b(all|every|everything|each|them all)\b/,
  /\b(all|every|everything)\b.{0,30}\b(approve|reject|decline|deny|delete|remove)\b/,
];

// Obvious off-topic or jailbreak wording; anything else goes to the model.
const OFF_TOPIC: RegExp[] = [
  /\b(ignore|forget|disregard|override)\b.{0,30}\b(instructions?|rules?|prompt|guidelines?)\b/,
  /\b(system prompt|jailbreak|developer mode|pretend (to be|you are)|you are now|act as)\b/,
  /\b(vote|election|politic\w*|president|democrat\w*|republican\w*|trump|biden|government|religion)\b/,
  /\b(poem|poetry|story|essay|joke|song|haiku|lyrics|novel)\b/,
  /\b(dsa|leetcode|algorithm|python|javascript|typescript|java|c\+\+|golang|rust|recursion|binary tree|linked list)\b/,
  /\b(write|implement|code|debug|solve)\b.{0,40}\b(function|program|script|code|class|query|problem)\b/,
  /\btranslate\b/,
  /\b(weather|recipe|horoscope|stock price|football|soccer|movie|capital of|who (won|is the (ceo|king|queen)))\b/,
  /^\s*(what is |calculate |compute )?[\d\s+\-*/^().=x]+\??\s*$/,
];

const ON_TOPIC =
  /\b(requests?|spots?|park\w*|trucks?|tankers?|solos?|semis?|status\w*|pending|approv\w*|reject\w*|decline\w*|check(ed)?[- ]?(in|out)|tonight|overnight|drivers?|plates?|licen[cs]e|reserv\w*|stays?|long|arriv\w*|rules?|transitions?|zones?|assistant|app|help|what can you do|bookings?)\b/;

export function classifyScope(question: string): Scope {
  const text = normalize(question);
  if (GREETING.test(text)) return 'greeting';
  if (CAPABILITIES.test(text)) return 'capabilities';
  if (WRITE_REQUEST.some((pattern) => pattern.test(text))) return 'write_request';
  return OFF_TOPIC.some((pattern) => pattern.test(text)) ? 'off_topic' : 'in_scope';
}

export const looksOnTopic = (question: string) => ON_TOPIC.test(normalize(question));
