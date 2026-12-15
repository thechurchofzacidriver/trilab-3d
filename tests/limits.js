// "Limits of the model": every experiment states at least three checked limits, in both languages, with matching counts.
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'../content'),errs=[],ok=(c,m)=>{if(!c)errs.push(m)};
const sec=(t,h)=>{const m=t.match(new RegExp('^## '+h+'\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))','m'));return m?m[1].trim().split('\n').filter(l=>l.trim()):null};
const ids=fs.readdirSync(dir).filter(f=>f.endsWith('.fa.md')).map(f=>f.slice(0,-6));
ok(ids.length>=56,'expected at least 56 experiments, found '+ids.length);
for(const id of ids){
 const fa=sec(fs.readFileSync(path.join(dir,id+'.fa.md'),'utf8'),'محدودیت مدل'),en=sec(fs.readFileSync(path.join(dir,id+'.en.md'),'utf8'),'Limits of the model');
 if(!fa||!en){errs.push(id+': section missing');continue}
 ok(fa.length>=3&&fa.length<=4,id+': fa has '+fa.length+' lines (need 3 or 4)');
 ok(fa.length===en.length,id+': fa/en count differ '+fa.length+'/'+en.length);
 ok(fa.every(l=>l.startsWith('- ')&&l.length>=20),id+': fa line not a bullet or too short');
 ok(en.every(l=>l.startsWith('- ')&&l.length>=20),id+': en line not a bullet or too short');
 ok(en.every(l=>!/[؀-ۿ]/.test(l)),id+': Persian letters in the English text');
 ok(fa.some(l=>/[؀-ۿ]/.test(l)),id+': fa text has no Persian letters');
}
console.log('limits:',errs.length,'errors,',ids.length,'experiments');errs.forEach(e=>console.log(e));process.exit(errs.length?1:0);
