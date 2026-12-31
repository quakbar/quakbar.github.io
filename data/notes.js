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
     books:     place, publisher, series if any, seriesNo if the book has a number in it (27), and isbn if you
                want it shown ("978-0198273387"), or doi (shown instead of the isbn)
     volumes:   editor instead of author ("Clay Clemens"; several: "Robert Keohane and Joseph Nye"), year, title, place,
                publisher. A volume has no page of its own: in Books it opens to show its chapters, like a course.
                Its :pdf is the whole book, notes/pdfs/<key>.pdf (pdf: false to leave it out).
     chapters:  in (the volume's key, e.g. "Clemens1997_nato"), author, title, pages, doi if any, tags; year only if it
                differs from the volume's (a reprint). A chapter's page goes in notes/ like any note's.
                planned: true for a chapter with no page yet: listed dimmed in its volume, not clickable.
                see: for a chapter whose notes live in another note (a reprint). No page of its own.
                  "Waltz1979_theory#political-structures": a section of a bigger note. Links there, with a blue ↗.
                  "Vasquez1997_realist": the whole note (a reprinted paper). No ↗; highlighted like the paper's own entry.
                Planned and see chapters are left out of the notes table and the tag counts.
     added:     the day the note went on the site, day/month/year ("23/12/2026"); the notes table's last column.
                Leave it out if you don't know it: the cell is then empty.
     addedTime: optional, the time of day it went on the site, 24-hour ("23:40"). Not shown anywhere yet.
     tags:      the note's tags, lowercase with hyphens, without the #. They show on the note in this order.

   Papers and Books sort themselves by author (then year), so an entry can go anywhere here. A volume's chapters
   appear in the order they are listed here: list them in the book's order.

   TAGS: every tag, in any order (the sidebar sorts them). A tag listed here shows in the Tag tab
   even before any note has it (with a count of 0). To create a tag, add it here. */

window.TAGS = [
  "constructivism", "ir-theory", "liberalism", "realism", "neorealism",
  "foreign-policy", "war-and-peace", "wedging", "alliance",
  "europe", "levels-of-analysis", "rivalry", "philosophy-of-science",
  "democratic-peace", "interdependence", "balance-of-power", "nato"
];

window.NOTES = {
  "Izumikawa2013_coerce": {
    type: "paper", author: "Yasuhiro Izumikawa", year: 2013, title: "To Coerce or Reward? Theorizing Wedge Strategies in Alliance Politics",
    journal: "Security Studies", volume: "22", issue: "3", pages: "498–531", doi: "10.1080/09636412.2013.816121",
    tags: ["wedging", "alliance"],
    added: "31/12/2026", addedTime: "23:45"
  },
  "Mearsheimer2010_europe": {
    type: "paper", author: "John J. Mearsheimer", year: 2010, title: "Why Is Europe Peaceful Today?",
    journal: "European Political Science", volume: "9", issue: "3", pages: "387–397", doi: "10.1057/eps.2010.24",
    tags: ["realism", "war-and-peace", "europe"],
    added: "02/12/2026"
  },
  "Putnam1988_diplomacy": {
    type: "paper", author: "Robert D. Putnam", year: 1988, title: "Diplomacy and Domestic Politics: The Logic of Two-Level Games",
    journal: "International Organization", volume: "42", issue: "3", pages: "427–460", doi: "10.1017/S0020818300027697",
    tags: ["foreign-policy"],
    added: "02/12/2026"
  },
  "Singer1961_level": {
    type: "paper", author: "J. David Singer", year: 1961, title: "The Level-of-Analysis Problem in International Relations",
    journal: "World Politics", volume: "14", issue: "1", pages: "77–92", jstor: "2009557",
    tags: ["ir-theory", "levels-of-analysis"],
    added: "02/12/2026"
  },
  "Thompson1995_principal": {
    type: "paper", author: "William R. Thompson", year: 1995, title: "Principal Rivalries",
    journal: "Journal of Conflict Resolution", volume: "39", issue: "2", pages: "195–223", doi: "10.1177/0022002795039002001",
    tags: ["war-and-peace", "rivalry"],
    added: "02/12/2026"
  },
  "Vasquez1997_realist": {
    type: "paper", author: "John A. Vasquez", year: 1997, title: "The Realist Paradigm and Degenerative versus Progressive Research Programs: An Appraisal of Neotraditional Research on Waltz’s Balancing Proposition",
    journal: "American Political Science Review", volume: "91", issue: "4", pages: "899–912", doi: "10.2307/2952172",
    tags: ["ir-theory", "philosophy-of-science", "realism", "neorealism", "balance-of-power"]
  },
  "Walt1998_international": {
    type: "paper", author: "Stephen M. Walt", year: 1998, title: "International Relations: One World, Many Theories",
    journal: "Foreign Policy", issue: "110", pages: "29–46", jstor: "1149275",
    tags: ["ir-theory", "realism", "liberalism", "constructivism"],
    added: "02/12/2026"
  },
  "Waltz2000_structural": {
    type: "paper", author: "Kenneth N. Waltz", year: 2000, title: "Structural Realism after the Cold War",
    journal: "International Security", volume: "25", issue: "1", pages: "5–41", doi: "10.1162/016228800560372",
    tags: ["ir-theory", "neorealism", "democratic-peace", "nato", "interdependence", "balance-of-power"],
    added: "23/12/2026"
  },
  "Clemens1997_nato": {
    type: "volume", editor: "Clay Clemens", year: 1997, title: "NATO and the Quest for Post-Cold War Security",
    place: "London", publisher: "Palgrave Macmillan"
  },
  "Asmus1997_nato": {
    type: "chapter", in: "Clemens1997_nato", author: "Ronald D. Asmus", title: "NATO’s Double Enlargement: New Tasks, New Members",
    pages: "61–86", doi: "10.1007/978-1-349-26000-3_5",
    tags: ["nato", "europe"],
    added: "03/12/2026"
  },
  "Keohane1986_neorealism": {
    type: "volume", editor: "Robert O. Keohane", year: 1986, title: "Neorealism and Its Critics",
    place: "New York", publisher: "Columbia University Press"
  },
  "Keohane1986_realism": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Robert O. Keohane", title: "Realism, Neorealism, and the Study of World Politics",
    planned: true
  },
  "Waltz1979_laws": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Kenneth N. Waltz", title: "Laws and Theories", year: 1979,
    planned: true
  },
  "Waltz1979_reductionist": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Kenneth N. Waltz", title: "Reductionist and Systemic Theories", year: 1979,
    planned: true
  },
  "Waltz1979_political": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Kenneth N. Waltz", title: "Political Structures", year: 1979,
    see: "Waltz1979_theory#political-structures"
  },
  "Waltz1979_anarchic": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Kenneth N. Waltz", title: "Anarchic Orders and Balances of Power", year: 1979,
    planned: true
  },
  "Ruggie1986_continuity": {
    type: "chapter", in: "Keohane1986_neorealism", author: "John Gerard Ruggie", title: "Continuity and Transformation in the World Polity",
    planned: true
  },
  "Keohane1986_theory": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Robert O. Keohane", title: "Theory of World Politics",
    planned: true
  },
  "Cox1986_social": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Robert W. Cox", title: "Social Forces, States, and World Orders",
    planned: true
  },
  "Ashley1986_poverty": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Richard K. Ashley", title: "The Poverty of Neorealism",
    planned: true
  },
  "Gilpin1986_richness": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Robert Gilpin", title: "The Richness of the Tradition of Political Realism",
    planned: true
  },
  "Waltz1986_reflections": {
    type: "chapter", in: "Keohane1986_neorealism", author: "Kenneth N. Waltz", title: "Reflections on Theory of International Politics: A Response to My Critics",
    planned: true
  },
  "Morgenthau1948_politics": {
    type: "book", author: "Hans J. Morgenthau", year: 1948, title: "Politics Among Nations: The Struggle for Power and Peace",
    place: "New York", publisher: "Alfred A. Knopf",
    tags: ["ir-theory", "realism", "balance-of-power"],
    added: "31/12/2026"
  },
  "Schelling1966_arms": {
    type: "book", author: "Thomas C. Schelling", year: 1966, title: "Arms and Influence",
    place: "New Haven", publisher: "Yale University Press", series: "The Henry L. Stimson Lectures",
    tags: ["war-and-peace"],
    added: "02/12/2026"
  },
  "Suganami1996_causes": {
    type: "book", author: "Hidemi Suganami", year: 1996, title: "On the Causes of War",
    place: "Oxford", publisher: "Clarendon Press", isbn: "978-0198273387",
    tags: ["war-and-peace", "levels-of-analysis"],
    added: "02/12/2026"
  },
  "Vasquez1993_war": {
    type: "book", author: "John A. Vasquez", year: 1993, title: "The War Puzzle",
    place: "Cambridge", publisher: "Cambridge University Press", series: "Cambridge Studies in International Relations", seriesNo: 27, doi: "10.1017/CBO9780511583483",
    tags: ["war-and-peace"],
    added: "26/12/2026"
  },
  "Vasquez2003_realism": {
    type: "volume", editor: "John A. Vasquez and Colin Elman", year: 2003, title: "Realism and the Balancing of Power: A New Debate",
    place: "Upper Saddle River, NJ", publisher: "Prentice Hall"
  },
  "Elman2003_introduction": {
    type: "chapter", in: "Vasquez2003_realism", author: "Colin Elman", title: "Introduction: Appraising Balance of Power Theory",
    pages: "1–22", planned: true
  },
  "Vasquez1997_realist_reprint": {
    type: "chapter", in: "Vasquez2003_realism", author: "John A. Vasquez", title: "The Realist Paradigm and Degenerative versus Progressive Research Programs: An Appraisal of Neotraditional Research on Waltz’s Balancing Proposition", year: 1997,
    pages: "23–48", see: "Vasquez1997_realist"
  },
  "Waltz1979_theory": {
    type: "book", author: "Kenneth N. Waltz", year: 1979, title: "Theory of International Politics",
    place: "Reading, MA", publisher: "Addison-Wesley",
    tags: ["ir-theory", "neorealism", "levels-of-analysis", "balance-of-power"],
    added: "02/12/2026"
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
