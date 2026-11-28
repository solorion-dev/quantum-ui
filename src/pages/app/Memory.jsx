import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { format, formatDistanceToNow } from 'date-fns'
import { Download, Trash2, Upload, BrainCircuit, Filter } from 'lucide-react'
import { MEMORIES, agentById } from '../../lib/quantum'
import { PageHeader, Card, CardHeader, CardBody, Button, Badge, DataTable, Sheet, DescriptionList, DropdownMenu, Stat, Dialog, FileDrop, Avatar } from '../../components/ui'

const KIND_TONE = { decision: 'solid', correction: 'warning', infrastructure: 'info', event: undefined, fact: undefined, note: undefined }

export default function Memory() {
  const [rows, setRows] = useState(MEMORIES)
  const [kinds, setKinds] = useState([])
  const [detail, setDetail] = useState(null)
  const [importOpen, setImportOpen] = useState(false)
  const allKinds = [...new Set(MEMORIES.map((m) => m.kind))]
  const data = useMemo(() => (kinds.length ? rows.filter((r) => kinds.includes(r.kind)) : rows), [rows, kinds])

  const columns = useMemo(() => [
    { accessorKey: 'id', header: 'ID', size: 80, cell: ({ getValue }) => <span className="mono subtle">#{getValue()}</span> },
    { accessorKey: 'title', header: 'Memory', cell: ({ getValue }) => <span style={{ fontWeight: 500 }}>{getValue()}</span> },
    { accessorKey: 'kind', header: 'Kind', cell: ({ getValue }) => { const k = getValue(); const t = KIND_TONE[k]; return <Badge variant={t === 'solid' ? 'solid' : 'outline'} tone={t !== 'solid' ? t : undefined}>{k}</Badge> } },
    { accessorKey: 'agent', header: 'Agent', cell: ({ getValue }) => { const a = agentById(getValue()); return <span className="row" style={{ gap: 8 }}><Avatar name={a?.name} size={22} />{a?.name}</span> } },
    { accessorKey: 'importance', header: 'Importance', meta: { align: 'right' }, cell: ({ getValue }) => <span className="tnum mono">{getValue().toFixed(2)}</span> },
    { accessorKey: 'created', header: 'Created', cell: ({ getValue }) => <span className="subtle" title={getValue()}>{formatDistanceToNow(new Date(getValue()), { addSuffix: true })}</span> }
  ], [])

  return (
    <>
      <PageHeader eyebrow="Workspace" title="Memory" description="The Hive — shared, durable memory for Team Quantum agents."
        actions={<><Button variant="outline" onClick={() => setImportOpen(true)}><Upload />Import</Button><Button variant="primary" onClick={() => toast.success('Export queued', { description: `${rows.length} memories → hive-export.jsonl` })}><Download />Export</Button></>} />
      <div className="grid c4" style={{ marginBottom: 16 }}>
        <Stat label="Total memories" value="2,694" delta={3.8} hint="this week" />
        <Stat label="Durable" value="812" hint="Promoted to long-term" />
        <Stat label="Avg. importance" value="0.62" />
        <Stat label="Embedder latency" value="140 ms" delta={-38} hint="degraded" />
      </div>
      <Card>
        <DataTable
          columns={columns}
          data={data}
          selectable
          striped
          searchPlaceholder="Search memories…"
          onRowClick={setDetail}
          toolbar={({ selected, table }) => (
            <>
              <DropdownMenu align="end" trigger={<Button variant="outline" size="sm"><Filter />Kind{kinds.length ? ` · ${kinds.length}` : ''}</Button>}
                items={[{ type: 'label', label: 'Filter by kind' }, ...allKinds.map((k) => ({ type: 'check', label: k, checked: kinds.includes(k), onCheckedChange: (v) => setKinds((ks) => (v ? [...ks, k] : ks.filter((x) => x !== k))) })), { type: 'sep' }, { label: 'Clear filters', onSelect: () => setKinds([]) }]} />
              {selected > 0 && (
                <Button variant="danger" size="sm" onClick={() => {
                  const ids = table.getSelectedRowModel().rows.map((r) => r.original.id)
                  setRows((rs) => rs.filter((r) => !ids.includes(r.id)))
                  table.resetRowSelection()
                  toast(`Deleted ${ids.length} memories`, { action: { label: 'Undo', onClick: () => setRows(MEMORIES) } })
                }}><Trash2 />Delete {selected}</Button>
              )}
            </>
          )}
        />
      </Card>
      <Sheet open={!!detail} onOpenChange={(v) => !v && setDetail(null)} title={detail?.title} description={detail && `Memory #${detail.id}`}>
        {detail && (
          <div className="stack lg">
            <DescriptionList items={[
              ['Kind', <Badge variant="outline">{detail.kind}</Badge>], ['Tier', detail.tier], ['Agent', agentById(detail.agent)?.name],
              ['Importance', detail.importance.toFixed(2)], ['Created', format(new Date(detail.created), 'PPpp')]
            ]} />
            <Card subtle><CardBody style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.7 }}>
              {detail.title}. Recorded by {agentById(detail.agent)?.name} and indexed with <span className="mono">nomic-embed-text</span>. Linked to 3 related memories and 1 task.
            </CardBody></Card>
          </div>
        )}
      </Sheet>
      <Dialog open={importOpen} onOpenChange={setImportOpen} title="Import into The Hive" description="Documents are chunked, embedded and stored as project-tier memories."
        footer={<><Button variant="ghost" onClick={() => setImportOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setImportOpen(false); toast.success('Import started') }}><BrainCircuit />Import</Button></>}>
        <FileDrop />
      </Dialog>
    </>
  )
}
