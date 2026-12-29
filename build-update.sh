set -eu
CC=${CC:-x86_64-w64-mingw32-gcc}
x86_64-w64-mingw32-windres --preprocessor="$CC" --preprocessor-arg=-E --preprocessor-arg=-xc --preprocessor-arg=-DRC_INVOKED Update/update.rc -O coff -o Update/update.o
"$CC" -std=c11 -Os -s -static -mwindows -municode Update/update.c Update/update.o -o Windows/SCWUpdate.exe -lhid -lsetupapi -lcfgmgr32 -luser32
