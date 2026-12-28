// Pretty-prints an object as JSON with its keys highlighted.
export default function JsonBlock({ value }: { value?: Record<string, unknown> | null }) {
  if (!value) return <pre className="code">…</pre>

  return (
    <pre className="code">
      {JSON.stringify(value, null, 2).split('\n').map((line, index) => {
        const [, indent, key, rest] = line.match(/^(\s*)("(?:[^"\\]|\\.)*")(:.*)$/) ?? []

        return (
          <span key={index}>
            {key ? <>{indent}<span className="code-key">{key}</span>{rest}</> : line}
            {'\n'}
          </span>
        )
      })}
    </pre>
  )
}
