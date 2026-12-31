const assert = require('node:assert/strict');
const test = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const root = join(__dirname, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const script = readFileSync(join(root, 'script.js'), 'utf8');

function card(name) {
  const match = html.match(new RegExp('<article[^>]*data-project="' + name + '"[\\s\\S]*?<\\/article>'));
  assert.ok(match, 'Project card exists: ' + name);
  return match[0];
}

test('Temanten presents the current public beta, not a mockup', () => {
  const section = card('temanten');
  assert.match(section, /Beta publik/);
  assert.match(section, /20 tema interaktif/);
  assert.match(section, /pembayaran simulasi/);
  assert.match(section, /Next\.js 15/);
  assert.match(section, /src="assets\/temanten-home\.webp"/);
  assert.ok(readFileSync(join(root, 'assets', 'temanten-home.webp')).subarray(0, 4).equals(Buffer.from('RIFF')));
  assert.doesNotMatch(section, /Request Demo|temanten-concept/);
  assert.match(section, /href="https:\/\/temanten\.web\.id\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(section, /href="https:\/\/temanten\.web\.id\/templates\/grand-opera\/demo" target="_blank" rel="noopener noreferrer"/);
});

test('both cards retain private repositories, direct website and printed links', () => {
  for (const [name, domain] of [['temanten','temanten.web.id'], ['ruangasn','ruangasn.danur.web.id']]) {
    const section = card(name);
    assert.ok(section.includes('class="project-print-url" href="https://' + domain + '/"'));
    assert.ok(section.includes('href="https://' + domain + '/" target="_blank" rel="noopener noreferrer"'));
    assert.match(section, /disabled class="btn-card-disabled"/);
    assert.match(section, /Private Repo/);
  }
  assert.match(card('ruangasn'), /href="https:\/\/ruangasn\.danur\.web\.id\/psikotes"/);
  assert.match(html, /data-project-select="temanten" aria-pressed="true"/);
  assert.match(script, /current='temanten',timer/);
});
