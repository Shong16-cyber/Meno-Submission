import { chromium } from 'playwright';
import fs from 'fs'; import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
const P=process.cwd(), OUT=P+'/.compare';
fs.mkdirSync(OUT,{recursive:true});
const screens=(process.argv[2]||'home,chat,recapIntro,recapBody,recapNeeds,recapOthers,wisdom,myDear,writing,share,together,weeklyTalk,talkDetail,resources,article').split(',');
const b=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch());
const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const res=[];
for(const s of screens){
  await pg.goto(`http://localhost:5173/?screen=${s}&bare=1`,{waitUntil:'networkidle'});
  await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(700);
  const f=`${OUT}/${s}.png`; await pg.screenshot({path:f});
  const a=PNG.sync.read(fs.readFileSync(f)); let r=PNG.sync.read(fs.readFileSync(`${P}/reference/${s}.png`));
  if(r.width!==390){res.push([s,'ref size',r.width,r.height]);continue;}
  const d=new PNG({width:390,height:844});
  const n=pixelmatch(a.data,r.data,d.data,390,844,{threshold:0.15});
  fs.writeFileSync(`${OUT}/${s}-diff.png`,PNG.sync.write(d));
  // side by side
  const sb=new PNG({width:390*3,height:844});
  for(let y=0;y<844;y++)for(let x=0;x<390;x++)for(let k=0;k<4;k++){const i=(y*390+x)*4+k;sb.data[(y*1170+x)*4+k]=r.data[i];sb.data[(y*1170+x+390)*4+k]=a.data[i];sb.data[(y*1170+x+780)*4+k]=d.data[i];}
  fs.writeFileSync(`${OUT}/${s}-sbs.png`,PNG.sync.write(sb));
  res.push([s,(100*n/(390*844)).toFixed(2)+'%']);
}
console.log(res.map(r=>r.join(' ')).join('\n')); await b.close();
