#!/usr/bin/env node
// Builds the CV PDFs from cv.json, one per language. Usage: node cv/build.mjs
// Needs Node 22+ and a Chromium-based browser. Set CHROME_PATH if yours isn't found.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LANGUAGES, render } from './template.mjs';

const TIMEOUT = 30_000;
const here = dirname(fileURLToPath(import.meta.url));
const outputFor = (lang) => join(here, '..', 'documents', `alessio_bianchetti_cv_${lang}.pdf`);

function findBrowser() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const macPaths = ['Google Chrome', 'Chromium', 'Brave Browser', 'Microsoft Edge'].flatMap((name) =>
    ['/Applications', join(homedir(), 'Applications')].map((dir) => join(dir, `${name}.app/Contents/MacOS/${name}`)));
  const linuxPaths = ['google-chrome', 'chromium', 'chromium-browser', 'brave-browser', 'microsoft-edge']
    .map((name) => `/usr/bin/${name}`);
  const windowsPaths = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)']].filter(Boolean).flatMap((dir) =>
    ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'].map((exe) => join(dir, exe)));
  const found = [...macPaths, ...linuxPaths, ...windowsPaths].find((path) => existsSync(path));
  if (!found) throw new Error('No Chromium-based browser found. Set CHROME_PATH to its executable.');
  return found;
}

// Prints over the DevTools protocol: the simpler --print-to-pdf flag never finishes in Brave.
async function connect(browser) {
  const address = await new Promise((resolve, reject) => {
    let log = '';
    browser.on('error', reject);
    browser.on('exit', () => reject(new Error(`The browser closed early.\n${log}`)));
    browser.stderr.on('data', (chunk) => {
      log += chunk;
      const match = /listening on (ws:\/\/\S+)\s/.exec(log);
      if (match) resolve(match[1]);
    });
  });
  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error('Could not connect to the browser.'));
  });

  let lastId = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (!pending.has(id)) return;
    const { resolve, reject } = pending.get(id);
    pending.delete(id);
    if (error) reject(new Error(error.message));
    else resolve(result);
  };
  return (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    pending.set(++lastId, { resolve, reject });
    socket.send(JSON.stringify({ id: lastId, method, params, sessionId }));
  });
}

async function printPdf(send, url) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.navigate', { url }, sessionId);
  // wait for the page, then make sure that the photo and fonts really loaded
  const { result, exceptionDetails } = await send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      while (document.readyState !== 'complete') await new Promise((r) => setTimeout(r, 20));
      await document.fonts.ready;
      return [
        ...[...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
        ...[...document.fonts].filter((f) => f.status !== 'loaded').map((f) => 'font ' + f.family),
        ...(document.fonts.size ? [] : ['style.css']),
      ];
    })()`,
  }, sessionId);
  if (exceptionDetails) throw new Error(exceptionDetails.text);
  if (result.value.length) throw new Error(`Could not load: ${result.value.join(', ')}`);

  const { data } = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true }, sessionId);
  return Buffer.from(data, 'base64');
}

const temp = mkdtempSync(join(tmpdir(), 'cv-'));
let browser;
let timer;
try {
  const cv = JSON.parse(readFileSync(join(here, 'cv.json'), 'utf8'));
  const pages = LANGUAGES.map((lang) => {
    const file = join(temp, `cv_${lang}.html`);
    // <base> makes the photo, stylesheet and fonts load from this folder
    writeFileSync(file, render(cv, lang).replace('<head>', `<head>\n<base href="${pathToFileURL(here)}/">`));
    return { lang, url: pathToFileURL(file).href };
  });

  browser = spawn(findBrowser(), [
    '--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
    `--user-data-dir=${join(temp, 'profile')}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const work = (async () => {
    const send = await connect(browser);
    return Promise.all(pages.map(async ({ lang, url }) => ({ lang, pdf: await printPdf(send, url) })));
  })();
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('The browser took too long.')), TIMEOUT);
  });

  // write only once every language has printed, so the PDFs never get out of step
  for (const { lang, pdf } of await Promise.race([work, timeout])) {
    writeFileSync(outputFor(lang), pdf);
    const count = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
    console.log(`${relative(process.cwd(), outputFor(lang))}: ${count} page(s), ${Math.round(pdf.length / 1024)} KB`);
  }
} catch (error) {
  console.error(`CV not built: ${error.message}`);
  process.exitCode = 1;
} finally {
  clearTimeout(timer);
  if (browser?.pid && browser.exitCode === null) {
    const closed = new Promise((resolve) => browser.once('exit', resolve));
    browser.kill();
    await closed;
  }
  rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit();
