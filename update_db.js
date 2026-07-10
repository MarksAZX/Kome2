const fs = require('fs');
let code = fs.readFileSync('src/db.ts', 'utf8');
code = code.replace("export class KomeDatabase extends Dexie {", `export interface FoodCache {
  fdcId: number;
  description: string;
  foodNutrients: any[];
  searchTerms: string;
  lastUsed: number;
}

export class KomeDatabase extends Dexie {
  foodCache!: Table<FoodCache>;
`);
code = code.replace("this.version(4).stores({", "this.version(5).stores({ foodCache: 'fdcId, searchTerms, lastUsed' });\n    this.version(4).stores({");
fs.writeFileSync('src/db.ts', code);
