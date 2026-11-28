import { Breadcrumb } from './navigation'

export function PageHeader({ eyebrow, title, description, actions, crumbs }) {
  return (
    <div className="page-header">
      <div style={{ minWidth: 0 }}>
        {crumbs && <Breadcrumb items={crumbs} />}
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="row wrap">{actions}</div>}
    </div>
  )
}

export function Section({ title, description, action, children, style }) {
  return (
    <section className="section" style={style}>
      {(title || action) && (
        <div className="section-title">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
