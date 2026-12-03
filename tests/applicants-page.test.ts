import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import type { PrismaClient } from '../src/generated/prisma/client.js';
import { createMessagingServer } from '../src/messaging-server.js';

let root: string;
let base: string;
let server: ReturnType<typeof createMessagingServer>;

before(async () => {
  root = await mkdtemp(join(tmpdir(), 'applicants-page-'));
  await mkdir(join(root, 'dist', 'applicant-assets'), { recursive: true });
  await writeFile(join(root, 'index.html'), '<title>Messages | Campus Research</title>');
  await writeFile(join(root, 'professor.html'), '<title>Professor Home | Campus Research</title><link rel="stylesheet" href="professor.css"><script src="professor.js"></script>');
  await writeFile(join(root, 'professor.css'), 'body { color: black; }');
  await writeFile(join(root, 'professor.js'), 'window.professorHomeLoaded = true;');
  await writeFile(join(root, 'professor-posts.html'), '<title>Professor Post Builder | Campus Research</title><link rel="stylesheet" href="professor-posts.css"><script src="professor-posts.js"></script>');
  await writeFile(join(root, 'professor-posts.css'), 'body { color: black; }');
  await writeFile(join(root, 'professor-posts.js'), 'window.professorPostsLoaded = true;');
  await writeFile(join(root, 'professor-profile.html'), '<title>Professor Profile | Campus Research</title><link rel="stylesheet" href="professor-profile.css"><script src="professor-profile.js"></script><img src="assets/professor-marlon-mejias.jpeg">');
  await writeFile(join(root, 'professor-profile.css'), 'body { color: black; }');
  await writeFile(join(root, 'professor-profile.js'), 'window.professorProfileLoaded = true;');
  await mkdir(join(root, 'assets'), { recursive: true });
  await writeFile(join(root, 'assets', 'professor-profile-menu.svg'), '<svg></svg>');
  await writeFile(join(root, 'assets', 'professor-marlon-mejias.jpeg'), Buffer.from([255, 216, 255, 217]));
  await writeFile(join(root, 'messages.html'), '<title>Messages page</title><script src="messaging.js"></script>');
  await writeFile(join(root, 'dist', 'applicants.html'), '<script type="module" src="/applicant-assets/applicants-test.js"></script><link rel="stylesheet" href="/applicant-assets/applicants-test.css">');
  await writeFile(join(root, 'dist', 'applicant-assets', 'applicants-test.js'), 'export {};');
  await writeFile(join(root, 'dist', 'applicant-assets', 'applicants-test.css'), 'body { color: black; }');
  await writeFile(join(root, 'dist', 'applicant-assets', 'applicant-test.png'), Buffer.from([137, 80, 78, 71]));
  server = createMessagingServer({} as PrismaClient, { root });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  base = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) {
    server.closeAllConnections();
    await new Promise<void>(resolve => server.close(() => resolve()));
  }
  if (root) await rm(root, { recursive: true, force: true });
});

test('serves messaging, professor pages, and allowlisted built applicant assets', async () => {
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Messages \| Campus Research/);

  const messages = await fetch(`${base}/messages.html`);
  assert.equal(messages.status, 200);
  assert.match(await messages.text(), /messaging\.js/);

  const professor = await fetch(`${base}/professor.html`);
  assert.equal(professor.status, 200);
  assert.match(await professor.text(), /Professor Home \| Campus Research/);

  for (const [path, contentType] of [
    ['/professor.css', /text\/css/],
    ['/professor.js', /javascript/],
  ] as const) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', contentType);
  }

  const professorPosts = await fetch(`${base}/professor-posts.html`);
  assert.equal(professorPosts.status, 200);
  assert.match(await professorPosts.text(), /Professor Post Builder \| Campus Research/);

  for (const [path, contentType] of [
    ['/professor-posts.css', /text\/css/],
    ['/professor-posts.js', /javascript/],
  ] as const) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', contentType);
  }

  const professorProfile = await fetch(`${base}/professor-profile.html`);
  assert.equal(professorProfile.status, 200);
  assert.match(await professorProfile.text(), /Professor Profile \| Campus Research/);

  for (const [path, contentType] of [
    ['/professor-profile.css', /text\/css/],
    ['/professor-profile.js', /javascript/],
    ['/assets/professor-profile-menu.svg', /image\/svg\+xml/],
    ['/assets/professor-marlon-mejias.jpeg', /image\/jpeg/],
  ] as const) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', contentType);
  }

  const page = await fetch(`${base}/applicants.html`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /applicant-assets\/applicants-test\.js/);

  for (const [path, contentType] of [
    ['/applicant-assets/applicants-test.js', /javascript/],
    ['/applicant-assets/applicants-test.css', /text\/css/],
    ['/applicant-assets/applicant-test.png', /image\/png/],
  ] as const) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', contentType);
  }

  assert.equal((await fetch(`${base}/applicant-assets/unlisted.txt`)).status, 404);
});
