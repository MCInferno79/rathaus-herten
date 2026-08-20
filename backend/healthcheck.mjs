const port = process.env.PORT || 3000;
try {
  const r = await fetch(`http://127.0.0.1:${port}/api/health`);
  if (!r.ok) process.exit(1);
  const data = await r.json();
  if (data.status !== 'ok') process.exit(1);
} catch {
  process.exit(1);
}
