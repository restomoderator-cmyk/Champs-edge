const fs=require('fs'),acorn=require('/opt/node-tools/node_modules/acorn');
const code=fs.readFileSync('/home/user/Champs-edge/season-app/check-next.js','utf8');
const i=code.indexOf('  var EN = [');const j=code.indexOf('].sort(function (a, b) { return b[0].length - a[0].length; })',i);
const arr=eval(code.slice(i+11,j+1));
fs.writeFileSync('en.json',JSON.stringify(arr));console.log(arr.length, i, j);
