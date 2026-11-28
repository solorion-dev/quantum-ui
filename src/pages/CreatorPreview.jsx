/* Full-page preview of a Creator project at /preview/:id.
   Live-updates when the page is edited in another tab. */
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Wand2 } from 'lucide-react'
import { getProject } from '../creator/store'
import { NodeView } from '../creator/render'
import { EmptyState, Card } from '../components/ui'

export default function CreatorPreview() {
  const { id } = useParams()
  const [project, setProject] = useState(() => getProject(id))
  useEffect(() => {
    const onStorage = () => setProject(getProject(id))
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [id])
  useEffect(() => { if (project) document.title = `${project.name} · Preview` }, [project])

  if (!project) {
    return (
      <div className="center" style={{ minHeight: '100dvh', padding: 24 }}>
        <Card style={{ maxWidth: 440 }}><EmptyState icon={Wand2} title="Preview not found" action={<Link className="btn primary" to="/app/creator">Open the Creator</Link>}>This page doesn’t exist in this browser’s Creator projects.</EmptyState></Card>
      </div>
    )
  }
  return (
    <div className="cr-preview-page">
      <NodeView node={project.doc.root} />
      <Link to="/app/creator" className="cr-preview-back"><ArrowLeft />Back to Creator</Link>
    </div>
  )
}
