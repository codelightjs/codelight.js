| Highlighter | Whole file, as it arrives | Compared with fastest | Per update, last 10% of the file | Slowest update | Finished file, once | Size (gzipped) |
|---|---|---|---|---|---|---|
| codelight.js | 7,644 ms | 1.0× | 6.00 ms | 32.0 ms | 21.3 ms | 11.8 KB |
| codelight.js, re-highlighting everything | 31,236 ms | 4.1× | 24.9 ms | 109 ms | 21.8 ms | same as above |
| highlight.js | 33,932 ms | 4.4× | 24.3 ms | 134 ms | 23.1 ms | 11.1 KB |
| Prism | 35,320 ms | 4.6× | 29.6 ms | 98.5 ms | 23.4 ms | 7.7 KB |
| Shiki | 218,029 ms | 28.5× | 190 ms | 585 ms | 175 ms | 71.6 KB |
| Shiki + @shikijs/stream | 8,982 ms | 1.2× | 6.99 ms | 70.9 ms | 174 ms | 72.2 KB |
