import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import encodeQR from '@paulmillr/qr';
import { chromium } from 'playwright';
import { signedOut } from '../signed-out.generated.ts';

const origin = 'https://pi.example.test:8443';
const route = '/_pi-roam/sign-in/link/';
const link = `${origin}${route}#00000000-0000-0000-0000-000000000000.${'x'.repeat(22)}`;
let browser;
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
});
after(async () => {
  await browser?.close();
});

async function open(t, code = link, mode = 'ok') {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.route('**/*', r =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><main class="pi-roam-signed-out"><h1>Signed out</h1></main>',
    }),
  );
  await page.addInitScript(
    ({ modules, mode }) => {
      window.requests = 0;
      Object.defineProperty(navigator, 'mediaDevices', {
        value: {
          async getUserMedia(constraints) {
            window.requests++;
            if (constraints.audio !== false || mode === 'deny') throw new Error('Denied');
            if (mode === 'wait')
              await new Promise(resolve => {
                window.allow = resolve;
              });
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'black';
            const stream = canvas.captureStream(10);
            window.track = stream.getVideoTracks()[0];
            const draw = () => {
              if (mode === 'blank') return;
              modules.forEach((row, y) => {
                row.forEach((on, x) => {
                  if (on) ctx.fillRect(400 + (x - row.length / 2) * 6, 300 + (y - row.length / 2) * 6, 6, 6);
                });
              });
            };
            const drawing = setInterval(() => {
              if (window.track.readyState === 'ended') clearInterval(drawing);
              else draw();
            }, 100);
            return stream;
          },
        },
      });
    },
    { modules: encodeQR(code, 'raw', { border: 4, scale: 1 }), mode },
  );
  await page.addInitScript({ content: signedOut });
  await page.goto(origin);
  await page.getByText('Scan QR code').waitFor();
  assert.equal(await page.evaluate(() => window.requests), 0);
  return page;
}

test('decodes a video frame, stops the camera and requires a separate confirmation', async t => {
  const page = await open(t);
  await page.getByText('Scan QR code').tap();
  await page.getByRole('status').waitFor();
  assert.equal(page.url(), `${origin}/`);
  assert.equal(await page.evaluate(() => window.track.readyState), 'ended');
  assert(!(await page.locator('body').textContent()).includes('#'));
  await page.getByText('Sign in', { exact: true }).tap();
  await page.waitForURL(link);
});

test('foreign QR code cannot navigate', async t => {
  const page = await open(t, link.replace('pi.example', 'other.example'));
  await page.getByText('Scan QR code').tap();
  await page.getByRole('alert').waitFor();
  assert.equal(page.url(), `${origin}/`);
  assert.equal(await page.evaluate(() => window.track.readyState), 'ended');
});

test('late camera permission after cancel immediately releases the stream', async t => {
  const page = await open(t, link, 'wait');
  await page.getByText('Scan QR code').tap();
  await page.getByText('Cancel').tap();
  await page.evaluate(() => window.allow());
  await page.waitForFunction(() => window.track?.readyState === 'ended');
  assert.equal(await page.locator('video').count(), 0);
});

test('camera denial keeps paste usable; only exact same-origin device links pass', async t => {
  const page = await open(t, link, 'deny');
  await page.getByText('Scan QR code').tap();
  await page.getByRole('alert').waitFor();
  await page.getByText('Paste sign-in link').tap();
  const input = page.getByLabel('One-time device link');
  for (const bad of [
    link.replace('8443', '443'),
    link.replace('https:', 'http:'),
    link.replace('pi.example', 'user@pi.example'),
    link.replace('link/', 'invite/'),
    link.replace('#', '#%23'),
    link.replace('#', '#.'),
    link.replace('link/', 'owner/'),
    link.replace('#', '?next=#'),
    link.slice(0, -1),
    'javascript:alert(1)',
    `${link}/extra`,
  ]) {
    await input.fill(bad);
    await input.press('Enter');
    await page.getByRole('alert').waitFor();
    assert.equal(await input.inputValue(), '');
    assert.equal(page.url(), `${origin}/`);
  }
  await input.fill(` ${link} `);
  await input.press('Enter');
  await page.waitForURL(link);
});

test('cancel after decoding discards confirmation without navigating', async t => {
  const page = await open(t);
  await page.getByText('Scan QR code').tap();
  await page.getByRole('status').waitFor();
  await page.getByText('Cancel').tap();
  await page.getByText('Scan QR code').waitFor();
  assert.equal(await page.getByRole('status').count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Sign in', exact: true }).count(), 0);
  assert.equal(page.url(), `${origin}/`);
});

for (const reason of ['cancel', 'background', 'pagehide', 'timeout']) {
  test(`active camera stops on ${reason} and paste remains available`, async t => {
    const page = await open(t, link, 'blank');
    if (reason === 'timeout') await page.clock.install();
    await page.getByText('Scan QR code').tap();
    await page.waitForFunction(() => window.track?.readyState === 'live');
    switch (reason) {
      case 'cancel':
        await page.getByText('Cancel').tap();
        break;
      case 'background':
        await page.evaluate(() => {
          Object.defineProperty(document, 'hidden', { value: true });
          document.dispatchEvent(new Event('visibilitychange'));
        });
        break;
      case 'pagehide':
        await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
        break;
      case 'timeout':
        await page.clock.fastForward(60000);
        await page.getByText(/Scan timed out/).waitFor();
        break;
    }
    await page.getByText('Paste sign-in link').waitFor();
    assert.equal(await page.evaluate(() => window.track.readyState), 'ended');
    assert.equal(await page.locator('video').count(), 0);
    assert.equal(page.url(), `${origin}/`);
  });
}

test('malformed same-origin QR code is rejected without echoing its contents', async t => {
  const page = await open(t, `${link}#invalid-secret`);
  await page.getByText('Scan QR code').tap();
  await page.getByRole('alert').waitFor();
  assert.equal(await page.evaluate(() => window.track.readyState), 'ended');
  assert.doesNotMatch(await page.locator('body').textContent(), /invalid-secret/);
  assert.equal(page.url(), `${origin}/`);
});
