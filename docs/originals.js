// Source ZIP and PDF bytes are read from the file picker, never uploaded.
let sourceArchive=null,sourceIndex=new Map(),sourceViArchive=null,sourceViIndex=new Map(),sourcePdfs=new Map(),sourceManifest=new Map(),sourceUrl='',sourceEpoch=0,sourceSelected='',sourceTask=null,sourceRender=null;
const sourceAssets=new URL('./assets/nsrp-viewer/',document.currentScript.src);
const sourceMake=(tag,txt)=>{const el=document.createElement(tag);if(txt!=null)el.textContent=txt;return el};
async function readSourceIndex(file){
 const start=Math.max(0,file.size-65557),tail=new DataView(await file.slice(start).arrayBuffer());let end=tail.byteLength-22;
 while(end>=0&&(tail.getUint32(end,true)!==0x06054b50||end+22+tail.getUint16(end+20,true)!==tail.byteLength))end--;
 if(end<0||tail.getUint16(end+4,true)||tail.getUint16(end+6,true))throw Error('Tệp ZIP chưa đúng định dạng.');
 const off=tail.getUint32(end+16,true),size=tail.getUint32(end+12,true);
 if(size>2e6||off+size>start+end)throw Error('Mục lục ZIP không hợp lệ.');
 const raw=await file.slice(off,off+size).arrayBuffer(),d=new DataView(raw),map=new Map(),decode=new TextDecoder();let pos=0,seen=0;
 while(pos<d.byteLength){
  if(pos+46>d.byteLength||d.getUint32(pos,true)!==0x02014b50)throw Error('Mục lục ZIP bị lỗi.');
  const len=d.getUint16(pos+28,true),extra=d.getUint16(pos+30,true),comment=d.getUint16(pos+32,true),next=pos+46+len+extra+comment;
  if(next>d.byteLength)throw Error('Mục lục ZIP bị cắt.');
  const name=decode.decode(new Uint8Array(raw,pos+46,len));
  const pdfName=name.split("/").pop();
  const key=/^S-000-1654-[\w-]+\.pdf$/i.test(pdfName)?"NSRP/"+pdfName:name;
  if(/^NSRP\/(?:S-000-1654-[\w-]+\.(pdf|html)|manifest\.json)$/i.test(key)){
   const entry={offset:d.getUint32(pos+42,true),length:d.getUint32(pos+20,true),size:d.getUint32(pos+24,true),method:d.getUint16(pos+10,true),centralOffset:off};
   if(map.has(key)||entry.offset>=off||entry.size>100*1024*1024||(d.getUint16(pos+8,true)&1))throw Error('Có tệp trùng, mã hóa hoặc vượt giới hạn.');
   map.set(key,entry);
  }
  pos=next;seen++;
 }
 if(seen!==tail.getUint16(end+10,true)||!map.size)throw Error('Hãy chọn đúng gói hồ sơ nguồn dạng ZIP.');
 return map;
}
async function sourceBlob(name,file,map){
 const entry=map.get(name);
 if(!entry)throw Error('Tài liệu chưa có trong ZIP anh chọn.');
 const d=new DataView(await file.slice(entry.offset,entry.offset+30).arrayBuffer());
 if(d.byteLength!==30||d.getUint32(0,true)!==0x04034b50||d.getUint16(8,true)!==entry.method)throw Error('Mục ZIP không hợp lệ.');
 const off=entry.offset+30+d.getUint16(26,true)+d.getUint16(28,true);
 if(off+entry.length>entry.centralOffset)throw Error('Chỉ mục kích thước ZIP không hợp lệ.');
 const bytes=file.slice(off,off+entry.length);
 if(entry.method===0){if(bytes.size!==entry.size)throw Error('Kích thước dữ liệu ZIP không khớp.');return bytes;}
 if(entry.method!==8)throw Error('Kiểu nén chưa được hỗ trợ.');
 const {inflateSync}=await import(new URL('inflate.mjs',sourceAssets));
 const out=inflateSync(new Uint8Array(await bytes.arrayBuffer()),{out:new Uint8Array(entry.size)});
 if(out.length!==entry.size)throw Error('Kích thước dữ liệu giải nén không khớp.');
 return new Blob([out]);
}
function disposeSources(){
 sourceEpoch++;sourceRender?.cancel();sourceRender=null;sourceTask?.destroy().catch(()=>{});sourceTask=null;
 if(sourceUrl)URL.revokeObjectURL(sourceUrl);sourceUrl='';
}
function sourceMenu(key){
 disposeSources();
 const code=nsrpCode(key), all=new Set([...sourceManifest.keys(),...sourceIndex.keys()].filter(p=>p.endsWith('.pdf')));
 for(const n of sourcePdfs.keys())all.add(n);
 const matches=[...all].filter(p=>p.startsWith('NSRP/'+code)).sort();
 const files=[...matches,...[...all].filter(n=>!matches.includes(n)).sort()];
 if(sourceMenuKey!==key||!files.includes(sourceSelected))sourceSelected=files[0]||'';
 sourceMenuKey=key;
 const hasEn=sourcePdfs.has(sourceSelected)||sourceIndex.has(sourceSelected),hasVi=sourceManifest.has(sourceSelected);
 return '<div class="info nsrp-local"><h2>Đối chiếu tệp gốc Anh–Việt</h2><p>Để đối chiếu với PDF gốc, có thể dùng bộ đọc cục bộ bên dưới. Site đọc tệp ngay trên thiết bị, không tải hồ sơ lên mạng. Khi đổi thiết bị, chọn lại tệp.</p><div class="nsrp-pickers"><label>1. Bản tiếng Việt: chọn gói ZIP riêng<input type="file" accept=".zip,application/zip" aria-label="Gói bản tiếng Việt" onchange="attachSources(this,true)"></label><label>2. Bản tiếng Anh: chọn ZIP gốc hoặc các PDF gốc<input type="file" multiple accept=".zip,.pdf,application/zip,application/pdf" aria-label="PDF tiếng Anh hoặc ZIP gốc" onchange="attachSources(this,false)"></label></div><p role="status" id="sourceStatus">'+(sourceViArchive?'Đã mở bản Việt: '+sourceManifest.size+' tài liệu. ':'Chưa chọn gói bản Việt. ')+(sourceArchive||sourcePdfs.size?'Đã chọn bản gốc.':'Có thể đọc bản Việt riêng, không cần chọn bản gốc.')+'</p>'+
 (files.length?'<label>Tài liệu / phiên bản<select onchange="selectSource(this.value)">'+files.map(n=>'<option '+(n===sourceSelected?'selected':'')+' value="'+esc(n)+'">'+esc(n.split('/').pop())+'</option>').join('')+'</select></label><div class="tools">'+(hasEn?'<button onclick="showSource(false)">Đọc PDF gốc · EN</button>':'')+(hasVi?'<button onclick="showSource(true,'+hasEn+')">'+(hasEn?'Đối chiếu EN / VI':'Đọc bản tiếng Việt')+'</button>':'')+'</div>':'')+'<div id="sourcePanel"></div></div>';
}
let sourceMenuKey='',sourceAttachEpoch=[0,0];
function selectSource(name){sourceSelected=name;disposeSources();nsrpUpdate()}
async function attachSources(input,vi){
 const slot=Number(vi),epoch=++sourceAttachEpoch[slot],files=Array.from(input.files);
 if(!files.length)return;
 $('sourceStatus').textContent='Đang đọc tệp trên thiết bị…';
 try{
  if(vi){
   const f=files[0],m=await readSourceIndex(f);
   if(!m.has('NSRP/manifest.json')||m.get('NSRP/manifest.json').size>100000)throw Error('Đây không phải gói nội dung tiếng Việt.');
   const manifest=JSON.parse(await (await sourceBlob('NSRP/manifest.json',f,m)).text());
   if(manifest.version!==1||!Array.isArray(manifest.documents)||manifest.documents.length!==59)throw Error('Danh mục nội dung không hợp lệ.');
   const validated=new Map();
   for(const r of manifest.documents){
    if(!/^S-000-1654-[\w-]+\.pdf$/.test(r.filename)||!(/^[a-f0-9]{64}$/.test(r.sha256))||!Number.isInteger(r.pages)||r.pages<1||r.pages>500)throw Error('Mục tài liệu không hợp lệ.');
    const k='NSRP/'+r.filename;
    if(validated.has(k)||!m.has(k.replace(/\.pdf$/,'.html')))throw Error('Thiếu hoặc trùng tệp tiếng Việt.');
    validated.set(k,r);
   }
   if([...validated.values()].reduce((n,r)=>n+r.pages,0)!==1315)throw Error('Tổng số trang tiếng Việt không khớp.');
   if(epoch!==sourceAttachEpoch[slot])return;
   sourceViArchive=f;sourceViIndex=m;sourceManifest=validated;
  }else if(files.length===1&&/\.zip$/i.test(files[0].name)){
   const f=files[0],m=await readSourceIndex(f);
   if(![...m.keys()].some(n=>n.endsWith('.pdf')))throw Error('ZIP không có PDF gốc. Chọn kho PDF gốc hoặc chọn trực tiếp các tệp PDF.');
   if(epoch!==sourceAttachEpoch[slot])return;
   sourceArchive=f;sourceIndex=m;
  }else{
   const m=new Map(sourcePdfs);
   for(const f of files){
    if(!/^S-000-1654-[\w-]+\.pdf$/i.test(f.name)||f.size>100*1024*1024)throw Error('Chọn PDF tiếng Anh có tên gốc trong danh mục, hoặc chọn một ZIP gốc.');
    m.set('NSRP/'+f.name,f);
   }
   sourcePdfs=m;
  }
  if($('nsrpList')&&$('nsrpDetail'))nsrpUpdate();
 }catch(e){if(epoch===sourceAttachEpoch[slot]&&$('sourceStatus'))$('sourceStatus').textContent=e.message;}
}
const sourceAllowed=new Set('article section h2 h3 h4 h5 h6 p div span pre strong b em i u s small mark sub sup blockquote ol ul li dl dt dd table caption thead tbody tfoot th tr td br hr aside figure figcaption img'.split(' '));
const sourceBlocked=new Set('script style svg math iframe object embed noscript template link meta audio video source canvas'.split(' '));
function appendSourceContent(from,to){
 for(const item of from.childNodes){
  if(item.nodeType===Node.TEXT_NODE){to.append(document.createTextNode(item.data));continue;}
  if(item.nodeType!==Node.ELEMENT_NODE||item.namespaceURI!=='http://www.w3.org/1999/xhtml')continue;
  const tag=item.localName;
  if(sourceBlocked.has(tag))continue;
  if(tag==='input'||tag==='textarea'){
   const kind=(item.getAttribute('type')||'text').toLowerCase();
   if(kind!=='text'&&kind!=='checkbox')continue;
   const field=sourceMake(tag);
   if(tag==='input')field.type=kind;
   field.setAttribute('aria-label',(item.getAttribute('aria-label')||(kind==='checkbox'?'Ô chọn':'Ô điền')).slice(0,240));
   field.autocomplete='off';
   field.className=kind==='checkbox'?'nsrp-form-check':'nsrp-form-field';
   to.append(field);continue;
  }
  if(tag==='a'&&item.getAttribute('href')==='https://www.who.int/teams/control-of-neglected-tropical-diseases/snakebite-envenoming/treatment') {
   const link=sourceMake('a');link.href='https://www.who.int/teams/control-of-neglected-tropical-diseases/snakebite-envenoming/treatment';link.target='_blank';link.rel='noopener noreferrer';
   appendSourceContent(item,link);to.append(link);continue;
  }
  if(!sourceAllowed.has(tag)){appendSourceContent(item,to);continue;}
  const el=sourceMake(tag);
  if(tag==='img'){
   const raster=item.getAttribute('src')||'';
   if(!/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(raster.replace(/\s/g,''))){to.append(sourceMake('p','Xem hình tại trang tương ứng trong PDF gốc.'));continue;}
   el.alt=item.getAttribute('alt')||'Hình minh họa';el.loading='lazy';el.src=raster;
  }else{
   if(tag==='td'||tag==='th')for(const key of ['rowspan','colspan']){
    const v=item.getAttribute(key);if(v&&/^\d{1,3}$/.test(v))el.setAttribute(key,v);
   }
   if(tag==='th'&&['col','row','colgroup','rowgroup'].includes(item.getAttribute('scope')))el.scope=item.getAttribute('scope');
   if(tag==='ol'||tag==='li'){
    const key=tag==='ol'?'start':'value',v=item.getAttribute(key);if(v&&/^-?\d{1,6}$/.test(v))el.setAttribute(key,v);
   }
   appendSourceContent(item,el);
  }
  if(tag==='table'){const wrap=sourceMake('div');wrap.className='nsrp-table';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Bảng trong nội dung tiếng Việt');wrap.append(el);to.append(wrap);}
  else to.append(el);
 }
}
async function showSource(bilingual,withEn=true){
 disposeSources();const epoch=sourceEpoch,name=sourceSelected,area=$('sourcePanel');
 const current=()=>sourceEpoch===epoch&&area.isConnected;
 const status=sourceMake('p','Đang mở PDF gốc…');status.setAttribute('role','status');area.replaceChildren(status);
 let pdf=null,pdfOpening=null,page=1;
 try{
  let blob=null,originalWarning='',url='';
  if(withEn)try{
   blob=sourcePdfs.get(name)||await sourceBlob(name,sourceArchive,sourceIndex);
   const proof=sourceManifest.get(name)?.sha256;
   if(proof){
    const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
    if(hash!==proof)throw Error('PDF không khớp phiên bản tiếng Việt. Chọn lại đúng PDF gốc.');
   }
   if(!current())return;
   url=URL.createObjectURL(new Blob([blob],{type:'application/pdf'}));sourceUrl=url;
  }catch(e){blob=null;originalWarning=e.message;if(!bilingual)throw e;}
  if(!current())return;
  const link=sourceMake('a','Mở PDF gốc ở tab riêng');link.target='_blank';link.rel='noopener noreferrer';link.href=url;
  const download=sourceMake('a','Lưu PDF gốc');download.href=url;download.download=name.split('/').pop();
  const toolbar=sourceMake('div');toolbar.className='tools nsrp-actions';
  const label=sourceMake('label','Trang PDF '),picker=sourceMake('input');picker.type='number';picker.inputMode='numeric';picker.min='1';picker.value='1';picker.disabled=true;label.append(picker);
  const jump=sourceMake('button','Đến trang');jump.disabled=true;
  const count=sourceMake('span',''),prev=sourceMake('button','Trang trước'),next=sourceMake('button','Trang sau');prev.disabled=next.disabled=true;
  toolbar.append(prev,label,count,jump,next);if(blob)toolbar.append(link,download);
  const pane=sourceMake('div'),original=sourceMake('section'),translation=sourceMake('section'),canvas=sourceMake('canvas'),translated=sourceMake('div'),renderStatus=sourceMake('p');
  pane.className='nsrp-reader'+(bilingual&&withEn?' nsrp-paired':'');original.className='nsrp-original';translation.className='nsrp-translation';
  canvas.hidden=true;canvas.setAttribute('role','img');renderStatus.setAttribute('role','status');
  original.append(sourceMake('h3','Tiếng Anh · PDF gốc'),renderStatus,canvas);if(withEn)pane.append(original);
  const articles=new Map(),viHeading=sourceMake('h3','Tiếng Việt');
  let pdfFailed=!blob;
  function enableViFallback(){
   if(!articles.size)return;
   picker.disabled=jump.disabled=false;picker.max=Math.max(...articles.keys());count.textContent=' / '+picker.max;prev.disabled=page<=1;next.disabled=page>=Number(picker.max);
  }
  if(bilingual){translation.append(viHeading,translated);pane.append(translation);}
  area.append(toolbar,pane);status.textContent='';
  let viMessage='Đang đọc nội dung tiếng Việt…',sequence=0;
  function renderTranslation(){
   if(!bilingual)return;
   viHeading.textContent='Tiếng Việt · Trang PDF '+page;
   const entry=articles.get(page);
   translated.replaceChildren();
   if(!entry?.querySelector('.vi')){translated.append(sourceMake('p',viMessage));return;}
   const printed=entry.querySelector(':scope > .printed-source-page');
   if(printed?.textContent.trim())translated.append(sourceMake('p',printed.textContent.trim()));
   const note=entry.querySelector(':scope > aside');
   if(note){const callout=sourceMake('aside');appendSourceContent(note,callout);translated.append(callout);}
   appendSourceContent(entry.querySelector('.vi'),translated);
  }
  if(bilingual){
   renderTranslation();
   (async()=>{
    try{
     const file=await sourceBlob(name.replace(/\.pdf$/,'.html'),sourceViArchive,sourceViIndex);const text=await file.text();if(!current())return;
     // Template content is inert. Only an allowlist of elements and inline raster images enters the live page.
     const template=sourceMake('template');template.innerHTML=text;
     [...template.content.querySelectorAll('article')].filter(a=>!a.parentElement?.closest('article')).forEach((a,i)=>{
      const m=/^p(\d+)$/i.exec(a.id);articles.set(m?Number(m[1]):i+1,a);
     });
     if(articles.size!==sourceManifest.get(name)?.pages)throw Error('Số trang Việt không khớp danh mục.');
     viMessage='Chưa có nội dung tiếng Việt cho trang này trong gói đang mở.';
    }catch{articles.clear();viMessage='Không tìm thấy nội dung tiếng Việt cho tài liệu này trong gói đang mở.';}
    if(current()){renderTranslation();if(pdfFailed)enableViFallback();}
   })();
  }
  async function go(n){
   if(!pdf||!current())return;
   page=Math.max(1,Math.min(pdf.numPages,n||1));picker.value=page;prev.disabled=page===1;next.disabled=page===pdf.numPages;
   link.href=url+'#page='+page;renderTranslation();const token=++sequence;
   sourceRender?.cancel();canvas.hidden=true;renderStatus.textContent='Đang hiển thị trang '+page+'…';
   try{
    const selected=await pdf.getPage(page);if(!current()||token!==sequence)return;
    const base=selected.getViewport({scale:1});
    const scale=Math.min(Math.max(1,window.devicePixelRatio||1)*Math.max(280,original.clientWidth-26)/base.width,2100/Math.max(base.width,base.height));
    const viewport=selected.getViewport({scale});
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);canvas.setAttribute('aria-label','Trang '+page+' trong PDF gốc');
    sourceRender=selected.render({canvas,viewport});
    await sourceRender.promise;
    if(current()&&token===sequence){canvas.hidden=false;renderStatus.textContent='';}
   }catch{if(current()&&token===sequence)renderStatus.textContent='Không hiển thị được trang '+page+'. Mở hoặc lưu PDF gốc để xem.';}
  }
  prev.onclick=()=>go(page-1);next.onclick=()=>go(page+1);jump.onclick=()=>go(Number.parseInt(picker.value,10));
  picker.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();jump.click();}};
  const goVi=n=>{page=Math.max(1,Math.min(Number(picker.max)||1,n||1));picker.value=page;if(url)link.href=url+'#page='+page;prev.disabled=page===1;next.disabled=page===Number(picker.max);renderTranslation();};
  const useViNav=()=>{prev.onclick=()=>goVi(page-1);next.onclick=()=>goVi(page+1);jump.onclick=()=>goVi(Number.parseInt(picker.value,10));};
  if(!blob){renderStatus.textContent=originalWarning;useViNav();return;}
  renderStatus.textContent='Đang chuẩn bị bộ đọc PDF trên thiết bị…';
  try{
   const lib=await import(new URL('pdf.mjs',sourceAssets));if(!current())return;
   lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.mjs',sourceAssets).href;
   const data=new Uint8Array(await blob.arrayBuffer());if(!current())return;
   pdfOpening=lib.getDocument({data,cMapUrl:new URL('cmaps/',sourceAssets).href,cMapPacked:true,standardFontDataUrl:new URL('standard_fonts/',sourceAssets).href,wasmUrl:new URL('wasm/',sourceAssets).href,iccUrl:new URL('iccs/',sourceAssets).href,isEvalSupported:false,enableXfa:false});
   sourceTask=pdfOpening;pdf=await pdfOpening.promise;if(!current())return;
   picker.disabled=jump.disabled=false;picker.max=pdf.numPages;count.textContent=' / '+pdf.numPages;
   await go(1);
  }catch{
   if(!current())return;
   renderStatus.textContent='Trình duyệt không mở được PDF trong Site. Dùng “Mở PDF gốc ở tab riêng” hoặc “Lưu PDF gốc”.';
   pdfFailed=true;enableViFallback();
   useViNav();
  }
 }catch(e){if(current())status.textContent='Chưa mở được tài liệu. '+e.message;}
}
