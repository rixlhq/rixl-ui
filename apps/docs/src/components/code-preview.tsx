const codeTokens =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|<\/?[A-Za-z][\w.]*|\b(?:import|from|export|const|return|function|true|false|null)\b)/g;

/** `hidden` keeps the source in the page, for crawlers that do not run JavaScript, while the preview is showing. */
export function CodePreview({code, hidden = false}: {code: string; hidden?: boolean}) {
  const parts = code.split(codeTokens);
  return (
    <pre dir="ltr" className="docs-code" hidden={hidden}>
      <code>
        {parts.map((part, index) => {
          let className: string | undefined;
          if (part.startsWith("//") || part.startsWith("/*")) className = "docs-code-comment";
          else if (/^["'`]/.test(part)) className = "docs-code-string";
          else if (/^<\/?[A-Za-z]/.test(part)) className = "docs-code-tag";
          else if (/^(import|from|export|const|return|function|true|false|null)$/.test(part)) className = "docs-code-keyword";
          return (
            <span key={index} className={className}>
              {part}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
