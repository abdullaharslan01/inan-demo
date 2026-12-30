{
const $=i=>document.getElementById(i),S=[...document.querySelectorAll('section')],deck=$('deck'),uyg=$('uyg'),U=S.indexOf(uyg.parentNode),NOT=window.NOT;let cur=0;
const bars=(id,a,mx,f=x=>x.toLocaleString('tr'))=>$(id).innerHTML=a.map(([t,v,me],n)=>`<li class="${me?'me':''}" style="--n:${n};--w:${v/mx*100}%"><span>${t}</span><span class="t"><i></i><b>${f(v)}</b></span></li>`).join('');
bars('kw',[['mersin burun estetiği',390],['mersin botoks',210,1],['mersin burun estetiği fiyatları',210],['mersin estetik cerrah',210],['mersin en iyi burun estetik doktoru',170],['mersin estetik',90,1],['botoks mersin',40,1],['botoks fiyatları mersin',30,1]],390);
bars('city',[['Tunceli',100],['İzmir',80],['Mersin',74,1],['İstanbul',73],['Adana',67]],100);
bars('rev',[['Mehmet Demirel',600],['Özay Ercan',587],['MD Clinic',451],['Karakucak',440],['Vasfi Çelik',401],['Bilal Bulut',340],['Songül Özcan',171],['Doğan Uysal',116],['Zekiye Deniz İnan',65,1]],600);
$('riv').tBodies[0].innerHTML=[['Ayşegül Güney',378,190,0,0,0],['Mehmet Demirel',332,231,1,0,0],['Berkant Tunç',266,126,1,1,1],['Doğan Uysal',186,36,1,1,1],['Burcu Altınok Parlak',102,15,0,0,1],['Vasfi Çelik',73,0,0,1,0],['Şakir Ünal',60,50,0,0,1],['Estetik ve Varis (Bilal Bulut)',53,1,0,1,0],['Sizin siteniz',5,0,0,0,0]].map((r,i)=>`<tr class="${i==8?'me':''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td>${r.slice(3).map(x=>`<td>${x?'Var':`<span class="${i==8?'no':''}">Yok</span>`}</td>`).join('')}</tr>`).join('');
{const d=`49,24,18,69 61,30,28,79 78,35,30,82 70,40,27,84 69,36,33,76 70,40,31,74 86,47,37,69 74,44,33,69 73,41,39,66 78,46,45,65 74,44,41,57 65,43,36,60 71,41,41,53 73,44,42,54 76,42,43,45 63,39,35,45 67,35,40,43 64,33,34,37 71,33,36,32 63,31,32,32 68,32,35,32`.split(' ').map(r=>r.split(',').map(Number)),X=i=>40+i*28.5,Y=v=>385-v*3.65;
$('trend').innerHTML=[0,50,100].map(v=>`<line x1="40" x2="612" y1="${Y(v)}" y2="${Y(v)}" stroke="#ecd3da"/><text x="4" y="${Y(v)+5}">${v}</text>`).join('')+['2022','2023','2024','2025','2026'].map((y,i)=>`<text x="${X(1+i*4)}" y="412">${y}</text>`).join('')+[['Botoks',0,'#5e2ca5',0],['Burun estetiği',3,'#d8432b',18],['Dudak dolgusu',1,'#a98aa3',0],['Mezoterapi',2,'#0b7a75',-18]].map(([t,k,c,o])=>`<path class="ln" pathLength="1" stroke="${c}" d="M${d.map((r,i)=>X(i)+' '+Y(r[k])).join('L')}"/><text x="620" y="${Y(d.at(-1)[k])+5+o}" style="fill:${c}">${t}</text>`).join('')}

/* Tek akış: uygulama slaydında oklar önce uygulamanın ekranlarını gezer, uçta sunuma döner */
const yukle=()=>{if(!uyg.src)uyg.src='uygulama.html?sunum#site'};
const go=i=>deck.scrollTo({left:Math.max(0,Math.min(S.length-1,i))*deck.clientWidth,behavior:'smooth'});
const adim=d=>{const w=uyg.contentWindow;if(cur===U&&w.adim)w.adim(d);else go(cur+d)};
window.sunum={cik:d=>{window.focus();go(U+d)},not:()=>nt(),tam:()=>tam()};
const show=i=>{cur=i;$('ct').textContent=(i+1)+' / '+S.length;$('note').textContent=NOT?.[i]||'';$('bulbi').className=S[i].matches('.on,.cover')?'a':'';document.body.classList.toggle('c',i===U);if(i===U){yukle();uyg.focus({preventScroll:true});$('note').hidden=true;$('nb').setAttribute('aria-pressed',false)}history.replaceState(null,'','#'+(i+1))};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.intersectionRatio>.55){e.target.classList.add('in');show(S.indexOf(e.target))}}),{root:deck,threshold:[.56]});
const nt=()=>{if(cur===U)return uyg.contentWindow.notAc?.();if(!NOT)return;const h=$('note').hidden;$('note').hidden=!h;$('nb').setAttribute('aria-pressed',h)};
const tam=()=>(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch?.(()=>{});
$('nb').hidden=!NOT;$('nx').onclick=()=>adim(1);$('pv').onclick=()=>adim(-1);$('nb').onclick=nt;
addEventListener('keydown',e=>{const k=e.key;if(['ArrowRight','PageDown',' '].includes(k)&&!(k==' '&&e.target.matches('button,a'))){e.preventDefault();adim(1)}else if(['ArrowLeft','PageUp'].includes(k)){e.preventDefault();adim(-1)}else if(k=='Home')go(0);else if(k=='End')go(S.length-1);else if(k.toLowerCase()=='n')nt();else if(k.toLowerCase()=='f')tam()});
let rz;addEventListener('resize',()=>{clearTimeout(rz);const k=cur;rz=setTimeout(()=>deck.scrollTo({left:k*deck.clientWidth,behavior:'instant'}),80)});
const h0=parseInt(location.hash.slice(1));if(h0>1)deck.scrollTo({left:(h0-1)*deck.clientWidth,behavior:'instant'});else show(0);S.forEach(s=>io.observe(s));
addEventListener('load',()=>setTimeout(yukle,1200));
}
