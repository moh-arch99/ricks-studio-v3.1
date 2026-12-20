"""Recover an already-installed GPU backend shadowed by onnxruntime CPU.
Verify files against that installation's local RECORD. No package changes or downloads.
"""
import base64, csv, hashlib, io, os, sys, zipfile, sysconfig
from pathlib import Path
def recover():
    site=Path(sysconfig.get_paths()['purelib'])
    torchlib=site/'torch/lib'
    if not (torchlib/'cudnn64_9.dll').exists(): return False
    cache=Path.home()/'AppData/Local/pip/Cache/http-v2'
    version='1.22.0'
    info='onnxruntime_gpu-'+version+'.dist-info'
    record=site/info/'RECORD'
    if not record.is_file() or not cache.is_dir(): return False
    packages={row[0]:row[1] for row in csv.reader(record.read_text(encoding='utf8').splitlines()) if row[0].startswith('onnxruntime/') and row[1].startswith('sha256=')}
    tag=f'cp{sys.version_info.major}{sys.version_info.minor}'
    folder=Path(__file__).resolve().parents[3]/'node_modules'/'.cache'/('ricks-ort-'+version+'-'+tag)
    def digest(data): return 'sha256='+base64.urlsafe_b64encode(hashlib.sha256(data).digest()).decode('ascii').rstrip('=')
    def good(): return bool(packages) and all((folder/key).is_file() and digest((folder/key).read_bytes())==h for key,h in packages.items())
    if not good():
        for file in cache.rglob('*.body'):
            if not 130000000<file.stat().st_size<420000000 or not zipfile.is_zipfile(file):continue
            with zipfile.ZipFile(file) as z:
                if info+'/WHEEL' not in z.namelist() or (tag+'-'+tag+'-win_amd64').encode() not in z.read(info+'/WHEEL'): continue
                if not packages.keys()<=set(z.namelist()):continue
                for key,h in packages.items():
                    to=(folder/key).resolve()
                    if not to.is_relative_to(folder.resolve()) or digest(z.read(key))!=h: raise RuntimeError('Cached runtime verification failed')
                for key in packages:
                    to=folder/key
                    to.parent.mkdir(parents=True,exist_ok=True)
                    to.write_bytes(z.read(key))
                break
        if not good():return False
    sys.path.insert(0,str(folder))
    import torch
    return torch.cuda.is_available()
