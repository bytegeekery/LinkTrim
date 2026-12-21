# Publishing LinkTrim 1.1.0

## GitHub

Use the project files at the repository root so the relative documentation and screenshot paths work. A suitable repository name is LinkTrim. Set its website to https://www.bytegeekery.com/ and its description to “Remove common tracking parameters before sharing links. A local Chrome and Firefox extension by byteGeekery.”

Build with Python 3 using `python3 build.py`. Create release `v1.1.0`, use the copy in Release-notes.md and verify that the ZIPs under downloads/ match the build output in dist/. The Firefox ZIP is for development and submission. Keep that distinction visible in the release. No license is assigned automatically. Choose one before promoting the code as open source.

## Firefox Add-ons

Sign in at https://addons.mozilla.org/developers/addon/submit/distribution and choose on-site distribution. Submit LinkTrim-firefox-1.1.0.zip unchanged. Use Firefox-listing.txt, PRIVACY.md and both screenshots in docs/. Select Firefox for desktop and Firefox for Android if prompted. The same ZIP declares both targets. Test on an Android device before announcing mobile availability. The add-on declares no data collection. Complete the publisher and license information, review and submit. Mozilla controls approval, signing and the public listing URL.

## Blogger

Use the page title “LinkTrim – Remove Tracking Parameters from URLs”. The suggested search description is “Clean links before sharing. LinkTrim removes common tracking tags in Chrome and Firefox while keeping search terms, timestamps and page sections.”

Copy Blogger-LinkTrim.html in Blogger's HTML view. The existing theme supplies your navigation. The three settings at the start of the final script are URLs in double quotes. Set repository to the full project URL, chromeDownload to the versioned Chrome ZIP URL and firefoxListing to the approved Mozilla listing URL. Leave unpublished URLs empty. Disabled buttons say “coming soon” and the source link stays hidden until configured. Preview the page with your theme and switch between browsers before publishing.
