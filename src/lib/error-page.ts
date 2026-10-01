// Last-resort page served by src/server.ts when rendering fails completely.
// It is self-contained (no app CSS or fonts can be assumed to load), so the
// brand tokens from src/styles.css are repeated here by value.
export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <style>
      body { font: 17px/1.6 Inter, system-ui, -apple-system, sans-serif; background: #F7F5F0; color: #1A1A1A; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem 0; }
      h1 { font-size: 1.5rem; line-height: 1.2; color: #1B3A5C; margin: 0 0 0.5rem; }
      p { margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }
      a, button { display: inline-flex; align-items: center; min-height: 44px; padding: 0 1.375rem; border-radius: 999px; font-family: inherit; font-weight: 600; font-size: 0.8125rem; line-height: 1.2; letter-spacing: 0.12em; text-transform: uppercase; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      a:focus-visible, button:focus-visible { outline: 2px solid #B24A26; outline-offset: 2px; }
      .primary { background: #1A1A1A; color: #F7F5F0; }
      .secondary { background: transparent; color: #1B3A5C; border-color: #1B3A5C; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. You can try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
