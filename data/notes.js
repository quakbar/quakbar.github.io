/* Notes: each note's details and tags, and the list of tags. The one place this information is kept.
   Built from it: each note's citation line (under its title), the sidebar's Papers and Books lists, its Tag tab,
   its search (author:, year:, journal:, publisher:, #tag), and the tags under each note's citation.

   To add a note: make its page in notes/ (copy another note's page and change its title and text), then add its entry here.
   Its entry in Papers or Books, its citation line and its :pdf link (notes/pdfs/<file>.pdf) then appear by themselves.

   NOTES: one entry per note, under the note's file name without .html.
     type:      "paper", "book", "volume" (an edited volume) or "chapter" (a chapter in a volume)
     author:    full name as published ("Stephen M. Walt"); several authors: "Robert Keohane and Joseph Nye"
     year, title (a book's title without italics; they are added when shown)
     short:     optional shorter title for the sidebar ("Diplomacy and Domestic Politics")
     papers:    journal, volume, issue, pages, and doi or jstor (leave out what a paper doesn't have)
     books:     place, publisher, series if any, and isbn if you want it shown ("978-0198273387")
     volumes:   editor instead of author ("Clay Clemens"; several: "Robert Keohane and Joseph Nye"), year, title, place,
                publisher. A volume has no page of its own: in Books it opens to show its chapters, like a course.
                Its :pdf is the whole book, notes/pdfs/<key>.pdf (pdf: false to leave it out).
     chapters:  in (the volume's key, e.g. "Clemens1997_nato"), author, title, pages, doi if any, tags; year only if it
                differs from the volume's (a reprint). A chapter's page goes in notes/ like any note's.
     tags:      the note's tags, lowercase with hyphens, without the #. The first three show on the note, then "+N more".

   The notes appear in Papers and Books in the order they are listed here.

   TAGS: every tag, in any order (the sidebar sorts them). A tag listed here shows in the Tag tab
   even before any note has it (with a count of 0). To create a tag, add it here. */

window.TAGS = [
  "constructivism", "ir-theory", "liberalism", "realism", "neorealism",
  "foreign-policy", "war-and-peace", "wedging", "alliance",
  "europe"
];

window.NOTES = {
  "Mearsheimer2010_europe": {
    type: "paper", author: "John J. Mearsheimer", year: 2010, title: "Why Is Europe Peaceful Today?",
    journal: "European Political Science", volume: "9", issue: "3", pages: "387–397", doi: "10.1057/eps.2010.24",
    tags: ["realism", "war-and-peace", "europe"]
  },
  "Putnam1988_diplomacy": {
    type: "paper", author: "Robert D. Putnam", year: 1988, title: "Diplomacy and Domestic Politics: The Logic of Two-Level Games", short: "Diplomacy and Domestic Politics",
    journal: "International Organization", volume: "42", issue: "3", pages: "427–460", doi: "10.1017/S0020818300027697",
    tags: ["foreign-policy"]
  },
  "Singer1961_level": {
    type: "paper", author: "J. David Singer", year: 1961, title: "The Level-of-Analysis Problem in International Relations",
    journal: "World Politics", volume: "14", issue: "1", pages: "77–92", jstor: "2009557",
    tags: ["ir-theory"]
  },
  "Thompson1995_principal": {
    type: "paper", author: "William R. Thompson", year: 1995, title: "Principal Rivalries",
    journal: "Journal of Conflict Resolution", volume: "39", issue: "2", pages: "195–223", doi: "10.1177/0022002795039002001",
    tags: ["war-and-peace"]
  },
  "Walt1998_international": {
    type: "paper", author: "Stephen M. Walt", year: 1998, title: "International Relations: One World, Many Theories",
    journal: "Foreign Policy", issue: "110", pages: "29–46", jstor: "1149275",
    tags: ["ir-theory", "realism", "liberalism", "constructivism"]
  },
  "Waltz1979_theory": {
    type: "book", author: "Kenneth N. Waltz", year: 1979, title: "Theory of International Politics",
    place: "Reading, MA", publisher: "Addison-Wesley",
    tags: ["ir-theory", "neorealism"]
  },
  "Vasquez1993_war": {
    type: "book", author: "John A. Vasquez", year: 1993, title: "The War Puzzle",
    place: "Cambridge", publisher: "Cambridge University Press", series: "Cambridge Studies in International Relations 27",
    tags: ["war-and-peace"]
  },
  "Clemens1997_nato": {
    type: "volume", editor: "Clay Clemens", year: 1997, title: "NATO and the Quest for Post-Cold War Security",
    place: "London", publisher: "Palgrave Macmillan"
  },
  "Asmus1997_nato": {
    type: "chapter", in: "Clemens1997_nato", author: "Ronald D. Asmus", title: "NATO’s Double Enlargement: New Tasks, New Members",
    pages: "61–86", doi: "10.1007/978-1-349-26000-3_5",
    tags: ["alliance", "europe"]
  },
  "Suganami1996_causes": {
    type: "book", author: "Hidemi Suganami", year: 1996, title: "On the Causes of War",
    place: "Oxford", publisher: "Clarendon Press", isbn: "978-0198273387",
    tags: ["war-and-peace"]
  },
  "Schelling1966_arms": {
    type: "book", author: "Thomas C. Schelling", year: 1966, title: "Arms and Influence",
    place: "New Haven", publisher: "Yale University Press", series: "The Henry L. Stimson Lectures",
    tags: ["war-and-peace"]
  }
};

// a chapter takes what it doesn't set from its volume: the year, place and publisher, and the volume's title and
// editor as book and editor (so year: and publisher: searches find it too)
Object.keys(window.NOTES).forEach(function (k) {
  var n = window.NOTES[k], v = n.type === 'chapter' && window.NOTES[n.in];
  if (!v) return;
  if (!n.year) n.year = v.year; else if (n.year !== v.year) n.reprint = true;
  ['place', 'publisher'].forEach(function (f) { if (!n[f]) n[f] = v[f]; });
  n.book = v.title; n.editor = v.editor;
});

// each note's tags, for the parts of the sidebar that only need those
window.NOTE_TAGS = {};
Object.keys(window.NOTES).forEach(function (k) { window.NOTE_TAGS[k] = window.NOTES[k].tags || []; });
