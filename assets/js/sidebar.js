var SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';   // where this file is, for the course-tree links

// ---------- navbar: a thin bar across the top of every page (styles in sidebar.css, "navbar") ----------
// Built here so no page needs extra HTML. The current page's link is underlined in blue (notes count as Notes).
(function () {
  var ROOT = SCRIPT_SRC.replace(/assets\/js\/sidebar\.js(\?.*)?$/, '');
  var LINKS = [['Home', 'index.html'], ['Notes', 'notes.html'], ['Resources', 'resources.html'], ['About', 'about.html']];
  var path = location.pathname;
  function current(file) {
    if (document.documentElement.hasAttribute('data-not-found')) return false;   // the 404 page: not part of any section
    if (file === 'notes.html') return /\/notes\.html$/.test(path) || /\/notes\/[^\/]*$/.test(path);   // the list and every note
    if (file === 'index.html') return /\/(index\.html)?$/.test(path) && !/\/notes\/$/.test(path);
    return new RegExp('/' + file.replace('.', '\\.') + '$').test(path);
  }
  var nav = document.createElement('nav'); nav.className = 'nb';
  nav.innerHTML = LINKS.map(function (l) {
    return '<a href="' + ROOT + l[1] + '"' + (current(l[1]) ? ' class="on" aria-current="page"' : '') + '>' + l[0] + '</a>';
  }).join('');
  document.body.insertBefore(nav, document.body.firstChild);
})();
// Unity-style sidebar: remembers open/closed groups, marks the current page, filters as you type.
(function () {
  var sb = document.querySelector('.sb');
  if (!sb) return;


  // ---------- built from data/courses.js: the course lines in Courses (before the trees below turn some into trees) ----------
  (function () {
    var C = window.COURSES, ul = sb.querySelector('.sb-group[data-id="courses"] > ul');
    if (!C || !ul) return;
    var ROOT = SCRIPT_SRC.replace(/assets\/js\/sidebar\.js(\?.*)?$/, '');
    function h(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    // Sorted by the course number in the title (POLS242, POLS340, POLS 634, POLSGR8832), which roughly follows the level:
    // undergraduate first, then graduate. Then by term, then title.
    var SEASON = { winter: 1, spring: 2, summer: 3, fall: 4, autumn: 4 };
    function num(c) { var m = /(\d+)/.exec(String(c.title || '')); return m ? +m[1] : Infinity; }
    function term(c) {
      var m = /(winter|spring|summer|fall|autumn)\s+(\d{4})\s*$/i.exec(String(c.who || ''));
      return m ? +m[2] * 10 + SEASON[m[1].toLowerCase()] : 0;
    }
    C = C.slice().sort(function (a, b) { return num(a) - num(b) || term(a) - term(b) || String(a.title).localeCompare(String(b.title)); });
    ul.innerHTML = C.map(function (c) {
      var label = '<span class="sb-label"><span class="sb-by sb-ay">' + h(c.who) + '</span> ' + h(c.title) + '</span>';
      return '<li class="sb-item' + (c.pdf ? ' sb-cpdf' : '') + '"' + (c.syllabus ? ' data-syllabus="' + h(c.syllabus) + '"' : '') +
        (c.syllabus && c.source ? ' data-source="' + h(c.source) + '"' : '') + '>' +
        (c.page ? '<a class="sb-row" href="' + ROOT + h(c.page) + '">' + label + '</a>' : '<div class="sb-row sb-planned">' + label + '</div>') +
        (c.pdf ? '<a class="sb-pdf" href="' + ROOT + h(c.pdf) + '" title="The course notes (PDF)">:pdf</a>' : '') + '</li>';
    }).join('');
  })();

  // ---------- built from data/notes.js: the Papers and Books lists, and the note's citation line ----------
  // Runs first, so the course trees below can tell which readings have notes.
  (function () {
    var N = window.NOTES; if (!N) return;
    var ROOT = SCRIPT_SRC.replace(/assets\/js\/sidebar\.js(\?.*)?$/, '');
    function h(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    // "Stephen M. Walt" -> "Walt"; two authors -> "Keohane and Nye"; three or more -> "Keohane et al."
    function surnames(a) {
      var names = String(a || '').split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s*&\s*/).filter(Boolean).map(function (x) { return x.trim().split(/\s+/).pop(); });
      return names.length > 2 ? names[0] + ' et al.' : names.join(' and ');
    }
    // the Books and Papers lists, each sorted by author (the lists' own order, Books first, is in each page's HTML)
    // the ↗ after the author and year of a chapter whose notes are a section of a bigger note, drawn (Motiva Sans has no ↗, so a font's arrow would be borrowed from another font)
    // (the line stops short of the corner, so its end doesn't poke out past the arrowhead)
    var SEE_ARROW = '<svg class="sb-see" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 2H8V7.5"/><path d="M2 8L7.4 2.6"/></svg>';
    function entry(k, by, depth) {   // one note in a list: "Walt 1998 / title", with its :pdf (not a chapter: its volume has the :pdf)
      var n = N[k], page = ROOT + 'notes/' + encodeURIComponent(k), st = depth ? ' style="--depth:' + depth + '"' : '';
      var label = '<span class="sb-label"><span class="sb-by sb-ay">' + h(by) + (/#/.test(n.see || '') ? SEE_ARROW : '') + '</span> ' + h(n.short || n.title) + '</span>';
      if (n.planned) return '<li class="sb-item sb-note" data-k="' + h(k) + '"><div class="sb-row sb-planned"' + st + '>' + label + '</div></li>';   // no page yet
      if (n.see) {   // its notes are in another note: a section of it ("Waltz1979_theory#political-structures": ↗, never the current
                     // entry), or the whole of it ("Vasquez1997_realist", a reprinted paper: the same note listed twice, current in both)
        var to = String(n.see).split('#');
        return '<li class="sb-item sb-note" data-k="' + h(k) + '"><a class="sb-row ' + (to[1] ? 'sb-seerow' : 'sb-twin') + '" href="' + ROOT + 'notes/' + encodeURIComponent(to[0]) + '.html' +
          (to[1] ? '#' + h(to[1]) : '') + '"' + st + '>' + label + '</a></li>';
      }
      return '<li class="sb-item sb-note" data-k="' + h(k) + '"><a class="sb-row" href="' + page + '.html"' + st + '>' + label + '</a>' +
        (n.pdf === false || n.type === 'chapter' ? '' : '<a class="sb-pdf" href="' + ROOT + 'notes/pdfs/' + encodeURIComponent(k) + '.pdf">:pdf</a>') + '</li>';
    }
    // an edited volume: in Books, it opens to its chapters like a course (it has no page of its own). A chapter shows its
    // author, and a year only when it differs from the volume's (a reprint)
    function volume(k) {
      var v = N[k], ch = Object.keys(N).filter(function (c) { return N[c].type === 'chapter' && N[c].in === k; });
      return '<li class="sb-vol"><details class="sb-sub sb-tree sb-course sb-volume" data-id="vol:' + h(k) + '" style="--depth:0">' +
        '<summary class="sb-row"><span class="sb-tri">▼</span><span class="sb-label"><span class="sb-by sb-ay">' +
        h(surnames(v.editor)) + ' (ed' + (/ and |, | & /.test(v.editor || '') ? 's' : '') + '.) ' + h(v.year) + '</span> ' + h(v.short || v.title) + '</span>' +
        '</summary><ul>' +   // no count: a volume's chapters are few, unlike a course's readings
        ch.map(function (c) { return entry(c, surnames(N[c].author) + (N[c].reprint ? ' ' + N[c].year : ''), 1); }).join('') +
        '</ul></details>' +
        (v.pdf === false ? '' : '<a class="sb-pdf" href="' + ROOT + 'notes/pdfs/' + encodeURIComponent(k) + '.pdf" title="The whole volume (PDF)">:pdf</a>') + '</li>';
    }
    // Sorted by the first author's surname (an edited volume's first editor), then one author before several (Vasquez,
    // then Vasquez and Elman), then year, then title: a note lands in its place wherever its entry is in notes.js.
    // (A volume's chapters keep the order they are listed in notes.js, which is the book's order.)
    function byAuthor(a, b) {
      function key(k) {
        var n = N[k], names = String(n.author || n.editor || '').split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s*&\s*/).filter(Boolean);
        return [(names[0] || '').trim().split(/\s+/).pop(), names.length, +n.year || 0, String(n.title || '')];
      }
      var x = key(a), y = key(b);
      return x[0].localeCompare(y[0], 'en', { sensitivity: 'base' }) || x[1] - y[1] || x[2] - y[2] || x[3].localeCompare(y[3]);
    }
    [['paper', 'papers'], ['book', 'books']].forEach(function (g) {
      var ul = sb.querySelector('.sb-group[data-id="' + g[1] + '"] > ul');
      if (!ul) return;
      ul.innerHTML = Object.keys(N).filter(function (k) { return N[k].type === g[0] || (g[0] === 'book' && N[k].type === 'volume'); }).sort(byAuthor).map(function (k) {
        return N[k].type === 'volume' ? volume(k) : entry(k, surnames(N[k].author) + ' ' + N[k].year);
      }).join('');
    });
    // on a note page: its citation line, e.g.
    //   Stephen M. Walt. 1998. <i>Foreign Policy</i>, No. 110: pp. 29–46. JSTOR 1149275
    //   Kenneth N. Waltz. 1979. Reading, MA: Addison-Wesley.
    var crumbs = document.querySelector('.doc .crumbs');
    var n = N[decodeURIComponent((location.pathname.split('/').pop() || '').replace(/\.html$/, ''))];
    if (!crumbs || !n) return;
    // the author(s), year, journal, publisher and series are links: clicking one searches the sidebar for it (author:…, year:…)
    function f(field, value, html) {
      return '<a class="cite-f" href="#" data-q="' + h(field + ':' + value) + '">' + html + '</a>';
    }
    // the doi and the JSTOR number link to the paper (doi.org, jstor.org), in a new tab; they look like the links above
    function ext(html, url) { return '<a class="cite-x" href="' + h(url) + '" target="_blank" rel="noopener">' + html + '</a>'; }
    function doi(d) { return ext('doi:' + h(d), 'https://doi.org/' + encodeURIComponent(d).replace(/%2F/g, '/')); }
    function jstor(j) { return ext('JSTOR ' + h(j), 'https://www.jstor.org/stable/' + encodeURIComponent(j)); }
    var authors = String(n.author || '').replace(/\.$/, '').split(/(\s*,\s*(?:and\s+)?|\s+and\s+|\s*&\s*)/);   // names, and the ", "/" and " between them
    var c = authors.map(function (x, i) { return i % 2 ? h(x) : f('author', x, h(x)); }).join('') + '. ' + f('year', n.year, h(n.year)) + '.';
    if (n.type === 'chapter') {
      //   Ronald D. Asmus. 1997. In Clay Clemens, ed., <i>NATO and the Quest for Post-Cold War Security</i>: pp. 61–86. London: Palgrave Macmillan. doi:…
      var cpub = String(n.publisher || '').replace(/\.$/, '');
      c += ' In ' + (n.editor ? h(n.editor) + ', ed' + (/ and |, | & /.test(n.editor) ? 's' : '') + '., ' : '') +
           (n.book ? '<a class="cite-f" href="#" data-q="' + h(n.book) + '"><i>' + h(n.book) + '</i></a>' : '') +
           (n.pages ? ': pp. ' + h(n.pages) : '') + '.' +
           ' ' + (n.place ? h(n.place) + ': ' : '') + (cpub ? f('publisher', cpub, h(cpub)) + '.' : '') +
           (n.doi ? ' ' + doi(n.doi) : '');
    } else if (n.type === 'book') {
      var pub = String(n.publisher || '').replace(/\.$/, '');
      c += ' ' + (n.place ? h(n.place) + ': ' : '') + (pub ? f('publisher', pub, h(pub)) + '.' : '') + (n.series ? ' ' + f('series', String(n.series).replace(/\.$/, ''), h(String(n.series).replace(/\.$/, ''))) + (n.seriesNo ? ' ' + h(n.seriesNo) : '') + '.' : '') +   // the series' name is the link (and the search); its number (seriesNo) follows, plain
           (n.doi ? ' ' + doi(n.doi) : n.isbn ? ' ISBN ' + h(n.isbn) : '');   // like a paper's doi: last, with no full stop
    } else {
      var vol = n.volume && n.issue ? n.volume + '(' + n.issue + ')' : n.volume ? n.volume : n.issue ? 'No. ' + n.issue : '';
      c += ' ' + (n.journal ? f('journal', n.journal, '<i>' + h(n.journal) + '</i>') : '') + (vol ? ', ' + h(vol) : '') + (n.pages ? ': pp. ' + h(n.pages) : '') + '.' +
           (n.doi ? ' ' + doi(n.doi) : n.jstor ? ' ' + jstor(n.jstor) : '');
    }
    crumbs.innerHTML = c;
    crumbs.addEventListener('click', function (e) {
      var a = e.target.closest('a.cite-f'); if (!a || !input) return;
      e.preventDefault();
      searchFor(a.dataset.q, e);
    });
  })();

  // ---------- course reading lists (data/syllabi/*.js, copied from the Steam-style site) ----------
  // Each course in Courses marked data-syllabus="…" becomes a tree: course > week > heading > section >
  // sub-heading > papers, with * on required readings. A paper links to its note when this site has one
  // (matched by the reading's h in the syllabus, e.g. notes/Putnam1988_diplomacy.html, or else by its key); the rest are planned (grey, not clickable).
  // Everything starts closed and only opens when clicked; what you open is remembered like the other groups.
  (function () {
    var SYL = {};
    (window.SYLLABI || []).forEach(function (S) { SYL[S.id] = S; });
    var ROOT = SCRIPT_SRC.replace(/assets\/js\/sidebar\.js(\?.*)?$/, '');
    var mine = {};   // note pages this site has, from the Papers and Books lists
    sb.querySelectorAll('.sb-group a.sb-row[href]').forEach(function (a) {
      mine[a.getAttribute('href').split('#')[0].split('/').pop()] = true;
    });
    function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
    function dot(x) { return /[.?!]['’"”]?$/.test(x) ? x : x + '.'; }
    function branch(id, depth, cls, label, right, kids, tip) {
      return '<li><details class="sb-sub sb-tree ' + cls + '" data-id="' + esc(id) + '" style="--depth:' + depth + '">' +
        '<summary class="sb-row" title="' + esc(tip) + '"><span class="sb-tri">▼</span><span class="sb-label">' + label + '</span>' +
        (right !== '' ? '<span class="sb-n">' + esc(right) + '</span>' : '') + '</summary><ul>' + kids + '</ul></details></li>';
    }
    function paper(S, it, depth) {
      var p = S.papers[it.p]; if (!p) return '';
      var base = (p.h || '').split('/').pop(), file = mine[base] ? base : (mine[it.p + '.html'] ? it.p + '.html' : '');
      var tip = dot(p.a) + ' ' + p.y + '. “' + dot(p.t) + '” ' + p.j + (it.r ? ' (required)' : '');
      var label = '<span class="sb-label"><span class="sb-by sb-ay">' + (it.r ? '<span class="sb-req" title="Required reading">*</span> ' : '') +
        esc(p.a) + ' · ' + esc(p.y) + '</span> ' + esc(p.t) + '</span>';
      var key = ' data-s="' + esc(S.id) + '" data-p="' + esc(it.p) + '"';   // for the search: author, year, journal from the syllabus
      if (!file) return '<li class="sb-item"' + key + '><div class="sb-row sb-planned" style="--depth:' + depth + '" title="' + esc(tip) + '">' + label + '</div></li>';
      var href = ROOT + 'notes/' + file;
      return '<li class="sb-item sb-note"' + key + '><a class="sb-row" style="--depth:' + depth + '" title="' + esc(tip) + '" href="' + esc(href) + '">' + label + '</a>' +
        '<a class="sb-pdf" href="' + esc(ROOT + 'notes/pdfs/' + file.replace(/\.html$/, '.pdf')) + '">:pdf</a></li>';
    }
    function course(S) {
      var weeks = S.weeks.map(function (w) {
        var runs = [];
        w.s.forEach(function (sec) { var last = runs[runs.length - 1]; if (last && last.g === (sec.g || null)) last.secs.push(sec); else runs.push({ g: sec.g || null, secs: [sec] }); });
        var body = runs.map(function (run) {
          var sd = run.g ? 3 : 2;
          var secs = run.secs.map(function (sec) {
            var parts = [{ sub: null, items: [] }];
            sec.i.forEach(function (it) { if (it.sub) parts.push({ sub: it.sub, items: [] }); else if (S.papers[it.p]) parts[parts.length - 1].items.push(it); });
            var n = 0;
            var inner = parts.map(function (part, k) {
              if (!part.items.length) return '';
              n += part.items.length;
              var ps = part.items.map(function (it) { return paper(S, it, part.sub ? sd + 2 : sd + 1); }).join('');
              return part.sub ? branch('crs:' + S.id + '/' + sec.id + '/' + k, sd + 1, 'sb-tsub', '<i>' + esc(part.sub) + '</i>', part.items.length, ps, part.sub) : ps;
            }).join('');
            return n ? branch('crs:' + S.id + '/' + sec.id, sd, 'sb-tsect', '<span class="sb-tid">' + esc(sec.id) + '</span>' + esc(sec.t), n, inner, sec.id + ' ' + sec.t) : '';
          }).join('');
          return run.g ? branch('crs:' + S.id + '/' + w.n + '/' + run.g, 2, 'sb-tgrp', esc(run.g), '', secs, run.g) : secs;
        }).join('');
        return branch('crs:' + S.id + '/' + w.n, 1, 'sb-tweek', '<span class="sb-tid">' + esc(w.n) + '</span>' + esc(w.t), w.d || '', body, 'Week ' + w.n + ': ' + w.t + (w.d ? ' (' + w.d + ')' : ''));
      }).join('');
      var who = [S.school, S.term].filter(Boolean).join(' · ');
      return '<details class="sb-sub sb-tree sb-course" data-id="crs:' + esc(S.id) + '" style="--depth:0"><summary class="sb-row">' +
        '<span class="sb-tri">▼</span><span class="sb-label"><span class="sb-by sb-ay">' + esc(S.author) + (who ? ' · ' + esc(who) : '') + '</span> ' +
        esc((S.code ? S.code + ': ' : '') + S.title) + '</span></summary><ul>' + weeks + '</ul></details>';
    }
    sb.querySelectorAll('li[data-syllabus]').forEach(function (li) {
      var S = SYL[li.getAttribute('data-syllabus')]; if (!S) return;   // data file missing: keep the plain entry
      li.classList.remove('sb-item');
      var src = li.getAttribute('data-source');   // where the syllabus is published (source in data/courses.js), linked as :source
      li.innerHTML = course(S) +
        (src ? '<a class="sb-pdf sb-src" href="' + esc(src) + '" title="Where the syllabus is published (' + esc(src.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + ')">:source</a>' :
         S.pdf ? '<a class="sb-pdf" href="' + esc(S.pdf) + '" title="The syllabus (PDF)">:pdf</a>' : '');   // the syllabus PDF, set as pdf in the course's file
      if (src || S.pdf) li.classList.add('sb-crs');
      if (src) li.classList.add('sb-crs-src');
    });
  })();
  // What you open and close, the tab (Type / Topic / Tag) and the selected tag are kept per browser tab (sessionStorage):
  // they last while you move between pages in that tab, but another tab is not affected and starts fresh.
  try { ['sb-open', 'sb-tab', 'sb-tag'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}   // (these used to be shared by all tabs)
  var KEY = 'sb-open';
  var saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) {}

  var groups = sb.querySelectorAll('details[data-id]');

  // 1. restore open/closed state
  groups.forEach(function (d) {
    if (d.dataset.id in saved) d.open = saved[d.dataset.id];
    d.addEventListener('toggle', function () {
      if (filtering) return;
      if (d.dataset.auto) { delete d.dataset.auto; return; }  // opened by the page, not by you
      saved[d.dataset.id] = d.open;
      try { sessionStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    });
  });

  // 1b. tabs: Type / Topic / Tag on top, and under each a second row made from that tab's categories.
  //     Built here from the categories already in the sidebar, so no page needs new HTML.
  //     A category belongs to Type unless it has data-tab="topic" or data-tab="tag" on its <details>.
  //     "All" shows every Type category with its header; any other tab shows one category, without its header.
  //     The tab you pick is remembered between pages. While you search, every category is searched.
  var tabsOff = function () {};   // used by search below
  var afterTabs = function () {};   // set by the collapse/expand button below, to update its icon
  var tagMode = function () {};   // notes.html: a search of only #tags keeps the tabs, with those tags selected in the Tag tab
  var toTagTab = function () {};   // shows the Tag tab (a tag was clicked)
  var toNotesTab = function () {};   // shows the Type tab's notes (a tag under a note was clicked)
  var tagSearch = false;          // the search is only #tags
  var ON_LIST = /(^|\/)notes\.html$/.test(location.pathname);
  (function () {
    var top = sb.querySelector('.sb-top');
    var cats = Array.prototype.filter.call(sb.querySelectorAll('details.sb-group'), function (d) { return d.parentElement === sb; });
    if (!top || !cats.length) return;
    function svg(p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }
    var ICON = {
      type:    svg('<rect x="8" y="8" width="12" height="12"/><path d="M16 8V4H4v12h4"/>'),
      topic:   svg('<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M5 17v-2.5h14V17M12 12v2.5"/>'),
      tag:     svg('<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
      all:     svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".8"/><circle cx="4.5" cy="12" r=".8"/><circle cx="4.5" cy="18" r=".8"/>'),
      courses: svg('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6"/>'),
      papers:  svg('<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
      books:   svg('<path d="M3 5c3-1.5 6-1.5 9 0v15c-3-1.5-6-1.5-9 0z"/><path d="M21 5c-3-1.5-6-1.5-9 0v15c3-1.5 6-1.5 9 0z"/>'),
      other:   svg('<path d="M4 6h16v12H4z"/>')
    };
    var TOPS = [['type', 'Type'], ['topic', 'Topic'], ['tag', 'Tag']];
    var EMPTY = { topic: 'No topics yet', tag: 'No tags yet' };
    function tabOf(d) { return d.getAttribute('data-tab') || 'type'; }
    function nameOf(d) { var s = d.querySelector(':scope > summary'); return s ? s.textContent.replace(/[▼▶]/g, '').trim() : d.dataset.id; }
    function subsOf(t) {
      var list = cats.filter(function (d) { return tabOf(d) === t; }).map(function (d) { return [d.dataset.id, nameOf(d)]; });
      if (t === 'type' && list.length) list.unshift(['all', 'All']);
      return list;
    }
    var st = { top: 'type', sub: {} };
    try { var s = JSON.parse(sessionStorage.getItem('sb-tab')); if (s && s.top) { st.top = s.top; st.sub = s.sub || {}; } } catch (e) {}

    var wrap = document.createElement('div'); wrap.className = 'sb-tabs';
    var row1 = document.createElement('div'); row1.className = 'sb-tr sb-tr1'; row1.setAttribute('role', 'tablist');
    var row2 = document.createElement('div'); row2.className = 'sb-tr sb-tr2'; row2.setAttribute('role', 'tablist');
    wrap.appendChild(row1); wrap.appendChild(row2);
    top.insertAdjacentElement('afterend', wrap);
    var note = document.createElement('div'); note.className = 'sb-empty sb-tabempty'; note.hidden = true;
    wrap.insertAdjacentElement('afterend', note);

    // Tag tab: one entry per #tag with its count, built from data/notes.js. Tags don't expand.
    // Clicking a tag here opens the notes list for it (notes.html#tag); on the notes list itself it searches in place.
    // Shift-click adds it to the search here (AND), Option-click as an alternative (OR), on any page.
    // (The tags under a note search in place instead; see below.) (TAG_PAGE = '' would instead
    // just select a tag in place and remember it.)
    var TAG_PAGE = 'notes.html';
    var ROOT = SCRIPT_SRC.replace(/assets\/js\/sidebar\.js(\?.*)?$/, '');
    var count = {};
    var NT = window.NOTE_TAGS || {};
    (window.TAGS || []).forEach(function (t) { count[t] = 0; });   // tags created in notes.js, even if no note has them yet
    Object.keys(NT).forEach(function (n) { (NT[n] || []).forEach(function (t) { count[t] = (count[t] || 0) + 1; }); });
    var tagNames = Object.keys(count).sort();
    var tagList = document.createElement('ul'); tagList.className = 'sb-taglist'; tagList.hidden = true;
    tagList.innerHTML = tagNames.map(function (t) {
      var link = TAG_PAGE ? ' href="' + ROOT + TAG_PAGE + '#' + encodeURIComponent(t) + '"' : ' role="button" tabindex="0"';
      return '<li><a class="sb-row sb-tagrow' + (count[t] ? '' : ' sb-tag0') + '" data-tag="' + t + '"' + link + '>' +
        '<span class="sb-label"><span class="sb-hash">#</span>' + t + '</span><span class="sb-n">' + count[t] + '</span></a></li>';
    }).join('');
    note.insertAdjacentElement('afterend', tagList);
    var onTagPage = !!TAG_PAGE && new RegExp('(^|/)' + TAG_PAGE.replace('.', '\\.') + '$').test(location.pathname);
    function selectedTag() {
      if (TAG_PAGE) return onTagPage ? decodeURIComponent(location.hash.slice(1)) : '';
      try { return sessionStorage.getItem('sb-tag') || ''; } catch (e) { return ''; }
    }
    function markTag() {
      var cur = selectedTag();
      tagList.querySelectorAll('.sb-tagrow').forEach(function (a) {
        a.classList.toggle('is-current', a.dataset.tag === cur);
        if (TAG_PAGE) a.setAttribute('href', ROOT + TAG_PAGE + (a.dataset.tag === cur ? '' : '#' + encodeURIComponent(a.dataset.tag)));   // the selected tag leads back to the whole list
      });
    }
    markTag();
    if (TAG_PAGE) {
      window.addEventListener('hashchange', markTag);
      tagList.addEventListener('click', function (e) {
        var a = e.target.closest('.sb-tagrow'); if (!a || !input) return;
        if (e.metaKey || e.ctrlKey) return;   // Cmd/Ctrl-click: notes.html#tag in a new tab
        if (!onTagPage && !e.shiftKey && !e.altKey) return;   // another page: a plain click opens notes.html#tag
        e.preventDefault();
        var only = tagList.querySelectorAll('.sb-tagrow.is-current').length === 1;
        if (!e.shiftKey && !e.altKey && only && a.classList.contains('is-current')) {   // the selected tag again: all notes
          input.value = ''; filter(); keyState(); return;
        }
        searchFor('#' + a.dataset.tag, e);
      });
    } else {
      function pick(a) {   // click a tag to select it; click it again to clear
        var t = a.classList.contains('is-current') ? '' : a.dataset.tag;
        try { sessionStorage.setItem('sb-tag', t); } catch (e) {}
        markTag();
      }
      tagList.addEventListener('click', function (e) { var a = e.target.closest('.sb-tagrow'); if (a) pick(a); });
      tagList.addEventListener('keydown', function (e) {
        var a = e.target.closest('.sb-tagrow');
        if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(a); }
      });
    }

    function button(id, label, on, lvl) {
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-l="' + lvl + '" data-t="' + id + '">' +
        (ICON[id] || ICON.other) + '<span>' + label + '</span></button>';
    }
    function setOpen(d, open) { if (d.open !== open) { d.dataset.auto = '1'; d.open = open; } }   // not saved as your choice
    function apply() {
      var subs = subsOf(st.top);
      var sub = st.sub[st.top];
      if (!subs.some(function (x) { return x[0] === sub; })) sub = subs.length ? subs[0][0] : null;
      row1.innerHTML = TOPS.map(function (t) { return button(t[0], t[1], t[0] === st.top, 1); }).join('');
      row2.innerHTML = subs.map(function (x) { return button(x[0], x[1], x[0] === sub, 2); }).join('');
      row2.hidden = !subs.length;
      wrap.classList.toggle('no-sub', !subs.length);
      var showTags = st.top === 'tag' && !subs.length && tagNames.length > 0;
      tagList.hidden = !showTags;
      note.hidden = !!subs.length || showTags; note.textContent = EMPTY[st.top] || '';
      var single = !!sub && sub !== 'all';
      sb.classList.toggle('sb-single', single);
      cats.forEach(function (d) {
        var on = tabOf(d) === st.top && (sub === 'all' || d.dataset.id === sub);
        d.classList.toggle('sb-off', !on);
        if (single && on) { if (!d.open) { d.dataset.was = '0'; setOpen(d, true); } }   // header is hidden, so it must be open
        else if (d.dataset.was === '0') { delete d.dataset.was; setOpen(d, false); }   // back to how you left it
      });
      afterTabs();
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.l === '1') st.top = b.dataset.t; else st.sub[st.top] = b.dataset.t;
      try { sessionStorage.setItem('sb-tab', JSON.stringify(st)); } catch (e) {}
      // picking a tab ends a search, except a search of only #tags on notes.html: that stays, and each tab shows
      // its own list narrowed to the matching notes (the Tag tab shows the tags, with the searched ones selected)
      if (input && input.value && !tagSearch) { input.value = ''; filter(); keyState(); }
      apply();
      if (tagSearch) filter();
    });
    apply();
    tabsOff = function (searching) { sb.classList.toggle('sb-searching', searching); };
    // G: the search's groups when it is only #tags (the sidebar keeps its tabs: the Tag tab with those tags selected,
    // the other tabs narrowed to those notes; on notes.html the table shows them too), or null
    tagMode = function (G) {
      var on = {};
      if (G) G.forEach(function (g) { g.terms.forEach(function (t) { t.vs.forEach(function (v) { if (v) on[v] = true; }); }); });
      tagList.querySelectorAll('.sb-tagrow').forEach(function (a) { a.classList.toggle('is-current', !!on[norm(a.dataset.tag)]); });
    };
    toTagTab = function () { if (st.top !== 'tag') { st.top = 'tag'; apply(); } };   // (not saved as your tab choice)
    toNotesTab = function () {   // the Type tab, All, to show the notes a tag under a note leads to (saved, so the
      if (st.top === 'tag') return;   // next note you open shows them too); already looking at the tags: that tag gets selected there
      if (st.top !== 'type' || (st.sub.type && st.sub.type !== 'all')) {
        st.top = 'type'; st.sub = Object.assign({}, st.sub, { type: 'all' }); apply();
        try { sessionStorage.setItem('sb-tab', JSON.stringify(st)); } catch (e) {}
      }
    };

    // on a note page: the note's tags (from data/notes.js) as grey boxes under the citation.
    // Clicking a tag searches for "#tag" in the sidebar, staying on the note; Shift/Option-click adds it (AND / OR).
    // Cmd/Ctrl-click opens notes.html#tag, the list of that tag's notes, in a new tab.
    var page = decodeURIComponent((location.pathname.split('/').pop() || '').replace(/\.html$/, ''));
    var crumbs = document.querySelector('.doc .crumbs');
    var mine = NT[page] || [];
    if (crumbs && mine.length) {
      var box = document.createElement('div'); box.className = 'doc-tags';
      box.innerHTML = mine.map(function (t) {
        return '<a data-tag="' + t + '"' +
          ' href="' + (TAG_PAGE ? ROOT + TAG_PAGE + '#' + encodeURIComponent(t) : '#') + '"><span class="doc-hash">#</span>' + t + '</a>';
      }).join('');
      crumbs.insertAdjacentElement('afterend', box);
      box.addEventListener('click', function (e) {
        var a = e.target.closest('a[data-tag]'); if (!a || !input) return;
        if (e.metaKey || e.ctrlKey) return;   // Cmd/Ctrl-click: notes.html#tag in a new tab
        e.preventDefault();
        if (!e.shiftKey && !e.altKey) toNotesTab();
        searchFor('#' + a.dataset.tag, e);
      });
    }
  })();

  // every ":pdf" link (notes and course syllabi) opens its PDF in a new tab
  sb.querySelectorAll('a.sb-pdf').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });

  // the lists (everything under the search bar and tabs) go in one box that scrolls by itself, so the scrollbar
  // runs beside the lists and never beside the search and tabs
  var sc = document.createElement('div'); sc.className = 'sb-list';
  Array.prototype.slice.call(sb.children).forEach(function (el) {
    if (!el.classList.contains('sb-top') && !el.classList.contains('sb-tabs')) sc.appendChild(el);
  });
  sb.appendChild(sc);
  // the scrollbar, drawn over the lists' right edge so it takes no room from them; drag it to scroll
  var thumb = document.createElement('div'); thumb.className = 'sb-thumb'; thumb.hidden = true;
  sb.appendChild(thumb);
  function placeThumb() {
    var h = sc.clientHeight, all = sc.scrollHeight;
    thumb.hidden = all <= h + 1;
    sb.classList.toggle('has-thumb', !thumb.hidden);
    if (thumb.hidden) return;
    var th = Math.max(24, h * h / all);
    thumb.style.height = th + 'px';
    thumb.style.top = (sc.offsetTop + (h - th) * sc.scrollTop / (all - h)) + 'px';
  }
  sc.addEventListener('scroll', placeThumb, { passive: true });
  window.addEventListener('resize', placeThumb);
  if (window.ResizeObserver) {   // lists opening, closing, filtering or switching tabs change the height
    var ro = new ResizeObserver(placeThumb);
    ro.observe(sc); Array.prototype.forEach.call(sc.children, function (el) { ro.observe(el); });
  }
  thumb.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var y0 = e.clientY, s0 = sc.scrollTop, h = sc.clientHeight, all = sc.scrollHeight, th = thumb.offsetHeight;
    thumb.setPointerCapture(e.pointerId);
    function move(ev) { sc.scrollTop = s0 + (ev.clientY - y0) * (all - h) / Math.max(1, h - th); }
    function up() { thumb.removeEventListener('pointermove', move); thumb.removeEventListener('pointerup', up); thumb.removeEventListener('pointercancel', up); }
    thumb.addEventListener('pointermove', move); thumb.addEventListener('pointerup', up); thumb.addEventListener('pointercancel', up);
  });

  // 2. mark the current page. Courses (and anything inside them) only open
  //    when you click them; the current page never opens them by itself.
  var here = location.pathname.split('/').pop() || 'index.html';
  sb.querySelectorAll('a[href]').forEach(function (a) {
    if (a.classList.contains('sb-pdf') || a.classList.contains('sb-tagrow')) return;   // tag entries are marked by markTag()
    if (a.classList.contains('sb-seerow')) return;   // a chapter that is a section of another note: that note's own entry is the current one
    var file = a.getAttribute('href').split('#')[0].split('/').pop();
    if (file === here) {
      a.classList.add('is-current');
      if (a.classList.contains('sb-twin')) return;       // a reprinted paper in a volume: marked, but the volume stays as it is
      var vol = a.closest('details.sb-volume');
      if (vol && !vol.open) { vol.dataset.auto = '1'; vol.open = true; }   // a chapter: open its volume to show it
      if (a.closest('.sb-sub') && !vol) return;          // inside a course: leave it closed
      var g = a.closest('.sb-group');
      if (g && !g.open) { g.dataset.auto = '1'; g.open = true; }   // e.g. open Papers to show the note
    }
  });
  function shown(el) { return el.checkVisibility ? el.checkVisibility() : el.offsetParent !== null; }
  var cur = Array.prototype.find.call(sb.querySelectorAll('a.is-current'), shown);
  var savedScroll = null;
  try { savedScroll = sessionStorage.getItem('sb-scroll'); } catch (e) {}
  if (cur && savedScroll === null) {   // first page of a visit: centre the current entry (moves only the sidebar, never the page)
    var cr = cur.getBoundingClientRect(), sr = sc.getBoundingClientRect();
    sc.scrollTop += (cr.top - sr.top) - (sr.height - cr.height) / 2;
  }

  // 3. filter
  var input = sb.querySelector('.sb-top input');
  var empty = sb.querySelector('.sb-empty:not(.sb-tabempty)');   // "No matching notes" (not the tabs' "No tags yet" line)
  var filtering = false;
  var before = null;

  // Search marks: the matched letters in each matching entry get <mark class="sb-hit"> (white, blue underline).
  // Lowercasing goes one character at a time so the positions stay right even for "İ" (which lowercases to 2 characters).
  // Accents are dropped too, so "bogazici" finds "Boğaziçi" and "sahin" finds "Şahin" (and the other way round).
  function low1(c) {
    var d = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (d.length !== 1) d = c;
    var l = d.toLowerCase();
    if (l === 'ı') l = 'i';
    return l.length === 1 ? l : d;
  }
  function lower(s) { var out = ''; for (var i = 0; i < s.length; i++) out += low1(s[i]); return out; }
  function clearMarks() {
    var ms = sb.querySelectorAll('mark.sb-hit');
    if (!ms.length) return;
    var labs = [];
    Array.prototype.forEach.call(ms, function (m) {
      var lab = m.closest('.sb-label'); if (labs.indexOf(lab) === -1) labs.push(lab);
      m.parentNode.replaceChild(document.createTextNode(m.textContent), m);
    });
    labs.forEach(function (lab) { if (lab) lab.normalize(); });
  }
  function markLabel(lab, q, except) {   // except: a part of the label to leave alone (its author line)
    var nodes = [], w = document.createTreeWalker(lab, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (!except || !except.contains(n)) nodes.push(n);
    var text = '', starts = [];
    nodes.forEach(function (nd) { starts.push(text.length); text += nd.textContent; });
    var low = lower(text), ranges = [], i = low.indexOf(q);
    while (i !== -1) { ranges.push([i, i + q.length]); i = low.indexOf(q, i + q.length); }
    if (!ranges.length) return;
    nodes.forEach(function (nd, k) {      // a match may run across the author line and the title: mark each part
      var s = starts[k], t = nd.textContent, e = s + t.length, parts = [];
      ranges.forEach(function (r) { var a = Math.max(r[0], s), b = Math.min(r[1], e); if (a < b) parts.push([a - s, b - s]); });
      if (!parts.length) return;
      var f = document.createDocumentFragment(), last = 0;
      parts.forEach(function (pr) {
        if (pr[0] > last) f.appendChild(document.createTextNode(t.slice(last, pr[0])));
        var m = document.createElement('mark'); m.className = 'sb-hit'; m.textContent = t.slice(pr[0], pr[1]); f.appendChild(m);
        last = pr[1];
      });
      if (last < t.length) f.appendChild(document.createTextNode(t.slice(last)));
      nd.parentNode.replaceChild(f, nd);
    });
  }

  // lowercase, without accents, spaces or punctuation: "Stephen M. Walt" -> "stephenmwalt", "Şahin" -> "sahin"
  function norm(x) {
    return String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
  }
  // the same, but keeping the spaces between words, for title: ("The War Puzzle" -> "the war puzzle"), so that a word can't
  // be found across the end of one word and the start of the next
  function normWords(x) {
    return String(x).normalize('NFD').replace(/[\u0300-\u036f'’‘]/g, '').toLowerCase().replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // Splits a search into "or" groups; each group has phrases of plain words and field terms (see "Searching" in filter()).
  var FIELDS = { title: 'title', t: 'title', author: 'author', a: 'author', year: 'year', y: 'year', journal: 'journal', j: 'journal',
                 publisher: 'publisher', p: 'publisher', series: 'series', tag: 'tag' };
  function parseQuery(raw) {
    var groups = [], g, cur, phrase;
    function newGroup() { g = { text: [], terms: [] }; groups.push(g); cur = null; phrase = null; }
    newGroup();
    raw.trim().split(/\s+/).forEach(function (tok) {
      if (!tok) return;
      if (tok === 'OR' || tok === '|' || tok === '||') { newGroup(); return; }   // only in capitals: "war or peace" is just words
      if (tok === 'AND' || tok === '&' || tok === '&&') { cur = null; phrase = null; return; }
      var f = null, v = tok, m;
      if (tok.charAt(0) === '#') { f = 'tag'; v = tok.slice(1); }
      else if ((m = /^([a-z]+):(.*)$/i.exec(tok)) && FIELDS[m[1].toLowerCase()]) { f = FIELDS[m[1].toLowerCase()]; v = m[2]; }
      if (f && cur && cur.f === f && /,\s*$/.test(cur.raw)) cur.raw += ' ' + v;   // "#realism, #liberalism": another choice for the same field
      else if (f) { cur = { f: f, raw: v }; g.terms.push(cur); phrase = null; }
      else if (cur && !cur.closed) cur.raw += ' ' + v;                           // a field's value runs on: journal:foreign policy
      else { if (phrase === null) { phrase = g.text.length; g.text.push(v); } else g.text[phrase] += ' ' + v; return; }
      if (f === 'tag' && !/,\s*$/.test(v)) cur.closed = true;                 // a #tag ends there
    });
    groups = groups.filter(function (x) { return x.text.length || x.terms.length; });
    groups.forEach(function (x) {
      x.terms.forEach(function (t) {
        t.vs = t.raw.split(',').map(t.f === 'title' ? normWords : norm).filter(Boolean);   // the choices; none yet ("author:") matches everything
        if (!t.vs.length) t.vs = [''];
      });
    });
    return groups.length ? groups : [{ text: [], terms: [] }];
  }

  // clicking a tag, author, year, journal, publisher or series on a note: searches for it.
  // Shift-click adds it to the current search (AND); Alt/Option-click adds it as an alternative (OR).
  function searchFor(q, e) {
    if (!input) return;
    var now = input.value.trim();
    input.value = now && e && e.shiftKey ? now + ' ' + q : now && e && e.altKey ? now + ' OR ' + q : q;
    document.documentElement.classList.remove('closed');   // show the sidebar if it was hidden
    filter(); keyState();
    sc.scrollTop = 0;
  }

  // tells the page the search changed: window.SB_SEARCH is null when the box is empty
  function publish(x) {
    window.SB_SEARCH = x;
    var ev; try { ev = new Event('sb-search'); } catch (e) { ev = document.createEvent('Event'); ev.initEvent('sb-search', false, false); }
    document.dispatchEvent(ev);
  }

  function filter() {
    var q = input.value.trim().toLowerCase();
    var G0 = q ? parseQuery(input.value) : null;
    var tagsOnly = !!G0 && G0.every(function (g) {
      return !g.text.length && g.terms.length && g.terms.every(function (t) { return t.f === 'tag'; });
    });
    tagSearch = tagsOnly;
    tabsOff(!!q && !tagsOnly);   // while searching, every category is searched and shown with its header
    tagMode(tagsOnly ? G0 : null);
    // Search covers the notes you have written (Papers, Books), and the courses: a course whose name matches shows whole
    // (closed); otherwise a course shows opened to the readings that match, written or not (author, year and journal come
    // from the syllabus for a reading without a note).
    var items = Array.prototype.filter.call(sb.querySelectorAll('.sb-item'), function (li) {
      return !li.closest('[data-id="courses"]') && (!li.querySelector('.sb-planned') || li.closest('details.sb-volume'));   // a volume's planned chapters are searched, like a course's readings
    });
    var coursesGroup = sb.querySelector('details[data-id="courses"]');
    var courseLis = coursesGroup ? coursesGroup.querySelectorAll(':scope > ul > li') : [];
    clearMarks();

    if (!q) {
      if (coursesGroup) coursesGroup.hidden = false;
      items.forEach(function (li) { li.hidden = false; });
      sb.querySelectorAll('li, details').forEach(function (el) { el.hidden = false; });
      if (before) { groups.forEach(function (d) { d.open = before[d.dataset.id]; }); before = null; }
      empty.hidden = true;
      filtering = false;
      try { sessionStorage.removeItem('sb-q-toggles'); } catch (e) {}   // the search is over: forget its opened and closed lists
      publish(null);
      return;
    }
    if (!filtering) {
      before = {};
      groups.forEach(function (d) { before[d.dataset.id] = d.open; });
      filtering = true;
    }
    var any = false;
    var mq = lower(input.value.trim());
    // Searching (details from data/notes.js):
    //   by field:   title:balance of power   author:walt   author:StephenMWalt   year:1998   year:199 (the 1990s)   journal:european political science
    //               publisher:cambridge   series:cambridge studies   #realism (or tag:realism); t: a: y: j: p: are short for title: author: year: journal: publisher:
    //   AND:        terms separated by spaces (or AND) must all match:  #realism year:1998   author:walt AND journal:foreign policy
    //   OR:         either side may match:  #realism OR #liberalism   year:1979 OR journal:world politics
    //               AND binds first:  #realism year:1998 OR #liberalism  =  (realism from 1998) or liberalism
    //               AND and OR only work in capitals; "and" and "or" in lowercase are ordinary words ("war and peace")
    //   commas:     choices within one field:  journal:world politics, international organization   #realism, #liberalism
    // Capitals, spaces and punctuation are ignored in field values, and the start or part of a name is enough.
    // Other words search titles and names as before.
    var G = parseQuery(input.value), NOTES = window.NOTES || {};
    function noteOf(li) {
      if (li.dataset.k && NOTES[li.dataset.k]) return NOTES[li.dataset.k];   // notes in Papers and Books (planned chapters too)
      var a = li.querySelector('a.sb-row[href]'); if (!a) return null;
      return NOTES[decodeURIComponent(a.getAttribute('href').split('/').pop().replace(/\.html.*$/, ''))] || null;
    }
    function oneHit(n, f, v) {
      if (!v) return true;   // "author:" with nothing after it yet
      if (!n) return false;
      if (f === 'tag') return (n.tags || []).some(function (x) { return norm(x).indexOf(v) === 0; });
      if (f === 'year') return String(n.year || '').indexOf(v) === 0;
      if (f === 'author') {
        var full = n.author || '';
        var noInitials = full.replace(/\b[A-Za-z]\.\s*/g, ' ');   // "Stephen M. Walt" -> "Stephen Walt", "J. David Singer" -> "David Singer"
        return norm(full).indexOf(v) !== -1 || norm(noInitials).indexOf(v) !== -1;
      }
      if (f === 'title') return normWords(n.title || '').indexOf(v) !== -1;
      return norm(n[f] || '').indexOf(v) !== -1;   // journal, publisher, series
    }
    // the parts of a title that title: matched, as the title has them ("two level" -> "Two-Level"), to underline them
    function titleParts(title, t) {
      var low = lower(title), out = [];
      t.vs.forEach(function (v) {
        if (!v) return;
        var m = new RegExp(v.split(' ').join('[^a-z0-9]+')).exec(low);   // v has only letters, digits and spaces
        if (m && low.length === title.length) out.push(title.substr(m.index, m[0].length));
      });
      return out;
    }
    function groupHit(li, n, grp) { return textHit(li.textContent, n, grp); }
    function textHit(text, n, grp) {
      var txt = lower(String(text));
      return grp.text.every(function (p) { return txt.indexOf(lower(p)) !== -1; }) &&
             grp.terms.every(function (t) { return t.vs.some(function (v) { return oneHit(n, t.f, v); }); });
    }
    // shows or hides one entry, and underlines what matched; true when it matches
    function show(li, n) {
      var grp = null;
      G.some(function (x) { if (groupHit(li, n, x)) { grp = x; return true; } return false; });
      li.hidden = !grp;
      if (grp) {
        any = true;
        var lab = li.querySelector('.sb-label'), ay = lab && lab.querySelector('.sb-ay');
        // field matches are underlined too: author: the name, year: the year, title: the words found in it; #tag, journal: and publisher: aren't shown
        // in the entry, so the title is underlined instead
        if (lab && ay) {
          var by = ay.textContent.replace(/\s*·?\s*\d{4}\s*$/, '').replace(/^\*\s*/, ''), yr = (ay.textContent.match(/\d{4}/) || [''])[0];
          var title = lab.textContent.slice(lab.textContent.indexOf(ay.textContent) + ay.textContent.length).trim();
          var done = {};
          grp.terms.forEach(function (t) {
            if (t.vs.every(function (v) { return !v; })) return;   // "author:" with nothing after it yet
            if (t.f === 'title') { titleParts(title, t).forEach(function (w) { markLabel(lab, lower(w), ay); }); return; }
            var k = t.f === 'author' ? 'by' : t.f === 'year' ? 'yr' : 'title';
            if (done[k]) return; done[k] = true;
            if (k === 'by' && by) markLabel(ay, lower(by));
            else if (k === 'yr' && yr) markLabel(ay, yr);
            else if (k === 'title' && title) markLabel(lab, lower(title));
          });
          if (done.title) return true;   // the whole title is already underlined
        }
        grp.text.forEach(function (p) {
          Array.prototype.forEach.call(li.querySelectorAll('.sb-label'), function (l) { markLabel(l, lower(p)); });
        });
      }
      return !!grp;
    }
    items.forEach(function (li) { show(li, noteOf(li)); });
    // edited volumes: when the volume itself matches (its title, editor, year or publisher), it shows whole and closed,
    // like a course by name; otherwise it opens to the chapters that matched (done with the categories below)
    var volHit = {};
    sb.querySelectorAll('details.sb-volume').forEach(function (d) {
      var v = NOTES[d.dataset.id.slice(4)], lab = d.querySelector(':scope > summary .sb-label');
      if (!v || !lab) return;
      var vn = { author: v.editor, year: v.year, title: v.title, publisher: v.publisher }, grp = null;
      G.some(function (x) { if (textHit(lab.textContent + ' ' + v.title, vn, x)) { grp = x; return true; } return false; });
      if (!grp) return;
      volHit[d.dataset.id] = true; any = true;
      grp.text.forEach(function (p) { markLabel(lab, lower(p)); });
      d.querySelectorAll('.sb-item').forEach(function (r) { r.hidden = false; });
    });
    // the search, for other parts of the page (the table on notes.html): which "or" group a note matches, if any
    publish({ groups: G, titleParts: titleParts, match: function (n, text) {
      var hit = null;
      G.some(function (x) { if (textHit(text, n, x)) { hit = x; return true; } return false; });
      return hit;
    } });
    // week labels and groups: show only if they still contain a visible item
    sb.querySelectorAll('.sb-week').forEach(function (w) {
      var n = w.nextElementSibling, show = false;
      while (n && !n.classList.contains('sb-week')) { if (!n.hidden && n.classList.contains('sb-item')) show = true; n = n.nextElementSibling; }
      w.hidden = !show;
    });
    // courses: shown whole (closed) when the name matches; otherwise opened to the readings that match
    var SYLS = {};
    (window.SYLLABI || []).forEach(function (S) { SYLS[S.id] = S; });
    function readingOf(li) {   // a reading's details: its note's, or the syllabus's for a reading without a note
      var n = noteOf(li); if (n) return n;
      var S = SYLS[li.dataset.s], p = S && S.papers[li.dataset.p];
      return p ? { author: p.a, year: p.y, title: p.t, journal: p.j } : null;
    }
    var anyCourse = false;
    Array.prototype.forEach.call(courseLis, function (li) {
      var lab = li.querySelector('.sb-label');   // the course's own name (the first label in its entry)
      var grp = null;   // courses: by name only, in a group with no field terms
      G.some(function (x) {
        if (!x.terms.length && x.text.length && lab && x.text.every(function (p) { return lower(lab.textContent).indexOf(lower(p)) !== -1; })) { grp = x; return true; }
        return false;
      });
      var tree = li.querySelector(':scope > details.sb-course');
      var reads = tree ? tree.querySelectorAll('.sb-item') : [];
      var branches = tree ? Array.prototype.slice.call(tree.querySelectorAll('details.sb-tree')) : [];
      var hit = !!grp;
      if (hit) {   // the course by name: all of it, closed
        grp.text.forEach(function (p) { markLabel(lab, lower(p)); });
        Array.prototype.forEach.call(reads, function (r) { r.hidden = false; });
        branches.forEach(function (d) { d.hidden = false; if (d.parentElement.tagName === 'LI') d.parentElement.hidden = false; });
        if (tree) tree.open = false;
      } else if (tree) {   // its readings: only those that match, with the weeks and sections around them open
        Array.prototype.forEach.call(reads, function (r) { var ok = show(r, readingOf(r)); r.hidden = !ok; if (ok) hit = true; });
        branches.reverse().forEach(function (d) {   // innermost first
          var has = Array.prototype.some.call(d.querySelectorAll('.sb-item'), function (r) { return !r.hidden; });
          d.hidden = !has; if (d.parentElement.tagName === 'LI') d.parentElement.hidden = !has;
          d.open = has;
        });
        tree.open = hit;
      }
      li.hidden = !hit;
      if (hit) { anyCourse = true; any = true; }
    });
    if (coursesGroup) { coursesGroup.hidden = !anyCourse; coursesGroup.open = anyCourse; }
    Array.prototype.slice.call(groups).filter(function (d) { return !d.closest('[data-id="courses"]'); }).reverse().forEach(function (d) {
      if (volHit[d.dataset.id]) { d.hidden = false; d.parentElement.hidden = false; d.open = false; return; }   // the whole volume, closed
      var has = Array.prototype.some.call(d.querySelectorAll('.sb-item'), function (li) { return !li.hidden; });
      var li = d.closest('li');
      if (li && d.parentElement === li) li.hidden = !has;
      d.hidden = !has;
      d.open = has;
    });
    if (tagsOnly) {   // the tabs are showing: "No matching notes" only when the tab's own list has none left
      var shown = Array.prototype.filter.call(sb.querySelectorAll('details.sb-group'), function (d) { return d.parentElement === sc && !d.classList.contains('sb-off'); });
      empty.hidden = !shown.length || !sb.querySelector('.sb-taglist').hidden || shown.some(function (d) { return !d.hidden; });
    } else empty.hidden = any;
    // lists you opened or closed yourself during this search stay that way, also on the next page
    var mine = searchToggles();
    Object.keys(mine).forEach(function (id) {
      var d = sb.querySelector('details[data-id="' + id + '"]');
      if (d && !d.hidden) d.open = mine[id];
    });
  }
  // Lists opened or closed by hand while searching, kept for that search only (for this browser tab):
  // a new search starts fresh, and clearing the search goes back to how the lists were before it.
  var TOGGLES = 'sb-q-toggles';
  function searchToggles() {
    var q = input.value.trim(), t = null;
    try { t = JSON.parse(sessionStorage.getItem(TOGGLES)); } catch (e) {}
    if (!t || t.q !== q) {
      t = { q: q, ids: {} };
      try { if (q) sessionStorage.setItem(TOGGLES, JSON.stringify(t)); else sessionStorage.removeItem(TOGGLES); } catch (e) {}
    }
    return t.ids;
  }
  sb.addEventListener('click', function (e) {
    var sum = e.target.closest('summary'), d = sum && sum.parentElement;
    if (!filtering || !d || d.tagName !== 'DETAILS' || !d.dataset.id || e.target.closest('a')) return;
    setTimeout(function () {   // after the list has opened or closed
      var ids = searchToggles();
      ids[d.dataset.id] = d.open;
      try { sessionStorage.setItem(TOGGLES, JSON.stringify({ q: input.value.trim(), ids: ids })); } catch (e) {}
    }, 0);
  });
  input.addEventListener('input', filter);
  // Key hints: "F" while you are not in the box, a clickable "esc" while you type in it
  var field = input.closest('.sb-field'), escBtn = sb.querySelector('.sb-esc');
  function keyState() {
    if (!field) return;
    field.classList.toggle('focus', document.activeElement === input);
    field.classList.toggle('has-text', !!input.value);
  }
  ['focus', 'blur', 'input'].forEach(function (ev) { input.addEventListener(ev, keyState); });
  keyState();
  var fBtn = sb.querySelector('.sb-key-f');
  if (fBtn) fBtn.addEventListener('click', function () { input.focus(); input.select(); });   // same as pressing F
  if (escBtn) {
    escBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });   // keep the cursor in the box
    escBtn.addEventListener('click', function () { input.value = ''; filter(); input.focus(); keyState(); });
  }
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (input.value) { input.value = ''; filter(); keyState(); }   // first Esc clears the search
      else input.blur();                                              // Esc on an empty box leaves it
    }
  });

  // Expand/collapse strip, copied from the Steam-style site: click it, or press ], to hide or show the sidebar
  var root = document.documentElement;
  var rail = document.querySelector('.rail');   // the strip is in each page's HTML, so the page never shifts when this runs
  if (!rail) {
    rail = document.createElement('aside');
    rail.className = 'rail';
    rail.setAttribute('aria-hidden', 'true');
    rail.appendChild(document.createElement('div'));
    sb.insertAdjacentElement('afterend', rail);
  }
  rail.addEventListener('click', function () { root.classList.toggle('closed'); });
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key === ']' && !e.ctrlKey && !e.metaKey && !e.altKey && !(t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) {
      e.preventDefault(); root.classList.toggle('closed');
    }
  });

  // Collapse all / expand all button (next to the search bar). Its icon shows what the next click does:
  // arrows pointing in = collapse all (something is open), arrows pointing out = expand all (everything is closed).
  var btn = sb.querySelector('.sb-toggle-all');
  var ARROWS_IN  = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h4V5M3 3l6 6M5 15h4v4M3 21l6-6M19 9h-4V5M15 9l6-6M19 15h-4v4M15 15l6 6"/></svg>';
  var ARROWS_OUT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 4h4v4M14 10l6-6M8 20H4v-4M4 20l6-6M16 20h4v-4M14 14l6 6M8 4H4v4M4 4l6 6"/></svg>';
  function btnTargets() {
    if (sb.classList.contains('sb-single'))   // one category, header hidden: fold its course trees instead
      return Array.prototype.slice.call(sb.querySelectorAll('.sb-group:not(.sb-off) details.sb-course'));
    return Array.prototype.filter.call(groups, function (d) { return !d.classList.contains('sb-tree') && !d.classList.contains('sb-off'); });   // course trees stay as they are; only the categories on screen
  }
  function btnIcon() {
    if (!btn) return;
    var these = btnTargets(), anyOpen = these.some(function (d) { return d.open; });
    var mode = !these.length ? 'none' : anyOpen ? 'in' : 'out';
    if (btn.dataset.mode === mode) return;
    btn.dataset.mode = mode;
    btn.innerHTML = mode === 'out' ? ARROWS_OUT : ARROWS_IN;
    btn.title = mode === 'none' ? 'Nothing to collapse here' : mode === 'in' ? 'Collapse all' : 'Expand all';
    btn.setAttribute('aria-label', btn.title);
    btn.classList.toggle('is-idle', mode === 'none');   // e.g. Papers or Books alone: nothing folds
  }
  if (btn) btn.addEventListener('click', function () {
    var these = btnTargets();
    var anyOpen = these.some(function (d) { return d.open; });
    these.forEach(function (d) { d.open = !anyOpen; });
    // Collapsing is also a reset: every branch you opened inside the course trees closes too, so expanding again
    // shows the categories (or courses) with nothing left open inside them. Saved once, not branch by branch.
    if (anyOpen) {
      sb.querySelectorAll('details.sb-tree[open]').forEach(function (d) {
        if (these.indexOf(d) !== -1) return;   // already handled above
        d.dataset.auto = '1'; d.open = false; saved[d.dataset.id] = false;
      });
      try { sessionStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    }
    btnIcon();
  });
  if (btn) {
    sb.addEventListener('toggle', btnIcon, true);   // any category or course opened or closed
    afterTabs = btnIcon;   // tab changed
    btnIcon();
  }

  // Ctrl+F / Cmd+F searches the article, not the sidebar: the browser's find skips "inert" parts of the page,
  // so the sidebar is made inert when you press it, and works again as soon as the mouse moves over it.
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'f' || e.key === 'F')) sb.inert = true;
  }, true);
  function wake(e) {
    if (!sb.inert) return;
    var r = sb.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) sb.inert = false;
  }
  document.addEventListener('mousemove', wake);
  document.addEventListener('pointerdown', wake, true);

  // F jumps to the search box (showing the sidebar if it is hidden), unless you are typing somewhere
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !(t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) {
      e.preventDefault();
      root.classList.remove('closed');
      sb.inert = false;
      input.focus();
      input.select();
    }
  });

  // Keep the sidebar's scroll position when moving between pages (as on the Steam-style site)
  // The search stays as you move between pages (opening a note, Notes in the navbar, Back): it is kept for this
  // browser tab and put back here, before the sidebar's scroll position, which was measured with it showing.
  // A new tab starts with an empty search; Esc or clearing the box clears it everywhere.
  if (input) {
    input.setAttribute('autocomplete', 'off');   // the browser's own form restore would fight this
    var keptQ = ''; try { keptQ = sessionStorage.getItem('sb-q') || ''; } catch (e) {}
    if (keptQ && !input.value) { input.value = keptQ; filter(); keyState(); }
  }
  if (savedScroll !== null) sc.scrollTop = +savedScroll;
  placeThumb();   // later pages: the sidebar stays where you left it
  window.addEventListener('pagehide', function () {
    try {
      sessionStorage.setItem('sb-scroll', String(sc.scrollTop));
      if (input) sessionStorage.setItem('sb-q', input.value);
    } catch (e) {}
  });

  // notes.html#realism (a tag clicked on a note, or in the Tag tab on another page): put "#realism" in the search box,
  // so the search is the one thing filtering the table and the sidebar, and Esc shows everything again.
  // The #realism is then taken off the address.
  function tagFromHash() {
    if (!input || !/(^|\/)notes\.html$/.test(location.pathname) || location.hash.length < 2) return;
    var t = decodeURIComponent(location.hash.slice(1));
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    toTagTab();
    searchFor('#' + t);
  }
  tagFromHash();
  window.addEventListener('hashchange', tagFromHash);
  // Back to a page: the browser puts the last search back in the box, so run it again (otherwise the box would say
  // #realism while everything shows)
  window.addEventListener('pageshow', function () { if (input && input.value.trim()) { filter(); keyState(); } });

  // Everything above is done: uncover the sidebar (see "no flicker" in sidebar.css)
  document.documentElement.classList.add('sb-ready');

})();

// ---------- footnote popups: point at a marker like [a] to read its footnote without scrolling down ----------
// The popup sits above the marker, with a small pointer down to it (below it instead near the top of the window).
// On a touch screen, a tap opens it and a tap elsewhere closes it. Clicking a marker with a mouse still jumps to
// the footnote at the bottom, as before. Styles: "footnote popups" in doc.css (and in a colour-scheme file, for pages with their own colour scheme).
(function () {
  var marks = document.querySelectorAll('.doc .body sup a[href^="#fn-"]');
  if (!marks.length) return;
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var pop = document.createElement('div'); pop.className = 'fn-pop'; pop.hidden = true;
  document.body.appendChild(pop);
  var cur = null, hideTimer = null;
  function text(a) {
    var p = document.getElementById(a.getAttribute('href').slice(1)); if (!p) return '';
    var c = p.cloneNode(true), back = c.querySelector('a[href^="#ref-"]');
    if (back) back.remove();                                  // the footnote's own [a] link back up
    return '<span class="fn-pop-l">' + a.textContent + '</span> ' + c.innerHTML.trim();
  }
  function show(a) {
    clearTimeout(hideTimer);
    if (cur === a && !pop.hidden) return;
    cur = a; pop.innerHTML = text(a); pop.hidden = false;
    var r = ink(a), col = document.querySelector('.doc .body').getBoundingClientRect();
    var w = pop.offsetWidth, h = pop.offsetHeight, gap = 5;   // the 4px pointer, then about 1px to the marker
    var top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nb-h')) || 0;
    var above = r.top - h - gap > top + 8;                    // room above, under the navbar?
    var x = Math.min(Math.max(r.left + r.width / 2 - w / 2, col.left), col.right - w);
    pop.classList.toggle('fn-below', !above);
    pop.style.left = (x + scrollX) + 'px';
    pop.style.top = ((above ? r.top - h - gap : r.bottom + gap) + scrollY) + 'px';
    pop.style.setProperty('--ax', (r.left + r.width / 2 - x - 4) + 'px');   // the pointer, under the marker
  }
  function ink(a) {   // the marker's letters, not its line box (which is taller), so the gap is measured from what you see
    var rg = document.createRange(); rg.selectNodeContents(a);
    var r = rg.getBoundingClientRect(), fs = parseFloat(getComputedStyle(a).fontSize);
    var pad = (r.height - fs) / 2;   // the font's own space above and below the letters
    return { left: r.left, width: r.width, top: r.top + pad, bottom: r.bottom - pad };
  }
  function hide() { pop.hidden = true; cur = null; }
  function hideSoon() { clearTimeout(hideTimer); hideTimer = setTimeout(hide, 150); }   // time to move onto the popup
  marks.forEach(function (a) {
    a.addEventListener('mouseenter', function () { if (!touch) show(a); });
    a.addEventListener('mouseleave', function () { if (!touch) hideSoon(); });
    a.addEventListener('click', function (e) { if (touch) { e.preventDefault(); if (cur === a) hide(); else show(a); } });
  });
  pop.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });   // you can move onto it to click a link
  pop.addEventListener('mouseleave', hideSoon);
  document.addEventListener('click', function (e) { if (touch && cur && !pop.contains(e.target) && e.target !== cur) hide(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  window.addEventListener('resize', hide);
})();
