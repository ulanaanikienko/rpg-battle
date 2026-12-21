import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';

const html = readFileSync('web/index.html', 'utf8');
const css = readFileSync('web/style.css', 'utf8');
const script = readFileSync('dist/game.js', 'utf8');

const page = html
  .replace('<!-- styles -->', () => `<style>\n${css}\n</style>`)
  .replace('<!-- game -->', () => `<script>\n${script}\n</script>`);

mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', page);
writeFileSync('docs/.nojekyll', '');
unlinkSync('dist/game.js');
