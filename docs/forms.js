const formGroups=[...new Set(hsseForms.map(f=>f.group))];
const formChecks=['Đang đề xuất','Cần làm rõ','Đã xác minh','Bị chặn'];
const commonFields=['Gói / khu vực / ca','Người lập thực tế','Nguồn, điều khoản hoặc mã bằng chứng','Hành động tiếp theo','Người phụ trách hành động','Hạn xử lý','Kết quả tái kiểm / tham chiếu quyết định'];
let formGroup='',formSearch='';
function validForms(items){
  if(items===undefined)return true;
  return Array.isArray(items)&&new Set(items.map(x=>x?.id)).size===items.length&&items.every(x=>x&&typeof x.id==='string'&&hsseForms.some(f=>f.code===x.code)&&formChecks.includes(x.check)&&typeof x.name==='string'&&typeof x.date==='string'&&Array.isArray(x.values)&&x.values.length===12&&x.values.every(v=>typeof v==='string'));
}
function formRows(){
  const term=formSearch.trim().toLocaleLowerCase('vi');
  const hits=hsseForms.filter(f=>(!formGroup||f.group===formGroup)&&[f.code,f.title,f.en,...f.fields].join(' ').toLocaleLowerCase('vi').includes(term));
  return hits.map(f=>'<button class="row" onclick="openForm(\''+f.code+'\')"><b class="fcode">'+f.code+'</b><span><span class="name">'+esc(f.title)+'</span><span class="meta">'+esc(f.when)+'</span></span><span aria-hidden="true">↗</span></button>').join('')||'<p class="empty">Chưa tìm thấy mẫu phù hợp.</p>';
}
function formsPage(){
  const records=state.forms||[];
  return '<section class="hero"><div class="eyebrow">HSSE · BAN QUẢN LÝ DỰ ÁN</div><h1>Hồ sơ và biểu mẫu</h1><p>49 mẫu đề xuất cho 8 nhóm công việc. Mở mẫu để lập hồ sơ theo gói, khu vực hoặc ca.</p><a class="yellow flnk" href="assets/HSSE-PMU-Toolkit.zip" download="Bo-bieu-mau-HSE-Ban-QLDA.zip">Tải trọn bộ Word và Excel ↓</a></section><div class="grid sub"><section class="panel"><div class="ph"><h2>Danh mục biểu mẫu</h2></div><div class="ffilters"><input aria-label="Tìm mẫu" placeholder="Tìm mã, tên hoặc nội dung…" value="'+esc(formSearch)+'" oninput="formSearch=this.value;document.getElementById(\'formrows\').innerHTML=formRows()"><select aria-label="Nhóm biểu mẫu" onchange="formGroup=this.value;render()">'+opts(formGroups,formGroup,'Tất cả nhóm')+'</select></div><div id="formrows">'+formRows()+'</div></section><div><section class="panel"><div class="ph"><h2>Thứ tự dùng khi nhận việc</h2></div><div class="info">'+[
    ['Ngày đầu · chốt quyền','G01','Làm việc với Giám đốc và Legal để xác định ai có quyền dừng, ai cho làm lại và giới hạn theo hợp đồng.'],
    ['Tuần đầu · giao việc cho EPC','C02','Cùng chỉ huy EPC đối chiếu hai hệ thống, ghi người xử lý từng khác biệt rồi kiểm tra sẵn sàng bằng C03.'],
    ['Trước mở mũi · chọn kiểm soát','W16','Lấy tiến độ W01, chọn rủi ro trọng yếu và mẫu hiện trường tương ứng. EPC tự kiểm, Ban QLDA kiểm chứng bằng lấy mẫu.'],
    ['Cuối ca · bàn giao','I05','Ghi khu vực đang dừng, điều kiện còn thiếu và người nhận ca. Mỗi phát hiện cần theo dõi được mở một dòng I03.'],
    ['Cuối tháng · trình quyết định','I07','Tổng hợp bằng chứng theo gói. Nêu rõ quyết định cần Giám đốc và thời điểm cần phản hồi.']
  ].map(([t,c,s])=>'<h3>'+t+'</h3><p>'+s+' <button class="link" onclick="openForm(\''+c+'\')">Mở '+c+'</button></p>').join('')+'</div></section><section class="panel sub"><div class="ph"><h2>Hồ sơ trên thiết bị</h2><b>'+records.length+'</b></div>'+ (records.map((r,i)=>'<button class="row" onclick="openForm(\''+r.code+'\','+i+')"><b class="fcode">'+r.code+'</b><span><span class="name">'+esc(r.name)+'</span><span class="meta">'+esc(r.date)+' · '+esc(r.check)+'</span></span></button>').join('')||'<p class="empty">Hồ sơ xuất hiện ở đây sau khi anh lưu lần đầu. Dùng mục Phiên làm việc để sao lưu hoặc khôi phục.</p>')+'</section></div></div>';
}
const hsseContextExample={
 G01:['Gói san nền A · Phụ lục HSE §…','Giám sát đề nghị dừng phạm vi bị ảnh hưởng','Ca đêm: người thay theo quyết định số…','GĐDA / người được ủy quyền; đối chiếu quy chế','G01-001 Rev.02 · bản kiểm soát Ban QLDA'],
 C03:['Nhân sự đầu ca · đối chiếu ma trận năng lực','Thiết bị cần kiểm · mã hồ sơ và hiệu lực','Vai trò trực và lối cho xe cứu hộ','Đã kiểm tại cổng/khu vực; ghi ngày và người kiểm','Còn thiếu điều kiện nào, ai đóng, khi nào kiểm lại'],
 W16:['Mất phân cách giữa người và xe; nguy cơ va chạm','Tuyến riêng, rào phân cách và điểm giao cắt được kiểm soát','EPC phụ trách tuyến; giám sát kiểm chứng','Kiểm trước ca và khi đổi tuyến; không có điểm vào tự do','Dừng phạm vi ảnh hưởng, thiết lập lại phân cách rồi tái kiểm'],
 I03:['NCR-014 · điều khoản/tiêu chí áp dụng','Xác định nguyên nhân và hành động ngừa lặp lại','Chỉ huy gói A · hạn theo biên bản','Tham chiếu hồ sơ sửa và kiểm tra hiện trường','Ngày tái kiểm, vai trò người xác minh và kết luận']
};
function openForm(code,i,procedure){
 const f=hsseForms.find(f=>f.code===code), r=(state.forms||[])[i];
 if(!f)return;
 const labels=[...commonFields.slice(0,2),...f.fields,...commonFields.slice(2)];
 const day=new Date();day.setMinutes(day.getMinutes()-day.getTimezoneOffset());
 const base=(label,name,type,value,placeholder='',hint='',wide=false,required=false)=>{
   const id='hsse-f-'+name, attr=' id="'+id+'" name="'+name+'"'+(hint?' aria-describedby="'+id+'-hint"':'')+(required?' required':'');
   const ph=placeholder?' placeholder="Ví dụ: '+esc(placeholder)+'"':'';
   const control=type==='textarea'?'<textarea'+attr+' rows="2"'+ph+'>'+esc(value)+'</textarea>':type==='status'?'<select'+attr+'>'+opts(formChecks,value)+'</select>':'<input'+attr+' type="'+type+'" value="'+esc(value)+'"'+ph+(name==='name'?' maxlength="180"':'')+'>';
   return pmuSheetField(label,id,control,hint,wide,required);
 };
 const ph=['Gói san nền A · cổng Đông · ca sáng','Giám sát HSE Ban QLDA',...(hsseContextExample[code]||Array(5).fill('')),'G01-001 · Rev.02 / điều khoản áp dụng','Chốt người thay ca trước khi huy động','Trưởng bộ phận thi công','','Biên bản tái kiểm số…; còn chặn hay đủ bằng chứng'];
 const item=n=>base(labels[n],'v'+n,n===10?'date':(n===0||n===1||n===9)?'text':'textarea',r?.values[n]||'',ph[n]||'',n===7?'Cần mã bằng chứng hoặc nguồn khi chọn “Đã xác minh”.':'',n===7||n===8||n===11);
 modal((r?'Cập nhật hồ sơ':'Lập hồ sơ')+' · '+code,'<form id="hsseRecord" class="pmu-sheet">'+pmuSheetTop(code,'HSSE Ban QLDA · MẪU ĐỀ XUẤT 01',f.title,f.en)+
 '<details class="sheet-instructions" open><summary>Hướng dẫn sử dụng phiếu</summary><dl><div><dt>Khi dùng</dt><dd>'+esc(f.when)+'</dd></div><div><dt>Người lập</dt><dd>'+esc(f.author)+'</dd></div><div><dt>Người rà soát</dt><dd>'+esc(f.review)+'</dd></div></dl><p>'+esc(f.steps)+'</p></details>'+
 pmuSheetSection('01','Thông tin hồ sơ','Xác định đúng hồ sơ, thời điểm và phạm vi công việc.',base('Tên hồ sơ','name','text',r?.name||(procedure?procedure+' · '+f.title:''),'Hồ sơ gói san nền A · ca sáng','',true,true)+base('Ngày lập','date','date',r?.date||day.toISOString().slice(0,10),'','',false,true)+base('Tình trạng xác minh','check','status',r?.check||formChecks[0],'','',false,true)+item(0)+item(1))+
 pmuSheetSection('02','Nội dung chuyên môn','Điền theo tình trạng thực tế. Ví dụ trong ô chỉ để tham khảo.',[2,3,4,5,6].map(item).join(''))+
 pmuSheetSection('03','Bằng chứng và theo dõi','Ghi mã tham chiếu, người xử lý, hạn và kết quả tái kiểm nếu có.',[7,8,9,10,11].map(item).join(''))+
 '<p id="hsse-form-error" class="sheet-alert" role="alert" hidden></p>'+pmuSheetFoot('Lưu hồ sơ')+'</form>');
 const form=$('hsseRecord');
 pmuSheetBind(form,'hsse-form-error');
 form.onsubmit=e=>{
   e.preventDefault();const d=new FormData(e.currentTarget),name=d.get('name').trim();
   if(!name){pmuSheetError('hsse-form-error','Nhập tên hồ sơ.','hsse-f-name');return}
   const record={id:r?.id||crypto.randomUUID(),code,name,date:d.get('date'),check:d.get('check'),values:labels.map((l,n)=>d.get('v'+n).trim())};
   if(record.check==='Đã xác minh'&&!record.values[7]){pmuSheetError('hsse-form-error','Ghi nguồn hoặc mã bằng chứng để xác minh.','hsse-f-v7');return}
   state.forms??=[];if(r)state.forms[i]=record;else state.forms.unshift(record);dlg.close();save((r?'Cập nhật':'Lập')+' hồ sơ '+code+' · '+record.name+' · '+record.check);
 };
}
function formReport(){
  return '<h2>Hồ sơ HSSE đã lập ('+(state.forms||[]).length+')</h2>'+(state.forms||[]).map(r=>{
    const f=hsseForms.find(f=>f.code===r.code),labels=[...commonFields.slice(0,2),...f.fields,...commonFields.slice(2)];
    return '<section><h3>'+esc(r.code)+' · '+esc(r.name)+'</h3><p>'+esc(r.date)+' · '+esc(r.check)+'</p><dl>'+labels.map((l,i)=>'<dt>'+esc(l)+'</dt><dd>'+esc(r.values[i]||'Chưa ghi')+'</dd>').join('')+'</dl></section>';
  }).join('');
}
