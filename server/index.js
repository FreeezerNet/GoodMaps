import config, { useAi } from './config.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(config.port, () => {
  const mode = useAi() ? `IA (${config.model})` : 'démo (données hors-ligne)';
  console.log(`Good Maps démarré sur http://localhost:${config.port} — mode ${mode}`);
});
