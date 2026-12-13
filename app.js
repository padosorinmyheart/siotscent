const $=id=>document.getElementById(id),dlg=$('d'),panel=$('panel')
const icon=(path,fill=false)=>'<svg viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" aria-hidden="true">'+path+'</svg>'
const heart=f=>icon('<path d="M12 21 3.7 13C-2 6 6.5-.5 12 6.1 17.5-.5 26 6 20.3 13Z"/>',f)
const star=icon(Array.from({length:8},(_,i)=>'<path transform="rotate('+i*22.5+' 12 12)" d="M12 1v22"/>').join(''))
const sliders=icon('<path d="M2 7h5m4 0h11M2 17h11m4 0h5"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>')
$('searchIcon').innerHTML=icon('<circle cx="10.5" cy="10.5" r="7.8"/><path d="m16.5 16.5 5 5"/>')
$('menu').innerHTML=icon('<path d="M2 6h20M2 12h20M2 18h20"/>')
document.querySelector('.star').innerHTML=star
$('edit').innerHTML=star+' 향 고르기'
let s={like:[],hate:[],fav:[],sort:0,mode:0,rep:false,price:0},fav=false,tab=-1,q='',answers=[],family=0,avoid=false,timer,detailId=null
try{Object.assign(s,JSON.parse(localStorage.sillage||'{}'))}catch{}
const firstVisit=!s.prompted&&!s.csv&&!s.test&&!s.like.length&&!s.hate.length
if(!s.rules6){s.rules6=true;s.sort=0;s.rep=false}
function persist(){try{localStorage.sillage=JSON.stringify(s)}catch{}}

if(!s.csv){
 const old=[83,162,88,34,130,null,173,157,127,33,80,118,177,92,180,103]
 s.fav=[...new Set(s.fav.flatMap(id=>{let ref=products[old[Math.floor(id/4)]]
 if(!ref)return []
 let match=products.find(x=>x.i===ref.i&&(x.t===[0,1,2,5][id%4]||id%4===2&&x.t===6))
 return [(match||ref).id]}))]
 const named={'샌들우드':'샌달우드','화이트머스크':'화이트 머스크','머스크':'화이트 머스크','아이리스':'아이리스·바이올렛','씨솔트':'바다 소금','마린':'바닷바람·물','피오니':'작약','재스민':'자스민','암브록산':'앰브록산','편백':'히노키·편백','라벤더':'라벤더','만다린':'만다린·오렌지','은방울꽃':'은방울꽃·백합','캐러멜':'캐러멜·프랄린','핑크페퍼':'후추','블랙커런트':'블랙베리·블랙커런트'}
 for(let k of ['like','hate'])s[k]=[...new Set(s[k].map(n=>named[n]||n).filter(n=>notes.some(x=>x.n===n)))]
 s.like=s.like.filter(n=>!s.hate.includes(n));s.csv=true
}
const money=p=>'약 '+Math.round(p.c*10000).toLocaleString('ko-KR')+'원'
const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').toLowerCase().replace(/[^a-z0-9가-힣]/g,'')
function productPhoto(p){
 const i=p.id-1000, url=sources[i],host=new URL(url).hostname.replace(/^www[.]/,'')
 return '<button class="zoom" aria-label="바틀 일러스트 확대 및 축소" aria-pressed="false" onclick="this.setAttribute(&quot;aria-pressed&quot;,this.classList.toggle(&quot;large&quot;))"><img class="detail" src="'+imageOf(p)+'" alt="'+styles[styleOf(p)]+' 바틀 일러스트"><span>＋</span></button><div class="artNote">'+styles[styleOf(p)]+' · 실물과 다른 일러스트입니다</div><a class="real" target="_blank" rel="noopener noreferrer" href="'+url.replaceAll('"','%22')+'">실물 '+(p.t?'제품':'바틀')+' 보기 ↗　<small>'+(official[i]?'공식 사이트':'판매처')+' · '+host+'</small></a>'
}
const matches=(p,v)=>norm([p.b,p.en,p.line,p.n,p.kind,p.rep].join(' ')).includes(norm(v))
function preference(p,like,mode){
 let score=0,hits=0
 const rep=split(p.rep)
 like.forEach((n,i)=>{if(p.a.includes(n)&&(mode!==2||rep.includes(n))){hits++;score+=(like.length-i)*(rep.includes(n)?1.5:1)}})
 return {score,hits}
}
function results(){
let list=products.map(p=>({...p,...preference(p,s.like,s.mode)}))
.filter(p=>(tab<0||p.t===tab||p.t===6&&[2,4].includes(tab))&&(!s.price||p.c<=s.price)&&(fav?s.fav.includes(p.id):q?matches(p,q):modeView?discoveryMatch(p):(!s.hate.some(n=>p.a.includes(n))&&(!s.like.length||p.hits>0&&(s.mode!==1||p.hits===s.like.length)))))
return list.sort((a,b)=>[b.c-a.c,b.score-a.score,a.c-b.c][s.sort])}
function draw(){
renderExplore()
persist()
$('heartIcon').innerHTML=heart(fav)+(s.fav.length?'<span class="badge">'+s.fav.length+'</span>':'')
$('start').textContent=s.test?'취향 테스트 다시 하기':'향 취향 테스트 시작하기'
$('title').innerHTML=fav?'Wishlist':q?'Search':modeView===1?'Bottle <i>Edit</i>':modeView===2?'Brands':s.like.length?'Your <i>Edit</i>':'The Collection'
$('prefs').innerHTML=fav||q||modeView?'':s.like.map((n,i)=>'<button class="chip" onclick="editor()">'+(i+1)+' · '+n+'</button>').join('')+s.hate.map(n=>'<button class="chip" onclick="editor(true)">'+n+' 제외</button>').join('')
$('tabs').innerHTML=['전체',...types.slice(0,6)].map((n,i)=>'<button class="'+(i-1===tab?'active':'')+'" onclick="tab='+(i-1)+';draw()">'+n+'</button>').join('')
$('order').selectedIndex=s.sort
$('filter').innerHTML=sliders+'필터'+(s.price||(!fav&&!q&&!modeView&&(s.rep||s.mode))?' •':'')
let list=results(),max=Math.max(...list.map(p=>p.score))
$('title').innerHTML+='<small class="total">'+list.length+'</small>'
$('summary').textContent=(fav?'찜한 제품':q?'검색 결과':modeView===1?(styles[facet]||'모든 바틀'):modeView===2?(brands[facet]||'모든 브랜드'):s.like.length?'내 취향 추천':'전체 컬렉션')+' '+list.length+'개 · '+(tab<0?'전체 종류':types[tab])+(!q&&!fav&&!modeView&&(s.like.length||s.hate.length)?' · 좋아하는 향 '+s.like.length+'가지 · 제외한 향 '+s.hate.length+'가지':'')
$('status').innerHTML=(fav||q?'<button class="chip" onclick="browse()">전체 컬렉션 ×</button>':'')+(q?'<button class="chip" id="query" onclick="searchOpen()"></button>':'')+(s.price?'<button class="chip" onclick="s.price=0;draw()">'+s.price+'만 원 이하 ×</button>':'')
if(q)$('query').textContent='“'+q+'” 검색 결과 '+list.length+'개'
$('grid').innerHTML=list.map((p,i)=>'<article style="animation-delay:'+Math.min(i,7)*.04+'s"><button class="card" onclick="details('+p.id+')"><span class="pic">'+(sources[p.id-1000]?'<img src="'+imageOf(p)+'" alt="" loading="'+(i<4?'eager':'lazy')+'">':'')+'</span>'+(max&&!q&&!fav&&!modeView?'<span class="match">취향 '+Math.round(100*p.score/max)+'%</span>':'')+'<span class="brand">'+p.en+' · '+p.kind+'</span><span class="name">'+p.n+'</span><span class="sub">'+p.rep+'</span><span class="shortcopy">'+introLine(p)+'</span><span class="price">'+money(p)+'　<small>'+p.ml+'</small></span></button><button class="heart '+(s.fav.includes(p.id)?'saved':'')+'" aria-label="'+p.n+' 찜" aria-pressed="'+s.fav.includes(p.id)+'" onclick="toggle('+p.id+')">'+heart(s.fav.includes(p.id))+'</button></article>').join('')||'<div class="empty"><p>'+(fav&&!s.fav.length?'마음에 드는 제품의 하트를 눌러보세요.':'조건에 맞는 제품이 없어요.')+'</p><button class="outline" onclick="resetAll()">'+(modeView?'스타일과 필터 초기화':fav||q?'컬렉션으로 돌아가기':'취향 초기화하고 전체 보기')+'</button></div>'
}
function resetAll(){if(modeView)return explore(modeView);if(!fav&&!q&&!modeView){s.like=[];s.hate=[];s.mode=0;s.rep=false}browse()}
function browse(f=false,query=''){shut();modeView=0;facet=-1;fav=f;q=query;tab=-1;s.price=0;draw();$('collection').scrollIntoView()}
function show(html,keep=false){let y=dlg.scrollTop;panel.innerHTML=html;if(!dlg.open){history.pushState({sheet:true},'');dlg.showModal()}dlg.scrollTop=keep?y:0}
function shut(){if(!dlg.open)return;dlg.close();detailId=null;if(history.state?.sheet)history.go(-(history.state.depth||1))}
dlg.oncancel=e=>{e.preventDefault();shut()}
dlg.onclick=e=>{if(e.target===dlg)shut()}
window.onpopstate=e=>{if(e.state?.product!=null){details(e.state.product,true)}else if(dlg.open){dlg.close();detailId=null}}
function menuOpen(){show('<img class="menuBrand" src="wordmark.svg" alt="ㅅscent"><p>시옷센트 · 세상의 향기, 사람의 취향</p><button class="outline full" onclick="quizStart()">취향 테스트</button><p><button class="outline full" onclick="editor()">향 고르기</button></p><button class="outline full" onclick="explore(1)">바틀로 찾기</button><p><button class="outline full" onclick="explore(2)">브랜드로 찾기</button></p><button class="outline full" onclick="browse()">컬렉션</button>')}
function toggle(id){let f=s.fav.includes(id);s.fav=f?s.fav.filter(v=>v!==id):[...s.fav,id];persist();if(!fav){let btn=document.querySelector('article .heart[onclick="toggle('+id+')"]');if(btn){btn.classList.toggle('saved',!f);btn.setAttribute('aria-pressed',!f);btn.innerHTML=heart(!f)};$('heartIcon').innerHTML=heart(false)+(s.fav.length?'<span class="badge">'+s.fav.length+'</span>':'')}else draw();if(dlg.open){let y=dlg.scrollTop;details(id,true);dlg.scrollTop=y}else{clearTimeout(timer);$('toast').textContent=f?'찜 목록에서 뺐어요':'찜 목록에 담았어요';$('toast').style.opacity=1;timer=setTimeout(()=>$('toast').style.opacity=0,1500)}}
function searchOpen(){show('<h3>Search</h3><form onsubmit="event.preventDefault();browse(false,$(\'term\').value.trim())"><input type="search" id="term" placeholder="제품명 또는 브랜드 검색" aria-label="제품명 또는 브랜드" maxlength="70" oninput="suggest()"><div id="suggest"></div><button class="primary">검색 결과 보기</button></form>');$('term').value=q;$('term').focus();suggest()}
function suggest(){let v=$('term').value;$('suggest').innerHTML=products.filter(l=>matches(l,v)).slice(0,5).map(l=>'<button class="full line" type="button" onclick="browse(false,products['+(l.id-1000)+'].n)">'+l.en+' · '+l.n+'</button>').join('')||'<p>다른 이름으로 검색해 보세요.</p>'}
function details(id,refresh=false){
let p=products.find(x=>x.id===id),f=s.fav.includes(id),a=p.a
if(dlg.open&&detailId!=null&&!refresh)history.pushState({sheet:true,product:id,depth:(history.state?.depth||1)+1},'')
detailId=id

show(productPhoto(p)+'<div class="row"><div class="brand">'+p.en+'</div><button aria-label="찜" onclick="toggle('+id+')" class="'+(f?'saved':'')+'">'+heart(f)+'</button></div><h4 class="detailTitle">'+p.n+' · '+p.kind+'</h4>'+money(p)+'　<small>'+p.ml+'</small>'+scentStory(p)+'<p class="sub">'+(p.id===1081?'연결된 제품은 도손 한정판 핸드 앤 바디 젤입니다. 목록의 샤워 젤과 구성이 다를 수 있어요. ':'')+'제공된 제품 목록 기준의 참고 가격과 노트입니다. 판매처의 용량이나 패키지는 판매 시기와 구성에 따라 다를 수 있어요.</p><a class="primary" target="_blank" rel="noopener" href="https://search.shopping.naver.com/search/all?query='+encodeURIComponent(p.en+' '+p.n)+'">네이버쇼핑에서 가격 보기</a>'+ (products.filter(x=>x.i===p.i).length>1?'<h4>같은 향의 다른 제품</h4>':'')+products.filter(x=>x.i===p.i&&x.id!==id).map(x=>'<button class="line row full" onclick="details('+x.id+')">'+(sources[x.id-1000]?'<img class="thumb" src="'+imageOf(x)+'" alt="">':'')+''+x.n+'<small>'+money(x)+'</small></button>').join(''))
if(!refresh)history.replaceState({sheet:true,product:id,depth:history.state?.depth||1},'')
}
const frames=[['A2','B3','A0','A11'],['A4','C5','A6','A7'],['A8','A10','A11','A9'],['B0','C10','B2','B1'],['B7','B6','B5','B4'],['B8','B9','B10','C4']]
const photo=(k,i)=>'q'+frames[k][i]+'.webp'
let veto=[],denied=[],cursor=0
function quizStart(){s.prompted=true;persist();answers=[];denied=[];veto=[];step(0)}
function derive(choices,exclude){
 const points={},latest={}
 choices.forEach((j,k)=>split(quiz[k][2][j][2]).forEach((n,i)=>{if(i===0)latest[n]=k===2?6:k+1;points[n]=(points[n]||0)+[3,2,1,1][i]}))
 return Object.keys(points).filter(n=>!exclude.includes(n)).sort((a,b)=>points[b]-points[a]||(latest[b]||0)-(latest[a]||0))
}
function step(k,keep=false){
 cursor=k
 const [title,hint,opts]=quiz[k],last=k===5
 const tiles=opts.map(([label,caption],i)=>{
 const on=last?denied.includes(i):answers[k]===i
 return '<button aria-pressed="'+on+'" onclick="answer('+k+','+i+')"><img src="'+photo(k,i)+'" alt=""><span><b>'+(on?'✓ ':'')+label+'</b><small>'+caption+'</small></span></button>'
 }).join('')
 show('<div class="step"><div class="eyebrow">SCENT TEST　'+(k+1)+' / 6</div><div class="track"><div style="width:'+(k+1)*100/6+'%"></div></div><h4>'+title+'</h4><p class="sub">'+hint+'</p><div class="options '+(last?'veto':'')+'">'+tiles+'</div>'+(last?'<button class="primary" onclick="finish()">'+(denied.length?'선택한 향 제외하고 결과 보기':'건너뛰고 결과 보기')+'</button>':'')+'<div class="row"><button '+(!k?'disabled':'')+' onclick="step('+(k-1)+')">이전</button><button onclick="browse()">테스트 나가기</button></div></div>',keep)
}
function answer(k,i){
 if(cursor!==k)return
 if(k===5){denied=denied.includes(i)?denied.filter(j=>j!==i):[...denied,i];step(5,true);return}
 answers[k]=i;step(k+1)
}
function finish(){
 veto=[...new Set(denied.flatMap(i=>split(quiz[5][2][i][2])))]
 const like=derive(answers,veto)
 const first=info[like[0]],source=answers.findIndex((j,k)=>split(quiz[k][2][j][2]).includes(first.n))
 const [name,description]=resultTypes[first.i]
 const matches=products.filter(p=>!p.a.some(n=>veto.includes(n))&&like.some(n=>p.a.includes(n)))
 const ordered=matches.map(p=>({...p,score:preference(p,like,0).score})).sort((a,b)=>b.score-a.score)
 const lead=ordered.find(p=>!p.t&&p.a.includes(first.n))||ordered.find(p=>p.a.includes(first.n))||ordered[0]
 const favs=like.slice(0,3).map((n,j)=>'<details class="resultNote"><summary>'+(j+1)+'　'+n+'<small>'+info[n].desc+' · '+info[n].position+'</small></summary>'+textCard(n)+'</details>').join('')
 show('<div class="step"><img class="mood" alt="" src="'+photo(source,answers[source])+'"><div class="eyebrow">'+star+' YOUR SCENT</div><h4>'+name+'</h4><p>'+description+'</p><h4>좋아하는 향 TOP 3</h4>'+favs+'<p class="sub">각 순위를 누르면 향 설명을 볼 수 있어요.</p>'+(veto.length?'<p class="sub">제외한 향 · '+veto.join(', ')+'</p>':'')+(lead?'<div class="why"><b>먼저 시향해 보세요</b><p>'+lead.en+' · '+lead.n+'</p><div class="wrap">'+like.filter(n=>lead.a.includes(n)).map(n=>'<span class="tag">'+n+'</span>').join('')+'</div></div>':'<p>모든 조건을 만족하는 제품이 없어요. 제외할 향을 줄여 보세요.</p>')+'<button class="primary" id="apply">'+(lead?'추천 '+matches.length+'개 보기':'제외할 향 다시 고르기')+'</button><div class="row"><button onclick="step(5)">제외할 향 다시 고르기</button><button onclick="quizStart()">처음부터</button></div><details class="more"><summary>취향 유형 10가지 모두 보기</summary>'+resultTypes.map(([t,d])=>'<div class="paper"><b>'+t+'</b><p>'+d+'</p></div>').join('')+'</details></div>')
 $('apply').onclick=()=>{if(!lead)return step(5);Object.assign(s,{like,hate:veto.slice(),mode:0,rep:false,sort:0,test:true});browse()}
}
const chip=(n,on,act)=>'<button class="chip '+(on?'active':'')+'" onclick="'+act+'">'+n+'</button>'
function filters(){
let controls=(field,labels,values)=>'<div class="wrap">'+labels.map((l,i)=>chip(l,s[field]===values[i],'s.'+field+'='+values[i]+';filters()')).join('')+'</div>'
show('<h3>Filters</h3><h4>가격대</h4>'+controls('price',['전체','5만 원 이하','10만 원 이하','20만 원 이하','30만 원 이하','40만 원 이하'],[0,5,10,20,30,40])+(!fav&&!q&&!modeView?'<h4>좋아하는 향</h4>'+controls('mode',['하나라도 포함','모두 포함','대표 향에 포함'],[0,1,2]):'')+'<button class="primary" onclick="shut()">'+results().length+'개 보기</button><button class="full" onclick="s.price=s.mode=0;s.rep=false;filters()">필터 초기화</button>',true);draw()}
function editor(m=false){avoid=m;edit()}
function edit(keep=false){
let list=avoid?s.hate:s.like
const type=!avoid&&list.length?resultTypes[info[list[0]].i]:null
show('<h3>Scent Notes</h3><div class="wrap">'+chip('좋아하는 향',!avoid,'editor()')+chip('싫은 향',avoid,'editor(true)')+'</div><p>'+(avoid?'추천에서 제외할 향을 골라주세요.':'누른 순서로 향의 순위가 정해져요.')+'</p>'+(type?'<div class="why"><b>'+type[0]+'</b><p>'+type[1]+'</p></div>':'')+list.map((n,i)=>'<div class="line row"><b>'+(avoid?'':i+1+'　')+n+'</b>'+(!avoid?'<button aria-label="순위 올리기" '+(i?'':'disabled')+' onclick="move('+i+',-1)">▲</button><button aria-label="순위 내리기" '+(i===list.length-1?'disabled':'')+' onclick="move('+i+',1)">▼</button>':'')+'<button aria-label="삭제" onclick="pick('+notes.findIndex(x=>x.n===n)+')">×</button></div>').join('')+'<p class="wrap">'+families.map((n,i)=>chip(n,i===family,'family='+i+';edit(true)')).join('')+'</p>'+notebook()+'<div class="dock"><button class="primary" id="see">추천 보기</button></div><button class="full" onclick="s.like=[];s.hate=[];edit()">향 선택 초기화</button>',keep)
let count=resultsForEdit();$('see').textContent='추천 '+count+'개 보기';$('see').onclick=()=>{s.sort=0;browse()};draw()}
function resultsForEdit(){let old=[fav,q,tab,s.price,modeView];modeView=0;fav=false;q='';tab=-1;s.price=0;let count=results().length;[fav,q,tab,s.price,modeView]=old;return count}
function pick(j){let n=notes[j].n,key=avoid?'hate':'like',add=!s[key].includes(n);for(let k of ['like','hate'])s[k]=s[k].filter(x=>x!==n);if(add)s[key].push(n);edit(true)}
function move(i,d){let l=s.like;[l[i],l[i+d]]=[l[i+d],l[i]];edit(true)}
draw()

if(firstVisit){
 const prompt=()=>{if(!dlg.open&&!s.prompted&&window.scrollY<40)quizStart()}
 const splash=document.querySelector('.opening.play')
 if(splash){
  splash.addEventListener('animationend',e=>{if(e.animationName==='unveil')prompt()})
  splash.addEventListener('click',prompt,{once:true})
 }
 else prompt()
}
