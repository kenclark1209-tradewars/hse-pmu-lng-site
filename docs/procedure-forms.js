// Mỗi dòng theo thứ tự sử dụng, từ chuẩn bị đến kiểm tra và bàn giao.
const procForms=Object.fromEntries(`0250 C02 C03
0004 G01 G02 G04
0001 G04 W16 I04
0100 W02 T02
0110 W02 T02
0210 T01 T02
0230 I04 I03
0120 I01 I02 I03
0130 E01 I05
0240 W02 T02 I04
0300 W05 I04
0301 W01 W05
0302 W14 W04
0305 I04 I03
0310 E02 I04
0170 W02 E03
0400 W07 I04
0405 W04 I04
0410 W09 I03
0425 C03 W05 I04
0430 W09 W11
0450 E04 E02
0510 W07 W02
0515 W14 E01
0520 W10 W03
0530 W08 W04
0540 W12 W03
0545 W02 W03 I04
0550 E04 I04
0560 W02 E02
0590 E03 I04
0700 S01 S02 S03 S04
0810 E02 I07
0811 E02 W02
0160 E04 I01 I03
0903 E03 E02
0905 E03 E02
0910 E03 E04
0911 W13 E03
0912 E03 W14
0916 E03 W04
0918 E03 W14
0920 E03 I08
0930 E03 I04
0935 E03 I04
0940 E03 G05
0501 I04 I03
0951 S04 I03
0960 G03 T01
0972 S04 I03
0973 S04 I03
0975 C01 I08
0980 S04 I06
0990 C01 T01 I08
0991 S04 I03
0001-11 W03 W04 P01`.split('\n').map(s=>{const [k,...v]=s.split(' ');return [k,v]}));
const sourceForms={'0100':'Phụ lục 5 · Phiếu họp SWMS/JSA · tr. 27','0120':'Phiếu thông báo sự cố ban đầu · tr. 27–28','0300':'Phụ lục 4 · Kiểm tra xe nhẹ hằng ngày · tr. 29; Phụ lục 5 · Kiểm tra xe tải nặng · tr. 30','0400':'Phụ lục 7 · Sổ kiểm tra giàn giáo · tr. 33','0425':'Phụ lục 5 · Kiểm tra thiết bị khoan di động · tr. 43; Phụ lục 7 · Kiểm tra xe nhẹ dưới 4,5 tấn · tr. 48','0430':'Sổ kiểm tra thiết bị điện di động · tr. 15; sổ kiểm tra và thử RCD · tr. 16','0450':'Phụ lục 2 · Phiếu thông báo hóa chất/vật liệu · tr. 25','0550':'Phiếu kiểm tra bình khí hằng ngày · tr. 9','0916':'Phụ lục 3 · Báo cáo ngày và phiếu kiểm tra · tr. 24'};
function procFormsPanel(r){
 const codes=procForms[r[0]];
 return '<section class="info" id="mau-ban-qlda"><h3>Biểu mẫu dùng cho quy trình</h3><p><b>Hồ sơ bên thực hiện cần cung cấp</b> · '+esc(r[9])+'. Đầu mối theo quy trình: '+esc(r[3])+'. Đối chiếu nghĩa vụ cung cấp với hợp đồng của gói.</p><p><b>Mẫu Ban QLDA đề xuất</b> · Chọn phiếu theo công việc đang thực hiện.</p>'+codes.map(c=>{const f=hsseForms.find(x=>x.code===c);return '<button class="row" onclick="openForm(\''+c+'\',undefined,\''+r[0]+'\')"><b class="fcode">'+c+'</b><span><span class="name">'+esc(f.title)+'</span><span class="meta">'+esc(f.when)+'</span></span></button>'}).join('')+'<p><b>Biểu mẫu tham chiếu</b> · '+esc(sourceForms[r[0]]||'Chưa xác minh phụ lục và trang chứa biểu mẫu cho quy trình này.')+' <button class="link" onclick="selectSop(\'source\',\'vi\')">Đối chiếu PDF nội bộ</button></p><button class="link" onclick="procFormsIndex()">Tra bảng đối chiếu 56 quy trình</button></section>';
}
function procFormsIndex(){
 modal('Bảng đối chiếu quy trình và hồ sơ','<div style="overflow:auto"><table><thead><tr><th>Quy trình</th><th>Mẫu Ban QLDA</th><th>Hồ sơ bên thực hiện</th><th>Tham chiếu biểu mẫu nguồn</th></tr></thead><tbody>'+nsrpRows.map(r=>'<tr><td>'+esc(r[0]+' · '+r[2])+'</td><td>'+procForms[r[0]].map(c=>esc(c+' · '+hsseForms.find(f=>f.code===c).title)).join('<br>')+'</td><td>'+esc(r[9])+'</td><td>'+esc(sourceForms[r[0]]||'Chờ đối chiếu nguồn')+'</td></tr>').join('')+'</tbody></table></div>');
}
