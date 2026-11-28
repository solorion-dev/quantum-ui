/* Markdown release notes (lazy-loaded by UpdatePopup so react-markdown stays out of the main bundle). */
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function ReleaseNotes({ children }) {
  return (
    <div className="release-notes md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ({ node, ...p }) => <a {...p} target="_blank" rel="noreferrer" /> }}>
        {children || 'No release notes.'}
      </ReactMarkdown>
    </div>
  )
}
