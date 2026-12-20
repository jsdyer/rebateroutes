import {matches, groups, stale, stacking, checklistText, selectionProgress} from './model.mjs';

const $ = id => document.getElementById(id);
function el(tag, text, className) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (className) n.className = className;
  return n;
}
let data, config;
const selected = new Set();
const completed = new Map();
const labels = {
  'application-route':'Application route — confirm current intake',
  'limited-funding':'Limited funding / possible waitlist',
  'closed':'Closed to new applications'
};
const filters = {province:'provinces',project:'projects',tenure:'tenures'};

function official(p) {
  const link = el('a','Official requirements and application ↗');
  link.href = p.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function card(p) {
  const a = el('article', undefined, 'record');
  a.append(el('p', labels[p.status], 'type'),el('h3',p.name),el('p',p.summary));
  if (p.warning) a.append(el('p', p.warning, 'notice'));
  const before = el('div', undefined, 'before');
  before.append(el('h4','Before starting'), el('p',p.first));
  const steps = el('ol');
  for (const s of p.steps) steps.append(el('li', s));
  const checks = el('ul');
  for (const s of p.checks) checks.append(el('li', s));
  const order = el('div');
  order.append(el('h4','Application order'), steps);
  const conditions = el('div');
  conditions.append(el('h4','Confirm these conditions'), checks);
  const details = el('div', undefined, 'details');
  details.append(order, conditions);
  a.append(before, details, official(p), el('p', 'Reviewed '+p.reviewed_at+' · Provider date: '+p.source_date,'source-date'));
  if (p.status !== 'closed') {
    const box = el('div', undefined, 'select-route');
    const label = el('label', undefined, 'check');
    const input = el('input');
    input.type = 'checkbox';
    input.value = p.id;
    input.checked = selected.has(p.id);
    input.setAttribute('aria-label','Include in my checklist · '+p.name);
    const jump = el('a','View checklist ↓');
    jump.href = '#checklist';
    jump.hidden = !input.checked;
    input.onchange = () => {
      if (input.checked) selected.add(p.id);
      else selected.delete(p.id);
      jump.hidden = !input.checked;
      selectionStatus();
    };
    label.append(input, 'Include in my checklist');
    box.append(label, jump);
    a.append(box);
  }
  return a;
}

function chosen() {
  return data.programs.filter(p => selected.has(p.id) && p.status !== 'closed');
}
function updateProgress() {
  const {done, total} = selectionProgress(chosen(),completed);
  $('progress').hidden = !total;
  $('progress').textContent = done+' of '+total+' application steps checked';
}

function taskList(p) {
  const box = el('fieldset');
  box.append(el('legend', p.name),el('p',p.first));
  if (p.warning) box.append(el('p',p.warning,'notice'));
  if (!completed.has(p.id)) completed.set(p.id, new Set());
  const done = completed.get(p.id);
  p.steps.forEach((text, i) => {
    const label = el('label', undefined, 'check');
    const input = el('input');
    input.type = 'checkbox';
    input.checked = done.has(i);
    input.onchange = () => {
      if (input.checked) done.add(i);
      else done.delete(i);
      updateProgress();
    };
    label.append(input, el('span',text));
    box.append(label);
  });
  const actions = el('div',undefined,'actions');
  const remove = el('button','Remove route');
  remove.type = 'button';
  remove.setAttribute('aria-label','Remove route · '+p.name);
  remove.onclick = () => {
    selected.delete(p.id);
    for (const input of document.querySelectorAll('#results .check input')) {
      if (input.value !== p.id) continue;
      input.checked = false;
      input.closest('.select-route').querySelector('a').hidden = true;
    }
    selectionStatus();
    $('checklist').focus();
  };
  actions.append(official(p), remove);
  box.append(actions);
  return box;
}

function selectionStatus() {
  $('selected-status').textContent = selected.size
    ? selected.size+(selected.size === 1 ? ' route selected. ' : ' routes selected. ')+
      'Confirm whether programs can be combined. Changing province, project or role clears your selection. Reselect a route to restore its check marks in this tab.'
    : 'Select a program above to prepare a checklist. Tick the application steps you’ve completed and download a copy before leaving the page.';
  $('export').disabled = !selected.size;
  $('cart').textContent = selected.size;
  $('tasks').replaceChildren(...chosen().map(taskList));
  updateProgress();
}

function render() {
  const fields = Object.fromEntries(Object.keys(filters).map(id => [id, $(id).value]));
  const query = $('query').value;
  const g = groups(matches(data.programs, {...fields, query}));
  $('results').replaceChildren(...g.routes.map(card));
  $('closed').replaceChildren(...g.closed.map(card));
  $('closed-section').hidden = $('past').hidden = !g.closed.length;
  const routes = g.routes.length, past = g.closed.length;
  $('status').textContent = routes+' potential route'+(routes===1?'':'s')+' · '+past+
    ' closed program'+(past===1?'':'s')+'. Eligibility and funding are not determined here.';
  if (!g.routes.length) {
    const empty = el('div', undefined, 'empty');
    empty.append(el('p','No current application route is included for this selection. This is a limited reviewed catalogue, not evidence that no programs exist. Check the federal directory and your utility.'));
    const federal = el('a','Official federal affordability-program directory ↗');
    federal.href = data.directory;
    empty.append(federal);
    $('results').append(empty);
  }
  $('review-warning').hidden = !stale(data.reviewed_at, data.review_after_days);
  selectionStatus();
  const params = new URLSearchParams({...fields,q:query});
  history.replaceState(null,'','?'+params+location.hash);
}

function reset(example) {
  for (const k of Object.keys(filters)) $(k).value = example ? config['default_'+k] : '';
  $('query').value = '';
  selected.clear();
  render();
  $('province').focus();
}
function download() {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([checklistText(chosen(), completed)],{type:'text/plain;charset=utf-8'}));
  a.download = 'rebate-routes-checklist.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

try {
  [data, config] = await Promise.all(['./data/programs.json','./config.json'].map(async url => {
    const r = await fetch(url);
    if (!r.ok) throw Error('Saved program reference could not be loaded. Use the official source guides below.');
    return r.json();
  }));
  const params = new URLSearchParams(location.search);
  for (const [id,key] of Object.entries(filters)) {
    const n = $(id);
    n.append(new Option('Show all', ''));
    for (const [k,v] of Object.entries(config[key])) n.append(new Option(v,k));
    const value = params.get(id) ?? config['default_'+id];
    n.value = Object.hasOwn(config[key], value) ? value : '';
    n.onchange = () => { selected.clear(); render(); };
  }
  $('query').value = params.get('q') || '';
  const preset = data.programs.find(r => r.id === params.get('program'));
  if (preset) {
    $('province').value = preset.provinces[0] === 'CA' ? '' : preset.provinces[0];
    $('project').value = $('tenure').value = '';
    $('query').value = preset.name;
  }
  $('stacking').replaceChildren(...stacking.map(s => el('li',s)));
  $('search-form').onsubmit = e => {
    e.preventDefault();
    render();
    $('matches').scrollIntoView();
    $('status').focus({preventScroll:true});
  };
  $('all-routes').onclick = () => reset(false);
  $('example').onclick = () => reset(true);
  $('export').onclick = download;
  $('share').onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $('share-status').textContent = 'Filter link copied.';
    } catch {
      $('share-status').textContent = 'Copy the URL from your address bar.';
    }
  };
  render();
  import('./directory.mjs').then(m => m.start(config)).catch(() => {
    $('hub-date').textContent = 'The saved directory could not be loaded. The reviewed guides remain available.';
  });
} catch (e) {
  $('status').textContent = e.message;
}
