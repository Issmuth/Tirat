
const fs = require('fs');
let content = fs.readFileSync('app/library/page.tsx', 'utf8');

// Fix first broken string
content = content.replace(
  /className=\{g-surface-container-lowest border-2 \\\\ rounded-xl p-8 shadow-sm hover:shadow-xl hover:shadow-primary\/5 transition-all flex flex-col relative overflow-hidden\\\\\}/g,
  'className={g-surface-container-lowest border-2 rounded-xl p-8 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all flex flex-col relative overflow-hidden }'
);

// Fix second broken string
content = content.replace(
  /className=\{\\\\\s*ext-\[10px\] px-2\.5 py-1\.5 rounded-lg uppercase tracking-widest font-bold \\\\\}/g,
  'className={	ext-[10px] px-2.5 py-1.5 rounded-lg uppercase tracking-widest font-bold }'
);

fs.writeFileSync('app/library/page.tsx', content);

