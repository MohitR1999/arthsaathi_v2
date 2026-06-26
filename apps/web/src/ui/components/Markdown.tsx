import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

/**
 * Renders LLM output as rich text: Markdown (headings, lists, tables, bold,
 * code, links) is formatted, and plain text falls through as paragraphs.
 * Raw HTML is NOT rendered (react-markdown is safe by default) — no XSS from
 * model output.
 */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        'prose prose-sm prose-invert max-w-none prose-pre:bg-muted prose-pre:text-foreground',
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
