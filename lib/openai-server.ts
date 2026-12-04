type OpenAIImage = { data: string; mimeType: string };
type ChatTurn = { role: 'user' | 'assistant'; content: string };

function imageContentPart(image: OpenAIImage): Record<string, string> {
  const mimeType = /^image\/(jpeg|png|webp|gif)$/.test(image.mimeType) ? image.mimeType : 'image/jpeg';
  return { type: 'input_image', image_url: `data:${mimeType};base64,${image.data}`, detail: 'high' };
}

async function requestResponses(body: Record<string, unknown>): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured on the server.');

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60000),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload?.error?.message || `OpenAI request failed with status ${response.status}`;
    throw new Error(detail);
  }

  const outputText = typeof payload.output_text === 'string'
    ? payload.output_text
    : (payload.output || [])
        .flatMap((item: any) => Array.isArray(item.content) ? item.content : [])
        .filter((item: any) => item.type === 'output_text' && typeof item.text === 'string')
        .map((item: any) => item.text)
        .join('\n');

  if (!outputText.trim()) throw new Error('OpenAI returned an empty response.');
  return outputText;
}

/** Calls OpenAI Responses API from the server and safely parses a JSON object. */
export async function generateOpenAIJson(options: {
  prompt: string;
  model?: string;
  image?: OpenAIImage;
}): Promise<Record<string, any>> {
  const content: Array<Record<string, string>> = [
    { type: 'input_text', text: options.prompt + '\n\nReturn only a valid JSON object. Do not wrap it in Markdown.' },
  ];
  if (options.image?.data) content.push(imageContentPart(options.image));

  const outputText = await requestResponses({
    model: options.model || process.env.OPENAI_MODEL || 'gpt-4o-mini',
    input: [{ role: 'user', content }],
    text: { format: { type: 'json_object' } },
    // Reduce run-to-run variation for repeated field-photo assessments.
    temperature: 0,
    max_output_tokens: 3000,
  });

  try {
    const parsed = JSON.parse(outputText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid JSON object');
    return parsed;
  } catch {
    throw new Error('OpenAI returned invalid JSON. Please try again.');
  }
}

/** Plain-text follow-up answer for the case chat, replaying the prior turns of one conversation. */
export async function generateOpenAIText(options: {
  instructions: string;
  prompt: string;
  history?: ChatTurn[];
  model?: string;
  maxOutputTokens?: number;
}): Promise<string> {
  const input = [...(options.history || []), { role: 'user' as const, content: options.prompt }];
  const outputText = await requestResponses({
    model: options.model || process.env.OPENAI_MODEL || 'gpt-4o-mini',
    instructions: options.instructions,
    input: input.map((turn) => ({ role: turn.role, content: [{ type: turn.role === 'assistant' ? 'output_text' : 'input_text', text: turn.content }] })),
    max_output_tokens: options.maxOutputTokens || 420,
  });
  return outputText.trim();
}
