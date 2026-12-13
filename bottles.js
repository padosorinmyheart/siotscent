// Illustration styles are editorial groupings, not reproductions of product packaging.
const styles=['투명하고 청량한','빈티지 클래식','보석처럼 화려한','미니멀 모던','사랑스러운 동화','조각 같은 오브제']
const captions=['Clear','Vintage','Jewel','Minimal','Romantic','Sculptural']
const ranges=[
'15-17 20 24 26 36 43 44 51-55 62 65 67 68 82 90-93 97 110 113 114 117 118 122 125 126 127 129 130 134 144 153 172 179 180 209 210 212',
'0-10 19 46-48 58-61 64 66 69 80 81 83-89 94 98 102 104 105 108 109 119-121 123 124 128 131-133 135-137 142 145-148 157-167 173-178 181 182 186-190 196-200 204 205 207 208 216',
'18 23 49 57 63 95 99 103 116 141 155 171 192 211 214 217-221 224 226',
'',
'11-13 21 71-75 100 101 111 149-152 156 169 170 183-185 195 202 206 225',
'14 25 27 45 78 79 107 115 138 154 194 203']
const groups=new Map()
ranges.forEach((str,g)=>str.split(' ').filter(Boolean).forEach(pair=>{
 const [a,b=a]=pair.split('-').map(Number)
 for(let j=a;j<=b;j++)groups.set(j,g)
}))
const styleOf=p=>groups.get(p.id-1000)??3

// Each sheet is four columns wide. Its final row is padded with white space.
function artwork(p){
 const id=p.id-1000, sheet=Math.floor(id/20), k=id%20, rows=sheet===11?2:5
 const x=(k%4)*100/3, y=Math.floor(k/4)*100/(rows-1)
 return '<i class="watercolor" aria-hidden="true" style="background-image:url(art/plate'+sheet+'.webp);background-size:400% '+(rows*100)+'%;background-position:'+x+'% '+y+'%"></i>'
}
const cover=[55,80,218,34,12,45]
let modeView=0,facet=-1
function explore(mode,index=-1){
 shut();fav=false;q='';modeView=mode;facet=index;tab=-1;s.price=0;draw()
 $('collection').scrollIntoView({block:'start'})
}
function chooseFacet(i){facet=facet===i?-1:i;draw()}
function renderExplore(){
 $('discover').innerHTML=['향으로 찾기','바틀로 찾기','브랜드로 찾기'].map((v,i)=>'<button aria-pressed="'+(!q&&!fav&&modeView===i)+'" onclick="explore('+i+')">'+v+'</button>').join('')
 const holder=$('choices')
 if(modeView===1){
 holder.innerHTML='<div class="bChoices">'+styles.map((label,g)=>'<button aria-pressed="'+(facet===g)+'" onclick="chooseFacet('+g+')">'+artwork(products[cover[g]])+'<i>'+captions[g]+'</i><strong>'+label+'</strong></button>').join('')+'</div><p class="sub">바틀의 분위기를 담은 일러스트예요. 실제 모양과 색은 상세 화면의 실물 링크에서 확인해 주세요.</p>'
 }else if(modeView===2){
 holder.innerHTML='<div class="brandPick"><button onclick="brandList()">'+(facet<0?'브랜드 62개에서 찾기':brands[facet]+' · '+aliases[facet])+'　⌄</button>'+(facet>=0?'<button onclick="chooseFacet(-1)">전체 보기 ×</button>':'')+'</div>'
 }else holder.innerHTML=''
 $('edit').style.display=modeView?'none':''
}
function brandList(){
 show('<h3>Brands</h3><input id="brandQ" aria-label="브랜드 검색" type="search" placeholder="한글 또는 영문으로 검색" oninput="brandOptions(this.value)"><div id="brandOptions"></div>')
 brandOptions('')
}
function brandOptions(value){
 $('brandOptions').innerHTML=brands.map((name,i)=>norm(name+aliases[i]).includes(norm(value))?'<button class="line row full" onclick="explore(2,'+i+')">'+name+'<small>'+aliases[i]+' · '+products.filter(p=>p.en===name).length+'</small></button>':'').join('')||'<p>다른 이름으로 검색해 보세요.</p>'
}
function discoveryMatch(p){
 return facet<0||(modeView===1?styleOf(p)===facet:p.en===brands[facet])
}
