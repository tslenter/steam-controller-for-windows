set -eu
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
for test in tests/target.cpp tests/measurement.cpp tests/xinput_pc/*cpp;do
 g++ -IOpenPuck -std=c++17 -fsanitize=undefined "$test" OpenPuck/xinput_pc_mouse.cpp -o "$d/test"
 "$d/test"
 echo "PASS $test"
done
