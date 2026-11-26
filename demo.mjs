import {solve} from './planner.mjs';
import {sample} from './example.mjs';
import {readFile} from 'node:fs/promises';
try {
  const input = process.argv[2] ? JSON.parse(await readFile(process.argv[2], 'utf8')) : sample;
  console.log(JSON.stringify(solve(input), null, 2));
} catch (error) { console.error(error.message); process.exitCode = 2; }
