const pmuRoles=[
['Ban hành quy chế và yêu cầu chung','HSE Ban QLDA soạn; Legal/Contracts rà nghĩa vụ; Construction rà khả năng thực thi','GĐDA/người được ủy quyền','Chỉ huy EPC và giám sát nhận bản kiểm soát; thầu phụ được phổ biến'],
['Biện pháp thi công / JSA','EPC lập, rà kỹ thuật nội bộ và chịu trách nhiệm triển khai','Đầu mối được giao xem xét/chấp thuận theo hợp đồng; người có năng lực xác nhận kỹ thuật','Ban QLDA kiểm rủi ro và bằng chứng; không ký thay EPC'],
['Kiểm tra sẵn sàng theo mũi','EPC tự kiểm; giám sát/Ban QLDA kiểm tại điểm bắt buộc; chuyên gia kiểm phần thuộc chuyên môn','Người được giao giải phóng điểm kiểm tra; cấp phép do vai trò có thẩm quyền riêng','Chỉ huy EPC phổ biến phạm vi và điều kiện; An ninh không cấp quyền thi công'],
['Dừng, cô lập và tái kiểm','Hiện trường báo động; EPC tổ chức dừng/cô lập; giám sát/Ban QLDA ghi nhận và yêu cầu xử lý theo phân vai','Thẩm quyền yêu cầu chính thức, xác minh và cho làm lại ghi thành ba cột riêng','GĐDA xử lý bất đồng; người cấp phép rà lại; thông tin qua mọi ca/gói bị ảnh hưởng'],
['Sự cố và thông báo bên ngoài','EPC/Ban QLDA ứng cứu, ghi nhận; Legal kiểm loại sự kiện và mốc thông báo','Chủ thể phải báo hoặc cá nhân được giao theo pháp luật/hợp đồng','GĐDA nhận tình hình, quyết định nguồn lực và người phát ngôn nếu áp dụng'],
['Chuyển sang chạy thử / vận hành','EPC bàn giao; Commissioning và Vận hành kiểm ranh giới và hồ sơ; Ban QLDA điều phối','Theo quy chế từng mốc và quyền kiểm soát hệ thống','Cập nhật giấy phép, cô lập, tồn tại, quyền tiếp cận và danh bạ trực']
];
const pmuCase=[
['1 · Trước khi xếp lịch','Hai gói sắp làm đồng thời: EPC A chuẩn bị nâng hạ; EPC B cần giữ đường công vụ trùng phạm vi. Cả hai có JSA riêng. Planning đưa xung đột lên bản đồ W01, chỉ định đầu mối khu vực và yêu cầu hai chỉ huy xác nhận đường thay thế hoặc tách ca.'],
['2 · Tại cuộc họp quyết định','EPC A nộp hồ sơ kỹ thuật đúng phiên bản và vùng loại trừ; EPC B nộp sơ đồ giao thông đã sửa. Giám sát kiểm phần kỹ thuật theo phân công; HSE Ban QLDA kiểm giao diện và điều kiện ngoài hiện trường. Người có thẩm quyền chưa giải phóng G2 nếu tuyến thay thế chưa hoạt động hoặc ảnh hưởng cứu hộ.'],
['3 · Trong ca xảy ra thay đổi','Tuyến thay thế bị chặn, xe quay vào tuyến cũ. Hiện trường kích hoạt cơ chế dừng/cảnh báo; EPC kiểm soát khu vực, thông báo gói B. HSE Ban QLDA ghi I03 và ca trực ghi I05, không cho một chữ ký trên JSA cũ thay quyết định mới.'],
['4 · Ca sau và làm lại','Hai EPC xác nhận bố trí mới; giám sát/Ban QLDA kiểm chứng theo phân vai; người có thẩm quyền ghi quyết định cho làm lại, cấp phép được xử lý riêng. Nếu chưa đạt, giữ dừng và bàn giao giới hạn vùng, trạng thái và người quyết định cho ca sau.'],
['5 · Điều hành tuần','Cập nhật kế hoạch sáu tuần và tiêu chí giao diện: mũi trùng tuyến phải có người chịu trách nhiệm và phương án xác nhận trước khi xếp. Trình GĐDA nếu cần điều phối giữa hai hợp đồng; chọn mẫu gói khác để kiểm hiệu lực.']
];
let pmuView='start';
const pmuViews=[['start','Bắt đầu dựng hệ thống'],['modules','13 cấu phần'],['gates','5 mốc quyết định'],['issued','Bộ hồ sơ ban hành'],['roles','Thẩm quyền & phối hợp'],['rhythm','Nhịp điều hành'],['case','Diễn tập xuyên hệ thống'],['register','Sổ theo dõi']];
const pmuStatuses=['Chưa thiết lập','Đang thiết lập','Chờ xác minh','Đã kiểm chứng','Bị chặn'];
const pmuIds=new Set([...pmuModules,...pmuGates].map(x=>x[0]));
function validPmuSystem(items){
 if(items===undefined)return true;
 return Array.isArray(items)&&new Set(items.map(x=>x?.uid)).size===items.length&&items.every(x=>x&&pmuIds.has(x.code)&&pmuStatuses.includes(x.status)&&['uid','scope','owner','due','proof','next'].every(k=>typeof x[k]==='string')&&x.uid&&x.scope.trim()&&x.owner.trim()&&(x.status!=='Đã kiểm chứng'||x.proof.trim())&&(x.status!=='Bị chặn'||x.next.trim()));
}
function pmuShow(view){
 if(!pmuViews.some(([k])=>k===view))return;
 pmuView=view; render(); $('pmu-tabs').scrollIntoView({block:'nearest'}); $('pmu-view-'+view).focus({preventScroll:true});
}
function pmuTable(head,rows){return '<div class="tablewrap"><table><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function pmuForms(codes){return (codes.match(/\b[A-Z]\d\d\b/g)||[]).filter(c=>hsseForms.some(f=>f.code===c)).map(c=>'<button onclick="openForm(\''+c+'\')">'+c+'</button>').join('')}
function pmuModuleCards(){
 return '<p>Trình tự dựng mỗi cấu phần: lấy đầu vào → phân vai và ban hành → làm thử → kiểm chứng và xử lý sai lệch. Mở từng thẻ để thấy tiêu chí nghiệm tra.</p><div class="pmu-cards">'+pmuModules.map(([id,name,gate,owner,forms,input,steps,out,test,blocked])=>'<details class="panel pmu-detail" id="pmu-'+id+'"><summary><span class="pmu-code">'+id+' · '+esc(gate)+'</span><strong>'+esc(name)+'</strong><small>'+esc(owner)+'</small></summary><div class="pmu-body"><p><b>Hồ sơ đầu vào:</b> '+esc(input)+'</p><h3>Cách thiết lập và vận hành</h3><ol>'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p><b>Hồ sơ đầu ra:</b> '+esc(out)+'</p><p><b>Kiểm hệ thống có chạy:</b> '+esc(test)+'</p><p class="pmu-block"><b>Nếu không đạt:</b> '+esc(blocked)+'</p><div class="pmu-actions"><button class="yellow" onclick="pmuEdit(\''+id+'\')">Ghi đầu việc '+id+'</button>'+pmuForms(forms)+'</div><small>Biểu mẫu liên quan: '+esc(forms)+'</small></div></details>').join('')+'</div>';
}
function pmuGateCards(){
 return '<p>Mỗi mốc kiểm theo phạm vi và thời điểm cụ thể. Kết quả trên Site là hồ sơ theo dõi, không phải chấp thuận thi công hay giấy phép.</p><div class="pmu-cards">'+pmuGates.map(([id,label,when,who,checks,fail])=>'<article class="panel pmu-box" id="pmu-'+id+'"><span class="pmu-code">'+id+'</span><h3>'+esc(label)+'</h3><p>'+esc(when)+'</p><p><b>Thẩm quyền:</b> '+esc(who)+'</p><h4>Bằng chứng tối thiểu đề xuất</h4><ul>'+checks.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="pmu-block"><b>Nếu không đạt:</b> '+esc(fail)+'</p><button class="yellow" onclick="pmuEdit(\''+id+'\')">Ghi kết quả rà soát '+id+'</button></article>').join('')+'</div>';
}
const pmuSheetPh={
 scope:'Ví dụ: Gói san nền A · khu vực Đông · ca sáng',
 owner:'Ví dụ: HSE Ban QLDA / Trưởng bộ phận thi công',
 proof:'Ví dụ: G01-001 · Rev.02 · Giám sát đã đối chiếu',
 next:'Ví dụ: GĐDA chốt người thay ca; tái kiểm trước buổi huy động.'
};
function pmuSheetSection(n,title,sub,body){
 return '<fieldset class="sheet-block"><legend><span>'+n+'</span> '+title+'</legend><p class="sheet-hint">'+sub+'</p><div class="sheet-grid">'+body+'</div></fieldset>';
}
function pmuSheetField(label,id,control,hint='',wide=false,required=false){
 return '<div class="sheet-field'+(wide?' sheet-wide':'')+'"><label for="'+id+'">'+esc(label)+(required?' <span class="sheet-required" aria-hidden="true">*</span>':'')+'</label>'+control+(hint?'<small id="'+id+'-hint">'+esc(hint)+'</small>':'')+'</div>';
}
function pmuSheetTop(code,kicker,title,description){
 return '<div class="sheet-head"><span class="sheet-code">'+esc(code)+'</span><div><p>'+esc(kicker)+'</p><strong>'+esc(title)+'</strong><small>'+esc(description)+'</small></div></div>';
}
function pmuSheetFoot(saveText){
 return '<div class="sheet-footer"><small>* Trường bắt buộc · Lưu trên thiết bị</small><button type="button" data-close-sheet>Hủy</button><button type="submit" class="yellow">'+saveText+'</button></div>';
}
function pmuSheetError(id,msg,field){
 const e=$(id);e.textContent=msg;e.hidden=false;
 const control=$(field);if(control){control.setAttribute('aria-invalid','true');control.focus();}
}
function pmuSheetBind(form,error){
 form.querySelector('[data-close-sheet]').onclick=()=>dlg.close();
 form.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');const warn=$(error);warn.hidden=true;warn.textContent='';});
}
function pmuStatusPill(status){
 const kind=({'Bị chặn':'hold','Đã kiểm chứng':'done','Đã xác minh':'done','Chờ xác minh':'wait','Cần làm rõ':'wait','Đang thiết lập':'work'})[status]||'neutral';
 return '<span class="sheet-status '+kind+'">'+esc(status)+'</span>';
}
function pmuDateShort(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)?s.split('-').reverse().join('/'):s;}
let pmuRegisterFilter={q:'',status:''};
function pmuRegisterRows(){
 const a=state.pmuSystem||[];
 const q=pmuRegisterFilter.q.trim().toLocaleLowerCase('vi');
 const rows=a.map((x,i)=>({x,i})).filter(({x})=>(!pmuRegisterFilter.status||x.status===pmuRegisterFilter.status)&&(!q||[x.code,x.scope,x.owner,x.proof,x.next].some(v=>v.toLocaleLowerCase('vi').includes(q))));
 return '<p class="sheet-summary" aria-live="polite">'+rows.length+' / '+a.length+' bản ghi</p>'+(!rows.length?'<p class="sheet-empty">'+(a.length?'Không có bản ghi khớp bộ lọc.':'Chưa có bản ghi. Chọn “Thêm bản ghi” để theo dõi một cấu phần hoặc mốc.')+'</p>':'<div class="sheet-table-wrap"><table class="sheet-table"><thead><tr>'+['Mã & phạm vi','Đầu mối & hạn','Trạng thái','Bằng chứng & bước tiếp','Thao tác'].map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(({x,i})=>'<tr><td data-col="Mã & phạm vi"><b class="sheet-id">'+esc(x.code)+'</b><strong>'+esc(x.scope)+'</strong></td><td data-col="Đầu mối & hạn">'+esc(x.owner)+'<small>Hạn: '+esc(pmuDateShort(x.due)||'Chưa chốt')+'</small></td><td data-col="Trạng thái">'+pmuStatusPill(x.status)+'</td><td data-col="Bằng chứng & bước tiếp"><small><b>Bằng chứng:</b> '+esc(x.proof||'Chưa ghi')+'</small><small><b>Bước tiếp:</b> '+esc(x.next||'Chưa ghi')+'</small></td><td data-col="Thao tác"><button class="sheet-row-action" onclick="pmuEdit(\''+x.code+'\','+i+')" aria-label="Mở bản ghi '+esc(x.code+' '+x.scope)+'">Mở phiếu</button></td></tr>').join('')+'</tbody></table></div>');
}
function pmuFilterRegister(k,v){pmuRegisterFilter[k]=v;$('pmu-register-rows').innerHTML=pmuRegisterRows();}
function pmuWorkRegister(){
 return '<section class="panel sheet-register"><div class="sheet-register-head"><div><h2>Sổ triển khai và kiểm chứng</h2><p>Theo dõi phạm vi, đầu mối, hạn, bằng chứng và hành động tiếp theo.</p></div><button class="yellow" onclick="pmuEdit(\'S01\')">Thêm bản ghi</button></div><div class="sheet-toolbar"><label for="pmu-register-q">Tìm bản ghi<input id="pmu-register-q" type="search" placeholder="Mã, gói hoặc đầu mối…" value="'+esc(pmuRegisterFilter.q)+'" oninput="pmuFilterRegister(\'q\',this.value)"></label><label for="pmu-register-status">Trạng thái<select id="pmu-register-status" onchange="pmuFilterRegister(\'status\',this.value)">'+opts(pmuStatuses,pmuRegisterFilter.status,'Tất cả trạng thái')+'</select></label><div class="sheet-tools"><button onclick="pmuExport()">Tải CSV</button><button onclick="session()">Sao lưu phiên</button></div></div><div id="pmu-register-rows">'+pmuRegisterRows()+'</div><p class="sheet-register-note">Chỉ lưu trên thiết bị này. Dùng mã tham chiếu hồ sơ; không nhập dữ liệu cá nhân hoặc tài liệu mật. Sổ không thay thế phê duyệt có chữ ký.</p></section>';
}
function pmuEdit(code,i){
 const row=(state.pmuSystem||[])[i], v=row||{code,status:pmuStatuses[0]};
 const list=[...pmuModules,...pmuGates], current=list.find(x=>x[0]===v.code);
 const field=(label,name,type,hint='',wide=false,required=false,max=160)=>{
   const id='pmu-f-'+name,text=esc(v[name]||''), attrs=' id="'+id+'" name="'+name+'"'+(hint?' aria-describedby="'+id+'-hint"':'')+(required?' required':'');
   const p=pmuSheetPh[name]?' placeholder="'+esc(pmuSheetPh[name])+'"':'';
   let input=type==='textarea'?'<textarea'+attrs+' rows="3" maxlength="'+max+'"'+p+'>'+text+'</textarea>':type==='code'?'<select'+attrs+'>'+list.map(([k,n])=>'<option value="'+k+'" '+(k===v.code?'selected':'')+'>'+k+' · '+esc(n)+'</option>').join('')+'</select>':type==='status'?'<select'+attrs+'>'+opts(pmuStatuses,v.status)+'</select>':'<input'+attrs+' type="'+type+'" maxlength="'+max+'" value="'+text+'"'+p+'>';
   return pmuSheetField(label,id,input,hint,wide,required);
 };
 modal(row?'Cập nhật phiếu theo dõi':'Lập phiếu theo dõi HSE','<form id="pmu-edit" class="pmu-sheet">'+pmuSheetTop(v.code,'HSE Ban QLDA · SỔ TRIỂN KHAI',current[1],'Ghi theo từng cấu phần hoặc phạm vi kiểm. Phiếu này không phải phê duyệt.')+
 pmuSheetSection('01','Nhận diện phạm vi','Chọn đúng cấu phần hoặc mốc; ghi rõ gói, khu vực và ca khi có.',field('Cấu phần hoặc mốc','code','code','',true,true)+field('Phạm vi / gói / ca','scope','text','',true,true))+
 pmuSheetSection('02','Phụ trách và tiến độ','Ghi chức danh đầu mối và hạn cần xử lý, nếu đã thống nhất.',field('Đầu mối phụ trách','owner','text','',false,true)+field('Hạn xử lý','due','date')+field('Trạng thái','status','status','Đã kiểm chứng cần có bằng chứng. Bị chặn cần ghi lý do và bước tiếp.',true,true))+
 pmuSheetSection('03','Bằng chứng và bước tiếp','Dùng mã hồ sơ hoặc phiên bản tài liệu thay vì đính kèm dữ liệu dự án.',field('Mã bằng chứng / phiên bản / người xác minh theo vai trò','proof','textarea','',true,false,2000)+field('Điều kiện chặn / hành động tiếp theo / nơi chuyển cấp','next','textarea','',true,false,2000))+
 '<p class="sheet-alert" id="pmu-edit-warning" role="alert" hidden></p>'+pmuSheetFoot('Lưu phiếu')+'</form>');
 const form=$('pmu-edit');
 pmuSheetBind(form,'pmu-edit-warning');
 form.elements.code.onchange=()=>{const selected=list.find(x=>x[0]===form.elements.code.value);form.querySelector('.sheet-code').textContent=selected[0];form.querySelector('.sheet-head strong').textContent=selected[1];};
 form.onsubmit=e=>{
   e.preventDefault();
   const x=Object.fromEntries([...new FormData(e.currentTarget)].map(([k,s])=>[k,s.trim()]));
   x.uid=row?.uid||'pmu-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
   if(!validPmuSystem([x])){
     const [msg,key]=!x.scope?['Cần ghi phạm vi kiểm tra.','scope']:!x.owner?['Cần ghi đầu mối phụ trách.','owner']:x.status==='Đã kiểm chứng'&&!x.proof?['Cần tham chiếu bằng chứng để ghi đã kiểm chứng.','proof']:['Cần ghi lý do và hành động tiếp theo khi bị chặn.','next'];
     pmuSheetError('pmu-edit-warning',msg,'pmu-f-'+key);return;
   }
   const all=state.pmuSystem||[];
   if(row)all[i]=x; else all.unshift(x);
   state.pmuSystem=all; dlg.close(); save('Hệ thống HSE: '+x.code+' · '+x.scope+' · '+x.status);
 };
}
function pmuExport(){
 const a=state.pmuSystem||[], quote=s=>{s=String(s??'');if(/^\s*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const csv=[['Mã','Phạm vi','Đầu mối','Hạn','Trạng thái','Bằng chứng','Điểm chặn / việc tiếp theo'],...a.map(x=>[x.code,x.scope,x.owner,x.due,x.status,x.proof,x.next])].map(r=>r.map(quote).join(',')).join('\r\n');
 download('Ban-QLDA-So-trien-khai-HSE.csv','\ufeff'+csv,'text/csv;charset=utf-8');
}
const pmuRhythm=[
 ['Trước ca','EPC chủ trì; Ban QLDA/giám sát theo kế hoạch','Kiểm người, giấy phép, điều kiện, giao diện và việc còn dừng. Chốt khu vực, giới hạn ca và người trực.','Nhật ký giấy phép; phiếu kiểm soát; hồ sơ ca trước; tình trạng từng điểm chặn.'],
 ['Cuối ca','Chỉ huy EPC và giám sát/HSE trực','Bàn giao mũi dừng, cô lập, ca/gói bị ảnh hưởng, người ra quyết định và hồ sơ tìm ở đâu. Người nhận xác nhận lại.','I05; nhật ký dừng/cô lập; I03 nếu còn hành động.'],
 ['Hằng tuần','Ban QLDA HSE + Construction + Planning + EPC','Rà kế hoạch sáu tuần và xung đột; phân ca kiểm chứng; xem việc nghiêm trọng quá hạn; chốt việc cần GĐDA gỡ.','W01 + W16; I06 có quyết định, người làm, hạn và mốc kiểm lại.'],
 ['Hằng tháng','GĐDA chủ trì; Ban QLDA tổng hợp','Xem chỉ số theo gói, sai lệch lặp lại, nhân sự và nguồn lực. Ra quyết định theo hợp đồng, ưu tiên kỹ thuật và nguồn lực.','I07 + C04; nhật ký quyết định và bằng chứng kiểm hiệu lực.'],
 ['Khi có sự kiện','Theo chỉ huy hoặc người được phân quyền','Kích hoạt dừng, ứng cứu, thông báo, thay đổi hoặc tái đánh giá theo sự kiện; không đợi sát kỳ họp.','Biên bản sự việc, mã bằng chứng, phân vai và tình trạng sau xử lý.']
];
function pmuSources(){return '<details class="panel pmu-detail"><summary><strong>Căn cứ pháp lý và điều cần xác nhận</strong></summary><div class="pmu-body"><p><a href="https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/6/207-ndcp.signed.pdf#page=16" target="_blank" rel="noopener">Nghị định 207/2026/NĐ-CP, Điều 15</a>: nhà thầu tổ chức hệ thống quản lý thi công và nêu sơ đồ, trách nhiệm; dùng để yêu cầu đầu vào EPC. <a href="https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/6/207-ndcp.signed.pdf#page=23" target="_blank" rel="noopener">Điều 20 khoản 1 điểm h</a>: đối chiếu cơ chế yêu cầu nhà thầu tạm dừng khi không bảo đảm an toàn. Đối chiếu thêm <a href="https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/6/207-ndcp.signed.pdf#page=19" target="_blank" rel="noopener">Điều 16 khoản 2–3</a>: chủ đầu tư tổ chức giám sát, thiết lập hệ thống, thông báo nhiệm vụ/quyền hạn và bố trí nhân lực phù hợp. Không suy ra HSE Manager mặc nhiên là người ký.</p><p><a href="https://congbao.chinhphu.vn/van-ban/thong-tu-so-16-2021-tt-bxd-36401/39126.htm" target="_blank" rel="noopener">QCVN 18:2021/BXD, Mục 2</a>: dùng để rà yêu cầu an toàn theo hoạt động; ví dụ 2.1 về công trường/khu vực lân cận và 2.8 về đào, đắp đất đá và công trình ngầm. Legal/kỹ thuật xác minh điều khoản và hồ sơ áp dụng cho từng gói.</p><p>13 cấu phần, 5 mốc và các biểu mẫu là khung triển khai đề xuất. Trước khi ban hành cần xác minh phạm vi hợp đồng, bộ máy và ủy quyền, giấy phép, tiến độ, yêu cầu kỹ thuật và hệ thống hồ sơ chính thức.</p></div></details>'}
function pmuStart(){
 return '<section class="panel pmu-box"><h2>Việc đầu tiên: lấy dữ kiện và chốt người ra quyết định</h2><p>Yêu cầu 6 đầu vào: (1) hợp đồng/phụ lục HSE, (2) quyết định tổ chức và ủy quyền Ban QLDA, (3) tiến độ sáu tuần, (4) mặt bằng và ranh giới gói, (5) tổ chức/năng lực EPC và giám sát, (6) hồ sơ pháp lý và hạng mục đang thi công. Nếu chưa có, ghi thiếu ở đâu, ai phải làm rõ và mốc nào bị ảnh hưởng.</p><div class="pmu-actions"><button class="yellow" onclick="pmuShow(\'modules\');const x=$(\'pmu-S01\');x.open=true;x.scrollIntoView({block:\'start\'})">Mở S01 · Chốt quyền hạn</button><button onclick="pmuShow(\'gates\')">Xem 5 mốc phải kiểm</button><button onclick="go(6)">Mở hướng dẫn cũ</button></div></section><h2 class="sectiontitle">Lộ trình 30 ngày đề xuất</h2><div class="pmu-cards">'+pmuRoadmap.map(([title,act,refs,out])=>'<article class="panel pmu-box"><span class="pmu-code">'+esc(refs)+'</span><h3>'+esc(title)+'</h3><p>'+esc(act)+'</p><p><b>Đầu ra cần có:</b> '+esc(out)+'</p></article>').join('')+'</div>'+pmuSources();
}
const pmuIssued=[
 ['01 · Quy chế HSE do chủ đầu tư ban hành','HSE Ban QLDA soạn; GĐDA hoặc người được ủy quyền ký','Phạm vi và thứ bậc tài liệu; mục tiêu; tổ chức Ban QLDA; quyền ký, dừng, kiểm chứng và làm lại; người thay ca; chuyển cấp; cơ chế kiểm tra tính hiệu lực.','G01/G02; phân quyền đã ký, cùng xác nhận EPC đã nhận và phổ biến.'],
 ['02 · Kế hoạch quản lý HSE cấp dự án','HSE Ban QLDA chủ trì, Planning/Construction/Legal/giám sát góp ý','Bối cảnh và phạm vi; nguồn lực; nghĩa vụ; chiến lược nhà thầu; kế hoạch rủi ro trọng yếu; giám sát; an ninh; sức khỏe/môi trường; ứng cứu; báo cáo; chạy thử; lịch rà lại.','Tuyên bố rõ phần Ban QLDA điều phối và phần EPC thực hiện; có cơ cấu, lịch và bằng chứng theo mục. Không dùng thay kế hoạch HSE EPC.'],
 ['03 · Bộ yêu cầu HSE áp dụng cho EPC','Contracts quản lý căn cứ áp dụng; HSE đề xuất kỹ thuật','Các yêu cầu theo gói; bằng chứng năng lực; điều kiện huy động; hồ sơ phải nộp và thời hạn; điểm kiểm tra; xử lý sai lệch và áp xuống thầu phụ.','Một ma trận: yêu cầu → căn cứ → bên phải thực hiện → người rà → hạn → tiêu chí → quyết định. C02/C03/C04.'],
 ['04 · Kế hoạch giám sát và giao diện liên gói','Ban QLDA Construction/Planning/HSE phối hợp tư vấn giám sát','Bản đồ khu vực, danh mục mũi sáu tuần, kiểm soát trọng yếu, điểm dừng/điểm chứng kiến, kế hoạch lấy mẫu, cách xử lý thay đổi và bàn giao ca.','W01/W16; từng điểm có người thực hiện, người xác minh, mốc, điều kiện và bằng chứng.'],
 ['05 · Quy trình dừng, sai lệch, làm lại và báo sự cố','Ban QLDA HSE dự thảo; EPC/giám sát thử; Legal/Contracts và người có thẩm quyền rà','Phân loại; cảnh báo/dừng/cô lập; thông báo; hồ sơ; khắc phục; kiểm độc lập; cấp lại giấy phép; quyết định làm lại; bàn giao; theo dõi tái diễn.','Tập qua hai ca và hai gói; người nhận tìm đúng tình trạng, phạm vi, bằng chứng thiếu và người quyết định. I03/I05.'],
 ['06 · Kế hoạch tích hợp an ninh, ứng cứu và môi trường','Đầu mối được phân công điều phối EPC, An ninh và các bên liên quan','Cấp quyền ra vào/giao thông; quản lý khách; chỉ huy ứng cứu; kiểm đếm; cứu hộ theo mũi; quan trắc nghĩa vụ; phản ánh cộng đồng; quản lý thông tin nhạy cảm.','Đường liên hệ và phương án phối hợp thử được; sổ nghĩa vụ có người làm, hạn và bằng chứng.'],
 ['07 · Chương trình báo cáo, kiểm toán và quản lý hồ sơ','HSE Ban QLDA / kiểm soát tài liệu; GĐDA chủ trì rà soát','Lịch ca/tuần/tháng; định nghĩa KPI; quy tắc đánh dấu dữ liệu thiếu; danh mục phiên bản/hồ sơ; quyền truy cập, lưu trữ; nhật ký quyết định và cải tiến.','I05/I06/I07; lấy mẫu truy ngược được từ báo cáo đến hồ sơ hiện trường và người đã xác minh.'],
 ['08 · Kế hoạch chuyển giao cho chạy thử / Vận hành','Commissioning chủ trì với Vận hành, EPC và Ban QLDA','Điều kiện chuyển từng hệ thống; thẩm quyền; hồ sơ PSSR; danh sách tồn tại; trạng thái cô lập và giấy phép; bàn giao ca/hệ thống.','Hồ sơ có ranh giới và người nhận; không còn tồn tại ngăn khởi động; người có thẩm quyền ghi quyết định từng mốc.']
];
function pmuSystemPage(){
 const views={start:pmuStart,modules:pmuModuleCards,gates:pmuGateCards,issued:()=>'<p>Dùng danh mục này để trình kế hoạch ban hành cho GĐDA. Tách tài liệu chính thức của chủ đầu tư, tài liệu EPC trình và bằng chứng hiện trường. Giao người soạn, người rà, người ký và hạn theo mốc sắp mở.</p>'+pmuTable(['Tài liệu cần có','Lập / rà / ký đề xuất','Các mục tối thiểu','Bằng chứng hoàn thành'],pmuIssued)+'<p class="note">Đây là cấu trúc hồ sơ phải soạn và chốt, không phải văn bản đã ký hay bộ tài liệu đã ban hành.</p>',roles:()=>'<p>Phân công đề xuất cho cuộc họp với GĐDA, Legal/Contracts, giám sát và EPC. Chốt tên chức danh thực tế, giới hạn theo gói/ca và người thay trước khi ban hành.</p>'+pmuTable(['Quyết định','Lập / tổ chức / kiểm','Ai có quyền quyết','Bàn giao và giới hạn'],pmuRoles)+pmuSources(),rhythm:()=>pmuTable(['Nhịp','Chủ trì / tham gia','Quyết định hoặc việc cần làm','Hồ sơ cần có'],pmuRhythm),case:()=>'<p>Tình huống giả lập để thử cơ chế điều phối, dừng việc, xác minh và cho làm lại. Không sử dụng làm biện pháp thi công.</p><div class="pmu-cards">'+pmuCase.map(([a,b])=>'<article class="panel pmu-box"><h3>'+esc(a)+'</h3><p>'+esc(b)+'</p></article>').join('')+'</div><section class="panel pmu-box"><h3>Diễn tập đạt khi</h3><p>Giám đốc thấy quyết định cần mình xử lý; hai EPC hiểu cùng một ranh giới; ca sau tìm được hồ sơ dừng; người có thẩm quyền không cho làm lại khi còn thiếu bằng chứng. Sau diễn tập mở I03 cho các điểm chưa đạt.</p>'+pmuForms('W01 W16 I03 I05')+'</section>',register:pmuWorkRegister};
 return '<section class="hero pmu-hero"><div class="eyebrow">CHỦ ĐẦU TƯ · GIAI ĐOẠN THI CÔNG</div><h1>Xây hệ thống quản lý HSE dự án</h1><p>Từ phân quyền, hợp đồng và quản trị EPC đến giám sát, xử lý sai lệch, chạy thử và bàn giao.</p><span>Khung đề xuất · Không thay hồ sơ chính thức</span></section><div id="pmu-tabs" class="pmu-tabs" aria-label="Nội dung hệ thống">'+pmuViews.map(([k,n])=>'<button id="pmu-view-'+k+'" aria-pressed="'+(pmuView===k)+'" onclick="pmuShow(\''+k+'\')">'+n+'</button>').join('')+'</div><div class="pmu-main" aria-label="'+esc(pmuViews.find(([k])=>k===pmuView)[1])+'">'+views[pmuView]()+'</div>';
}
