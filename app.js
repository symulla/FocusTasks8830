function createStore(key) {
  let data = JSON.parse(localStorage.getItem(key) || '[]');
  const save = t => (localStorage.setItem(key, JSON.stringify(t)), t);

  return {
    add: t => save([...data, t]),
    toggle: id => save(data = data.map(x => x.id === id ? {...x, done: !x.done} : x)),
    remove: id => save(data = data.filter(x => x.id !== id)),
    list: () => JSON.parse(localStorage.getItem(key) || '[]')
  };
}

const store = createStore('focustasks_8830');
const f = document.getElementById('taskForm'), inp = document.getElementById('taskInput');
const act = document.getElementById('active'), done = document.getElementById('done');
const stats = document.getElementById('stats'), err = document.getElementById('error');

function esc(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function render() {
  const tasks = store.list();
  act.innerHTML = done.innerHTML = '';
  tasks.forEach(t => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${esc(t.title)}</span>
      <div>
        <button data-id="${t.id}" data-a="t">${t.done?'Undo':'Done'}</button>
        <button data-id="${t.id}" data-a="r">X</button>
      </div>`;
    (t.done?done:act).append(li);
  });
  const a = tasks.filter(x=>!x.done).length, d = tasks.filter(x=>x.done).length;
  const pct = (a+d)?((d/(a+d))*100).toFixed(1):0;
  stats.textContent = `Active: ${a} · Done: ${d} · Done %: ${pct}%`;
}

f.onsubmit = e => {
  e.preventDefault();
  const v = inp.value.trim();
  if (!v) return err.textContent = 'Enter a task!';
  err.textContent = '';
  store.add({id: Date.now(), title: v, done: false});
  inp.value = '';
  render();
};

document.body.addEventListener('click', e => {
  const id = e.target.dataset.id, a = e.target.dataset.a;
  if (!id) return;
  if (a === 't') store.toggle(+id);
  if (a === 'r') store.remove(+id);
  render();
});

render();

/*
Comment 1: The closure hides task data, avoiding global mutations.
Comment 2: esc() stops XSS by escaping user text before HTML insert.
*/
