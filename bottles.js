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
const palette=['8cc6d8 c8dfe9 a2cdb8 aed6da eed898 a8c8e5','be7a36 dcac5b d4b486 b28b61 985338 e7be8e','ad3e54 9063aa c49348 397a81 614076 c27069','435368 9ca9ab d2b285 363e4c c5b392 90a6b2','ed9eb9 dca2cc ecb8ae c4a3dd ebb3b1 e598a2','207888 773659 376097 ba653f 55716c 644691'].map(v=>v.split(' '))
const silhouettes=[
'M75 76 Q74 92 54 97 Q40 100 40 120 V217 Q40 228 51 228 H149 Q160 228 160 217 V120 Q160 100 146 97 Q126 92 125 76Z',
'M80 78 C80 100 27 91 27 133 V192 Q27 228 59 228 H141 Q173 228 173 192 V133 C173 91 120 100 120 78Z',
'M73 83 L32 109 13 159 48 218 73 228 H127 L152 218 187 159 168 109 127 83Z',
'M48 85 H152 Q160 85 160 94 V220 Q160 228 152 228 H48 Q40 228 40 220 V94 Q40 85 48 85Z',
'M78 82 C77 93 17 89 17 151 Q17 207 75 228 H125 Q183 207 183 151 C183 89 123 93 122 82Z',
'M82 76 C70 104 -10 154 32 207 Q49 228 84 228 H127 Q202 217 162 149 L118 76Z']
function bottle(g,j=0,t=0,n=''){
 const tube=t===1,jar=/바디 크림|슬리피 바디 로션/.test(n),pump=!jar&&[2,3,4,6].includes(t)||/샴푸|컨디셔너/.test(n),care=tube||jar||pump
 const tint='#'+palette[g][j%6],metal=[1,2,4].includes(g)?'#ae793c':'#626e80'
 const path=tube?'M47 36H153L136 200H64Z':jar?'M21 136H179V207Q179 228 158 228H42Q21 228 21 207Z':pump?'M77 78Q77 89 61 91Q45 93 45 108V218Q45 228 56 228H144Q155 228 155 218V108Q155 93 139 91Q123 89 123 78Z':silhouettes[g]
 const rect=(x,y,w,h,r,f='m')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="url(#'+f+')"/>'
 const cap=tube?rect(64,198,72,30,5)+rect(47,33,106,7,1,'glass'):jar?rect(19,106,162,34,8):pump?rect(74,55,52,27,4)+rect(92,34,16,22,1)+rect(78,26,87,11,4):
 rect(81,55,38,29,2)+[
 '<circle cx="100" cy="42" r="25" fill="url(#orb)"/>',
 '<path d="M73 64L58 26 71 15H129L142 26 127 64Z" fill="url(#glass)" stroke="'+metal+'"/>'+rect(70,61,60,8,2),
 '<path d="M78 65L46 33 63 15H137L154 33 122 65Z" fill="url(#m)"/><path d="M46 33H154L100 62 63 15 100 33 137 15 100 62" fill="#fff6"/>',
 rect(66,20,68,45,5,'ink'),
 Array.from({length:7},(_,i)=>'<ellipse cx="100" cy="27" rx="12" ry="22" transform="rotate('+i*360/7+' 100 45)" fill="url(#orb)" stroke="white" stroke-width=".5"/>').join('')+'<circle cx="100" cy="45" r="11" fill="url(#m)"/>',
 '<ellipse cx="100" cy="43" rx="46" ry="22" transform="rotate(-24 100 43)" fill="url(#orb)"/>'][g]
 const grad=(id,colors)=>'<linearGradient id="'+id+'">'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 const y=jar?179:tube?116:153
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250"><defs>'+grad('m','#354051 '+metal+' #fffbea '+metal+' #fff6d9 '+metal+' #414354')+grad('glass',tint+' #fff '+tint+' #fff '+tint+' '+tint+' #fff '+tint)+grad('ink','#131c27 #56616a #222b36 #10151e')+
 '<radialGradient id="orb" cx=".33" cy=".21" r=".8"><stop stop-color="white"/><stop offset=".4" stop-color="'+tint+'"/><stop offset=".85" stop-color="'+metal+'"/><stop offset="1" stop-color="#eee"/></radialGradient><radialGradient id="shadow"><stop stop-color="#273b54" stop-opacity=".3"/><stop offset="1" stop-color="#273b54" stop-opacity="0"/></radialGradient><clipPath id="cut"><path d="'+path+'"/></clipPath></defs><ellipse cx="103" cy="229" rx="94" ry="12" fill="url(#shadow)"/>'+
 '<path d="'+path+'" fill="url(#glass)" stroke="'+metal+'" stroke-width=".8"/><g clip-path="url(#cut)"><path d="M0 '+(care?0:109)+' Q100 '+(care?0:116)+' 200 '+(care?0:109)+' V219H0Z" fill="'+tint+'" opacity=".72"/>'+
 (g===2&&!care?'<path fill="#fff6" d="M13 159L73 83 48 218 100 83 152 218 127 83 187 159 100 228Z"/><path fill="#17244135" d="M13 159L100 228 48 218 100 83 152 218 100 228 187 159Z"/>':'')+
 '<path d="'+path+'" fill="none" stroke="white" stroke-width="11" opacity=".38"/><path d="M8 174L85 44H112L21 197ZM123 225L179 112V146L132 225Z" fill="#fff" opacity=".23"/></g>'+cap+
 '<g transform="translate(100 '+y+')"><rect x="-'+(tube?31:39)+'" y="-23" width="'+(tube?62:78)+'" height="46" rx="'+(g===1?22:1)+'" fill="#fffdf4" fill-opacity=".88" stroke="'+metal+'" stroke-width=".65"/><path d="M-7 -2L0 -10 7 -2M-17 4H17M-10 9H10" stroke="#545967" stroke-width="1.4" fill="none"/></g></svg>'
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
const artCache=new Map()
function imageOf(p){
 if(!artCache.has(p.id))artCache.set(p.id,bottle(styleOf(p),p.id-1000,p.t,p.n))
 return artCache.get(p.id)
}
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
 holder.innerHTML='<div class="bChoices">'+styles.map((label,g)=>'<button aria-pressed="'+(facet===g)+'" onclick="chooseFacet('+g+')"><img alt="" src="'+bottle(g,[0,1,2,0,0,3][g])+'"><i>'+captions[g]+'</i><strong>'+label+'</strong></button>').join('')+'</div><p class="sub">바틀의 분위기를 담은 일러스트예요. 실제 모양과 색은 상세 화면의 실물 링크에서 확인해 주세요.</p>'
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
