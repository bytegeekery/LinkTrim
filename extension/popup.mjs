import {analyze} from './clean.mjs';

const byId = id => document.getElementById(id);
const source = byId('source');
const output = byId('output');
const copy = byId('copy');
const tags = byId('tags');
const theme = byId('theme');
const api = globalThis.browser || globalThis.chrome;
let android = /Android/i.test(navigator.userAgent);
document.documentElement.classList.toggle('android', android);
let current = '', edited = false, analysis, selected, timer, copyLabel, revision = 0;

function setTheme(mode) {
  const name = ['auto','light','dark'].includes(mode) ? mode : 'auto';
  document.documentElement.dataset.theme = name;
  theme.querySelector('span').textContent = name[0].toUpperCase() + name.slice(1);
  theme.setAttribute('aria-label','Color theme, ' + name + '. Change theme');
}
try { setTheme(localStorage.getItem('theme')); } catch { setTheme('auto'); }
theme.onclick = () => {
  const next = {auto:'light', light:'dark', dark:'auto'}[document.documentElement.dataset.theme];
  setTheme(next);
  try { localStorage.setItem('theme',next); } catch { /* Private browsing may restrict storage. */ }
};

function status(text) {
  byId('announce').textContent = text;
}
function resetCopy() {
  clearTimeout(timer);
  copy.classList.remove('success');
  copy.querySelector('span').textContent = copyLabel;
}
function resizePreview() {
  if (output.hidden) return;
  output.style.height = '1px';
  output.style.height = Math.max(19,output.scrollHeight) + 'px';
}
window.addEventListener('resize',() => { if (android) resizePreview(); });

function update() {
  revision++;
  const {error, protectedLink, names} = analysis;
  const {output:link, count} = error ? {output:'',count:0} : analysis.preview(selected);
  const heading = error ? 'Web link needed' : protectedLink ? 'Check before sharing' :
    count ? 'Clean link' : names.length ? 'Original link kept' : 'No known trackers found';
  const detail = error || (protectedLink ? 'This link may grant access or contain a signature. It was left unchanged.' : '');
  byId('label').textContent = heading;
  byId('count').textContent = count ? count + ' removed' : '';
  byId('result').classList.toggle('neutral',!!(error || protectedLink));
  byId('note').hidden = !detail;
  byId('note').textContent = detail;
  output.hidden = !!error;
  output.value = link;
  if (!error) {
    resizePreview();
    output.scrollTop = 0;
  }
  byId('toggle').textContent = selected.size ? 'Keep all' : 'Remove all';
  copyLabel = count ? 'Copy clean link' : protectedLink ? 'Copy unchanged link' : 'Copy link';
  copy.disabled = !!error;
  resetCopy();
  status(detail || heading + (count ? ', ' + count + ' removed' : ''));
}
function refresh() {
  analysis = analyze(source.value);
  byId('tab').hidden = !current || current === source.value;
  byId('clear').hidden = !source.value;
  const names = analysis.names || [];
  selected = new Set(names);
  byId('options').hidden = !names.length;
  tags.replaceChildren();
  for (const key of names) {
    const label = document.createElement('label');
    label.className = 'tag';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = key;
    checkbox.checked = true;
    checkbox.onchange = () => {
      if (checkbox.checked) selected.add(key);
      else selected.delete(key);
      update();
    };
    label.append(checkbox,document.createTextNode(key));
    tags.append(label);
  }
  update();
}
byId('toggle').onclick = () => {
  const remove = !selected.size;
  selected = new Set(remove ? analysis.names : []);
  tags.querySelectorAll('input').forEach(box => { box.checked = remove; });
  update();
};
source.oninput = () => { edited = true; refresh(); };
byId('clear').onclick = () => {
  edited = true;
  source.value = '';
  refresh();
  source.focus();
};
byId('tab').onclick = () => {
  source.value = current;
  edited = true;
  refresh();
};
copy.onclick = async () => {
  const last = revision;
  try {
    await navigator.clipboard.writeText(output.value);
    if (last !== revision) return;
    resetCopy();
    copy.classList.add('success');
    copy.querySelector('span').textContent = 'Copied!';
    status('Copied to clipboard');
    timer = setTimeout(resetCopy,1800);
  } catch {
    if (last !== revision) return;
    output.focus();
    output.select();
    const message = android ? 'Press and hold the preview to copy' : 'Copy blocked. Use Ctrl+C or ⌘C.';
    copy.querySelector('span').textContent = message;
    status(message);
  }
};
async function start() {
  // A phone in desktop site mode may omit Android from the user agent.
  try {
    const platform = await api?.runtime?.getPlatformInfo?.();
    if (platform?.os === 'android') {
      android = true;
      document.documentElement.classList.add('android');
      resizePreview();
    }
  } catch { /* Keep the user-agent fallback. */ }
  try {
    const [tab] = await api.tabs.query({active:true,currentWindow:true});
    if (tab?.url && /^https?:\/\//i.test(tab.url)) current = tab.url;
  } catch { /* Paste mode is available on restricted browser pages. */ }
  if (!edited) {
    source.value = current;
    refresh();
    if (!current && !android) source.focus();
  } else {
    byId('tab').hidden = !current || current === source.value;
  }
}
start();
