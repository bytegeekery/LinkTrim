<div align="center">
  <img src="extension/icons/128.png" alt="LinkTrim logo" width="80">
  <h1>LinkTrim</h1>
  <p>Remove tracking parameters from links before you share them.</p>
  <p>Made by <a href="https://www.bytegeekery.com/"><b>byteGeekery</b></a> · Chrome desktop · Firefox desktop and Android · Version 1.1.0</p>
  <p><a href="https://raw.githubusercontent.com/bytegeekery/LinkTrim/refs/tags/v1.1.0/downloads/LinkTrim-chrome-1.1.0.zip"><b>Download Chrome ZIP</b></a> · <a href="#install">Installation guide</a> · <a href="docs/how-to-use.md">How to use LinkTrim</a> · <a href="PRIVACY.md">Privacy</a></p>
  <img width="43%" src="docs/light.png" alt="LinkTrim showing three selected tracking parameters and the cleaned link in light mode">
  <img width="43%" src="docs/linktrim-dark-tools.png" alt="LinkTrim in dark mode showing https://www.bytegeekery.com/tools.html after removing tracking parameters">
</div>

## Try it

Open LinkTrim from the desktop toolbar or Firefox’s Extensions menu on Android. It shows the current web address when available. You can also paste a different link into **Original link**.

Try this example in the popup.

```text
https://example.org/search?q=keyboards&utm_source=newsletter&fbclid=demo#results
```

Leave both boxes checked and press **Copy clean link**. Paste the result into a text editor.

```text
https://example.org/search?q=keyboards#results
```

The search term and section link stay intact. The open tab stays where it was.

## Install

### Google Chrome on desktop

1. Download [**LinkTrim-chrome-1.1.0.zip**](https://raw.githubusercontent.com/bytegeekery/LinkTrim/refs/tags/v1.1.0/downloads/LinkTrim-chrome-1.1.0.zip), or use the `extension` folder of this repository.
2. Extract the ZIP to a permanent folder. The folder you select should contain `manifest.json` directly.
3. Go to `chrome://extensions`, turn on **Developer mode** and click **Load unpacked**.
4. Choose the extracted folder. Open the extensions menu and pin **LinkTrim**.

Only load an unpacked extension from a source you trust. Managed browsers may restrict unpacked extensions. To update, replace the files in the same folder and click **Reload** on the extension card. This build has no automatic updater.

### Firefox for Android

This build targets Firefox 142 or later on Android. For installation on a phone, wait for the signed listing on Firefox Add-ons. The ZIP below is for Mozilla submission and developer testing.

Once installed, open a web page and choose **Menu → Extensions → LinkTrim**. If the page address is unavailable, paste the link into **Original link**. Review the selected parameters and tap **Copy clean link**. If clipboard access is blocked, press and hold the preview and use the system Copy action.

[Preview the Android layout](docs/android-layout.png) · Tested at simulated touch widths from 320 to 800 CSS pixels. Physical Android device testing is still pending.

### Firefox on desktop

Use Firefox 142 or newer. For a permanent installation, use the signed release once available on Firefox Add-ons. The Firefox ZIP is for review and temporary testing.

1. Extract [**LinkTrim-firefox-1.1.0.zip**](https://raw.githubusercontent.com/bytegeekery/LinkTrim/refs/tags/v1.1.0/downloads/LinkTrim-firefox-1.1.0.zip) for temporary testing.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and select the extracted `manifest.json`.
4. Find LinkTrim in the extensions menu. Firefox removes a temporary installation on restart.

[Verify the browser downloads with SHA-256 checksums](downloads/SHA256SUMS.txt).

## What it changes

- Suggests removing UTM campaign parameters, common ad click IDs and some newsletter identifiers.
- Treats `si` as a sharing parameter only on supported YouTube and Spotify domains, and `igsh` only on Instagram.
- Keeps other query fields in their original order and encoding. Preserves ordinary URL fragments and duplicate values.
- Lets you uncheck individual names or keep all. One checkbox controls all occurrences of that name.
- Leaves links containing recognized signatures or sign-in parameters unchanged and displays a warning. Rejects URLs with an embedded username or password.

LinkTrim works on HTTP and HTTPS links. It cannot identify every private value or tracker. It does not inspect redirects, cookies or page content. Review links before sharing, especially invitations, password resets and private documents.

## Permissions and privacy

**activeTab** allows access to the current tab's URL when you invoke LinkTrim. There is no browsing history permission, background worker, content script, analytics or server-side processing. Only the theme preference is saved by the extension. See [Privacy](PRIVACY.md).

## Build and test

The extension uses plain JavaScript modules, HTML, CSS and packaged icons. There are no runtime dependencies, bundles or remote scripts. Use Python 3.9+ to build and Node.js 20+ to run the tests.

```sh
node --test tests/clean.test.mjs
python3 build.py
```

For the optional mobile layout tests, install Python Playwright and its Firefox browser, then run `python3 tests/mobile.py` after building. These tests simulate the platform, active tab and clipboard in desktop Firefox.

On Windows, `py build.py` also works. The build writes two archives under `dist/`. Firefox adds the browser settings in `firefox.json`. The implementation and list of matched keys are in [clean.mjs](extension/clean.mjs).

## Support

Use this repository's Issues tab with a made-up example address. Never post private links or tokens. You can also contact [byteGeekery](mailto:contact@bytegeekery.com).
