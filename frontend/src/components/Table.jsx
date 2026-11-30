// Table: scrolls sideways inside its card on small screens. Owner: Haider
// columns: [{ key, label, render(row), align }]
export default function Table({ columns, rows, emptyText = 'Nothing to show', footer }) {
  if (rows.length === 0) {
    return <p className="text-center text-slate-500 py-10">{emptyText}</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-slate-500">
            {columns.map((c) => (
              <th key={c.key} className={`py-3 px-3 font-semibold whitespace-nowrap ${c.align === 'right' ? 'text-right' : 'text-left'}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id || row.empId || i} className="border-b border-line last:border-0 hover:bg-slate-50">
              {columns.map((c) => (
                <td key={c.key} className={`py-3 px-3 whitespace-nowrap ${c.align === 'right' ? 'text-right' : ''}`}>
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && <tfoot>{footer}</tfoot>}
      </table>
    </div>
  )
}
