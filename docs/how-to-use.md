# How to remove tracking parameters from links with LinkTrim

By [byteGeekery](https://www.bytegeekery.com/)

You find a keyboard in an email and want to send a friend the search results. The address contains your search, a newsletter label and a click ID. Deleting everything after the question mark would also erase your search. LinkTrim lets you choose which parts to leave out.

## 1. Open or paste a link

[Install LinkTrim](../README.md#install) and visit the page you want to share. On desktop, select the chain icon in your toolbar. On Firefox for Android, open the browser menu and choose **Extensions → LinkTrim**. LinkTrim reads the web address when your browser permits it.

If the link came from a message, use **Clear**, then paste it into **Original link**. You can clean the address without visiting it. **Use current tab** brings back the active address if one was available.

<img src="light.png" width="360" alt="The LinkTrim popup showing a URL with three campaign parameters selected for removal">

## 2. Choose what to remove

A checked box means that parameter will be removed from the copy. Uncheck a name to keep it. For a comparison, select **Keep all** and then **Remove all**. Only recognized parameters are affected.

Consider this example.

```text
https://example.org/search?q=keyboards&utm_source=mail&fbclid=demo#results
```

| Part | What it does | LinkTrim's default |
| --- | --- | --- |
| q=keyboards | Specifies the search | Keep |
| utm_source=mail | Labels the traffic source | Remove |
| fbclid=demo | Represents an ad or social click ID | Remove |
| #results | Jumps to a section | Keep |

## 3. Check the preview and copy

The preview should read `https://example.org/search?q=keyboards#results`. Select **Copy clean link** and paste it into a message or note. Your browser stays on the original page. If the browser blocks copying on Android, press and hold the preview and choose **Copy**. On desktop, use Ctrl+C or Command+C on the selected preview.

## When should you keep the original?

Treat sign-in links, private share links and password resets as sensitive. LinkTrim recognizes common signature and access fields and leaves those links unchanged. Some sites use custom parameters. Even a short link may contain a private identifier. A clean preview does not establish that a destination is trustworthy or anonymous.

If a cleaned link loses a setting, uncheck the corresponding parameter and copy again. Never send a private link to someone who should not have access.

## Change the theme

Select **Auto** in the popup to cycle through light, dark and automatic appearance. Only this preference is saved. Read the [privacy policy](../PRIVACY.md) for details.
