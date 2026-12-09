# Emby screenshots

`screenshots.js` signs in to the Emby web app with Playwright and saves four
screenshots, so the theme can be checked on the same screens every time:

| File | Screen |
| --- | --- |
| `1-home.png` | Home screen |
| `2-library.png` | A library (opened from the home screen's My Media row) |
| `3-movie.png` | A movie's details page |
| `4-actor.png` | An actor's page |

## Setup

Needs Node.js 18 or newer. Run once in this folder:

```sh
npm install
npx playwright install chromium
```

## Usage

Pass the password through the `EMBY_PASSWORD` environment variable so it
doesn't end up in your shell history. Never commit it.

```sh
EMBY_PASSWORD='...' node screenshots.js --movie "Blade Runner" --actor "Harrison Ford"
```

On Windows PowerShell:

```powershell
$env:EMBY_PASSWORD = '...'; node screenshots.js --movie "Blade Runner" --actor "Harrison Ford"
```

Options:

| Option | Default | |
| --- | --- | --- |
| `--movie <title>` | required | Movie whose details page to capture |
| `--actor <name>` | required | Actor whose page to capture |
| `--password <pw>` | `EMBY_PASSWORD` | Password, if not set in the environment |
| `--url <url>` | `http://emby.calypso.home.arpa` | Emby server address |
| `--user <name>` | `Movies` | User to sign in as |
| `--library <name>` | `Cartoons` | Library to capture; must be on the home screen's My Media row |
| `--out <dir>` | `./screenshots` | Folder for the PNG files (overwritten each run) |
| `--viewport <WxH>` | `1920x1080` | Browser window size |
| `--headed` | off | Show the browser window while it runs |

Movie and actor names are looked up with Emby's search, so case doesn't matter.
An exact name match wins; otherwise the first search result is used.

The screenshots show whatever Custom CSS is saved on the server. To compare
light and dark mode or accents, change the CSS in Emby and run the script again
with a different `--out` folder.
