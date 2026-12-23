"""Create an online, consistent SQLite backup. Run in the server/container terminal."""
import os, sqlite3, argparse
from pathlib import Path

def backup(destination):
    source=Path(os.getenv('H2T_DB_PATH','data/cloud.sqlite3')).resolve()
    target=Path(destination).resolve()
    if not source.is_file(): raise FileNotFoundError(source)
    if source==target: raise ValueError('Source and target must differ')
    target.parent.mkdir(parents=True,exist_ok=True)
    fd=os.open(target,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600);os.close(fd)
    try:
        with sqlite3.connect(source.as_uri()+'?mode=ro',uri=True) as src, sqlite3.connect(target) as dst:
            src.backup(dst)
            if dst.execute('PRAGMA integrity_check').fetchone()[0]!='ok':raise RuntimeError('Backup integrity check failed')
    except BaseException:
        target.unlink(missing_ok=True);raise
    return target
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('destination');a=p.parse_args();print(backup(a.destination))
