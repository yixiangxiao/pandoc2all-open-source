import json,zipfile,io,sys,re
from pathlib import Path
from xml.sax.saxutils import escape
DATA={
 "en": [
  "Try a sample report",
  "Run sample",
  "Word file",
  "Reference Markdown",
  "Inspect the result",
  "The blue, bold line looks like a heading in Word, but it is an ordinary paragraph. Compare it with the real heading and the two-column table. The reference uses the default Markdown settings.",
  "The sample could not be loaded. Retry or choose your own file.",
  "Workshop stock",
  "Afternoon count",
  "Item",
  "Quantity",
  "Brass clips",
  "Blue folders",
  "Opening sample…"
 ],
 "zh": [
  "拿一份盘点单试转",
  "试转示例",
  "Word 原件",
  "Markdown 对照文件",
  "看懂转换结果",
  "原件中的蓝色粗体行看起来像标题，其实只是普通段落。对比真正的一级标题和两列表格，看看哪些结构保留了。对照文件使用默认 Markdown 设置。",
  "示例加载失败，请重试或选择自己的文件。",
  "工作室盘点单",
  "午后清点",
  "物品",
  "数量",
  "黄铜夹",
  "蓝色文件夹",
  "正在打开示例…"
 ],
 "de": [
  "Eine Inventarliste ausprobieren",
  "Beispiel umwandeln",
  "Word-Datei",
  "Markdown zum Vergleich",
  "Ergebnis prüfen",
  "Die blaue, fett gedruckte Zeile sieht in Word wie eine Überschrift aus, ist aber ein normaler Absatz. Vergleiche sie mit der echten Überschrift und der zweispaltigen Tabelle. Die Referenz nutzt die Markdown-Standardeinstellungen.",
  "Das Beispiel konnte nicht geladen werden. Versuche es erneut oder wähle eine eigene Datei.",
  "Inventur der Werkstatt",
  "Nachmittagszählung",
  "Artikel",
  "Anzahl",
  "Messingklammern",
  "Blaue Mappen",
  "Beispiel wird geöffnet…"
 ],
 "es": [
  "Prueba con un inventario",
  "Convertir el ejemplo",
  "Archivo de Word",
  "Markdown de referencia",
  "Comparar el resultado",
  "La línea azul en negrita parece un título en Word, pero es un párrafo normal. Compárala con el título real y con la tabla de dos columnas. El archivo de referencia usa los ajustes de Markdown predeterminados.",
  "No se pudo abrir el ejemplo. Vuelve a intentarlo o elige tu propio archivo.",
  "Inventario del taller",
  "Recuento de la tarde",
  "Artículo",
  "Cantidad",
  "Pinzas de latón",
  "Carpetas azules",
  "Abriendo el ejemplo…"
 ],
 "ja": [
  "備品表で変換を試す",
  "サンプルを変換",
  "Word 原本",
  "比較用 Markdown",
  "変換結果の見どころ",
  "Word で青い太字にした行は、見出しのように見えても普通の段落です。「見出し 1」を使った行、2 列の表と見比べてください。比較用ファイルは Markdown の初期設定で変換しています。",
  "サンプルを読み込めませんでした。もう一度試すか、ご自身のファイルを選んでください。",
  "工房の備品表",
  "午後の棚卸し",
  "品名",
  "個数",
  "真ちゅうのクリップ",
  "青いフォルダー",
  "サンプルを開いています…"
 ],
 "fr": [
  "Essayer avec une fiche de stock",
  "Convertir l’exemple",
  "Fichier Word",
  "Markdown de référence",
  "Examiner le résultat",
  "Dans Word, la ligne bleue en gras ressemble à un titre, mais reste un paragraphe ordinaire. Comparez-la au vrai titre et au tableau à deux colonnes. Le fichier de référence utilise les réglages Markdown par défaut.",
  "Impossible de charger l’exemple. Réessayez ou choisissez votre propre fichier.",
  "Inventaire de l’atelier",
  "Décompte de l’après-midi",
  "Article",
  "Quantité",
  "Pinces en laiton",
  "Chemises bleues",
  "Ouverture de l’exemple…"
 ]
}
keys=['title','run','word','markdown','inspect','note','error','name','fake','item','qty','a','b','loading']
base=Path('public/examples');base.mkdir(exist_ok=True)
for locale,v in DATA.items():
 d=dict(zip(keys,v)); doc=base/('stock-'+locale+'.docx')
 ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
 def p(t,sty=False,bold=False):
  return '<w:p>'+('<w:pPr><w:pStyle w:val="Heading1"/></w:pPr>' if sty else '')+'<w:r>'+('<w:rPr><w:b/><w:color w:val="275A8A"/></w:rPr>' if bold else '')+'<w:t>'+escape(t)+'</w:t></w:r></w:p>'
 tbl='<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>'+''.join('<w:'+side+' w:val="single" w:sz="4" w:color="999999"/>' for side in ['top','left','bottom','right','insideH','insideV'])+'</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="4200"/><w:gridCol w:w="2000"/></w:tblGrid>'
 for i,(a,b) in enumerate([(d['item'],d['qty']),(d['a'],'12'),(d['b'],'3')]):
  tbl+='<w:tr>'+('<w:trPr><w:tblHeader/></w:trPr>' if i==0 else '')+''.join('<w:tc>'+p(x)+'</w:tc>' for x in (a,b))+'</w:tr>'
 parts={'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>','_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/_rels/document.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>','word/styles.xml':'<w:styles xmlns:w="'+ns+'"><w:style w:type="paragraph" w:styleId="Normal" w:default="1"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style></w:styles>','word/document.xml':'<w:document xmlns:w="'+ns+'"><w:body>'+p(d['name'],True)+p(d['fake'],bold=True)+tbl+'</w:tbl><w:sectPr/></w:body></w:document>'}
 with zipfile.ZipFile(doc,'w') as z:
  for n,x in parts.items():
   info=zipfile.ZipInfo(n,(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,x.encode())
result={l:dict(zip(keys,v)) for l,v in DATA.items()}
for l,v in result.items():
 expected=base/('stock-'+l+'.md')
 if expected.exists(): v['preview']=expected.read_text(encoding='utf8').rstrip('\n')
Path('i18n/wordExample.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
