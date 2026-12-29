// Turns the data in cv.json into the HTML page that gets printed to PDF.

const LABELS = {
  en: {
    experience: 'Experience', skills: 'Skills', projects: 'Projects', education: 'Education',
    certifications: 'Certifications', languages: 'Languages', present: 'Present', portrait: 'Portrait of',
  },
  it: {
    experience: 'Esperienza', skills: 'Competenze', projects: 'Progetti', education: 'Formazione',
    certifications: 'Certificazioni', languages: 'Lingue', present: 'oggi', portrait: 'Ritratto di',
  },
};

export const LANGUAGES = Object.keys(LABELS);

// Replaces every { "en": …, "it": … } in the data with the text for one language.
function localize(value, lang, path = 'cv') {
  if (Array.isArray(value)) return value.map((v, i) => localize(v, lang, `${path}[${i}]`));
  if (value === null || typeof value !== 'object') return value;
  if (LANGUAGES.some((l) => l in value)) {
    if (!value[lang]) throw new Error(`Missing "${lang}" text at ${path} in cv.json`);
    return value[lang];
  }
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, lang, `${path}.${k}`)]));
}

const escape = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const link = (label, url) => (url ? `<a href="${escape(url)}">${escape(label)}</a>` : escape(label));

const list = (items, render) => (items ?? []).map(render).join('\n');

const optional = (value, render) => (value ? render(value) : '');

const section = (title, items, body) =>
  items?.length ? `<section><h2>${title}</h2><div class="body">${body}</div></section>` : '';

const entry = ({ title, date, sub, body }) => `
  <article>
    <header><h3>${title}</h3><span class="date">${date}</span></header>
    <p class="sub">${sub}</p>
    ${body}
  </article>`;

export function render(data, lang) {
  const cv = localize(data, lang);
  const t = LABELS[lang];

  // "2015" stays as it is, "2015-10" becomes "Oct 2015"
  const date = (value) => {
    const match = /^(\d{4})(?:-(0[1-9]|1[0-2]))?$/.exec(value);
    if (!match) throw new Error(`Bad date "${value}" in cv.json: use YYYY-MM or YYYY`);
    if (!match[2]) return match[1];
    return new Date(Date.UTC(match[1], match[2] - 1))
      .toLocaleDateString(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  };
  // an entry without an end date is still going
  const period = ({ start, end }) => `${date(start)} – ${end ? date(end) : t.present}`;
  const place = (name, url, detail) =>
    `<b>${link(name, url)}</b>${optional(detail, (v) => ` · ${escape(v)}`)}`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<title>${escape(cv.name)} — CV</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="top">
  <div>
    <h1>${escape(cv.name)}</h1>
    <p class="title">${escape(cv.title)}${optional(cv.location, (v) => ` <span>${escape(v)}</span>`)}</p>
    <ul class="contact">
      ${optional(cv.email, (v) => `<li>${link(v, `mailto:${v}`)}</li>`)}
      ${list(cv.links, (l) => `<li>${link(l.label, l.url)}</li>`)}
    </ul>
  </div>
  ${optional(cv.photo, (v) => `<img src="${escape(v)}" alt="${t.portrait} ${escape(cv.name)}">`)}
</header>

<p class="summary">${escape(cv.summary)}</p>

${section(t.experience, cv.experience, list(cv.experience, (job) => entry({
    title: escape(job.role),
    date: period(job),
    sub: place(job.organization, job.url, job.location),
    body: optional(job.summary, (v) => `<p>${escape(v)}</p>`)
      + optional(job.highlights?.length, () => `<ul>${list(job.highlights, (h) => `<li>${escape(h)}</li>`)}</ul>`),
  })))}

${section(t.skills, cv.skills, `<dl>${list(cv.skills, (s) =>
    `<div><dt>${escape(s.label)}</dt><dd>${escape(s.items.join(', '))}</dd></div>`)}</dl>`)}

${section(t.projects, cv.projects, `<div class="projects">${list(cv.projects, (p) => `
  <article>
    <h3>${link(p.name, p.url)}</h3>
    <p class="sub">${escape(p.tech)}</p>
    <p>${escape(p.summary)}</p>
  </article>`)}</div>${optional(cv.projectsNote, (v) => `<p class="note">${escape(v)}</p>`)}`)}

${section(t.education, cv.education, list(cv.education, (e) => entry({
    title: escape(e.degree),
    date: period(e),
    sub: place(e.school, e.url, e.detail),
    body: '',
  })))}

${section(t.certifications, cv.certifications, `<p>${escape((cv.certifications ?? []).join(' · '))}</p>`)}

${section(t.languages, cv.languages, `<p class="languages">${list(cv.languages, (l) =>
    `<span><b>${escape(l.name)}</b> ${escape(l.level)}</span>`)}</p>`)}
</body>
</html>
`;
}
