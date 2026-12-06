import { CodeBlock } from '@/components/CodeBlock';
import { FormatPlayground } from '@/components/FormatPlayground';

export const metadata = { title: 'Formatting' };

export default function FormattingPage() {
  return (
    <article className="prose">
      <p className="eyebrow">Foundations</p>
      <h1>Formatting money, dates and phones</h1>
      <p className="lead">
        Every number a client sees goes through <code>@coconutos/ui/format</code>. It has no React in it, so server components,
        API routes, emails and PDFs use the same rules.
      </p>
      <CodeBlock code={`import { formatMoney, formatDate, formatDue, maskPhone } from '@coconutos/ui/format';`} />

      <h2>Try it</h2>
      <FormatPlayground />

      <h2>The rules</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Thing</th><th>Rule</th><th>Example</th></tr></thead>
          <tbody>
            <tr><td>Money</td><td>Currency code first, grouped; decimals only when there are some</td><td><code>PKR 240,000</code> · <code>AED 12,600.50</code></td></tr>
            <tr><td>Negative</td><td>A real minus sign before the code</td><td><code>−PKR 40,000</code></td></tr>
            <tr><td>Money in</td><td><code>signed: true</code> adds a plus</td><td><code>+PKR 180,000</code></td></tr>
            <tr><td>KPI tiles</td><td><code>compact: true</code></td><td><code>PKR 4.8M</code></td></tr>
            <tr><td>Date</td><td>Day, short month, year; drop the year this year with <code>year: &apos;auto&apos;</code></td><td><code>15 Dec 2026</code> · <code>15 Dec</code></td></tr>
            <tr><td>Time</td><td>24-hour everywhere</td><td><code>16:12</code></td></tr>
            <tr><td>Portal date</td><td><code>formatLongDate</code></td><td><code>Tuesday 1 Dec 2026</code></td></tr>
            <tr><td>Phone</td><td>Masked on public pages</td><td><code>+92 300 ••• •418</code></td></tr>
          </tbody>
        </table>
      </div>

      <h2>Client wording</h2>
      <p>Client pages never say &ldquo;Overdue&rdquo;. <code>invoiceStatusLabel()</code> from the portal entry has the words:</p>
      <ul>
        <li>&ldquo;Was due 24 Nov 2026&rdquo; instead of Overdue</li>
        <li>&ldquo;Being checked&rdquo; for a bank transfer waiting for confirmation</li>
        <li>&ldquo;Part paid · due 5 Dec&rdquo;</li>
      </ul>
    </article>
  );
}
