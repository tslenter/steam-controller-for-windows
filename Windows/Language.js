'use strict';
let lang = location.hash.endsWith('nl') ? 'nl' : 'en';
try {
 const pref=localStorage.getItem('scw.131.language');
 if(pref==='en'||pref==='nl')lang=pref;
} catch {}
function tr(en,nl){return lang==='nl'?nl:en}
function keyLabel(n){
 if(lang==='nl')return n;
 const labels={'Uit':'Off','Spatie':'Space','Apostrof':'Apostrophe','Accent grave':'Grave accent','Komma':'Comma','Punt':'Period','Pijl rechts':'Right arrow','Pijl links':'Left arrow','Pijl omhoog':'Up arrow','Pijl omlaag':'Down arrow','Num punt':'Num decimal','ISO extra toets':'ISO extra key','Contextmenu':'Context menu','Num komma':'Num comma','Num Duizendtal':'Num thousands separator','Num Decimaal':'Num decimal separator','Num Valuta':'Num currency unit','Num Subvaluta':'Num currency subunit','Num Verticale streep':'Num vertical bar','Num Dubbele streep':'Num double bar','Num Spatie':'Num space'};
 if(n.endsWith(' links'))return 'Left '+n.slice(0,-6);
 if(n.includes(' rechts'))return 'Right '+n.replace(' rechts','');
 return labels[n]||n;
}
