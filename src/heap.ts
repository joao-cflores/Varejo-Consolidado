export type WordCount = [string, number];

export class MinHeap {
  private readonly data: WordCount[] = [];

  constructor(private readonly maxSize: number) {}

  get size(): number {
    return this.data.length;
  }

  private swap(i: number, j: number): void {

    const tmp = this.data[i] as WordCount;
    this.data[i] = this.data[j] as WordCount;
    this.data[j] = tmp;
  }

  private siftUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if ((this.data[parent] as WordCount)[1] <= (this.data[i] as WordCount)[1]) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  private siftDown(i: number): void {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && (this.data[left] as WordCount)[1] < (this.data[smallest] as WordCount)[1]) smallest = left;
      if (right < n && (this.data[right] as WordCount)[1] < (this.data[smallest] as WordCount)[1]) smallest = right;
      if (smallest === i) break;
      this.swap(i, smallest);
      i = smallest;
    }
  }

  push(entry: WordCount): void {
    if (this.data.length < this.maxSize) {
      this.data.push(entry);
      this.siftUp(this.data.length - 1);
    } else if (this.data.length > 0 && entry[1] > (this.data[0] as WordCount)[1]) {
      this.data[0] = entry;
      this.siftDown(0);
    }
  }

  toSortedDesc(): WordCount[] {
    return [...this.data].sort((a, b) => b[1] - a[1]);
  }
}
