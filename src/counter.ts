import * as fs from 'fs';
import * as readline from 'readline';
import { performance } from 'perf_hooks';
import { MinHeap, WordCount } from './heap';

export interface FileResult {
  path: string;
  elapsedMs: number;
  ramDeltaMB: number;
  top20: WordCount[];
}

export async function processFile(filePath: string): Promise<FileResult> {
  const ramBefore = process.memoryUsage().heapUsed;
  const start = performance.now();

  const counts = new Map<string, number>();

  await new Promise<void>((resolve, reject) => {
    const stream = fs.createReadStream(filePath, { encoding: 'utf8', highWaterMark: 256 * 1024 });
    const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

    rl.on('line', (line) => {
      if (line.length > 0) {
        const prev = counts.get(line);
        counts.set(line, prev === undefined ? 1 : prev + 1);
      }
    });

    rl.on('close', resolve);
    rl.on('error', reject);
    stream.on('error', reject);
  });

  const heap = new MinHeap(20);
  for (const entry of counts) {
    heap.push(entry);
  }

  const elapsedMs = Math.round(performance.now() - start);
  const ramAfter = process.memoryUsage().heapUsed;
  const ramDeltaMB = (ramAfter - ramBefore) / (1024 * 1024);

  return { path: filePath, elapsedMs, ramDeltaMB, top20: heap.toSortedDesc() };
}
