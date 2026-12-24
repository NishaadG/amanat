"""Turns the drawn pages into what a branch scanner gives: slightly tilted, grey, noisy JPEG pages in one PDF per claim.
Run: python make/scan.py [case ids]"""
import glob, io, json, os, sys
import cv2, numpy as np
import pymupdf as fitz
HERE = os.path.dirname(os.path.abspath(__file__)); CASES = os.path.join(HERE, '..', 'cases')
index = json.load(open(os.path.join(CASES, 'cases.json'), encoding='utf-8'))

def scan(img, rng, tilt, noise, ruin):
    h, w = img.shape[:2]; img = img.astype(np.float32)
    if ruin:  # a photocopy of a photocopy: thin grey ink, out of focus, with a dark band over the lower rows
        img = cv2.GaussianBlur(img, (0, 0), 4.2); img = 255 - (255 - img) * 0.42
        band = np.exp(-((np.arange(h) - h * 0.47) / (h * 0.16)) ** 2)[:, None, None]; img = img * (1 - 0.35 * band) + 205 * 0.35 * band
    angle = tilt + rng.normal(0, 0.12); m = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1.0); m[:, 2] += rng.normal(0, 3, 2)
    img = cv2.warpAffine(img, m, (w, h), flags=cv2.INTER_LINEAR, borderValue=(236, 238, 238))
    shade = np.linspace(1.0, 0.95 + rng.random() * 0.04, w)[None, :, None] * np.linspace(0.985, 1.0, h)[:, None, None]
    img = img * shade * np.array([0.975, 0.99, 0.995])[None, None, :]
    img = cv2.GaussianBlur(img, (0, 0), 0.75) + rng.normal(0, noise, (h, w, 1))
    for _ in range(rng.integers(6, 18)):  # dust
        x, y = int(rng.integers(0, w)), int(rng.integers(0, h)); cv2.circle(img, (x, y), int(rng.integers(1, 3)), (120, 120, 120), -1)
    return np.clip(img, 0, 255).astype(np.uint8)

for c in index:
    if len(sys.argv) > 1 and c['id'] not in sys.argv[1:]: continue
    rng = np.random.default_rng(int(c['id']) * 7 + 2026); pdf = fitz.open()
    for f in sorted(glob.glob(os.path.join(CASES, 'raw', c['id'], '*.png'))):
        img = scan(cv2.imread(f), rng, c['scan']['tilt'], c['scan']['noise'], c['scan'].get('ruin') and c['scan']['ruin'] in os.path.basename(f))
        ok, jpg = cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 74]); pg = pdf.new_page(width=595, height=842); pg.insert_image(pg.rect, stream=jpg.tobytes())
    pdf.set_metadata({'title': f"Synthetic claim file {c['id']}", 'author': '', 'producer': '', 'creator': ''})
    out = os.path.join(CASES, f"{c['id']}.pdf"); pdf.save(out, garbage=4, deflate=True); print(c['id'], len(pdf), 'pages', os.path.getsize(out) // 1024, 'KB')
