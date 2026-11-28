/* Data display: TanStack Table (MIT) + Recharts (MIT) helpers. */
import { useMemo, useState } from 'react'
import { useReactTable, getCoreRowModel, getSortedRowModel, getFilteredRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table'
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from 'lucide-react'
import { Checkbox } from './forms'
import { Input, InputGroup } from './core'
import { Pagination } from './navigation'

export function DataTable({ columns, data, pageSize = 8, searchable = true, selectable = false, toolbar, striped, onRowClick, searchPlaceholder = 'Filter…' }) {
  const [sorting, setSorting] = useState([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})

  const cols = useMemo(() => {
    if (!selectable) return columns
    return [
      {
        id: '_select',
        enableSorting: false,
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? 'indeterminate' : false}
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          />
        ),
        cell: ({ row }) => <span onClick={(e) => e.stopPropagation()}><Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} /></span>,
        size: 36
      },
      ...columns
    ]
  }, [columns, selectable])

  const table = useReactTable({
    data,
    columns: cols,
    state: { sorting, globalFilter, rowSelection },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: selectable,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } }
  })

  const selected = Object.keys(rowSelection).length
  const pageCount = Math.max(1, table.getPageCount())

  return (
    <div>
      {(searchable || toolbar) && (
        <div className="table-toolbar">
          {searchable && (
            <div style={{ width: 280, maxWidth: '100%' }}>
              <InputGroup icon={Search}>
                <Input value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} placeholder={searchPlaceholder} size="sm" />
              </InputGroup>
            </div>
          )}
          <div className="grow" />
          {toolbar?.({ selected, table })}
        </div>
      )}
      <div className="table-wrap">
        <table className={`table${striped ? ' striped' : ''}`}>
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => {
                  const canSort = h.column.getCanSort()
                  const dir = h.column.getIsSorted()
                  const meta = h.column.columnDef.meta || {}
                  return (
                    <th key={h.id} style={{ width: h.column.columnDef.size, textAlign: meta.align }}>
                      {h.isPlaceholder ? null : canSort ? (
                        <button onClick={h.column.getToggleSortingHandler()}>
                          {flexRender(h.column.columnDef.header, h.getContext())}
                          {dir === 'asc' ? <ArrowUp /> : dir === 'desc' ? <ArrowDown /> : <ArrowUpDown style={{ opacity: 0.4 }} />}
                        </button>
                      ) : flexRender(h.column.columnDef.header, h.getContext())}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 && (
              <tr><td colSpan={cols.length} style={{ textAlign: 'center', padding: 36, color: 'var(--fg-subtle)' }}>No results.</td></tr>
            )}
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} data-selected={row.getIsSelected()} onClick={onRowClick ? () => onRowClick(row.original) : undefined} style={onRowClick ? { cursor: 'pointer' } : undefined}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} style={{ textAlign: cell.column.columnDef.meta?.align }}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>{selectable && selected > 0 ? `${selected} of ${table.getFilteredRowModel().rows.length} selected` : `${table.getFilteredRowModel().rows.length} rows`}</span>
        {pageCount > 1 && <Pagination page={table.getState().pagination.pageIndex + 1} total={pageCount} onChange={(p) => table.setPageIndex(p - 1)} />}
      </div>
    </div>
  )
}

/* Chart helpers ---------------------------------------------------- */
// Series colors stay monochrome by default: foreground → muted → subtle,
// with the accent (if any) used for the primary series.
export const SERIES = ['var(--accent)', 'var(--fg-subtle)', 'var(--border-strong)', 'var(--fg-muted)']

export function ChartTooltip({ active, payload, label, unit = '', formatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <div className="ct-label">{label}</div>
      {payload.map((p) => (
        <div className="ct-row" key={p.dataKey}>
          <span className="row" style={{ gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 2, background: p.color || p.stroke || p.fill, display: 'inline-block' }} />{p.name}</span>
          <b>{formatter ? formatter(p.value) : p.value}{unit}</b>
        </div>
      ))}
    </div>
  )
}
export function ChartLegend({ items }) {
  return (
    <div className="chart-legend">
      {items.map((it) => <span key={it.label}><i style={{ background: it.color }} />{it.label}</span>)}
    </div>
  )
}
