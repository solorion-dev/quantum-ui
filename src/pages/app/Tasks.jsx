import { useState } from 'react'
import { DndContext, PointerSensor, KeyboardSensor, useSensor, useSensors, useDraggable, useDroppable, DragOverlay } from '@dnd-kit/core'
import { toast } from 'sonner'
import { Plus, Circle, CircleDot, CircleDashed, CheckCircle2, ArrowUp, Minus, ArrowDown } from 'lucide-react'
import { TASKS, agentById } from '../../lib/quantum'
import { PageHeader, Card, Button, Badge, Avatar, Dialog, Field, Input, Select, Tooltip, cx } from '../../components/ui'

const COLS = [
  { id: 'todo', label: 'To do', icon: CircleDashed },
  { id: 'progress', label: 'In progress', icon: CircleDot },
  { id: 'review', label: 'Review', icon: Circle },
  { id: 'done', label: 'Done', icon: CheckCircle2 }
]
const PRI = { high: ArrowUp, medium: Minus, low: ArrowDown }

function TaskCard({ t, overlay }) {
  const a = agentById(t.owner)
  const P = PRI[t.priority]
  return (
    <Card className="kanban-card" style={overlay ? { boxShadow: 'var(--shadow-lg)', transform: 'rotate(1.5deg)' } : undefined}>
      <div className="row between" style={{ marginBottom: 6 }}>
        <span className="mono subtle" style={{ fontSize: 11 }}>{t.id}</span>
        <Tooltip content={`${t.priority} priority`}><span><P style={{ width: 14, height: 14, color: t.priority === 'high' ? 'var(--fg)' : 'var(--fg-subtle)' }} /></span></Tooltip>
      </div>
      <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 500, lineHeight: 1.4, textDecoration: t.status === 'done' ? 'line-through' : 'none', color: t.status === 'done' ? 'var(--fg-muted)' : undefined }}>{t.title}</div>
      <div className="row between" style={{ marginTop: 12 }}>
        <Badge variant="outline">{t.tag}</Badge>
        <Avatar name={a?.name} size={22} />
      </div>
    </Card>
  )
}

function Draggable({ t }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: t.id })
  return <div ref={setNodeRef} {...listeners} {...attributes} className={cx(isDragging && 'kanban-card dragging')} style={{ outline: 'none' }}><TaskCard t={t} /></div>
}

function Column({ col, tasks, onAdd }) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id })
  return (
    <div ref={setNodeRef} className={cx('kanban-col', isOver && 'over')}>
      <div className="kanban-head">
        <span className="row" style={{ gap: 8 }}><col.icon style={{ width: 15, height: 15 }} />{col.label}<span className="subtle tnum" style={{ fontWeight: 400 }}>{tasks.length}</span></span>
        <Button variant="ghost" size="sm" icon aria-label={`Add to ${col.label}`} onClick={() => onAdd(col.id)}><Plus /></Button>
      </div>
      {tasks.map((t) => <Draggable key={t.id} t={t} />)}
    </div>
  )
}

export default function Tasks() {
  const [tasks, setTasks] = useState(TASKS)
  const [active, setActive] = useState(null)
  const [adding, setAdding] = useState(null)
  const [title, setTitle] = useState('')
  const [owner, setOwner] = useState('qubit')
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor))

  return (
    <>
      <PageHeader eyebrow="Workspace" title="Tasks" description="Fleet tracker. Drag cards between columns — powered by dnd kit."
        actions={<Button variant="primary" onClick={() => setAdding('todo')}><Plus />New task</Button>} />
      <DndContext sensors={sensors}
        onDragStart={(e) => setActive(tasks.find((t) => t.id === e.active.id))}
        onDragCancel={() => setActive(null)}
        onDragEnd={({ active: a, over }) => {
          setActive(null)
          if (!over) return
          const t = tasks.find((x) => x.id === a.id)
          if (t.status === over.id) return
          setTasks((ts) => ts.map((x) => (x.id === a.id ? { ...x, status: over.id } : x)))
          toast(`${t.id} → ${COLS.find((c) => c.id === over.id).label}`)
        }}>
        <div className="kanban">
          {COLS.map((c) => <Column key={c.id} col={c} tasks={tasks.filter((t) => t.status === c.id)} onAdd={setAdding} />)}
        </div>
        <DragOverlay>{active ? <TaskCard t={active} overlay /> : null}</DragOverlay>
      </DndContext>
      <Dialog open={!!adding} onOpenChange={(v) => !v && setAdding(null)} title="New task"
        footer={<><Button variant="ghost" onClick={() => setAdding(null)}>Cancel</Button><Button variant="primary" disabled={!title} onClick={() => {
          const id = `TRK-0${720 + tasks.length}`
          setTasks((ts) => [{ id, title, status: adding, priority: 'medium', owner, tag: 'app' }, ...ts])
          setAdding(null); setTitle(''); toast.success(`${id} created`)
        }}>Create</Button></>}>
        <div className="stack">
          <Field label="Title" htmlFor="t-title"><Input id="t-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" /></Field>
          <div className="grid c2">
            <Field label="Status"><Select value={adding || 'todo'} onValueChange={setAdding} options={COLS.map((c) => ({ value: c.id, label: c.label }))} /></Field>
            <Field label="Owner"><Select value={owner} onValueChange={setOwner} options={['cooper', 'qubit', 'axiom', 'pulsar', 'ion', 'zipper'].map((id) => ({ value: id, label: agentById(id).name }))} /></Field>
          </div>
        </div>
      </Dialog>
    </>
  )
}
