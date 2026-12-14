"""Set a local confirmation PIN for the teacher controls."""
import getpass, json, re, sys, os
from pathlib import Path
import bcrypt

def configure():
    if not sys.stdin.isatty():
        sys.exit('Set the teacher PIN in a terminal with python3 configure.py')
    code = getpass.getpass('Choose a teacher PIN (6 to 12 digits): ')
    if not re.fullmatch('[0-9]{6,12}', code) or code != getpass.getpass('Confirm PIN: '):
        sys.exit('Invalid PIN or mismatch. No changes made.')
    dest = Path(__file__).resolve().parent/'assets'/'teacher.json'
    digest = bcrypt.hashpw(code.encode(), bcrypt.gensalt(12)).decode()
    os.umask(0o077)
    dest.with_suffix('.tmp').write_text(json.dumps({'hash':digest}))
    dest.with_suffix('.tmp').replace(dest)
if __name__ == '__main__':
    configure()
