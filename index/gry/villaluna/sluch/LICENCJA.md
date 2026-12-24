# Rozpoznawanie mowy w Villalunie

Gra rozpoznaje mowę na urządzeniu osoby grającej. Nagranie z mikrofonu nie jest nigdzie wysyłane ani zapisywane.

- `vosk.js`, `vosk.wasm`: Vosk w WebAssembly z pakietu [vosk-browser 0.0.8](https://www.npmjs.com/package/vosk-browser) (Ciaran O'Reilly), na podstawie [Vosk](https://github.com/alphacep/vosk-api) i [Kaldi](https://github.com/kaldi-asr/kaldi). Licencja Apache 2.0. Zmiana: plik `.wasm` jest wyjęty z kodu i leży osobno.
- `es.tar.gz`: model `vosk-model-small-es-0.42` (Alpha Cephei), pobrany z [rhasspy/vosk-models](https://huggingface.co/rhasspy/vosk-models). Licencja Apache 2.0. Zmiana: ogólny model językowy jest zastąpiony listą zdań `zdania.txt`, dlatego plik jest mniejszy.
- `robotnik.js`, `zdania.txt`: napisane dla tej gry.

Treść licencji Apache 2.0: https://www.apache.org/licenses/LICENSE-2.0
