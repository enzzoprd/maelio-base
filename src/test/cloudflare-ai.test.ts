import { afterEach, describe, expect, it, vi } from 'vitest';
import { AiUserError, DEFAULT_MODEL, MAX_PDF_CHARS, runCloudflareAi } from '@/lib/cloudflare-ai';

const config = { accountId: 'compte', token: 'jeton' };
const image = { inline_data: { mime_type: 'image/jpeg', data: 'AAAA' } };
const pdf = { inline_data: { mime_type: 'application/pdf', data: 'JVBERg==' } };

type Call = { url: string; init: RequestInit };

function fakeCloudflare({ reply = 'Bonjour', pdfText, error }: { reply?: string; pdfText?: string; error?: { status: number; code: number } }) {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (error) return Response.json({ errors: [{ code: error.code }] }, { status: error.status });
    if (url.endsWith('/ai/tomarkdown')) return Response.json({ result: [{ format: 'markdown', data: `# document.pdf\n## Contents\n### Page 1\n${pdfText}\n\n` }] });
    return Response.json({ choices: [{ message: { content: ` ${reply} ` } }] });
  }));
  return calls;
}
const bodyOf = (call: Call | undefined) => JSON.parse(String(call?.init.body));

afterEach(() => vi.unstubAllGlobals());

describe('runCloudflareAi', () => {
  it('envoie la consigne, l’historique et la question', async () => {
    const calls = fakeCloudflare({});
    const reply = await runCloudflareAi(config, {
      system: 'Consigne',
      contents: [{ role: 'user', parts: [{ text: 'A' }] }, { role: 'model', parts: [{ text: 'B' }] }, { role: 'user', parts: [{ text: 'C' }] }],
    });
    expect(reply).toBe('Bonjour');
    expect(calls[0]?.url).toBe('https://api.cloudflare.com/client/v4/accounts/compte/ai/v1/chat/completions');
    expect(bodyOf(calls[0])).toMatchObject({
      model: DEFAULT_MODEL,
      messages: [{ role: 'system', content: 'Consigne' }, { role: 'user', content: 'A' }, { role: 'assistant', content: 'B' }, { role: 'user', content: 'C' }],
    });
  });

  it('joint une image', async () => {
    const calls = fakeCloudflare({});
    await runCloudflareAi(config, { contents: [{ role: 'user', parts: [{ text: 'Lis' }, image] }], temperature: 0 });
    const body = bodyOf(calls[0]);
    expect(body.temperature).toBe(0);
    expect(body.messages[0].content).toEqual([{ type: 'text', text: 'Lis' }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,AAAA' } }]);
  });

  it('extrait le texte d’un PDF avant de poser la question', async () => {
    const calls = fakeCloudflare({ pdfText: 'La Révolution française commence en 1789.' });
    await runCloudflareAi(config, { contents: [{ role: 'user', parts: [{ text: 'Résume' }, pdf] }] });
    expect(calls).toHaveLength(2);
    const content = bodyOf(calls[1]).messages[0].content as string;
    expect(content).toContain('La Révolution française commence en 1789.');
    expect(content).not.toContain('## Contents');
  });

  it.each([['scanné', ''], ['trop long', 'a'.repeat(MAX_PDF_CHARS + 1)]])('refuse un PDF %s avec un message clair', async (_, pdfText) => {
    const calls = fakeCloudflare({ pdfText });
    await expect(runCloudflareAi(config, { contents: [{ role: 'user', parts: [pdf] }] })).rejects.toBeInstanceOf(AiUserError);
    expect(calls).toHaveLength(1);
  });

  it('demande du JSON conforme au schéma', async () => {
    const calls = fakeCloudflare({ reply: '{}' });
    await runCloudflareAi(config, { contents: [{ role: 'user', parts: [{ text: 'Quiz' }] }], responseSchema: { type: 'object' } });
    expect(bodyOf(calls[0]).response_format).toEqual({ type: 'json_schema', json_schema: { name: 'reponse', strict: true, schema: { type: 'object' } } });
  });

  it('explique que la limite du jour est atteinte', async () => {
    fakeCloudflare({ error: { status: 429, code: 3036 } });
    await expect(runCloudflareAi(config, { contents: [{ role: 'user', parts: [{ text: 'A' }] }] })).rejects.toThrow('limite quotidienne');
  });

  it('ne montre pas les erreurs techniques à l’élève', async () => {
    fakeCloudflare({ error: { status: 403, code: 10000 } });
    const failure = await runCloudflareAi(config, { contents: [{ role: 'user', parts: [{ text: 'A' }] }] }).catch(e => e);
    expect(failure).not.toBeInstanceOf(AiUserError);
    expect(String(failure)).not.toContain('jeton');
  });
});
