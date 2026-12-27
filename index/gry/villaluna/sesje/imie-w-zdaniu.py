# Całe zdanie z imieniem w jednym przebiegu modelu; polską wymowę mają tylko litery w {} (życzenie OP, zatwierdzone 26.12).
# Ten sam sposób na żywo: mowa/robotnik.js, funkcja powiedz. Z programu do nagrań potrzebne są:
#   S – cztery sesje modelu, IDX – numery liter, TTL i DP – style głosów, GL – przepisy głosów, SR, KAW, rng, wyr – wyrównanie głośności.
# Przykład: jeden('Ay, {Zosia}, no pasa nada.', 'luis', tempo=.88), potem ton() i jasno() według tabelki w imiona-b.txt.
import re, unicodedata
import numpy as np
from scipy.signal import lfilter

def koduj(t, l): return [IDX[ord(c)] for c in f'<{l}>' + t + f'</{l}>']

def jeden(tekst, kto, kr=10, tempo=1.):
    g = GL[kto]; a, im, b = re.match(r'(.*)\{(.*)\}(.*)', tekst, re.S).groups()
    N_ = lambda s: unicodedata.normalize('NFKD', s.replace('ł', 'ł')); a, im, b = N_(a), N_(im), N_(b)
    t = a + im + b; o0 = 4 + len(a); o1 = o0 + len(im); p = g.get('p', 1); E = []
    st = sum(TTL[q] * k for q, k in g['w'])[None].astype(np.float32); sd = sum(DP[q] * k for q, k in g['w'])[None].astype(np.float32)
    for l in ('es', 'pl'):  # to samo zdanie zakodowane dwa razy
        ii = np.array([[int(x) for x in koduj(t, l)]], np.int64); tm = np.ones((1, 1, ii.shape[1]), np.float32)
        d = float(S['duration_predictor'].run(None, dict(text_ids=ii, style_dp=sd, text_mask=tm))[0].flat[0])
        E.append((d, S['text_encoder'].run(None, dict(text_ids=ii, style_ttl=st, text_mask=tm))[0]))
    e = E[0][1].copy(); e[:, :, o0:o1] = E[1][1][:, :, o0:o1]  # z polskiej wersji tylko litery imienia, długość z hiszpańskiej
    du = E[0][0] / (1.05 * g.get('tempo', 1) * tempo / p); n = int(np.ceil(du * SR / KAW)); lm = np.ones((1, 1, n), np.float32)
    x = rng.standard_normal((1, 144, n)).astype(np.float32)
    for k in range(kr):
        x = S['vector_estimator'].run(['denoised_latent'], dict(noisy_latent=x, text_emb=e, style_ttl=st, latent_mask=lm, text_mask=tm,
            current_step=np.array([k], np.float32), total_step=np.array([kr], np.float32)))[0]
    w = S['vocoder'].run(None, dict(latent=x))[0].ravel()[:int(du * SR)]
    if p != 1: w = np.interp(np.arange(0, len(w), p), np.arange(len(w)), w)
    return wyr(w)

def ton(x, st): r = 2 ** (st / 12); return np.interp(np.arange(0, len(x), r), np.arange(len(x)), x)
def jasno(x, f=1500, db=5): a = np.exp(-2 * np.pi * f / SR); lo = lfilter([1 - a], [1, -a], x); return lo + (x - lo) * 10 ** (db / 20)
