import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink, Scale } from 'lucide-react'
import { COMPONENTS, CATEGORIES, LIBS, componentBySlug } from '../kit/meta'
import { DEMOS } from '../kit/demos'
import { PageHeader, Badge, Card, EmptyState, Button } from '../components/ui'
import { Component } from 'lucide-react'

export default function KitPage() {
  const { slug } = useParams()
  const meta = componentBySlug(slug)
  if (!meta) {
    return <Card><EmptyState icon={Component} title="Component not found" action={<Link className="btn secondary" to="/kit">Back to components</Link>}>No demo exists for “{slug}”.</EmptyState></Card>
  }
  const Demo = DEMOS[slug]
  const idx = COMPONENTS.indexOf(meta)
  const prev = COMPONENTS[idx - 1]
  const next = COMPONENTS[idx + 1]
  const lib = LIBS[meta.lib]
  const cat = CATEGORIES.find((c) => c.id === meta.cat)

  return (
    <div key={slug}>
      <PageHeader
        crumbs={[{ label: 'Components', to: '/kit' }, { label: cat.label, to: `/kit#${cat.id}` }, { label: meta.name }]}
        title={meta.name}
        description={meta.desc}
        actions={
          <div className="kit-meta">
            <Badge variant="outline">{lib.name}</Badge>
            <Badge variant="outline"><Scale style={{ width: 11 }} />{lib.license}</Badge>
            {lib.url && <a className="btn ghost sm" href={lib.url} target="_blank" rel="noreferrer">Docs<ExternalLink /></a>}
          </div>
        }
      />
      {Demo ? <Demo /> : <p className="muted">Demo coming soon.</p>}
      <div className="kit-pager">
        {prev ? <Link to={`/kit/${prev.slug}`} className="card interactive"><div className="dir"><ArrowLeft style={{ width: 12 }} />Previous</div><div style={{ fontWeight: 550 }}>{prev.name}</div></Link> : <span />}
        {next ? <Link to={`/kit/${next.slug}`} className="card interactive"><div className="dir">Next<ArrowRight style={{ width: 12 }} /></div><div style={{ fontWeight: 550 }}>{next.name}</div></Link> : <span />}
      </div>
    </div>
  )
}
