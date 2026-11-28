import { useState } from 'react'
import { Code2, Eye } from 'lucide-react'
import { Button, CodeBlock, Tooltip, cx } from '../components/ui'

/** A framed demo: title, live stage, optional controls and a code toggle. */
export function Demo({ title, description, code, controls, stage = '', children, defaultCode = false }) {
  const [show, setShow] = useState(defaultCode)
  return (
    <div className="demo">
      {(title || code) && (
        <div className="demo-head">
          <div>
            {title && <div className="demo-title">{title}</div>}
            {description && <div className="demo-desc">{description}</div>}
          </div>
          {code && (
            <Tooltip content={show ? 'Hide code' : 'Show code'}>
              <Button variant="ghost" size="sm" onClick={() => setShow(!show)} aria-pressed={show}>
                {show ? <Eye /> : <Code2 />}{show ? 'Preview' : 'Code'}
              </Button>
            </Tooltip>
          )}
        </div>
      )}
      {controls && <div className="controls-panel">{controls}</div>}
      <div className={cx('demo-stage', stage)}>{children}</div>
      {show && code && <div className="demo-code"><CodeBlock code={code} /></div>}
    </div>
  )
}

export const Spacer = ({ h = 24 }) => <div style={{ height: h }} />
