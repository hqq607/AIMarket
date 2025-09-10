// lib/openai.ts
import OpenAI from 'openai';
import { HttpsProxyAgent } from 'https-proxy-agent';

const httpsAgent = new HttpsProxyAgent('http://127.0.0.1:7897'); // 👈 你的 Clash 代理端口

const customFetch = (url: string, options: any) => {
  console.log('🔁 代理请求:', url);
  return fetch(url, {
    ...options,
    agent: httpsAgent,
  });
};

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
  fetch: customFetch as any, // 👈 强制类型断言避免 TypeScript 报错
});

export async function generateMarketingCopy(prompt: string) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
  });

  return response.choices[0].message.content;
}
