/* Tiny highlighter for the "How I build" examples: comments, strings and a few keywords. */

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const highlight = (line: string) =>
  esc(line).replace(
    /(\/\/.*$|^\s*#.*$)|("[^"]*"|`[^`]*`)|\b(const|await|async|def|return|type|test|expect)\b/g,
    (m, c, str, kw) =>
      c ? `<span class="c">${c}</span>` : str ? `<span class="s">${str}</span>` : `<span class="k">${kw}</span>`
  );

/** HTML for a code block, one `.ln` span per line (source is our own data, escaped first). */
export const highlightLines = (src: string) =>
  src
    .split("\n")
    .map((l) => `<span class="ln">${highlight(l) || " "}</span>`)
    .join("");
