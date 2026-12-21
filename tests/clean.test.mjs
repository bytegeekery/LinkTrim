import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from '../extension/clean.mjs';

function clean(input) {
  const info = analyze(input);
  assert.ok(!info.error, info.error);
  return info.preview(new Set(info.names)).output;
}

const host = 'https://example.org';
const cases = [
  [host, host],
  [host+'?utm_source=test',host],
  [host+'?utm_source=x&x=%2F%7e%20+&utm_campaign=hey#frag',host+'?x=%2F%7e%20+#frag'],
  [host+'?UTM_Medium=social&%66bclid=s&t=45&gclid=z',host+'?t=45'],
  [host+'?a=1&fbclid=t&a=2&b=&c',host+'?a=1&a=2&b=&c'],
  [host+'?tag=x&ref=y&source=z&id=q&si=test&igsh=test',host+'?tag=x&ref=y&source=z&id=q&si=test&igsh=test'],
  ['https://www.youtube.com/watch?v=z&si=123&t=7#t=42','https://www.youtube.com/watch?v=z&t=7#t=42'],
  ['https://youtu.be/id?si=42','https://youtu.be/id'],
  ['https://notyoutube.com/?si=42','https://notyoutube.com/?si=42'],
  ['https://open.spotify.com/track/abc?si=4','https://open.spotify.com/track/abc'],
  ['https://www.instagram.com/reel/ABC/?igsh=42','https://www.instagram.com/reel/ABC/'],
  [host+'/#/page?utm_source=inside',host+'/#/page?utm_source=inside'],
  [host+'?dest=https%3A%2F%2Fx.com%3Futm_source%3Dz&mc_eid=q',host+'?dest=https%3A%2F%2Fx.com%3Futm_source%3Dz'],
  ['  '+host+'?gclid=a  ',host],
  [host+'?bad%zz=1&fbclid=thing',host+'?bad%zz=1'],
  [host+'?ok=%26a%3Db&twclid&msclkid=x#',host+'?ok=%26a%3Db#'],
  [host+'?srsltid=3&lang=日本語&ttclid=4',host+'?lang=日本語'],
  ['http://[::1]:8000/a?utm_content=x#keep','http://[::1]:8000/a#keep']
];
for (const [input,expected] of cases) {
  test('preserve retained URL bytes in '+input,()=>{
    assert.equal(clean(input),expected);
    assert.equal(clean(expected),expected);
  });
}
for (const input of ['','javascript:alert(1)','http://','about:config','file:///file','test.com',
  'https://name:pass@host.org','https://x.com/ https://y.com','https://x.com/\nhttps://y.com',
  'https://example.com/\u202eabc','https://ex.com/'+'a'.repeat(33000)]) {
  test('reject '+input.slice(0,40),()=>assert.ok(analyze(input).error));
}
for (const key of ['X-Amz-Signature','%73ig','signature','x-goog-credential','code','access_token','token','policy']) {
  test('protect '+key,()=>{
    const input = host+'?utm_source=abc&'+key+'=123';
    assert.equal(analyze(input).protectedLink,true);
    assert.equal(clean(input),input);
  });
}
test('protect a sign-in fragment',()=>{
  const url=host+'?gclid=abc#access_token=123';
  assert.equal(clean(url),url);
});
test('select and deselect repeated parameters, never remove unknowns',()=>{
  const input=host+'?utm_source=1&fbclid=2&p=ok&UTM_SOURCE=3';
  const info=analyze(input);
  assert.deepEqual(info.names,['utm_source','fbclid']);
  assert.deepEqual(info.preview(new Set(['p','utm_source'])),{output:host+'?fbclid=2&p=ok',count:2});
  assert.deepEqual(info.preview(new Set()),{output:input,count:0});
});
