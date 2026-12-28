export function esc(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Safe for embedding inside a double-quoted HTML attribute. */
export function escAttr(value) {
  return esc(value).replace(/"/g, '&quot;');
}

/** public/app.js copies `value` when the button is pressed. */
export function copyButton(value, label) {
  return `<button type="button" class="btn btn-secondary btn--small" data-copy="${escAttr(value)}" aria-label="Copy ${escAttr(label)}"${value ? '' : ' disabled'}>Copy</button>`;
}

/** Pretty-prints an object as JSON with its keys highlighted. */
export function jsonBlock(value) {
  if (!value) return '<pre class="code">…</pre>';

  const lines = JSON.stringify(value, null, 2)
    .split('\n')
    .map((line) => {
      const [, indent, key, rest] = line.match(/^(\s*)("(?:[^"\\]|\\.)*")(:.*)$/) ?? [];
      return key ? `${indent}<span class="code-key">${esc(key)}</span>${esc(rest)}` : esc(line);
    });

  return `<pre class="code">${lines.join('\n')}</pre>`;
}
