// Keep the original spelling and encoding of every retained part of a URL.
const known = new Set([
  'gclid', 'dclid', 'gclsrc', 'gbraid', 'wbraid', 'gad_source', 'gad_campaignid',
  'fbclid', 'msclkid', 'ttclid', 'twclid', 'yclid', 'li_fat_id', 'srsltid',
  'mc_cid', 'mc_eid', 'mkt_tok', '_hsenc', '_hsmi', '__hssc', '__hstc',
  '__hsfp', 'vero_id', 'oly_anon_id', 'oly_enc_id', 'igshid', 'epik'
]);
const sensitive = /^(?:sig|signature|hmac|access_token|id_token|refresh_token|token|authorization|auth|authkey|oauth_signature|key-pair-id|policy|awsaccesskeyid|googleaccessid|x-amz-.+|x-goog-.+|x-ms-signature|code|samlresponse|samlrequest)$/;

function queryName(part) {
  const key = part.split('=', 1)[0];
  try { return decodeURIComponent(key.replaceAll('+', ' ')).toLowerCase(); }
  catch { return key.toLowerCase(); }
}
function tracker(key, host) {
  if (known.has(key) || /^utm_[a-z0-9_-]+$/.test(key)) return true;
  if (key === 'si') return /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|open\.spotify\.com)$/.test(host);
  return key === 'igsh' && /(^|\.)instagram\.com$/.test(host);
}

export function analyze(input) {
  const url = input.trim();
  if (!url) return {error:'Paste a web link to get started.'};
  if (url.length > 32768) return {error:'This link exceeds the 32,768 character limit.'};
  const invalid = {error:'Enter one complete link starting with https:// or http://.'};
  if (!/^https?:\/\/[^/\\?#\s]/i.test(url) || /[\s\\\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(url)) return invalid;
  let parsed;
  try { parsed = new URL(url); } catch { return invalid; }
  if (parsed.username || parsed.password) return {error:'Links with embedded credentials are blocked.'};
  const hash = url.indexOf('#');
  const base = hash < 0 ? url : url.slice(0,hash);
  const fragment = url.slice(base.length);
  const q = base.indexOf('?');
  const parts = q < 0 ? [] : base.slice(q+1).split('&');
  const keys = parts.map(queryName);
  const protectedLink = keys.some(k => sensitive.test(k)) ||
    /(?:^#|[?&])(?:access_token|id_token|token|code)=/i.test(fragment);
  const names = protectedLink ? [] : [...new Set(keys.filter(k => tracker(k,parsed.hostname)))];
  const prefix = q < 0 ? base : base.slice(0,q);
  function preview(selected) {
    const remove = new Set(names.filter(name => selected.has(name)));
    const kept = parts.filter((part,i) => !remove.has(keys[i]));
    const count = parts.length - kept.length;
    const output = count ? prefix + (kept.length ? '?' + kept.join('&') : '') + fragment : url;
    return {output, count};
  }
  return {url, protectedLink, names, preview};
}
