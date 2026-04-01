const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'PropertyEditor.jsx');
let code = fs.readFileSync(file, 'utf8');

// Replace all occurrences of problematic renderContentSelect calls with safe .concat() version
const replacements = [
  {
    search: /{renderContentSelect\('Target Page', 'targetPage', \[\{value: '', label: 'None'\}, \.\.\.component\.pages\?\.map\(p => \({value: p\.id, label: p\.name}\)\) \|\| \[\]\]\)}/g,
    replace: `{renderContentSelect('Target Page', 'targetPage', [{value: '', label: 'None'}].concat(component.pages ? component.pages.map(p => ({value: p.id, label: p.name})) : []))}`
  },
  {
    search: /{renderContentSelect\('CTA Target Page', 'cta\.targetPage', \[\{value: '', label: 'None'\}, \.\.\.component\.pages\?\.map\(p => \({value: p\.id, label: p\.name}\)\) \|\| \[\]\]\)}/g,
    replace: `{renderContentSelect('CTA Target Page', 'cta.targetPage', [{value: '', label: 'None'}].concat(component.pages ? component.pages.map(p => ({value: p.id, label: p.name})) : []))}`
  },
  {
    search: /{renderContentSelect\('Button Target Page', 'targetPage', \[\{value: '', label: 'None'\}, \.\.\.component\.pages\?\.map\(p => \({value: p\.id, label: p\.name}\)\) \|\| \[\]\]\)}/g,
    replace: `{renderContentSelect('Button Target Page', 'targetPage', [{value: '', label: 'None'}].concat(component.pages ? component.pages.map(p => ({value: p.id, label: p.name())) : []))}`
  }
];

let count = 0;
replacements.forEach(r => {
  const before = code;
  code = code.replace(r.search, r.replace);
  if (code !== before) {
    count++;
  }
});

fs.writeFileSync(file, code, 'utf8');
console.log(`Fixed ${count} occurrences`);
