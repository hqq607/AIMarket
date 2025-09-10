// lib/applyTemplate.ts

export function applyTemplate(template: string, data: Record<string, any>) {
  return template.replace(/{{(.*?)}}/g, (_, key) => data[key.trim()] ?? '');
}
