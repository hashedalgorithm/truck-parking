import { z } from 'zod';
import type { ToolCall } from './types';

const TAGGED = /<tool_(?:code|call)>\s*([\s\S]*?)\s*<\/tool_(?:code|call)>/g;
const NAME_AND_ARGS = /^([a-z_]+)\s*\(?\s*(\{[\s\S]*\})?\s*\)?$/;

// Gemma writes quotes as <|"|> and leaves keys unquoted.
const toJson = (text: string) =>
  text.replace(/<\|"\|>/g, '"').replace(/([{,]\s*)([A-Za-z_]+)\s*:/g, '$1"$2":');

const argsSchema = z.record(z.string(), z.unknown());

// Some small models write the call as text instead of using the tool-call channel.
export function extractTextToolCalls(content: string, knownTools: string[]): ToolCall[] {
  return [...content.matchAll(TAGGED)].flatMap((match) => {
    const parts = NAME_AND_ARGS.exec((match[1] ?? '').trim());
    const name = parts?.[1];
    if (!name || !knownTools.includes(name)) return [];
    let parsedArgs: unknown = {};
    if (parts[2]) {
      try {
        parsedArgs = JSON.parse(toJson(parts[2]));
      } catch {
        return [];
      }
    }
    const args = argsSchema.safeParse(parsedArgs);
    return args.success ? [{ name, arguments: args.data }] : [];
  });
}
