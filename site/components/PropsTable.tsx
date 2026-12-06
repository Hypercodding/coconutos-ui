import props from '@/generated/props.json';

type Prop = { name: string; type: string; optional: boolean; description?: string; default?: string };
type Iface = { file: string; extends?: string[]; props: Prop[] };
const all = props as Record<string, Iface>;

export function PropsTable({ name }: { name: string }) {
  const iface = all[name];
  if (!iface) return null;
  return (
    <section className="props">
      <h3 id={name.toLowerCase()}><code>{name}</code></h3>
      {iface.extends && iface.extends.length > 0 && (
        <p className="muted small">Also takes every prop of <code>{iface.extends.join(', ')}</code>.</p>
      )}
      {iface.props.length === 0 ? (
        <p className="muted small">No props of its own.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
            </thead>
            <tbody>
              {iface.props.map((p) => (
                <tr key={p.name}>
                  <td><code className="prop-name">{p.name}{p.optional ? '' : <span className="req" title="Required">*</span>}</code></td>
                  <td><code className="prop-type">{p.type}</code></td>
                  <td>{p.default ? <code>{p.default}</code> : <span className="muted">–</span>}</td>
                  <td>{p.description ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
