import { processFile } from './counter';
import type { FileResult } from './counter';

function printResult(result: FileResult): void {
  console.log(`Arquivo: ${result.path}`);
  console.log(`Tempo: ${result.elapsedMs} ms`);
  for (const [word, count] of result.top20) {
    console.log(`${word}: ${count}`);
  }
}

async function main(): Promise<void> {
  const files = process.argv.slice(2);

  if (files.length === 0) {
    process.stderr.write('Uso: node dist/index.js <arquivo1.txt> [arquivo2.txt ...]\n');
    process.exit(1);
  }

  const results = await Promise.all(files.map(processFile));

  for (const result of results) {
    printResult(result);
  }
}

main().catch((err: unknown) => {
  process.stderr.write(String(err) + '\n');
  process.exit(1);
});
