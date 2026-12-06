import { highlight } from '@/lib/highlight';
import { CopyButton } from './CopyButton';

export function CodeBlock({ code, lang = 'tsx', title }: { code: string; lang?: string; title?: string }) {
  const trimmed = code.replace(/^\n+|\s+$/g, '');
  return (
    <div className="code">
      <div className="code__bar">
        <span className="code__title">{title ?? lang}</span>
        <CopyButton text={trimmed} />
      </div>
      <pre><code dangerouslySetInnerHTML={{ __html: highlight(trimmed, lang) }} /></pre>
    </div>
  );
}
