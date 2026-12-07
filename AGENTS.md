# Project architecture

- Classify signup failures in `src/lib/signup-errors.ts`, decoding function HTTP response bodies before choosing UI messages; function transport errors otherwise hide the actual Auth rejection.