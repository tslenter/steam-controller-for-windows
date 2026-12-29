from pathlib import Path
import struct,re
version='1.3.1'
for f in ['Windows/SCWBattery.exe','Windows/SCWUpdate.exe','downloads/SteamController-Windows-Setup-1.3.1.exe']:
 b=Path(f).read_bytes()
 pos=b.index(struct.pack('<I',0xfeef04bd))
 assert struct.unpack_from('<4I',b,pos+8)==(0x10003,0x10000)*2
 for k in ['FileVersion','ProductVersion']:
  start=b.index((k+chr(0)).encode('utf-16le'))+2*(len(k)+1)
  assert b[(start+3)&~3:].startswith((version+chr(0)).encode('utf-16le')),f
 print(f,version)
assert ('OPK_BUILD_VERSION "'+version+'"') in Path('OpenPuck/git_version.h').read_text()
assert version.encode() in Path('downloads/SteamController-Windows-1.3.1.uf2').read_bytes()
assert version in Path('Windows/Studio.js').read_text()
