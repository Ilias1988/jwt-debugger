import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const verificationFile = await readFile(new URL('../public/google56c60131cae5531b.html', import.meta.url), 'utf8');

test('ships canonical, social, and analytics metadata', () => {
  assert.match(html, /<link rel="canonical" href="https:\/\/ilias1988\.github\.io\/jwt-debugger\/"/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:card"/);
  assert.match(html, /static\.cloudflareinsights\.com\/beacon\.min\.js/);
  assert.match(html, /6a2fab6683174e5e9deb23e332f374f0/);
});

test('ships the Google Search Console verification file', () => {
  assert.equal(verificationFile.trim(), 'google-site-verification: google56c60131cae5531b.html');
});

test('contains valid structured data for the application and FAQ', () => {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const data = JSON.parse(match[1]);
  const types = data['@graph'].map((entry) => entry['@type']);
  assert.deepEqual(types, ['WebApplication', 'FAQPage']);
  assert.equal(data['@graph'][1].mainEntity.length, 5);
});
