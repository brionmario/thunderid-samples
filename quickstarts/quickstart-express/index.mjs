import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import {
  thunderID,
  handleBackchannelLogout,
  handleSignIn,
  handleSignOut,
  protect,
  updateMeCredentials,
} from '@thunderid/express';
import {verifyBearerToken} from './lib/auth.mjs';
import {copyButton, esc, jsonBlock} from './lib/components.mjs';
import {layout} from './lib/layout.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const port = 3000;
const baseUrl = process.env.THUNDERID_BASE_URL || 'https://localhost:8090';

const REQUIRED_ENV_VARS = ['THUNDERID_CLIENT_ID', 'THUNDERID_CLIENT_SECRET'];
const config = {baseUrl, clientId: process.env.THUNDERID_CLIENT_ID};
const missingEnvVars = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

app.use(cookieParser());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// The thunderID() middleware is only used here to power the `/login` and
// `/token` convenience routes, which exist so you have a fast way to obtain
// a real access token to try against the API below. The API routes
// themselves (`/api/*`) don't rely on cookies or sessions at all — see
// lib/auth.mjs.
if (missingEnvVars.length === 0) {
  app.use(
    thunderID({
      baseUrl,
      clientId: process.env.THUNDERID_CLIENT_ID,
      clientSecret: process.env.THUNDERID_CLIENT_SECRET,
      // afterSignInUrl doubles as the OAuth2 redirect_uri sent to ThunderID, so
      // it must match the redirect URI registered for this app (`/login`,
      // where handleSignIn() below actually exchanges the code). Where the
      // user lands once sign-in completes is controlled separately via
      // onSignIn.
      afterSignInUrl: 'http://localhost:3000/login',
      // Same story as afterSignInUrl: this is the post_logout_redirect_uri
      // sent to ThunderID, so it must match handleSignOut()'s mount path
      // (`/logout`) for the `?state=sign_out_success` callback below to fire.
      afterSignOutUrl: 'http://localhost:3000/logout',
      onSignIn: (res) => res.redirect('/'),
      onSignOut: (res) => res.redirect('/'),
    }),
  );
}

const requireBearer = verifyBearerToken(baseUrl);

async function getSession(req) {
  const signedOut = {signedIn: false, accessToken: null, idToken: null, user: null};
  const client = req.thunderIDAuth;
  const sessionId = client && req.cookies?.[client.getSessionCookieName()];
  if (!client || !sessionId) return signedOut;
  const signedIn = (await client.isSignedIn(sessionId)) ?? false;
  if (!signedIn) return signedOut;
  const [accessToken, idToken, user] = await Promise.all([
    client.getAccessToken(sessionId),
    client.getDecodedIdToken(sessionId),
    client.getUser(sessionId),
  ]);
  return {signedIn, accessToken, idToken, user};
}

// ── Configuration notice ────────────────────────────────────────────────

function copyRow(value, label) {
  return `<div>
    <p class="label">${esc(label)}</p>
    <div class="copy-row"><code class="code">${esc(value)}</code>${copyButton(value, label)}</div>
  </div>`;
}

function renderConfigNeeded() {
  return layout({
    title: 'Configuration needed',
    body: `<main class="page">
      <div class="page-heading">
        <h1 class="title">Configuration needed</h1>
        <p class="lead">This quickstart can’t reach ThunderID yet. Follow the steps below, then restart the
        server.</p>
      </div>

      <ol class="steps">
        <li class="step">
          <h2 class="section-title">1. Set environment variables</h2>
          <div class="step-body">
            <ul class="code">${missingEnvVars.map((key) => `<li>${esc(key)}</li>`).join('')}</ul>
            <p class="muted">Copy <code class="mono">.env.example</code> to <code class="mono">.env</code>, fill in
            the values from your ThunderID application, then run <code class="mono">npm run dev</code> again.</p>
          </div>
        </li>

        <li class="step">
          <h2 class="section-title">2. Register redirect URIs</h2>
          <div class="step-body">
            <p class="muted">This app’s server handles sign-in and sign-out, so no CORS configuration is needed. In
            the <strong>ThunderID Console</strong>, open this application, go to
            <strong>Advanced Settings &rarr; OAuth2 Configuration</strong>, and add the exact URIs below.</p>
            ${copyRow('http://localhost:3000/login', 'Authorized redirect URI')}
            ${copyRow('http://localhost:3000/logout', 'Post-Logout Redirect URI')}
            ${copyRow('http://localhost:3000/backchannel-logout', 'Back-Channel Logout URI (optional)')}
          </div>
        </li>
      </ol>

      <p class="muted">Need more info? Take a look at the
      <a href="https://thunderid.dev/docs/next/getting-started/connect-your-application/express/" target="_blank" rel="noopener noreferrer">Express quickstart guide</a>.</p>
    </main>`,
  });
}

app.use((req, res, next) => {
  if (missingEnvVars.length > 0 && req.path !== '/styles.css') {
    return res.status(503).send(renderConfigNeeded());
  }
  next();
});

// ── Home page and API documentation ─────────────────────────────────────

/** Joins a multi-line, backslash-continued curl command into one pasteable line. */
function toSingleLineCommand(lines) {
  return lines
    .map((line) => line.trim().replace(/\\$/, '').trim())
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function endpoint({method, path: routePath, summary, protectedRoute, curl, sample}) {
  return `
    <details class="endpoint">
      <summary class="endpoint-summary">
        <span class="endpoint-method mono">${esc(method)}</span>
        <span class="endpoint-path mono">${esc(routePath)}</span>
        <span class="endpoint-desc muted">${esc(summary)}</span>
        <span class="endpoint-access label">${protectedRoute ? 'Protected' : 'Public'}</span>
      </summary>
      <div class="endpoint-body">
        <section class="code-section">
          <div class="code-header">
            <h3 class="label">Request</h3>
            ${copyButton(toSingleLineCommand(curl), `${method} ${routePath} request`)}
          </div>
          <pre class="code">${esc(curl.join('\n'))}</pre>
        </section>
        <section class="code-section">
          <h3 class="label">Sample response</h3>
          ${typeof sample === 'string' ? `<pre class="code">${esc(sample)}</pre>` : jsonBlock(sample)}
        </section>
      </div>
    </details>`;
}

function bearerLine(accessToken) {
  return accessToken ? `Bearer ${accessToken}` : 'Bearer $ACCESS_TOKEN';
}

function greeting(name) {
  const h = new Date().getHours();
  const tod = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  return `Good ${tod}, ${name}.`;
}

function shortenToken(token) {
  return token.length > 20 ? `${token.slice(0, 8)}…${token.slice(-8)}` : token;
}

const AFTER_SIGN_IN = [
  {title: 'Session', body: 'Your name, when you signed in, and how long the session has left.'},
  {title: 'API calls', body: 'Your access token, filled in to every curl example below.'},
  {title: 'Token debug', body: 'The access token, its header, and every claim in its payload.'},
];

const NEXT_STEPS = [
  {
    title: 'Explore use cases',
    body: 'Auth flows for web, mobile, APIs and agents.',
    cta: 'Browse',
    href: 'https://thunderid.dev/docs/next/use-cases/overview/',
  },
  {
    title: 'Learn about flows',
    body: 'Authorization code, PKCE, client credentials and device flows.',
    cta: 'Read guide',
    href: 'https://thunderid.dev/docs/next/guides/flows/what-are-flows/',
  },
  {
    title: 'Style your experience',
    body: 'Login UI, branding and email templates.',
    cta: 'Design guide',
    href: 'https://thunderid.dev/docs/next/guides/design/overview/',
  },
  {
    title: 'Explore SDK APIs',
    body: 'Middleware, route handlers and configuration for Express.',
    cta: 'Reference',
    href: 'https://thunderid.dev/docs/next/sdks/express/overview/',
  },
];

function signedOutIntro() {
  return `<div class="signed-out">
      <div class="signed-out-intro">
        <h1 class="title">You’re signed out.</h1>
        <p class="lead">This is an API protected by ThunderID access tokens. Sign in to get a demo token, then
        call the endpoints below.</p>
        <a class="btn btn-primary btn--large" href="/login">Sign in</a>
      </div>

      <div class="signed-out-preview">
        <h2 class="label">After you sign in</h2>
        <dl class="rows">
          ${AFTER_SIGN_IN.map(
            ({title, body}) => `<div class="row">
              <dt class="row-term">${esc(title)}</dt>
              <dd class="row-body muted">${esc(body)}</dd>
            </div>`,
          ).join('')}
        </dl>
      </div>
    </div>`;
}

function signedInIntro({accessToken, idToken, user}) {
  const givenName = user?.given_name || user?.name || user?.username || 'there';
  const signedInAs = user?.email || user?.username;
  const signedInAt = idToken?.auth_time ?? idToken?.iat;
  const organizationName = idToken?.org_name || idToken?.org_handle || 'Default';

  return `<div class="page-heading">
      <h1 class="title">${esc(greeting(givenName))}</h1>
      ${signedInAs ? `<p class="lead">You’re signed in as <span class="mono">${esc(signedInAs)}</span></p>` : ''}
    </div>

    <dl class="stats">
      <div class="stat">
        <dt class="label">Signed in at</dt>
        <dd id="signed-in-at"${signedInAt ? ` data-time="${Number(signedInAt)}"` : ''}>…</dd>
      </div>
      <div class="stat">
        <dt class="label">Session expires in</dt>
        <dd id="countdown"${idToken?.exp ? ` data-exp="${Number(idToken.exp)}"` : ''}>…</dd>
      </div>
      <div class="stat">
        <dt class="label">Organisation</dt>
        <dd>${esc(organizationName)}</dd>
      </div>
    </dl>

    <div class="columns">
      <div class="column column--wide">
        <section class="code-section">
          <div class="code-header">
            <h2 class="label">ID token claims</h2>
            ${copyButton(idToken && JSON.stringify(idToken, null, 2), 'ID token claims')}
          </div>
          ${jsonBlock(idToken)}
        </section>
        <section class="code-section">
          <div class="code-header">
            <h2 class="label">Access token</h2>
            ${copyButton(accessToken, 'access token')}
          </div>
          <pre class="code">${accessToken ? esc(shortenToken(accessToken)) : '…'}</pre>
        </section>
      </div>

      <section class="column column--narrow next-steps">
        <h2 class="label">What’s next</h2>
        <ul class="rows">
          ${NEXT_STEPS.map(
            ({title, body, cta, href}) => `<li class="row">
              <div class="row-body">
                <p class="row-title">${esc(title)}</p>
                <p class="muted">${esc(body)}</p>
              </div>
              <a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${cta}: ${title}">${cta}</a>
            </li>`,
          ).join('')}
        </ul>
      </section>
    </div>`;
}

app.get('/', async (req, res) => {
  const {signedIn, accessToken, idToken, user} = await getSession(req);

  const body = `<main class="page${signedIn ? '' : ' page--signed-out'}">
    ${signedIn ? signedInIntro({accessToken, idToken, user}) : signedOutIntro()}

    <section class="endpoints">
    <div class="endpoints-heading">
      <h2 class="section-title">Endpoints</h2>
      <p class="muted">${
        signedIn
          ? 'Your access token is filled in to the curl examples, so you can copy and run them as they are.'
          : 'Protected endpoints need an <code class="mono">Authorization: Bearer &lt;access_token&gt;</code> header.'
      }</p>
    </div>
    ${endpoint({
      method: 'GET',
      path: '/api/public',
      summary: 'No authentication required.',
      protectedRoute: false,
      curl: ['curl http://localhost:3000/api/public'],
      sample: {message: 'This endpoint is public. No token needed.'},
    })}
    ${endpoint({
      method: 'GET',
      path: '/api/protected',
      summary: 'Returns a sample resource for the authenticated caller.',
      protectedRoute: true,
      curl: [
        'curl http://localhost:3000/api/protected \\',
        `  -H "Authorization: ${bearerLine(accessToken)}"`,
      ],
      sample: {message: 'You are authenticated.', subject: '<sub claim from your token>'},
    })}
    ${endpoint({
      method: 'GET',
      path: '/api/me',
      summary: "Proxies ThunderID's userinfo claims for the token's owner.",
      protectedRoute: true,
      curl: ['curl http://localhost:3000/api/me \\', `  -H "Authorization: ${bearerLine(accessToken)}"`],
      sample: {sub: '...', email: 'jane@example.com', given_name: 'Jane'},
    })}
    ${endpoint({
      method: 'PATCH',
      path: '/api/me/credentials',
      summary: 'Updates credentials (such as password) for the authenticated caller.',
      protectedRoute: true,
      curl: [
        'curl -X PATCH http://localhost:3000/api/me/credentials \\',
        `  -H "Authorization: ${bearerLine(accessToken)}" \\`,
        '  -H "Content-Type: application/json" \\',
        '  -d \'{"password": "n3wP@ssword!"}\'',
      ],
      sample: '204 No Content',
    })}
    </section>

    <section class="postman">
      <h2 class="section-title">Postman</h2>
      <div class="postman-body">
        <p class="muted">The collection has a request for every endpoint above. Set its
        <code class="mono">accessToken</code> variable to your access token${signedIn ? '' : ' after you sign in'}.</p>
        <a class="btn btn-secondary" href="/postman-collection.json" download="ThunderID-Express-Quickstart.postman_collection.json">Download Postman collection</a>
      </div>
    </section>
  </main>`;
  res.send(layout({title: 'Home', config, signedIn, currentPath: '/', user, body}));
});

// ── Demo token helper (browser-based, cookie session) ───────────────────

app.get('/login', handleSignIn());
app.get('/logout', handleSignOut());

// ThunderID posts a logout token here when the session behind the demo cookie ends somewhere
// else, such as a sign-out from another application. The SDK validates the token and ends the
// local session, so `/token` sends you back to sign-in. Register this path as the application's
// Back-Channel Logout URI to use it (see the README).
app.post('/backchannel-logout', handleBackchannelLogout());

function decodeJwtPart(part) {
  try {
    return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

app.get('/token', protect((res) => res.redirect('/login')), async (req, res) => {
  const {accessToken, user} = await getSession(req);

  // An opaque token has no parts to decode.
  const parts = accessToken ? accessToken.split('.') : [];
  const isJwt = parts.length === 3;
  const header = isJwt ? decodeJwtPart(parts[0]) : null;
  const payload = isJwt ? decodeJwtPart(parts[1]) : null;

  const details = [
    {label: 'Issuer', value: payload?.iss},
    {label: 'Audience', value: [payload?.aud].flat().join(', ')},
    {label: 'Scopes', value: payload?.scope},
  ].filter(({value}) => value);

  const rawToken = isJwt
    ? `<span class="token-part--header">${esc(parts[0])}</span>.<span class="token-part--payload">${esc(parts[1])}</span>.<span class="token-part--signature">${esc(parts[2])}</span>`
    : esc(accessToken || 'No access token is available.');

  const body = `<main class="page">
    <div class="page-heading">
      <h1 class="title">Token debug</h1>
      <p class="lead">The access token, its header, and every claim in its payload.</p>
      ${payload?.exp ? `<p id="token-status" data-exp="${Number(payload.exp)}">…</p>` : ''}
    </div>

    <section class="code-section">
      <div class="code-header">
        <h2 class="label">Access token</h2>
        ${copyButton(accessToken, 'access token')}
      </div>
      <code class="code token-raw">${rawToken}</code>
      ${accessToken && !isJwt ? '<p class="muted">This access token is opaque, so it has no claims to decode.</p>' : ''}
    </section>

    ${
      isJwt
        ? `<div class="columns">
            <section class="column code-section">
              <h2 class="label">JWT header</h2>
              ${jsonBlock(header)}
            </section>
            <section class="column column--narrow code-section">
              <h2 class="label">JWT payload</h2>
              ${jsonBlock(payload)}
            </section>
          </div>`
        : ''
    }

    ${
      details.length > 0
        ? `<dl class="rows">
            ${details
              .map(
                ({label, value}) => `<div class="row">
              <dt class="row-term">${esc(label)}</dt>
              <dd class="row-body mono">${esc(value)}</dd>
            </div>`,
              )
              .join('')}
          </dl>`
        : ''
    }
  </main>`;
  res.send(layout({title: 'Token debug', config, signedIn: true, currentPath: '/token', user, body}));
});

// ── API routes (bearer-token protected, no cookies involved) ────────────

app.get('/api/public', (_req, res) => {
  res.json({message: 'This endpoint is public. No token needed.'});
});

app.get('/api/protected', requireBearer, (req, res) => {
  res.json({
    message: 'You are authenticated.',
    subject: req.thunderIDUserInfo.sub ?? req.thunderIDUserInfo.id,
  });
});

app.get('/api/me', requireBearer, (req, res) => {
  res.json(req.thunderIDUserInfo);
});

app.patch('/api/me/credentials', requireBearer, async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];
    await updateMeCredentials({
      baseUrl,
      headers: {Authorization: `Bearer ${token}`},
      payload: req.body,
    });
    res.status(204).end();
  } catch (error) {
    res.status(error?.statusCode || 500).json({
      error: error?.code || 'CREDENTIAL_UPDATE_FAILED',
      message: error?.message || 'Failed to update credentials',
    });
  }
});

// ── Postman collection download ─────────────────────────────────────────

app.get('/postman-collection.json', (_req, res) => {
  res.download(path.join(__dirname, 'postman', 'ThunderID-Express-Quickstart.postman_collection.json'));
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
