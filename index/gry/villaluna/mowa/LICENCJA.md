# Głos na żywo

- Model mowy: **Supertonic 3** (Supertone Inc., licencja OpenRAIL-M, https://huggingface.co/Supertone/supertonic-3), ten sam,
  którym nagrano kwestie w `glosy/`. Gra pobiera wersję int8 przygotowaną przez projekt sherpa-onnx, udostępnioną w paczkach
  npm `@3sln/donki-lle-voice-multi`, `-2` i `-3` (0.1.1). Adresy i sumy kontrolne są w `pliki.js`.
- Silnik: **onnxruntime-web** 1.31.1 (Microsoft, licencja MIT): `ort.wasm.min.mjs`, `ort-wasm-simd-threaded.mjs`.

Głosy są syntetyczne i nie należą do żadnej prawdziwej osoby. Nie wolno ich używać do podszywania się pod ludzi ani do wprowadzania w błąd.
