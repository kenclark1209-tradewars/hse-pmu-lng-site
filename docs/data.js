const phases=['Chuẩn bị đầu tư','Thiết kế & lựa chọn thầu','Thi công','Chạy thử & PSSR','Bàn giao vận hành'],groups=['Trách nhiệm Ban QLDA / EPC','Pháp lý & nghiệm thu','Critical Risk','PSSR','Quản lý nhà thầu','Xây dựng đội ngũ','Quy trình & hồ sơ','Tình huống phát sinh','An ninh công trường'],statuses=['Chưa bắt đầu','Đang thực hiện','Hoàn thành','Bị chặn'],priorities=['Cao','Trung bình','Thấp'],checks=['Đang đề xuất','Đã xác minh','Cần làm rõ','Bị chặn'],types=['Khuyến nghị','Giả định','Dữ kiện'];
const laws=['https://vanban.chinhphu.vn/?pageid=27160&docid=202613','https://vanban.chinhphu.vn/?pageid=27160&docid=212483'];
const seed=[
['Rà soát ma trận trách nhiệm Ban QLDA và EPC',0,0,1,0,'Đối chiếu phạm vi giám sát, quyền yêu cầu khắc phục và đầu mối ký với hợp đồng EPC.'],
['Đối chiếu hồ sơ đánh giá tác động môi trường',0,1,1,0,'Xin quyết định phê duyệt kết quả thẩm định ĐTM, lập bảng điều kiện và chủ thể thực hiện.'],
['Lập danh mục rủi ro trọng yếu khi thi công',2,2,1,0,'Đề nghị EPC xác định kiểm soát trọng yếu, người kiểm tra và bằng chứng hiện trường.'],
['Xác định điều kiện đầu vào cho PSSR',3,3,0,0,'Cùng vận hành lập danh mục hệ thống, hồ sơ thử nghiệm, tồn tại và thẩm quyền quyết định.'],
['Rà soát năng lực HSE của nhà thầu',1,4,0,0,'Đối chiếu hồ sơ nhân sự, kinh nghiệm và nguồn lực với tiêu chí của gói thầu.'],
['Lập kế hoạch nhân sự và an ninh dự án',0,5,1,1,'Xác định vị trí, ca trực, đầu mối an ninh và người thay thế.'],
['Xác định phạm vi bàn giao mặt bằng',0,1,3,0,'Đối chiếu biên bản bàn giao với ranh giới và các khu vực còn vướng.'],
['Rà soát căn cứ cấp phép xây dựng',1,1,0,1,'Ghi nhận căn cứ áp dụng hoặc miễn phép theo từng hạng mục.'],
['Đối chiếu hồ sơ thiết kế PCCC',1,1,0,0,'Đối chiếu phạm vi, phiên bản thiết kế và thủ tục áp dụng với pháp chế.'],
['Xây dựng quy trình báo cáo HSE tuần',0,6,2,1,'Thống nhất chỉ số, nguồn dữ liệu, thời điểm chốt và người rà soát.'],
['Lập sổ kiểm tra nâng hạ và làm việc trên cao',2,2,0,1,'Yêu cầu EPC trình bằng chứng kiểm tra kiểm soát cho từng công tác.'],
['Theo dõi hành động sau kiểm tra nhà thầu',2,4,1,1,'Ghi người xử lý, hạn hoàn thành và bằng chứng kiểm tra lại.'],
['Diễn tập tình huống nhà thầu thiếu hồ sơ',2,7,0,1,'Ghi nhận phần còn thiếu, điều kiện tiếp tục và cấp có thẩm quyền xử lý.'],
['Rà soát giao diện thi công đồng thời',2,2,0,0,'Đề nghị các gói thầu đối chiếu xung đột khu vực và trách nhiệm điều phối.'],
['Theo dõi tồn tại trước khi nạp môi chất',3,3,3,0,'Lấy danh sách tồn tại theo hệ thống và bằng chứng đóng mục từ EPC.'],
['Chuẩn bị rà soát hồ sơ nghiệm thu PCCC',3,1,0,0,'Đối chiếu hồ sơ thử nghiệm và chứng từ nghiệm thu với yêu cầu áp dụng.'],
['Lập danh mục bàn giao hồ sơ hoàn công',4,6,0,1,'Đối chiếu bản vẽ, biên bản thử nghiệm và nhật ký với danh mục bàn giao.'],
['Rà soát kế hoạch ứng phó sự cố LNG',3,7,0,0,'Tổ chức rà soát bàn giấy cùng EPC và vận hành, ghi lại các điểm cần làm rõ.'],
['Kiểm tra kế hoạch huấn luyện vận hành',4,5,0,1,'Đối chiếu danh sách nhân sự, năng lực và hồ sơ huấn luyện.'],
['Lập danh mục báo cáo tháng cho Ban QLDA',0,6,2,2,'Lưu mẫu tổng hợp tiến độ, rủi ro, quyết định cần trình và căn cứ.']
].map(([title,p,g,s,q,next],i)=>({id:'HSE-'+String(i+1).padStart(3,'0'),title,phase:phases[p],group:groups[g],status:statuses[s],priority:priorities[q],next,owner:['HSE Ban QLDA','Pháp chế Ban QLDA','HSE Ban QLDA','Điều phối chạy thử','HSE nhà thầu'][g]||'HSE Ban QLDA',date:'',risk:['Chồng chéo trách nhiệm','Thiếu căn cứ cho mốc dự án','Thiếu bằng chứng kiểm soát','Hồ sơ hệ thống chưa đầy đủ','Năng lực huy động chưa rõ'][g]||'',proof:'',source:i===1?laws[0]:[8,15].includes(i)?laws[1]:'',clause:i===1?'Luật 72/2020/QH14, Điều 30 và 35. Đối chiếu đối tượng và thẩm quyền theo văn bản hiện hành.':'',check:s===3?checks[3]:g===1?checks[2]:checks[0],type:types[0]}));
