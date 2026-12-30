/* The Courses section of the sidebar. Read by assets/js/sidebar.js; edit courses here only.
   The sidebar sorts them itself by the course number in the title (242, 340, 634, 8832), so the order here doesn't matter.

   who:      the small line above the title ("Teacher · School · Year")
   title:    the course's name
   syllabus: the id of its reading list in data/syllabi/ (the course then opens to its weeks and readings)
   page:     its page, from the site's top folder (the course then links there)
   pdf:      its PDF, from the site's top folder, linked as :pdf on the course
   source:   for a course with a syllabus: the page where the syllabus is published, linked as :source on the course
   A course with neither is listed in grey, as planned. */

window.COURSES = [
  { who: "Aksoy · Boğaziçi · Spring 2027", title: "POLS242: Introduction to International Relations", page: "notes/AksoyPOLS242.html", pdf: "notes/pdfs/POLS242.pdf" },
  { who: "Levy · Rutgers · Fall 2025",    title: "POLS 634: Foreign Policy Analysis",   syllabus: "LevyPOLS634", source: "https://www.jackslevy.com/teaching" },
  { who: "Levy · Columbia · Spring 2026", title: "POLSGR8832: Theories of War and Peace", syllabus: "LevyPOLSGR8832", source: "https://www.jackslevy.com/teaching" },
  { who: "Şahin · Boğaziçi · Spring 2026", title: "POLS340: Foreign Policy",             page: "notes/SahinPOLS340.html", pdf: "notes/pdfs/POLS340.pdf" }
];
