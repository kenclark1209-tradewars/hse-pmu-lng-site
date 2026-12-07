from pathlib import Path
import json, io, zipfile
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter
root=Path(__file__).resolve().parents[1]
out=root/'dist'
rows=[]
for line in (root/'source/catalog.txt').read_text().splitlines():
    if line.startswith('#'):
        group,author,review,stage,steps=line[1:].split('|')
    else:
        code,title,en,when,fields=line.split('|')
        rows.append(dict(code=code,title=title,en=en,when=when,fields=fields.split(';'),group=group,author=author,review=review,stage=stage,steps=steps))
assert len({r['code'] for r in rows})==len(rows)
(out/'forms-data.js').write_text('const hsseForms='+json.dumps(rows,ensure_ascii=False)+';')
book=Workbook()
idx=book.active
idx.title='Danh mục'
idx.append(['Mã','Biểu mẫu','Người lập','Người rà soát','Khi sử dụng'])
z=zipfile.ZipFile(out/'assets/HSSE-PMU-Toolkit.zip','w',zipfile.ZIP_DEFLATED)
for r in rows:
    code=r['code']
    idx.append([code,r['title'],r['author'],r['review'],r['when']])
    idx.cell(idx.max_row,1).hyperlink=f"#'{code}'!A1"
    doc=Document()
    sec=doc.sections[0]
    sec.header.paragraphs[0].text='LNG NGHI SƠN    /    BAN QUẢN LÝ DỰ ÁN    /    HSSE'
    sec.footer.paragraphs[0].text=f"{code}    •    Mẫu đề xuất 01    |    Kiểm tra phiên bản trước khi sử dụng"
    doc.styles['Normal'].font.name='Calibri'
    doc.styles['Normal'].font.size=Pt(11)
    doc.add_heading(r['title'],0)
    doc.add_paragraph(code+'   /   '+r['en'])
    table=doc.add_table(rows=0,cols=2);table.style='Light Shading Accent 1'
    for k,v in [('Thời điểm',r['when']),('Lập / Rà soát',r['author']+' / '+r['review']),('Gói, khu vực, ca',''),('Mã hồ sơ / Ngày / Phiên bản','')]:
        a,b=table.add_row().cells;a.text=k;b.text=v
    doc.add_heading('Cách sử dụng',2);doc.add_paragraph(r['steps'])
    doc.add_heading('Nội dung ghi nhận',2)
    for f in r['fields']:
        p=doc.add_paragraph(f);p.runs[0].bold=True;doc.add_paragraph('....................................................................................................')
    doc.add_heading('Theo dõi và bàn giao',2)
    for f in ['Nguồn, điều khoản hoặc mã bằng chứng','Trạng thái xác minh / nội dung còn giả định','Hành động tiếp theo / người phụ trách / hạn','Người lập / người rà soát / ngày','Kết quả tái kiểm / tham chiếu quyết định chính thức']:
        doc.add_paragraph(f+'    _____________________________________')
    buf=io.BytesIO();doc.save(buf);z.writestr('Word/'+code+'.docx',buf.getvalue())
    ws=book.create_sheet(code)
    ws.append([code,r['title'],r['when']]);ws.append(['Mã hồ sơ','Ngày','Gói / khu / ca',*r['fields'],'Nguồn / bằng chứng','Tình trạng xác minh','Hành động tiếp theo','Người phụ trách','Hạn','Kết quả tái kiểm'])
    dv=DataValidation(type='list',formula1='"Đang đề xuất,Cần làm rõ,Đã xác minh,Bị chặn"',allow_blank=True);ws.add_data_validation(dv);dv.add('J3:J5000');ws.freeze_panes='D3';ws.auto_filter.ref='A2:N5000'
for ws in book:
    header=1 if ws==idx else 2
    for c in ws[header]:
        c.font=Font(bold=True,color='FFFFFF');c.fill=PatternFill('solid',fgColor='214B49');c.alignment=Alignment(wrap_text=True,vertical='center')
        ws.column_dimensions[c.column_letter].width=18 if c.column==1 else 36
    ws.row_dimensions[header].height=42;ws.sheet_view.showGridLines=True;ws.sheet_properties.pageSetUpPr.fitToPage=True;ws.page_setup.orientation='landscape';ws.page_setup.fitToWidth=1
idx.freeze_panes='B2';idx.auto_filter.ref=idx.dimensions
buf=io.BytesIO();book.save(buf);z.writestr('HSSE-PMU-Registers.xlsx',buf.getvalue());z.close()
print(len(rows))
