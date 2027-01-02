// Localized editorial content; keep original publication date and stable slug.
export const article = {
  "slug": "scanned-pdf-vs-text-pdf",
  "datePublished": "2026-10-12",
  "ctaPath": "/pdf-to-markdown/",
  "en": {
    "linkTitle": "Scanned vs Text PDFs",
    "metaTitle": "Scanned PDF or text PDF? Choose OCR or direct conversion",
    "metaDescription": "Try a three-page order with a scanned packing slip. Find a missing page in the Markdown, recover it with OCR and check each quantity against the original.",
    "h1": "Scanned PDF or text PDF? Choose OCR or direct conversion",
    "intro": [
      "A scan can look identical to a digital PDF on screen. The difference is whether the document contains characters a parser can extract. Try copying a sentence from each relevant page before choosing a converter."
    ],
    "sections": [
      {
        "h2": "Copy a row, including its quantity",
        "body": [
          "Select an item and its quantity. Paste them into a plain text editor. Repeat on a middle page and an appendix. A selectable header or page number tells you very little about the body.",
          "Some scans already contain an OCR layer. Check an identifier character by character against the image, particularly 0 and O or 1 and I. Extraction can faithfully reproduce an earlier recognition error."
        ]
      },
      {
        "h2": "Why a three-page order yields two paragraphs",
        "body": [
          "Open order-mixed.pdf from the exercise below in PDF to Markdown. Page 1 contains Dispatch 1042, page 2 is a picture of the packing slip, and page 3 shows Receipt 1042 with a total of 10.",
          "Search the result for 1042 and then PAPER. Our direct extraction returned both references to 1042 but neither line item. The converter flags page 2 for review. A deliberately blank page can also trigger this warning, so inspect the original."
        ]
      },
      {
        "h2": "Recover the missing rows and check the total",
        "body": [
          "Open Image & PDF OCR, select English and use structured output. Recognize order-scan.png, the middle page on its own. For your own document, export just the missing page locally as an image to avoid recognizing the entire file again.",
          "Paste the result between Dispatch and Receipt. Check that PAPER has 3 and PENS has 7, then add them to get 10. Swap the two quantities and the total still matches. Checking the total alone misses a swapped row."
        ]
      },
      {
        "h2": "Check pictures even on unflagged pages",
        "body": [
          "A page with some extractable text can still contain a photographed table, stamp or signature. Check those fields against the original. If a paragraph is already in the text layer, replace only the missing or incorrect part to avoid duplicates."
        ]
      },
      {
        "h2": "Keep a searchable PDF if you need one",
        "body": [
          "Our OCR tool exports recognized text/Markdown, not a PDF with an invisible text layer. If your archive requires a searchable copy of the original scan, choose dedicated PDF OCR software. Review values, names and codes before using either output."
        ]
      }
    ],
    "cta": "Convert PDF to Markdown"
  },
  "zh": {
    "linkTitle": "扫描件 vs 文本版 PDF",
    "metaTitle": "扫描版 PDF 和文本 PDF 怎么区分？何时使用 OCR",
    "metaDescription": "拿三页订单实际试转，看看为什么首尾都有文字却漏了中间一页。通过原始 PDF、扫描图片和明细数量，学习什么时候用 OCR，怎样逐行核对结果。",
    "h1": "扫描版 PDF 和文本 PDF 怎么区分？何时使用 OCR",
    "intro": [
      "扫描件和电脑导出的 PDF 在屏幕上可能一模一样。先试着在阅读器中复制一句话，再决定是直接转换还是做文字识别。"
    ],
    "sections": [
      {
        "h2": "先复制表格中的一行",
        "body": [
          "在阅读器里框选一行商品名和数量，粘贴到纯文本编辑器。再在中间页和附件各试一次。只复制到页眉、页码或一串乱码，说明选中的文字不足以还原正文。",
          "有些扫描件带有旧的 OCR 文字层。把粘贴的编号与页面上的逐位对照，特别留意 0 和 O、1 和 I。如果文字层已经错了，直接提取会把错误一起带走。"
        ]
      },
      {
        "h2": "三页发货单为什么只剩首尾两段？",
        "body": [
          "下载下面的 order-mixed.pdf，用 PDF 转 Markdown 打开。第 1 页有 Dispatch 1042，第 2 页是拍成图片的装箱单，第 3 页有 Receipt 1042 和总数 10。",
          "在结果里能搜到两次 1042，却找不到 PAPER。本站对这份样本的直接提取只返回第 1、3 页的文字。转换器会提示核对第 2 页。真正的空白页也可能被标出，请先回看原件。"
        ]
      },
      {
        "h2": "补回第 2 页，核对每一行",
        "body": [
          "打开图片识别工具，选择英语和结构化输出。用 order-scan.png 单独识别中间页。实际文件可先在本地把缺页导出为图片，避免对整份文档再次识别。",
          "把识别结果贴在 Dispatch 和 Receipt 之间。逐行核对 PAPER 对应 3、PENS 对应 7，再核对合计 10。把两行数量调换，合计依旧正确，所以只验总数会漏掉错行。"
        ]
      },
      {
        "h2": "没有警告也要检查局部图片",
        "body": [
          "正文里只有签字、印章或一张表格是图片时，这一页仍可能有可提取文字。对照原件确认图中的关键字段。若同一段已有文字层，只替换缺失或识别错误的部分，防止重复。"
        ]
      },
      {
        "h2": "需要可搜索的原版 PDF 怎么办",
        "body": [
          "本站 OCR 输出识别后的文本或 Markdown，并非给 PDF 加不可见文本层的工具。如果归档要求保留原页面及搜索能力，应另选专门的 PDF OCR 软件，无论使用哪种工具都要核对数值、姓名和编号。"
        ]
      }
    ],
    "cta": "转换文本型 PDF"
  },
  "de": {
    "linkTitle": "Gescannte vs. Text-PDFs",
    "metaTitle": "Gescannte oder textbasierte PDF? Wann OCR nötig ist",
    "metaDescription": "Testen Sie eine dreiseitige PDF mit gescanntem Lieferschein. Finden Sie die fehlende Seite im Markdown und prüfen Sie die Mengen nach der OCR.",
    "h1": "Gescannte oder textbasierte PDF? Wann OCR nötig ist",
    "intro": [
      "Ein Scan kann genauso aussehen wie eine digitale PDF. Kopieren Sie zunächst einen Satz; so erkennen Sie, ob eine auslesbare Textebene vorhanden ist."
    ],
    "sections": [
      {
        "h2": "Eine Tabellenzeile samt Menge kopieren",
        "body": [
          "Kopieren Sie Artikel und Menge in einen Texteditor. Wiederholen Sie den Test in der Mitte und im Anhang. Eine auswählbare Kopfzeile sagt wenig über den Fließtext aus.",
          "Manche Scans haben schon eine OCR-Schicht. Vergleichen Sie eine Kennung Zeichen für Zeichen mit dem Bild, besonders 0 und O sowie 1 und I. Bei der Extraktion bleiben frühere Lesefehler erhalten."
        ]
      },
      {
        "h2": "Warum drei Seiten nur zwei Absätze ergeben",
        "body": [
          "Öffnen Sie die Übungsdatei order-mixed.pdf im PDF-zu-Markdown-Konverter. Auf Seite 1 steht Dispatch 1042, auf Seite 2 ist der Lieferschein als Bild zu sehen und auf Seite 3 steht Receipt 1042 mit der Summe 10.",
          "Suchen Sie zuerst nach 1042, dann nach PAPER. Die direkte Extraktion lieferte beide Belegnummern, aber keine Positionen. Der Konverter weist auf Seite 2 hin. Auch eine leere Seite kann diesen Hinweis auslösen. Prüfen Sie das Original."
        ]
      },
      {
        "h2": "Fehlende Zeilen einsetzen und prüfen",
        "body": [
          "Wählen Sie in der Bild-OCR Englisch und die strukturierte Ausgabe. Lassen Sie order-scan.png erkennen, das Bild der zweiten Seite. Bei eigenen Dokumenten können Sie nur die fehlende Seite lokal als Bild exportieren.",
          "Setzen Sie das Ergebnis zwischen Dispatch und Receipt ein. Prüfen Sie PAPER mit 3 und PENS mit 7, danach die Summe 10. Auch mit vertauschten Mengen stimmt die Summe. Kontrollieren Sie deshalb die Zuordnung jeder Zeile."
        ]
      },
      {
        "h2": "Bilder auf Seiten ohne Hinweis prüfen",
        "body": [
          "Eine Seite mit Text kann eine fotografierte Tabelle, einen Stempel oder eine Unterschrift enthalten. Gleichen Sie die betreffenden Angaben mit dem Original ab. Ersetzen Sie nur fehlende oder falsche Stellen, damit kein Absatz doppelt erscheint."
        ]
      },
      {
        "h2": "Durchsuchbare Original-PDF",
        "body": [
          "Die OCR dieser Website erzeugt Text bzw. Markdown, keine PDF mit unsichtbarer Textebene. Benötigen Sie ein durchsuchbares Original für Ihr Archiv, verwenden Sie dafür spezielle OCR-Software. Kontrollieren Sie Zahlen und Namen."
        ]
      }
    ],
    "cta": "Textbasierte PDF umwandeln"
  },
  "es": {
    "linkTitle": "PDF escaneado vs. PDF de texto",
    "metaTitle": "PDF escaneado o PDF con texto: cuándo necesitas OCR",
    "metaDescription": "Prueba un PDF de tres páginas con un albarán escaneado. Detecta la página que falta en Markdown, usa OCR y verifica las cantidades una por una.",
    "h1": "PDF escaneado o PDF con texto: cuándo necesitas OCR",
    "intro": [
      "Si un PDF te devuelve un archivo vacío, comprueba primero si puedes copiar una frase. El aspecto de la página no permite distinguir un escaneo de un PDF digital."
    ],
    "sections": [
      {
        "h2": "Copia una fila con su cantidad",
        "body": [
          "Pega el nombre de un artículo y su cantidad en un editor de texto plano. Repite la prueba en una página intermedia y en un anexo. Poder seleccionar el encabezado o el número de página dice poco sobre el cuerpo.",
          "Algunos escaneos ya tienen una capa de OCR. Compara un código carácter a carácter con la imagen, sobre todo 0 y O o 1 e I. La extracción puede reproducir errores de un reconocimiento anterior."
        ]
      },
      {
        "h2": "Por qué un pedido de tres páginas da dos párrafos",
        "body": [
          "Abre el archivo de práctica order-mixed.pdf en PDF a Markdown. La primera página contiene Dispatch 1042, la segunda es una imagen del albarán y la tercera muestra Receipt 1042 y un total de 10.",
          "Busca 1042 y después PAPER. La extracción directa devolvió las dos referencias a 1042 y omitió los artículos. El conversor señala la página 2. Una página en blanco también puede activar el aviso, así que consulta el original."
        ]
      },
      {
        "h2": "Recupera las filas y comprueba la suma",
        "body": [
          "En el OCR de imágenes, elige inglés y salida estructurada. Procesa order-scan.png, la imagen de la segunda página. Con tus propios archivos, puedes exportar localmente solo la página que falta como imagen.",
          "Pega el resultado entre Dispatch y Receipt. Comprueba que PAPER tiene 3 y PENS tiene 7. Luego verifica la suma de 10. Si intercambias las cantidades, la suma sigue siendo correcta. Revisa cada fila por separado."
        ]
      },
      {
        "h2": "Revisa las imágenes aunque no haya avisos",
        "body": [
          "Una página con texto puede incluir una tabla fotografiada, un sello o una firma. Contrasta esos datos con el original. Sustituye solo el fragmento que falte o sea incorrecto para evitar duplicados."
        ]
      },
      {
        "h2": "¿Necesitas conservar el PDF original y buscar dentro?",
        "body": [
          "Este OCR genera texto reconocido o Markdown, no una copia del PDF con una capa invisible. Para archivar el escaneo como PDF con búsqueda, utiliza software especializado. Revisa importes, nombres y referencias antes de reutilizar la salida."
        ]
      }
    ],
    "cta": "Convertir un PDF con texto"
  },
  "ja": {
    "linkTitle": "スキャン PDF vs テキスト PDF",
    "metaTitle": "スキャン PDF とテキスト PDF の見分け方・OCR の使い方",
    "metaDescription": "3 ページの伝票を使い、中央の明細だけが Markdown から抜ける例を試します。OCR で不足を補い、原本と数量を行ごとに照合する手順を紹介します。",
    "h1": "スキャン PDF とテキスト PDF の見分け方・OCR の使い方",
    "intro": [
      "画面での見た目が同じでも、コピーできる文字情報があるとは限りません。まず PDF ビューアーで一文をコピーできるか試してください。"
    ],
    "sections": [
      {
        "h2": "品名と数量を行ごとコピーする",
        "body": [
          "品名と数量を選択し、テキストエディターに貼り付けます。途中のページと付録でも試してください。ヘッダーやページ番号だけを選択できても、本文を抽出できるとは限りません。",
          "過去の OCR 結果が埋め込まれている場合があります。伝票番号を画像と一文字ずつ照合し、特に 0 と O、1 と I に注意します。以前の読み取りミスもそのまま抽出されます。"
        ]
      },
      {
        "h2": "3 ページの伝票が 2 段落になる理由",
        "body": [
          "下の練習用ファイル order-mixed.pdf を PDF から Markdown に変換します。1 ページ目に Dispatch 1042、2 ページ目に納品明細の画像、3 ページ目に Receipt 1042 と合計 10 があります。",
          "結果で 1042 と PAPER を順に検索します。直接抽出では 1042 が 2 回見つかりますが、明細は両方とも抜け落ちます。変換画面では 2 ページ目に確認を促す表示が出ます。意図的な白紙でも表示されるため、原本を確認します。"
        ]
      },
      {
        "h2": "抜けた明細を補って検算する",
        "body": [
          "画像 OCR で英語と構造化出力を選び、2 ページ目の画像 order-scan.png を読み取ります。手元の文書でも欠落したページだけを端末で画像に書き出せば、全体を再処理せずに済みます。",
          "Dispatch と Receipt の間に結果を貼り付けます。PAPER が 3、PENS が 7 であることを確認してから、合計 10 と照合します。数量を入れ替えても合計は同じなので、行ごとの確認が欠かせません。"
        ]
      },
      {
        "h2": "警告のないページでも画像を確認する",
        "body": [
          "本文を抽出できるページに、表の写真や印影、署名が含まれることもあります。原本と見比べ、不足や誤りのある箇所だけを差し替えると、本文の重複を防げます。"
        ]
      },
      {
        "h2": "元の PDF を検索可能にしたい場合",
        "body": [
          "この OCR の出力は認識済みの文字や Markdown で、元 PDF に不可視テキスト層を加える機能ではありません。原本の見た目を保った検索可能な PDF が必要なら専用ソフトを使い、数値や固有名詞を必ず確認してください。"
        ]
      }
    ],
    "cta": "テキスト PDF を変換"
  },
  "fr": {
    "linkTitle": "PDF scanné vs PDF texte",
    "metaTitle": "PDF scanné ou PDF texte : quand faut-il utiliser l’OCR ?",
    "metaDescription": "Testez un PDF de trois pages avec un bon de livraison scanné. Repérez la page absente du Markdown, utilisez l’OCR et vérifiez chaque quantité.",
    "h1": "PDF scanné ou PDF texte : quand faut-il utiliser l’OCR ?",
    "intro": [
      "Un document scanné ressemble à un PDF numérique. Essayez d’abord de copier une phrase dans le lecteur : l’apparence seule ne suffit pas."
    ],
    "sections": [
      {
        "h2": "Copier une ligne avec sa quantité",
        "body": [
          "Collez le nom d’un article et sa quantité dans un éditeur de texte brut. Recommencez au milieu du document et dans une annexe. Pouvoir sélectionner un en-tête renseigne peu sur le corps du texte.",
          "Certains scans contiennent déjà une couche OCR. Comparez un identifiant caractère par caractère avec l’image, surtout 0 et O ou 1 et I. L’extraction peut reproduire une erreur de reconnaissance antérieure."
        ]
      },
      {
        "h2": "Pourquoi trois pages donnent deux paragraphes",
        "body": [
          "Ouvrez le fichier d’exercice order-mixed.pdf dans le convertisseur PDF vers Markdown. La première page contient Dispatch 1042, la deuxième est une image du bon de livraison et la troisième indique Receipt 1042 et un total de 10.",
          "Recherchez 1042, puis PAPER. L’extraction directe a retrouvé les deux références à 1042 mais aucune ligne de détail. Le convertisseur signale la page 2. Une page blanche peut aussi déclencher cet avertissement. Vérifiez l’original."
        ]
      },
      {
        "h2": "Rétablir les lignes et vérifier la somme",
        "body": [
          "Dans l’outil OCR, sélectionnez l’anglais et la sortie structurée. Traitez order-scan.png, l’image de la deuxième page. Pour votre propre document, exportez localement la seule page manquante sous forme d’image.",
          "Insérez le résultat entre Dispatch et Receipt. Vérifiez que PAPER correspond à 3 et PENS à 7, puis contrôlez le total de 10. Si vous inversez les quantités, la somme reste juste. Vérifiez donc chaque ligne."
        ]
      },
      {
        "h2": "Examiner les images même sans avertissement",
        "body": [
          "Une page de texte peut inclure un tableau photographié, un tampon ou une signature. Comparez les champs concernés avec l’original. Remplacez uniquement les passages manquants ou erronés pour éviter les doublons."
        ]
      },
      {
        "h2": "Conserver un PDF original avec recherche",
        "body": [
          "Cet OCR produit du texte reconnu ou du Markdown, pas une copie du PDF avec une couche de texte invisible. Utilisez un logiciel spécialisé si vous devez archiver le scan original avec recherche. Relisez les nombres, les noms et les références."
        ]
      }
    ],
    "cta": "Convertir un PDF texte"
  },
  "dateModified": "2027-01-02"
};
