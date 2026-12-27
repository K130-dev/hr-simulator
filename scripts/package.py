"""Build the downloadable LAN launchers from the same offline HTML as desktop."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
LAN = ROOT / 'lan'
GAME = ROOT / 'dist/index.html'
DEST = ROOT / 'downloads'
GO = os.environ.get('GO', 'go')
VERSION = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))['version']


def launcher(folder, system, arch):
    out = folder / f'{system}-{arch}'
    subprocess.run(
        [GO, 'build', '-trimpath', '-buildvcs=false', '-ldflags=-s -w', '-o', out, '.'],
        cwd=LAN, check=True, env=dict(os.environ, CGO_ENABLED='0', GOOS=system, GOARCH=arch)
    )
    return out


def bundle(folder, platform, files):
    name = f'HR-Chat-{platform}'
    path = folder / (name + '.zip')
    with ZipFile(path, 'w') as package:
        for filename, source in files.items():
            item = ZipInfo(f'{name}/{filename}')
            item.create_system = 3
            executable = filename.startswith('bin/') or filename.endswith(('.command', '.exe'))
            item.external_attr = (0o100755 if executable else 0o100644) << 16
            package.writestr(item, source.read_bytes(), compress_type=ZIP_DEFLATED)
    with ZipFile(path) as package:
        if package.testzip() or package.read(f'{name}/HR-Simulator.html') != GAME.read_bytes():
            raise RuntimeError(f'{name} failed verification')
    return path


def main():
    # go:embed reads lan/game.html at compile time, even if a previous copy exists.
    shutil.copyfile(GAME, LAN / 'game.html')
    goroot = Path(subprocess.check_output([GO, 'env', 'GOROOT'], cwd=LAN, text=True).strip())
    with TemporaryDirectory(dir=ROOT / 'dist') as temp:
        folder = Path(temp)
        desktop = folder / 'HR-Chat-Demo.html'
        shutil.copyfile(GAME, desktop)
        instructions = folder / 'README.txt'
        instructions.write_text(f'v{VERSION}\n\n' + (LAN / 'README.txt').read_text(encoding='utf-8'), encoding='utf-8')
        common = {
            'README.txt': instructions,
            'LICENSE-QR.txt': LAN / 'LICENSE-QR.txt',
            'LICENSE-Go.txt': goroot / 'LICENSE',
            'HR-Simulator.html': desktop
        }
        mac = bundle(folder, 'Mac', {
            **common, 'HR-WiFi.command': LAN / 'HR-WiFi.command',
            'bin/HR-Mac-AppleSilicon': launcher(folder, 'darwin', 'arm64'),
            'bin/HR-Mac-Intel': launcher(folder, 'darwin', 'amd64')
        })
        windows = bundle(folder, 'Windows', {
            **common, 'HR-WiFi.exe': launcher(folder, 'windows', 'amd64')
        })
        DEST.mkdir(exist_ok=True)
        checksums = []
        for path in (desktop, mac, windows):
            checksums.append(f'{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}\n')
            path.replace(DEST / path.name)
            print(f'{path.name}   {(DEST / path.name).stat().st_size:,} bytes')
        (DEST / 'SHA256SUMS').write_bytes(''.join(checksums).encode('ascii'))


if __name__ == '__main__':
    main()
