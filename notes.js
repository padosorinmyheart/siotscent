const info=Object.fromEntries(notes.map(x=>[x.n,x]))
const stages=['탑','미들','베이스']
function textCard(n){const a=info[n];return '<div class="about"><p>'+a.body+'</p><dl><dt>맡아 본 곳</dt><dd>'+a.where+'</dd><dt>이럴 때</dt><dd>'+a.when+'</dd></dl></div>'}
function notebook(){
return '<p class="groupIntro">'+familyDescriptions[family]+'</p>'+notes.map(({n,i,desc,position},j)=>{
 if(i!==family)return ''
 const rank=s.like.indexOf(n)+1,off=s.hate.includes(n)
 return '<div class="paper '+(rank?'chosen':off?'off':'')+'"><button class="row full" onclick="pick('+j+')" aria-pressed="'+(avoid?off:!!rank)+'"><b>'+n+'</b><span>'+(off?'제외':rank?rank+'순위':'＋')+'</span></button><div class="hint">'+desc+' · '+position+'</div>'+textCard(n)+'</div>'
}).join('')
}
function introLine(p){return productCopy[p.id-1000]}
function finalConsonant(word){return (word.charCodeAt(word.length-1)-44032)%28!==0}
function subject(ns){
 const last=ns.at(-1)
 const head=ns.length===1?'':ns.slice(0,-1).join(', ')+(finalConsonant(ns.at(-2))?'과 ':'와 ')
 return head+last+(finalConsonant(last)?'이':'가')
}
function wearing(p){
 if(p.t===5)return [p.n.includes('샴푸')?'거품을 내면':p.n.includes('컨디셔너')?'바르면':'뿌리면','머리를 움직일 때마다',['사용 직후','머리를 움직일 때','머릿결에 남은 향'],'머리카락에 은은하게 오래 남는 편이에요.']
 if([1,3].includes(p.t))return ['바르면','피부에 스며들면서',['바를 때','흡수되는 동안','바른 뒤'],'피부에 가까이 은은하게 남는 편이에요.']
 if(p.t)return ['거품을 내면','헹구는 동안',['거품을 낼 때','헹구는 동안','씻은 뒤'],'씻고 난 뒤 살짝 남는 정도예요.']
 const hours=p.ml.includes('인텐스')?'5~7':p.ml.includes('EDP')?'5~8':p.ml.includes('EDT')?'3~5':/EDC|코롱/.test(p.ml)?'2~3':'1~2'
 return ['뿌리면','조금 지나면',['처음 15분','30분~2시간','2시간 이후'],'피부에 보통 '+hours+'시간 머물러요.']
}
function flowText(p){
 const [action,middle,times,duration]=wearing(p)
 const active=p.flow.map(split).map((ns,i)=>({ns,i})).filter(x=>x.ns.length)
 return active.map(({ns,i},j)=>{
 const tone=info[ns[0]].phrase,who=subject(ns)
 let desc=['처음 '+action+' '+who+' 먼저 퍼지면서 '+tone+' 첫인상을 줘요.',middle+' '+who+' 올라와 '+tone+' 분위기로 바뀌어요.','잔향으로는 '+who+' 남아 '+tone+' 여운이 이어져요.'][i]
 if(active.length===1)desc='처음 '+action+' '+who+' '+tone+' 느낌을 줘요. 처음부터 끝까지 같은 결로 이어져요.'
 if(j===active.length-1)desc+=' '+duration
 return '<div class="phase"><b>'+stages[i]+' 노트</b><small>'+times[i]+'</small><div class="wrap">'+ns.map(scentTag).join('')+'</div><p>'+desc+'</p></div>'
 }).join('')
}
function scentTag(n){
 const r=s.like.indexOf(n)+1
 return '<span class="tag '+(r?'favnote':'')+'">'+(r?'★ '+n+' '+r+'순위':n)+'</span>'
}
function scentStory(p){
 const hit=s.like.filter(n=>p.a.includes(n)),rep=split(p.rep)
 let reason=''
 if(hit.length){
 const n=hit[0],stage=p.flow.findIndex(g=>split(g).includes(n))
 reason='<div class="why"><b>취향과 만나는 지점</b><p>'+ (s.like.indexOf(n)+1)+'순위로 고른 '+n+' 향이 '+(rep.includes(n)?'이 제품의 대표 향이에요.':stage>=0?stages[stage]+' 노트에 있어요.':'이 제품에 들어 있어요.')+'</p><div class="wrap">'+hit.map(scentTag).join('')+'</div></div>'
 }
 const timeline=flowText(p)
 return '<p class="lead">'+introLine(p)+'</p><small>대표 향　'+rep.join(' · ')+'</small>'+reason+'<h4>향의 흐름</h4>'+(!p.t?'<p class="sub">향료별로 나눈 시향 가이드예요. 지속력은 농도별 참고치로 피부와 환경에 따라 달라져요.</p>':'<p class="sub">사용하면서 느껴지는 향은 제형과 씻어내는 정도에 따라 달라요.</p>')+'<div class="timeline">'+timeline+'</div><details class="more"><summary>향료별 설명 보기 · '+p.a.length+'</summary>'+p.a.map(n=>'<div class="paper"><b>'+n+'</b><div class="hint">'+info[n].desc+' · '+info[n].position+'</div>'+textCard(n)+'</div>').join('')+'</details>'
}
