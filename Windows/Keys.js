'use strict';
const defaults={16:1,40:7,41:8,42:7,43:8,44:227,45:0,46:1,48:1};
const keyboard=[];
function addKeys(start,labels){labels.split('|').forEach((label,i)=>keyboard[start+i]=label)}
keyboard[0]='Uit';
addKeys(4,[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890'].join('|'));
addKeys(40,'Enter|Esc|Backspace|Tab|Spatie|-|=|[|]|\\|#|;|Apostrof|Accent grave|Komma|Punt|/|Caps Lock');
for(let i=0;i<12;i++){keyboard[58+i]='F'+(1+i);keyboard[104+i]='F'+(13+i)}
addKeys(70,'Print Screen|Scroll Lock|Pause|Insert|Home|Page Up|Delete|End|Page Down|Pijl rechts|Pijl links|Pijl omlaag|Pijl omhoog|Num Lock|Num /|Num *|Num -|Num +|Num Enter|Num 1|Num 2|Num 3|Num 4|Num 5|Num 6|Num 7|Num 8|Num 9|Num 0|Num punt|ISO extra toets|Contextmenu|Power|Num =');
addKeys(116,'Execute|Help|Menu|Select|Stop|Again|Undo|Cut|Copy|Paste|Find|Mute|Volume +|Volume -|Lock Caps|Lock Num|Lock Scroll|Num komma|Num = AS400');
addKeys(224,'Ctrl links|Shift links|Alt links|Windows links|Ctrl rechts|Shift rechts|Alt rechts (AltGr)|Windows rechts');
for(let i=135;i<153;i++)keyboard[i]=i<144?'International '+(i-134):'Lang '+(i-143);
addKeys(153,'Alt Erase|SysRq|Cancel|Clear|Prior|Return|Separator|Out|Oper|Clear Again|CrSel|ExSel');
addKeys(176,'00|000|Duizendtal|Decimaal|Valuta|Subvaluta|(|)|{|}|Tab|Backspace|A|B|C|D|E|F|XOR|^|%|<|>|&|&&|Verticale streep|Dubbele streep|:|#|Spatie|@|!|MS|MR|MC|M+|M-|M*|M/|±|Clear|CE|Bin|Oct|Dec|Hex'.split('|').map(x=>'Num '+x).join('|'));
function options(i){
 const list=i===4?keyboard:names();
 return list.map((n,j)=>n?'<option value="'+j+'" '+(draft[40+i]===j?'selected':'')+'>'+keyLabel(n).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</option>':'').join('');
}
