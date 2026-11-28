import { describe, expect, it } from 'vitest';
import { extractTextToolCalls } from './text-tool-calls';

const tools = ['find_unusual_requests', 'list_requests'];

describe('extractTextToolCalls', () => {
  it('parses a tagged call without arguments', () => {
    expect(extractTextToolCalls('<tool_code>find_unusual_requests{}</tool_code>', tools)).toEqual([
      { name: 'find_unusual_requests', arguments: {} },
    ]);
  });

  it('parses arguments and call syntax', () => {
    const text = '<tool_call>list_requests({"status":"pending"})</tool_call>';
    expect(extractTextToolCalls(text, tools)).toEqual([
      { name: 'list_requests', arguments: { status: 'pending' } },
    ]);
  });

  it('handles Gemma quote tokens and unquoted keys', () => {
    const text = '<tool_code>list_requests{status:<|"|>pending<|"|>}</tool_code>';
    expect(extractTextToolCalls(text, tools)).toEqual([
      { name: 'list_requests', arguments: { status: 'pending' } },
    ]);
  });

  it('ignores unknown tools, bad JSON and plain text', () => {
    expect(extractTextToolCalls('<tool_code>delete_all{}</tool_code>', tools)).toEqual([]);
    expect(extractTextToolCalls('<tool_code>list_requests{oops}</tool_code>', tools)).toEqual([]);
    expect(extractTextToolCalls('Here are the requests.', tools)).toEqual([]);
  });
});
