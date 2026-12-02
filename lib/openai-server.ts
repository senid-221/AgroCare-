type OpenAIImage = { data: string; mimeType: string };

/** Calls OpenAI Responses API from the server and safely parses a JSON object. */
export async function generateOpenAIJson(options: {
  prompt: string;
  model?: string;
  image?: OpenAIImage;
}): Promise<Record<string, any>> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured on the server.');

  const content: Array<Record<string, string>> = [
    { type: 'input_text', text: options.prompt + '\\n\\nReturn only a valid JSON object. Do not wrap it in Markdown.' },
  ];
  if (options.image?.data) {
    const mimeType = /^image\\/(jpeg|png|webp|gif)$/.test(options.image.mimeType) ? options.image.mimeType : 'image/jpeg';
    content.push({ type: 'input_image', image_url: `data:${mimeType};base64,${options.image.data}`, detail: 'high' });
  }

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: options.model || process.env.OPENAI_MODEL || 'gpt-4o-mini',
      input: [{ role: 'user', content }],
      text: { format: { type: 'json_object' } },
      max_output_tokens: 1800,
    }),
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
        .join('\\n');

  if (!outputText.trim()) throw new Error('OpenAI returned an empty response.');
  try {
    const parsed = JSON.parse(outputText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid JSON object');
    return parsed;
  } catch {
    throw new Error('OpenAI returned invalid JSON. Please try again.');
  }
}
