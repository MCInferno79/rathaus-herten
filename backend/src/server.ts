import { buildApp } from './app.js';

function validateEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    const secret = process.env.SESSION_SECRET || '';
    if (secret.length < 32 || secret.startsWith('CHANGE_ME')) throw new Error('SESSION_SECRET muss in Produktion mindestens 32 Zeichen lang und individuell gesetzt sein.');
    if (!process.env.PUBLIC_ORIGIN) throw new Error('PUBLIC_ORIGIN muss in Produktion gesetzt sein.');
  }
}

validateEnvironment();
const port = Number(process.env.PORT || 3000);
const app = buildApp();

try {
  await app.listen({ host: '0.0.0.0', port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
