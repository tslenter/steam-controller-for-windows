set -eu
CC=${CC:-x86_64-w64-mingw32-gcc}
x86_64-w64-mingw32-windres --preprocessor="$CC" --preprocessor-arg=-E --preprocessor-arg=-xc --preprocessor-arg=-DRC_INVOKED Tray/version.rc -O coff -o Tray/version.o
"$CC" -std=c11 -Os -s -static -mwindows -municode Tray/tray.c Tray/version.o -o Windows/SCWBattery.exe -lhid -lsetupapi -lshell32 -lgdi32 -ladvapi32 -luser32
