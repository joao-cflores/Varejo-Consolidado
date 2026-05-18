# Word Counter

Conta as 20 palavras mais frequentes em arquivos `.txt` de qualquer tamanho, processando múltiplos arquivos em paralelo.

## Pré-requisitos

*   Node.js 18+
*   npm

## Como rodar

```
# Instalar dependências
npm install

# Compilar TypeScript
npm run build

# Executar com um arquivo
node dist/index.js "C:\caminho\para\words_100.txt"

# Executar com múltiplos arquivos — basta adicionar mais caminhos separados por espaço
node dist/index.js "C:\caminho\para\words_100.txt" "C:\caminho\para\words_1000.txt" "C:\caminho\para\words_10000.txt"

# Caminhos com espaços precisam de aspas obrigatoriamente
```

### Exemplo de saída

```
Arquivo: /data/words_1000000.txt
Tempo: 843 ms
casa: 12345
sol: 9876
azul: 5432
...
palavra20: 100
```

## Abordagem

A solução lê cada arquivo linha por linha via stream, conta as palavras em um dicionário em memória e ao final extrai o top 20 sem precisar ordenar o dicionário inteiro. Nenhuma biblioteca externa foi usada — apenas módulos nativos do Node.js (`fs`, `readline`, `perf_hooks`).

### Leitura em stream

O arquivo nunca é carregado inteiro na memória. `readline` lê linha por linha a partir de um stream de 256 KB, o que permite processar arquivos de qualquer tamanho com uso de memória estável.

### Contagem com dicionário

Cada palavra lida é registrada em um `Map<string, number>` — a estrutura de dicionário nativa do JavaScript. Palavras repetidas apenas incrementam o contador existente. O uso de memória cresce com o número de **palavras únicas** no arquivo, não com o total de linhas.

### Extração do top 20

Ao fim da contagem, um min-heap de tamanho fixo 20 percorre o dicionário uma única vez e mantém apenas as 20 palavras mais frequentes. Isso evita ordenar o dicionário inteiro quando ele pode ter centenas de milhares de entradas.

### Múltiplos arquivos em paralelo

Quando mais de um arquivo é passado na linha de comando, todos são processados ao mesmo tempo via `Promise.all`.

### Medição de RAM

A memória usada é medida diretamente no código com `process.memoryUsage().heapUsed`, capturado antes e depois de processar cada arquivo. O valor mostra quanto o processo cresceu em memória durante aquele arquivo.

## Resultados

Medidos em Node.js v22, Windows 11, arquivos lidos do arquivo local.  
RAM usada = quanto o heap JS cresceu durante o processamento de cada arquivo.

| Linhas | Tempo | RAM usada |
| --- | --- | --- |
| 100 | 9 ms | 0.6 MB |
| 1.000 | 8 ms | 0.2 MB |
| 10.000 | 14 ms | 0.8 MB |
| 100.000 | 33 ms | 4.4 MB |
| 1.000.000 | 185 ms | 12.1 MB |
| 10.000.000 | 1.895 ms | 21.3 MB |
| 100.000.000 | 29.082 ms | 13.9 MB |
| 1.000.000.000 | 163.214 ms | 33.6 MB |

### Observações sobre escalabilidade

**Tempo** cresce aproximadamente linear com o número de linhas — esperado, pois a leitura em stream é O(N) e a contagem no Map é O(1) amortizado por linha.

**RAM** cresce com o número de **palavras únicas**, não com o total de linhas. A partir de certo ponto o vocabulário do arquivo se esgota e palavras novas deixam de aparecer — por isso a memória estabiliza mesmo com arquivos muito maiores.

## Estrutura do projeto

```
src/
  heap.ts     — MinHeap<WordCount> de tamanho fixo para top-K
  counter.ts  — stream readline + Map + heap, retorna FileResult
  index.ts    — entry point, Promise.all sobre os arquivos passados via argv
```