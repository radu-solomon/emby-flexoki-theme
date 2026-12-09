#!/usr/bin/env node
// Signs in to the Emby web app and saves screenshots of four key screens:
// home, a library, a movie's details page and an actor's page.
// Usage: see README.md in this folder, or run with --help.

const { parseArgs } = require('node:util');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const HELP = `Usage:
  EMBY_PASSWORD=... node screenshots.js --movie "<title>" --actor "<name>" [options]

Required:
  --movie <title>       Movie whose details page to capture
  --actor <name>        Actor whose page to capture
  --password <pw>       Password for the user (or set EMBY_PASSWORD instead)

Options:
  --url <url>           Emby server address (default: http://emby.calypso.home.arpa)
  --user <name>         User to sign in as (default: Movies)
  --library <name>      Library to capture (default: Cartoons)
  --out <dir>           Folder for the PNG files (default: ./screenshots)
  --viewport <WxH>      Browser window size (default: 1920x1080)
  --headed              Show the browser window while it runs
  -h, --help            Show this help`;

function parseOptions() {
  const { values } = parseArgs({
    options: {
      url: { type: 'string', default: 'http://emby.calypso.home.arpa' },
      user: { type: 'string', default: 'Movies' },
      password: { type: 'string' },
      library: { type: 'string', default: 'Cartoons' },
      movie: { type: 'string' },
      actor: { type: 'string' },
      out: { type: 'string', default: 'screenshots' },
      viewport: { type: 'string', default: '1920x1080' },
      headed: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    console.log(HELP);
    process.exit(0);
  }

  values.password ??= process.env.EMBY_PASSWORD;
  const missing = ['movie', 'actor', 'password'].filter((k) => !values[k]);
  if (missing.length) {
    console.error(`Missing: ${missing.map((k) => '--' + k).join(', ')}\n\n${HELP}`);
    process.exit(1);
  }

  const match = /^(\d+)x(\d+)$/.exec(values.viewport);
  if (!match) {
    console.error(`--viewport must look like 1440x900, got "${values.viewport}"`);
    process.exit(1);
  }
  values.viewport = { width: Number(match[1]), height: Number(match[2]) };
  values.url = values.url.replace(/\/+$/, '');
  return values;
}

// Signs in through Emby's REST API and returns a GET helper for the
// signed-in user's items.
async function signInToApi(request, opts) {
  const res = await request.post(`${opts.url}/emby/Users/AuthenticateByName`, {
    headers: {
      'X-Emby-Authorization':
        'Emby Client="Flexoki screenshots", Device="Playwright", DeviceId="flexoki-screenshots", Version="1.0"',
    },
    data: { Username: opts.user, Pw: opts.password },
  });
  if (!res.ok()) throw new Error(`Sign-in as "${opts.user}" failed: HTTP ${res.status()}`);
  const { AccessToken, User } = await res.json();
  return (p) =>
    request.get(`${opts.url}/emby/Users/${User.Id}/${p}`, { headers: { 'X-Emby-Token': AccessToken } });
}

// Looks up an item id through the Emby REST API, preferring an exact
// (case-insensitive) name match over the first search result.
async function findItem(apiGet, type, name) {
  const params = new URLSearchParams({ Recursive: 'true', IncludeItemTypes: type, SearchTerm: name, Limit: '20' });
  const res = await apiGet(`Items?${params}`);
  if (!res.ok()) throw new Error(`Looking up "${name}" failed: HTTP ${res.status()}`);
  const items = (await res.json()).Items ?? [];
  const item = items.find((i) => i.Name.toLowerCase() === name.toLowerCase()) ?? items[0];
  if (!item) throw new Error(`No ${type.toLowerCase()} found matching "${name}"`);
  return item;
}

async function main() {
  const opts = parseOptions();
  const web = `${opts.url}/web/index.html`;

  const browser = await chromium.launch({ headless: !opts.headed });
  const context = await browser.newContext({ viewport: opts.viewport });
  const page = await context.newPage();
  fs.mkdirSync(opts.out, { recursive: true });
  try {

    // Find the movie and actor ids first, through Emby's REST API.
    const apiGet = await signInToApi(context.request, opts);
    const movie = await findItem(apiGet, 'Movie', opts.movie);
    const actor = await findItem(apiGet, 'Person', opts.actor);

    // Sign in to the web app through its own manual login form.
    await page.goto(web);
    const manualLogin = page.locator('.card', { hasText: 'Manual Login' }).locator('.cardContent-button');
    const username = page.getByLabel('Username');
    await manualLogin.or(username).first().waitFor();
    if (await manualLogin.isVisible()) await manualLogin.click();
    await username.fill(opts.user);
    await page.getByLabel('Password').fill(opts.password);
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Users with a profile PIN get asked whether to require it when returning
    // to the app. Answer No, so this browser's setting doesn't change.
    const pinPrompt = page.locator('.dialog', { hasText: 'Profile PIN' }).getByRole('button', { name: 'No', exact: true });
    const atHome = page.locator('.view-home-home:not(.page-hidden)');
    await pinPrompt.or(atHome).first().waitFor();
    if (await pinPrompt.isVisible()) await pinPrompt.click();
    await page.waitForFunction(() => location.hash.startsWith('#!/home'));

    // Emby keeps earlier screens in the page with a page-hidden class, so
    // only look inside the screen that is currently shown.
    const shown = (view) => page.locator(`.view${view}:not(.page-hidden)`);
    const shoot = async (file) => {
      // Move the mouse off the content so no card shows its hover state.
      await page.mouse.move(opts.viewport.width / 2, 1);
      await page.waitForLoadState('networkidle');
      // Emby lazy-loads images, so wait for every image in view to finish.
      await page.waitForFunction(
        () =>
          [...document.querySelectorAll('.view:not(.page-hidden) img')]
            .filter((img) => {
              const r = img.getBoundingClientRect();
              return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
            })
            .every((img) => img.complete),
        null,
        { timeout: 60000 },
      );
      const target = path.join(opts.out, file);
      // Finish fade-in animations so sections are not caught half-faded.
      await page.screenshot({ path: target, animations: 'disabled' });
      console.log(`Saved ${target}`);
    };

    // 1. Home screen.
    const home = shown('.view-home-home');
    await home.locator('.card').filter({ visible: true }).first().waitFor();
    await shoot('1-home.png');

    // 2. Library: open it from the home screen's My Media row.
    await home.locator(`button[title="${opts.library}"][data-action="link"]`).first().click();
    await shown(':not(.view-home-home)').locator('.card').filter({ visible: true }).first().waitFor();
    await shoot('2-library.png');

    // 3. Movie details and 4. actor page: open them by id.
    for (const [item, file] of [[movie, '3-movie.png'], [actor, '4-actor.png']]) {
      await page.goto(`${web}#!/item?id=${item.Id}&serverId=${item.ServerId}`);
      await shown('.view-item-item').getByRole('heading', { level: 1, name: item.Name, exact: true }).waitFor();
      await shoot(file);
    }
  } catch (err) {
    // Save what the browser showed when it failed, to see what went wrong.
    if (page.url() !== 'about:blank') {
      const target = path.join(opts.out, 'error.png');
      await page.screenshot({ path: target }).catch(() => {});
      err.message += `\nPage was at: ${page.url()}\nScreenshot of the failure: ${target}`;
    }
    throw err;
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
