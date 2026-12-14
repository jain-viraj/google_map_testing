import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { setTimeout as pause } from 'node:timers/promises';
import assert from 'node:assert/strict';

const origin = 'Siddaganga Institute of Technology, Tumakuru';
const destination = 'Tumakuru Railway Station';
const query = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const directions = (to = destination) => 'https://www.google.com/maps/dir/?' +
  new URLSearchParams({ api: '1', origin, destination: to, travelmode: 'driving' });
const college = /^Siddaganga Institute of Technology/i;
const driving = /^Driving .* via /;
const headed = process.argv.includes('--headed');
const caseNames = {
  TC01: 'Find the institute in Tumakuru',
  TC02: 'Search for an invalid location',
  TC03: 'Search with a misspelling',
  TC04: 'Calculate a driving route',
  TC05: 'Use identical start and destination',
  TC06: 'Show alternate routes',
  TC07: 'Select an alternate route',
  TC11: 'Search on a slow network',
};
const results = [];
const timings = { search: [], route: [], alternates: [], slowSearch: [] };
let exitCode = 0;

async function run(channel) {
  console.log('Launching ' + channel + (headed ? ' (visible)' : ' (headless)'));
  const browser = await chromium.launch({ channel, headless: !headed });
  try {
    const context = await browser.newContext({ locale: 'en-IN' });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);

    async function open(url) {
      await page.goto(url, { waitUntil: 'commit', timeout: 30000 });
      // First-run screens can interrupt the first navigation in a fresh profile.
      while (true) {
        const prompt = page.getByRole('button', { name: /^(Reject all|Maybe later)$/i }).first();
        try {
          await prompt.click({ timeout: 1200 });
        } catch (error) {
          if (error.name !== 'TimeoutError') throw error;
          break;
        }
      }
    }

    const match = page.getByRole('heading', { name: college })
      .or(page.getByRole('link', { name: college })).first();
    const selected = page.getByRole('link', { name: driving }).first();
    const alternate = page.getByRole('button', { name: driving }).first();
    const ready = locator => locator.waitFor({ state: 'visible' });
    const elapsed = start => (performance.now() - start) / 1000;
    async function routeName(locator) {
      const snapshot = await locator.ariaSnapshot();
      const name = snapshot.match(/^\s*- (?:link|button) "(Driving [^"]+)"/m)?.[1];
      assert.ok(name, 'No accessible name on the driving route.');
      return name;
    }

    async function check(id, action) {
      const label = caseNames[id] ? id + ' ' + caseNames[id] : id;
      console.log(channel + ' | ' + label + ' | Running');
      try {
        const detail = await action();
        results.push({ channel, id, status: 'Pass', detail });
        console.log(channel + ' | ' + id + ' | Pass');
        return true;
      } catch (error) {
        results.push({ channel, id, status: 'Fail', detail: error.message });
        console.log(channel + ' | ' + id + ' | Fail | ' + error.message.split('\n')[0]);
        exitCode = 1;
        return false;
      } finally {
        if (headed && caseNames[id]) await pause(2000);
      }
    }

    await check('TC01', async () => {
      await open(query(origin));
      await ready(match);
      if (!(await page.getByRole('heading', { name: college }).first().isVisible())) {
        const campus = page.getByRole('link', { name: college })
          .and(page.locator('a[href*="0x3bb02d602a58e7d5:0x7c7d2d3246ac6958"]'));
        await campus.first().click();
      }
      await ready(page.getByRole('heading', { name: college }).first());
      return await page.getByText(/NH 206.*Tumakuru/i).first().innerText();
    });
    await check('TC02', async () => {
      await open(query('zzqvxx-location-98765'));
      return await page.getByText(/can't find|cannot find|no results/i).first().innerText();
    });
    await check('TC03', async () => {
      await open(query('Siddaganga Insttute of Technology'));
      return await match.innerText();
    });
    await check('TC04', async () => {
      await open(directions());
      const label = await routeName(selected);
      assert.match(label, /\d+(?:[.,]\d+)?\s*(?:km|mi|m)\b/i);
      assert.match(label, /\d+\s*(?:min|hr)/i);
      return label;
    });
    await check('TC05', async () => {
      await open(directions(origin));
      const message = page.getByText(/could not calculate driving directions|origin and destination are the same|^0 m$/i).first();
      return await message.innerText();
    });
    await check('TC06', async () => {
      await open(directions());
      return await routeName(alternate);
    });
    await check('TC07', async () => {
      await open(directions());
      const label = await routeName(alternate);
      await alternate.click();
      const escaped = label.replace(/[.*+?^$${}()|[\]\\]/g, '\\$&');
      await ready(page.getByRole('link', { name: new RegExp('^' + escaped, 'i') }));
      return label;
    });

    if (channel === 'chrome') {
      // Use the same warm session and start timing at URL submission.
      for (let trial = 0; trial < 3; trial++) {
        await check('Search timing ' + (trial + 1), async () => {
          const start = performance.now();
          await page.goto(query(origin), { waitUntil: 'commit', timeout: 30000 });
          await ready(match);
          timings.search.push(elapsed(start));
        });
        await check('Route timing ' + (trial + 1), async () => {
          const start = performance.now();
          await page.goto(directions(), { waitUntil: 'commit', timeout: 30000 });
          await ready(selected);
          timings.route.push(elapsed(start));
          await ready(alternate);
          timings.alternates.push(elapsed(start));
        });
      }
      await check('TC11', async () => {
        const session = await context.newCDPSession(page);
        await session.send('Network.enable');
        await session.send('Network.setCacheDisabled', { cacheDisabled: true });
        await session.send('Network.emulateNetworkConditions', {
          offline: false, latency: 400, downloadThroughput: 50000, uploadThroughput: 20000
        });
        for (let trial = 0; trial < 3; trial++) {
          const start = performance.now();
          await page.goto(query(origin), { waitUntil: 'commit', timeout: 60000 });
          await match.waitFor({ state: 'visible', timeout: 60000 });
          timings.slowSearch.push(elapsed(start));
        }
        return 'Search returned a matching result in all three throttled trials.';
      });
    }
  } finally {
    await browser.close();
  }
}

for (const channel of process.argv.includes('--chrome-only') ? ['chrome'] : ['chrome', 'msedge']) {
  try {
    await run(channel);
  } catch (error) {
    results.push({ channel, status: 'Blocked', detail: error.message });
    console.log(channel + ' | Blocked | ' + error.message.split('\n')[0]);
    exitCode = 1;
  }
}

const compatibility = ['chrome', 'msedge'].map(channel => {
  const core = ['TC01', 'TC04', 'TC06', 'TC07'].map(id =>
    results.find(row => row.channel === channel && row.id === id)?.status);
  const status = core.includes('Fail') ? 'Fail' : core.every(value => value === 'Pass') ? 'Pass' : 'Pending';
  return { channel, id: 'TC12', status };
});
const performanceResults = Object.fromEntries(Object.entries(timings).map(([name, values]) => [
  name, { trials: values, average: values.length === 3 ? values.reduce((a, b) => a + b, 0) / 3 : null }
]));
await mkdir('runs', { recursive: true });
await writeFile('runs/latest.json', JSON.stringify({ results, compatibility, performance: performanceResults }, null, 2));
console.table([...results, ...compatibility].map(({ channel, id, status }) => ({ channel, id, status })));
console.log('Results saved to runs/latest.json');
process.exitCode = exitCode;
