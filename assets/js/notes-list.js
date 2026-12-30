/* The table of notes on notes.html, built from data/notes.js.
   Click a column heading to sort by it (click again to reverse). The sidebar's search filters the rows,
   and what matched is underlined, as in the sidebar. A row is one link: clicking anywhere in it opens the note.
   notes.html#realism shows only the notes tagged #realism (where the tags in the sidebar and on notes lead). */
(function () {
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var ROOT = SRC.replace(/assets\/js\/notes-list\.js(\?.*)?$/, '');   // the site's folder, wherever this page is
  var N = window.NOTES || {}, body = document.getElementById('notes-table');
  if (!body) return;
  var keys = Object.keys(N).filter(function (k) { return N[k].type !== 'volume' && !N[k].planned && !N[k].see; });   // a volume has no page: its chapters are rows (not planned ones, nor ones whose notes live in another note)
  function h(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function surnames(a) {   // as in the sidebar: "Walt", "Keohane and Nye", "Keohane et al."
    var names = String(a || '').split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s*&\s*/).filter(Boolean).map(function (x) { return x.trim().split(/\s+/).pop(); });
    return names.length > 2 ? names[0] + ' et al.' : names.join(' and ');
  }
  var COLS = [
    { id: 'author', label: 'Author', key: function (n) { return surnames(n.author).toLowerCase(); } },
    { id: 'year', label: 'Year', key: function (n) { return +n.year || 0; } },
    { id: 'title', label: 'Title', key: function (n) { return String(n.title).toLowerCase(); } },   // (journal and publisher are on each note's page, not here)
    { id: 'added', label: 'Added', key: function (n) { return dated(n.added); }, first: -1 }   // the day the note went on the site; the first click shows the newest first
  ];
  // dates are typed and shown day first, "23/12/2026"; for sorting they are turned around ("2026-12-23").
  // No date, or one that isn't day/month/year: '' (an empty cell, sorted last)
  function dated(d) {
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(d || '').trim());
    if (!m || +m[1] < 1 || +m[1] > 31 || +m[2] < 1 || +m[2] > 12) return '';
    return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  }
  function day(d) { return dated(d).split('-').reverse().join('/'); }
  var sort = { col: 'author', dir: 1 };
  var AUTHOR_ROOM = 24;   // extra space after the longest name in the Author column, so the year isn't pressed against it

  // the count above the table: "7 notes · 6 papers, 1 books", or "3 of 7 notes" while a search narrows the list
  var countLine = document.getElementById('notes-count');
  var ALL = keys.length + ' notes · ' +
    keys.filter(function (k) { return N[k].type === 'paper'; }).length + ' papers, ' +
    keys.filter(function (k) { return N[k].type === 'book'; }).length + ' books' +
    (function (c) { return c ? ', ' + c + (c === 1 ? ' chapter' : ' chapters') : ''; })(keys.filter(function (k) { return N[k].type === 'chapter'; }).length);

  var head = body.closest('table').querySelector('thead tr');
  head.innerHTML = COLS.map(function (c) { return '<th data-col="' + c.id + '"><span class="nt-ar"></span>' + c.label + '</th>'; }).join('');
  head.addEventListener('click', function (e) {
    var th = e.target.closest('th'); if (!th) return;
    var c = COLS.filter(function (c) { return c.id === th.dataset.col; })[0];
    sort = { col: c.id, dir: sort.col === c.id ? -sort.dir : c.first || 1 };
    draw();
  });

  // the whole row is one link to its note: clicking anywhere in it opens the note (Cmd/Ctrl-click or a middle click: a new tab)
  body.addEventListener('click', function (e) {
    var tr = e.target.closest('tr'), a = tr && tr.querySelector('td.nt-t a');
    if (!a || e.target.closest('a')) return;   // a click on the title itself is an ordinary link click
    if (e.metaKey || e.ctrlKey) window.open(a.href, '_blank'); else location.href = a.href;
  });
  body.addEventListener('auxclick', function (e) {
    var tr = e.target.closest('tr'), a = tr && tr.querySelector('td.nt-t a');
    if (a && e.button === 1 && !e.target.closest('a')) window.open(a.href, '_blank');
  });

  // underlines every occurrence of a phrase inside an element, like the sidebar's search
  function mark(el, phrase) {
    phrase = phrase.toLowerCase(); if (!phrase) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (nd) {
      var t = nd.textContent, low = t.toLowerCase(), i = low.indexOf(phrase); if (i < 0) return;
      var f = document.createDocumentFragment(), last = 0;
      while (i >= 0) {
        if (i > last) f.appendChild(document.createTextNode(t.slice(last, i)));
        var m = document.createElement('mark'); m.className = 'sb-hit'; m.textContent = t.slice(i, i + phrase.length); f.appendChild(m);
        last = i + phrase.length; i = low.indexOf(phrase, last);
      }
      if (last < t.length) f.appendChild(document.createTextNode(t.slice(last)));
      nd.parentNode.replaceChild(f, nd);
    });
  }

  function draw() {
    var col = COLS.filter(function (c) { return c.id === sort.col; })[0];
    var S = window.SB_SEARCH;
    var tag = decodeURIComponent(location.hash.slice(1));   // notes.html#realism: only that tag's notes (a tag clicked in the sidebar or on a note)
    var rows = keys.map(function (k) {
      var n = N[k], label = surnames(n.author) + ' ' + n.year + ' ' + (n.short || n.title);   // what the sidebar entry says
      var hit = (!tag || (n.tags || []).indexOf(tag) !== -1) && (S ? S.match(n, label) : true);
      return { k: k, n: n, hit: hit };
    }).filter(function (r) { return r.hit; });
    rows.sort(function (a, b) {
      var x = col.key(a.n), y = col.key(b.n);
      if (col.id === 'added' && !x !== !y) return x ? -1 : 1;   // notes without a date come last, whichever way it is sorted
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir || surnames(a.n.author).localeCompare(surnames(b.n.author)) || a.n.year - b.n.year;
    });
    head.querySelectorAll('th').forEach(function (th) {
      th.classList.toggle('on', th.dataset.col === sort.col);
      th.querySelector('.nt-ar').textContent = th.dataset.col === sort.col ? (sort.dir > 0 ? '▲' : '▼') : '';
    });
    countLine.textContent = S || tag ? rows.length + ' of ' + keys.length + ' notes' : ALL;
    body.innerHTML = rows.length ? rows.map(function (r) {
      var n = r.n, t = h(n.title);
      return '<tr><td class="nt-au">' + h(surnames(n.author)) + '</td><td class="nt-y">' + h(n.year) + '</td>' +
        '<td class="nt-t"><a href="' + ROOT + 'notes/' + encodeURIComponent(r.k) + '.html">' + (n.type === 'book' ? '<i>' + t + '</i>' : t) + '</a></td><td class="nt-ad">' + day(n.added) + '</td></tr>';
    }).join('') : '<tr><td class="nt-none" colspan="4">No matching notes</td></tr>';
    if (!S) return;   // (a tag from the address is shown by the selected tag in the sidebar, so nothing is underlined for it)
    // underline what matched: words in the author or title, the name for author:, the year for year:, the words for title:,
    // and the title for journal:, publisher: and series: (which aren't columns, or match more than the cell shows);
    // a #tag underlines nothing: the selected tag in the sidebar already shows why the rows are there
    Array.prototype.forEach.call(body.querySelectorAll('tr'), function (tr, i) {
      var r = rows[i]; if (!r || r.hit === true) return;
      var cells = tr.children, grp = r.hit, whole = false;
      grp.terms.forEach(function (t) {
        if (t.vs.every(function (v) { return !v; })) return;
        if (t.f === 'title') S.titleParts(r.n.title, t).forEach(function (x) { mark(cells[2], x); });
        else if (t.f === 'author') mark(cells[0], cells[0].textContent);
        else if (t.f === 'year') mark(cells[1], cells[1].textContent);
        else if (t.f !== 'tag') whole = true;
      });
      if (whole) mark(cells[2], cells[2].textContent);
      else grp.text.forEach(function (p) { mark(cells[0], p); mark(cells[1], p); mark(cells[2], p); });
    });
  }
  document.addEventListener('sb-search', draw);
  window.addEventListener('hashchange', draw);
  draw();

  // the author, year and added columns are as narrow as their longest entry (or heading with its sort arrow), measured once
  // from every note, so the year sits close to the author and the widths never change when sorting or searching
  (function fit() {
    var probe = document.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    var th = head.querySelector('th'); th.appendChild(probe);
    function w(text, el) { el.appendChild(probe); probe.textContent = text; return probe.getBoundingClientRect().width; }
    var cell = body.querySelector('td') || th, pad = 16, arrow = 16;   // cell padding (8 + 8), and the sort arrow with its gap (10 + 6)
    function col(i, texts, extra) {
      var max = Math.max.apply(null, texts.map(function (t) { return w(t, cell); }).concat(w(COLS[i].label, th) + arrow));
      body.closest('table').querySelectorAll('col')[i].style.width = Math.ceil(max + pad + (extra || 0)) + 'px';
    }
    col(0, keys.map(function (k) { return surnames(N[k].author); }), AUTHOR_ROOM);
    col(1, keys.map(function (k) { return String(N[k].year); }));
    col(3, keys.map(function (k) { return day(N[k].added); }));
    probe.remove();
  })();
})();
