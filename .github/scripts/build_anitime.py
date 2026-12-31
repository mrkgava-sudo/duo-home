#!/usr/bin/env python3
"""Собирает пакет AniTime: кадры из GIF-ов твика AniTime -> base64 PNG -> public/repo.json."""
import base64
import io
import json
import os
import shutil
import tarfile
import tempfile
import urllib.request

from PIL import Image, ImageSequence

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TARBALL = 'https://github.com/imod-commission/AniTime/archive/refs/heads/main.tar.gz'


def png_b64(img):
    buf = io.BytesIO()
    img.save(buf, format='PNG', optimize=True)
    return base64.b64encode(buf.getvalue()).decode('ascii')


def main():
    tmp = tempfile.mkdtemp()
    try:
        tgz = os.path.join(tmp, 'anitime.tar.gz')
        urllib.request.urlretrieve(TARBALL, tgz)
        with tarfile.open(tgz, 'r:gz') as tf:
            tf.extractall(tmp)
        bundle = None
        for dirpath, _dirnames, _filenames in os.walk(tmp):
            if dirpath.endswith('AniTime.bundle'):
                bundle = dirpath
                break
        if not bundle:
            raise SystemExit('AniTime.bundle not found')

        data = {'a': {}, 's': {}}
        for ch in '0123456789:':
            name = 'colon' if ch == ':' else ch
            anim = Image.open(os.path.join(bundle, 'animated', name + '.gif'))
            data['a'][ch] = [png_b64(fr.convert('RGBA')) for fr in ImageSequence.Iterator(anim)]
            still = Image.open(os.path.join(bundle, 'static', name + '.gif'))
            data['s'][ch] = png_b64(still.convert('RGBA'))

        with open(os.path.join(ROOT, 'tweaks/AniTime/tweak.js'), encoding='utf-8') as f:
            template = f.read()
        script = template.replace('__DIGITS__', json.dumps(data, separators=(',', ':')))

        with open(os.path.join(ROOT, 'tweaks/AniTime/package.json'), encoding='utf-8') as f:
            meta = json.load(f)
        with open(os.path.join(ROOT, 'tweaks/AniTime/icon.b64'), encoding='utf-8') as f:
            icon = f.read().strip()

        pkg = {
            'id': meta['id'],
            'name': meta['name'],
            'version': meta['version'],
            'author': meta['author'],
            'section': meta['section'],
            'description': meta['description'],
            'iconData': icon,
            'prefs': meta['prefs'],
            'script': script,
        }

        repo_path = os.path.join(ROOT, 'public/repo.json')
        with open(repo_path, encoding='utf-8') as f:
            repo = json.load(f)
        pkgs = repo['packages']
        out = []
        found = False
        for p in pkgs:
            pid = p.get('id')
            if pid == pkg['id']:
                out.append(pkg)
                found = True
            elif pid == 'com.lober.anitime':
                continue  # старый дубль AniTime
            else:
                out.append(p)
        if not found:
            out.append(pkg)
        repo['packages'] = out
        with open(repo_path, 'w', encoding='utf-8') as f:
            json.dump(repo, f, ensure_ascii=False, indent=2)
            f.write('\n')
        print('AniTime: script %d bytes, repo.json updated' % len(script))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main()
