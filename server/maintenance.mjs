const page = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>WE MOVE · Indisponibilité temporaire</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;padding:32px 20px;background:#f4f6f2;color:#163e4c;font-family:Arial,Helvetica,sans-serif}main{width:100%;max-width:640px;padding:clamp(28px,7vw,64px);background:#fff;border:1px solid #dfe7e4;border-radius:20px;box-shadow:0 20px 70px #163e4c08}.brand{font-size:23px;font-weight:800;letter-spacing:.08em}.brand small{display:block;font-size:10px;font-weight:500;letter-spacing:.2em;margin-top:7px}.line{width:42px;height:3px;background:#0082ca;margin:36px 0}h1{font-size:clamp(30px,6vw,43px);line-height:1.15;letter-spacing:-.035em;margin:0 0 22px}p{font-size:16px;line-height:1.75;color:#526b74;margin:0}footer{margin-top:42px;padding-top:20px;border-top:1px solid #e6ece9;font-size:12px;color:#6d8188}</style></head>
<body><main><div class="brand" aria-label="WE MOVE Déménagement">WE MOVE<small>DÉMÉNAGEMENT</small></div><div class="line" aria-hidden="true"></div><h1>Un instant de pause.</h1><p>Notre site et notre espace de gestion sont temporairement indisponibles.<br>Merci de votre compréhension.</p><footer>WE MOVE · Indisponibilité temporaire</footer></main></body></html>`;

// First middleware during a temporary pause: no application route is reached.
export function temporaryUnavailable(req, res) {
  res.status(503).set({
    'Retry-After': '3600',
    'Cache-Control': 'private, no-store, max-age=0',
    'CDN-Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'X-Wemove-Maintenance': '1',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  });
  if (/^\/api(?:\/|$)/i.test(req.path)) return res.json({success:false,code:'TEMPORARILY_UNAVAILABLE',error:'Le service WE MOVE est temporairement indisponible.'});
  return res.type('html').send(page);
}
