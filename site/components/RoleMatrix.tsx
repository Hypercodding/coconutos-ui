'use client';
import { NAV_STRUCTURE, ROLE_ACCESS, type Role } from '@coconutos/ui';
import { PEOPLE, ROLES } from '@/team/people';

function cell(role: Role, key: string) {
  if (role === 'owner' || role === 'admin') return <span className="yes">✓</span>;
  const a = (ROLE_ACCESS as Record<string, Record<string, string | true>>)[role][key];
  if (a === undefined) return <span className="no">–</span>;
  return <span className="yes">{a === true ? '✓' : a}</span>;
}

/** Menu item × role table, straight from the package's ROLE_ACCESS. */
export function RoleMatrix() {
  return (
    <div className="role-wrap">
      <table className="role-table">
        <thead>
          <tr><th>Menu item</th>{ROLES.map((r) => <th key={r}>{PEOPLE[r].label}</th>)}</tr>
        </thead>
        <tbody>
          {NAV_STRUCTURE.flatMap((g) => g.items.map((it) => (
            <tr key={it.key}>
              <td>{g.group} · {it.label}</td>
              {ROLES.map((r) => <td key={r}>{cell(r, it.key)}</td>)}
            </tr>
          )))}
        </tbody>
      </table>
    </div>
  );
}
