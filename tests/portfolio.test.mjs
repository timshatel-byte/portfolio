import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

const fromRepo = path => new URL('../' + path, import.meta.url);
const read = path => readFile(fromRepo(path), 'utf8');
const pages = ['index.html', 'about.html', 'contact.html'];
const docs = Object.fromEntries(await Promise.all(pages.map(async page => [page, await read(page)])));

for (const page of pages) {
  test(page + ' preserves navigable local URLs and basic page landmarks', async () => {
    const html = docs[page];
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta name="viewport"/);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
    assert.match(html, /<main\b[^>]+id="main"/);
    assert.match(html, /href="#main"/);
    assert.match(html, new RegExp('href="' + page.replace('.', '\\.') + '" aria-current="page"'));
    assert.equal([...html.matchAll(/aria-current="page"/g)].length, 1);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, linked] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (/^\w+:/.test(linked)) continue;
      const [target, fragment] = linked.split('#');
      if (target) await read(target);
      if (fragment) assert.ok((target ? docs[target] : html).includes('id="' + fragment + '"'), linked);
    }
  });
}

test('contact form has connected labels and does not claim messages are sent', () => {
  const html = docs['contact.html'];
  for (const id of ['name', 'email', 'message']) {
    assert.ok(html.includes('for="' + id + '"'));
    assert.match(html, new RegExp('id="' + id + '"[^>]+required'));
  }
  assert.match(html, /Nothing is sent until you send it yourself/);
  assert.match(html, /<button[^>]+type="submit">Open email draft/);
  assert.match(html, /<button[^>]+type="button">Copy email/);
});

function browser({ clipboardWorks = true } = {}) {
  const actions = new Map();
  const draftState = {};
  const copyState = {};
  const location = {};
  const address = {textContent:'timshatel@gmail.com'};
  let copied;
  let selected;
  const doc = {
    querySelector(id) {
      if (id === '#draft-status') return draftState;
      if (id === '#copy-status') return copyState;
      if (id.startsWith('a[')) return address;
      return {addEventListener(type, fn){actions.set(id + type, fn);}};
    },
    createRange(){return {selectNodeContents(node){selected=node;}};}
  };
  const scope = {
    document:doc, window:{location,getSelection:()=>({removeAllRanges(){},addRange(){}})},
    navigator:{clipboard:{async writeText(value){if(!clipboardWorks) throw Error('Blocked');copied=value;}}},
    FormData:class {get(name){return {name:'Demo & Test',email:'person@example.test',message:'Please reply? Thanks.'}[name];}}
  };
  return {actions,draftState,copyState,location,scope,selected:()=>selected,copied:()=>copied};
}
test('form submit opens an encoded email draft without a network request', async () => {
  const b = browser();
  vm.runInNewContext(await read('assets/js/script.js'), b.scope);
  let prevented=false;
  b.actions.get('#contact-formsubmit')({preventDefault(){prevented=true;}});
  assert.equal(prevented,true);
  assert.match(b.location.href,/^mailto:timshatel@gmail\.com\?/);
  const q=new URL(b.location.href).searchParams;
  assert.equal(q.get('subject'),'Portfolio inquiry from Demo & Test');
  assert.match(q.get('body'),/Please reply\? Thanks\.\r\n\r\nDemo & Test\r\nperson@example\.test/);
});
test('Copy email works and offers browser selection when clipboard is blocked', async () => {
  const script=await read('assets/js/script.js');
  const a=browser();
  vm.runInNewContext(script,a.scope);
  await a.actions.get('#copy-emailclick')();
  assert.equal(a.copied(),'timshatel@gmail.com');
  const b=browser({clipboardWorks:false});
  vm.runInNewContext(script,b.scope);
  await b.actions.get('#copy-emailclick')();
  assert.equal(b.selected().textContent,'timshatel@gmail.com');
  assert.match(b.copyState.textContent,/selected/i);
});
