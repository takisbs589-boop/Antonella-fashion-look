const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=v=>Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const art=(c,set,back)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="${back?'#ecebe9':'#f5f5f5'}"/><g fill="${c}">${set?'<path d="M95 95l35-15q20 18 40 0l35 15 25 50-30 12-10-25v80H110v-80l-10 25-30-12zM112 222h76l12 115h-35l-15-80-15 80h-35z"/>':'<path d="M115 80q35 30 70 0l20 35-22 22 57 190q-90 30-180 0l57-190-22-22z"/>'}</g>${back?'<path d="M150 105v100" stroke="#fff" stroke-width="3"/>':''}</svg>`);
const P=(id,name,cat,price,sale,c,set,isNew)=>({id,name,cat,price,sale,isNew,stock:true,desc:'Peça de exemplo em tecido leve e confortável, com bom caimento. Consulte tamanhos disponíveis pelo WhatsApp.',imgs:[art(c,set),art(c,set,1)]});
let db={cats:['Vestidos','Conjuntos'],items:[P(1,'Vestido Jardim','Vestidos',119.9,89.9,'#d9a3a8',0,1),P(2,'Conjunto Brisa','Conjuntos',99.9,0,'#8fa9bf',1,1),P(3,'Vestido Luna','Vestidos',139.9,0,'#222',0),P(4,'Conjunto Areia','Conjuntos',109.9,84.9,'#c2ac8c',1),P(5,'Vestido Sol','Vestidos',94.9,0,'#e0bd55',0,1),P(6,'Conjunto Oliva','Conjuntos',124.9,0,'#7d8563',1),P(7,'Vestido Cereja','Vestidos',129.9,99.9,'#a3122a',0)]};
try{db=JSON.parse(localStorage.getItem('antonella'))||db}catch(e){}
function save(){try{localStorage.setItem('antonella',JSON.stringify(db));return true}catch(e){alertBox('Sem espaço para salvar. Use menos fotos.');return false}}
let view='Todos',onlyPromo=false,logged=false;
const dlg=$('dlg');
function open(html){dlg.innerHTML='<button class="x" aria-label="Fechar">×</button>'+html;dlg.querySelector('.x').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function alertBox(m){const p=document.createElement('p');p.className='sale';p.textContent=m;dlg.append(p)}
const price=p=>p.sale?`<s>${money(p.price)}</s><span class="sale">${money(p.sale)}</span>`:money(p.price);
function render(){
 const tabs=['Todos','Novidades','Promoções',...db.cats];if(!tabs.includes(view))view='Todos';
 $('nav').innerHTML=$('cat').innerHTML='';
 tabs.forEach(t=>{const b=document.createElement('button');b.textContent=t;b.className=t==view?'on':'';b.onclick=()=>{view=t;render()};$('nav').append(b);$('cat').add(new Option(t,t,false,t==view))});
 $('h').textContent=view=='Todos'?'Coleção':view;
 let l=db.items.filter(p=>(view=='Todos'||(view=='Novidades'?p.isNew:view=='Promoções'?p.sale:p.cat==view))&&(!onlyPromo||p.sale));
 $('hero').innerHTML=db.items.slice(0,2).map(p=>`<img src="${esc(p.imgs[0])}" alt="${esc(p.name)}">`).join('');
 const o=+$('ord').value;if(o)l.sort((a,b)=>o*((a.sale||a.price)-(b.sale||b.price)));
 $('grid').innerHTML=l.length?'':'<p>Nenhuma peça neste filtro. Veja a coleção completa em “Todos”.</p>';
 const on=$('nav').querySelector('.on');$('nav').scrollLeft=on.offsetLeft-($('nav').clientWidth-on.offsetWidth)/2;
 l.forEach((p,n)=>{const d=document.createElement('article');d.className='card';d.style.animationDelay=Math.min(n,7)*60+'ms';d.tabIndex=0;
  d.innerHTML=`<div class="ph">${p.imgs.slice(0,2).map(s=>`<img src="${esc(s)}" alt="${esc(p.name)}" loading="lazy">`).join('')}</div>${p.sale?'<span class="tag">Promoção</span>':''}<h3>${esc(p.name)}</h3><small>${esc(p.cat)}</small><div>${price(p)}</div>`;
  const ph=d.firstChild;d.onmouseenter=()=>matchMedia('(hover:hover)').matches&&(ph.scrollLeft=ph.clientWidth);d.onmouseleave=()=>ph.scrollLeft=0;
  d.onclick=()=>detail(p);d.onkeydown=e=>e.key=='Enter'&&detail(p);$('grid').append(d)})}
function detail(p){
 const msg=encodeURIComponent(`Olá! Tenho interesse na peça "${p.name}" (${money(p.sale||p.price)}). Está disponível?`);
 open(`<div class="det"><div><div class="main">${p.imgs.map(s=>`<img src="${esc(s)}" alt="${esc(p.name)}">`).join('')}</div><div class="th">${p.imgs.map(s=>`<img src="${esc(s)}" alt="Ver foto">`).join('')}</div></div><div><h2>${esc(p.name)}</h2><small>${esc(p.cat)}</small><p>${price(p)}</p><p>${p.stock?'● Disponível':'○ Esgotado'}</p><p style="margin:16px 0;white-space:pre-line">${esc(p.desc)}</p><a class="btn pri" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${msg}">Comprar / Perguntar no WhatsApp</a><a class="btn" target="_blank" rel="noopener" href="${IG}">Ver no Instagram</a></div></div>`);
 dlg.querySelectorAll('.th img').forEach((i,n)=>i.onclick=()=>{const m=dlg.querySelector('.main');m.scrollTo({left:n*m.clientWidth,behavior:'smooth'})})}
async function hash(s){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(h)].join('.')}
function login(){if(logged)return panel();
 open(`<h2>${db.auth?'Entrar':'Criar acesso'}</h2><form><input name="u" placeholder="Usuário" required><input name="p" type="password" placeholder="Senha" minlength="4" required><button class="btn pri">${db.auth?'Entrar':'Registrar'}</button></form>`);
 dlg.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.target,k=await hash(f.u.value+':'+f.p.value);if(!db.auth){db.auth=k;save()}if(k!=db.auth)return alertBox('Usuário ou senha incorretos.');logged=true;panel()}}
function twice(b,fn){b.onclick=()=>{if(b.dataset.ok)fn();else{b.dataset.ok=1;b.textContent='Confirmar?'}}}
function panel(){
 open(`<h2>Painel</h2><p><button id="add">Novo produto</button> <button id="back">Voltar para o site</button> <button id="out">Sair</button></p><div id="ps"></div><h2 style="margin-top:28px">Categorias</h2><div id="cs"></div><form id="nc"><input name="n" placeholder="Nova categoria" required><button>Criar categoria</button></form>`);
 const row=(box,label,edit,del)=>{const r=document.createElement('div');r.className='row';r.innerHTML=`<span>${esc(label)}</span>`;
  if(edit){const b=document.createElement('button');b.textContent='Editar';b.onclick=edit;r.append(b)}
  const x=document.createElement('button');x.textContent='Excluir';twice(x,del);r.append(x);$(box).append(r)};
 const done=()=>{save();render();panel()};
 db.items.forEach(p=>row('ps',p.name,()=>edit(p),()=>{db.items=db.items.filter(i=>i!=p);done()}));
 db.cats.forEach(c=>row('cs',c,0,()=>{if(db.items.some(p=>p.cat==c))return alertBox('Há produtos em “'+c+'”. Mude a categoria deles antes.');db.cats=db.cats.filter(i=>i!=c);done()}));
 $('nc').onsubmit=e=>{e.preventDefault();const n=e.target.n.value.trim();if(n&&!db.cats.includes(n))db.cats.push(n);done()};
 $('add').onclick=()=>edit();$('back').onclick=()=>dlg.close();$('out').onclick=()=>{logged=false;dlg.close()}}
function shrink(file){return new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const k=Math.min(1,800/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.75))};i.onerror=no;i.src=URL.createObjectURL(file)})}
function edit(p){
 let imgs=p?[...p.imgs]:[];const v=p||{name:'',desc:'',price:'',sale:0,stock:true,isNew:true};
 open(`<h2>${p?'Editar':'Novo'} produto</h2><form id="f"><label>Nome<input name="name" required value="${esc(v.name)}"></label><label>Categoria<select name="cat">${db.cats.map(c=>`<option ${c==v.cat?'selected':''}>${esc(c)}</option>`).join('')}</select></label><label>Descrição<textarea name="desc" rows="3">${esc(v.desc)}</textarea></label><label>Preço normal<input name="price" type="number" step="0.01" min="0" required value="${v.price}"></label><label class="ck"><input name="on" type="checkbox" ${v.sale?'checked':''}>Está em promoção?</label><label>Preço promocional<input name="sale" type="number" step="0.01" min="0" value="${v.sale||''}"></label><label class="ck"><input name="stock" type="checkbox" ${v.stock?'checked':''}>Disponível</label><label class="ck"><input name="isNew" type="checkbox" ${v.isNew?'checked':''}>Novidade</label><label>Enviar fotos<input id="up" type="file" accept="image/*" multiple></label><label>Ou colar URL de uma foto<input id="url" type="url"></label><button type="button" id="au">Adicionar URL</button><div class="th" id="pv"></div><small>Toque numa foto para removê-la.</small><button class="btn pri">Salvar produto</button><button type="button" id="cancel">Cancelar</button></form>`);
 const pv=()=>{$('pv').innerHTML='';imgs.forEach((s,n)=>{const i=new Image;i.src=s;i.alt='Remover foto';i.onclick=()=>{imgs.splice(n,1);pv()};$('pv').append(i)})};pv();
 $('up').onchange=async e=>{for(const f of e.target.files){try{imgs.push(await shrink(f))}catch(x){alertBox('Não foi possível ler '+f.name)}}pv()};
 $('au').onclick=()=>{const u=$('url').value.trim();if(u.startsWith('https://')){imgs.push(u);$('url').value='';pv()}};
 $('cancel').onclick=panel;
 $('f').onsubmit=e=>{e.preventDefault();const f=e.target.elements,n=+f.price.value,s=f.on.checked?+f.sale.value:0;
  if(!imgs.length)return alertBox('Adicione pelo menos uma foto.');
  if(f.on.checked&&!(s>0&&s<n))return alertBox('O preço promocional deve ser menor que o normal.');
  const item={id:p?p.id:Date.now(),name:f.name.value,cat:f.cat.value,desc:f.desc.value,price:n,sale:s,stock:f.stock.checked,isNew:f.isNew.checked,imgs};
  const old=db.items;db.items=p?old.map(i=>i==p?item:i):[item,...old];
  if(save()){render();panel()}else db.items=old}}
$('cat').onchange=e=>{view=e.target.value;render()};$('ord').onchange=render;
$('promo').onclick=e=>{onlyPromo=!onlyPromo;e.target.className=onlyPromo?'on':'';render()};
$('lock').onclick=login;$('fi').href=IG;$('fw').href=$('fab').href='https://wa.me/'+WA;render();

$('herop').onclick=()=>{view='Promoções';render();$('vitrine').scrollIntoView()};
// WhatsApp flutuante: aparece ao rolar para cima ou no fim da página
let lastY=0;addEventListener('scroll',()=>{const y=scrollY,end=innerHeight+y>=document.body.scrollHeight-40;
 $('fab').classList.toggle('show',y>400&&(y<lastY||end));lastY=y},{passive:true});
