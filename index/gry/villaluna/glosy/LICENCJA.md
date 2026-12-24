# Nagrania głosów

Kwestie postaci i narratora wygenerowano modelem mowy **Supertonic 3** (Supertone Inc., licencja OpenRAIL-M,
https://huggingface.co/Supertone/supertonic-3) z emocją, tempem i pauzami dobranymi do każdego zdania
i wyrównano pod względem głośności.

Wyjątek: kwestie Magi Luz (`luz/`) wygenerowano modelem **Qwen3-TTS-12Hz-1.7B** (Alibaba Cloud, licencja Apache 2.0,
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign). Głos powstał z samego opisu słownego, bez próbki czyjegokolwiek głosu.

Głosy są syntetyczne: nie należą do żadnej prawdziwej osoby i nikogo nie naśladują.
Nie wolno ich używać do podszywania się pod ludzi ani do wprowadzania w błąd.

`spis.json`: postać → klucz kwestii → wersja pliku albo lista wariantów (`klucz.mp3`, `klucz_2.mp3`, …), a w wariancie po wersji
stoją początki dalszych zdań w setnych sekundy. Klucz liczy funkcja `klucz` w `lektor.js`.
