import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const dockerfile = readFileSync('Dockerfile', 'utf8');
const dockerignore = readFileSync('.dockerignore', 'utf8');
const devinConnectModels = readFileSync('src/devin-connect-models.js', 'utf8');

describe('Docker image script packaging', () => {
  it('copies npm smoke/probe scripts that are expected to run inside the container', () => {
    for (const name of ['smoke:native-bridge', 'smoke:lsp-matrix', 'probe:web-search']) {
      const command = pkg.scripts?.[name] || '';
      const script = command.match(/\bnode\s+(\S+)/)?.[1];
      assert.ok(script, `${name} should run a node script`);
      assert.match(dockerfile, new RegExp(`COPY\\s+${script.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
      assert.match(dockerignore, new RegExp(`!${script.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    }
  });

  it('keeps runtime model catalog data under src so Docker images can start without test fixtures', () => {
    assert.doesNotMatch(
      devinConnectModels,
      /new URL\(['"]\.\.\/test\//,
      'runtime src modules must not read files from test/ because Docker images do not copy test fixtures',
    );
    assert.match(dockerfile, /COPY\s+src\s+\.\/src/);
  });
});
