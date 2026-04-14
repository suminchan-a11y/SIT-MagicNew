import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  if (pathname === '/tools/sandbox' || pathname.startsWith('/tools/sandbox/')) {
    let password = '';
    try {
      const env = (context.locals as any).runtime?.env ?? import.meta.env;
      password = env.SANDBOX_PASSWORD ?? '';
    } catch {
      password = import.meta.env.SANDBOX_PASSWORD ?? '';
    }

    // No password configured — open access (dev mode or unconfigured)
    if (!password) return next();

    // Check cookie
    const cookie = context.cookies.get('sandbox_auth');
    if (cookie?.value === password && password !== '') {
      return next();
    }

    // Check POST form submission
    if (context.request.method === 'POST') {
      const form = await context.request.formData();
      const attempt = form.get('password') as string | null;
      if (attempt && attempt === password) {
        const response = await next();
        context.cookies.set('sandbox_auth', password, {
          path: '/',
          maxAge: 60 * 60 * 24 * 7,
          httpOnly: true,
          sameSite: 'lax',
        });
        return response;
      }
    }

    // Render password prompt
    return new Response(
      `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Synthetic Personas Sandbox</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'IBM Plex Sans', sans-serif; background: #f5f5f5; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    .card { background: #fff; border-radius: 12px; padding: 40px; width: 360px; box-shadow: 0 2px 16px rgba(0,0,0,0.08); }
    h1 { font-size: 18px; font-weight: 600; margin-bottom: 4px; }
    p { font-size: 13px; color: rgba(0,0,0,0.5); margin-bottom: 24px; }
    input { width: 100%; border: 1.5px solid rgba(0,0,0,0.12); border-radius: 8px; padding: 10px 12px; font-size: 14px; font-family: inherit; outline: none; }
    input:focus { border-color: #E4002B; }
    button { margin-top: 12px; width: 100%; background: #E4002B; color: #fff; border: none; border-radius: 8px; padding: 11px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: inherit; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Synthetic Personas Sandbox</h1>
    <p>SIT team access only</p>
    <form method="POST">
      <input type="password" name="password" placeholder="Password" autofocus />
      <button type="submit">Enter</button>
    </form>
  </div>
</body>
</html>`,
      { status: 200, headers: { 'Content-Type': 'text/html' } }
    );
  }

  return next();
});
