// Lists the pictures of a chapter, for generate.mjs: node art/all.mjs people|2|3|4|5|6
import { AFTER } from './world/after.mjs';
import { ALPS } from './world/alps.mjs';
import { MARYLAND } from './world/maryland.mjs';
import { ORBIT } from './world/orbit.mjs';
import { TOKYO } from './world/tokyo.mjs';

const books = { 2: TOKYO, 3: MARYLAND, 4: ALPS, 5: ORBIT, 6: AFTER };
const tall = (p) => p.height > p.width;
const what = process.argv[2];
const names = what === 'people'
  ? Object.values(books).flatMap((b) => Object.keys(b).filter((n) => tall(b[n])))
  : Object.keys(books[what]).filter((n) => !tall(books[what][n]));
console.log(names.join(','));
