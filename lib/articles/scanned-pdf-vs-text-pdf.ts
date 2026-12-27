// Localized editorial content; keep original publication date and stable slug.
export const article = {
  "slug": "scanned-pdf-vs-text-pdf",
  "datePublished": "2026-10-12",
  "ctaPath": "/pdf-to-markdown/",
  "en": {
    "linkTitle": "Scanned vs Text PDFs",
    "metaTitle": "Scanned PDF or text PDF? Choose OCR or direct conversion",
    "metaDescription": "How to tell a scan from a text PDF, what to do with mixed pages, and how to check Markdown after OCR.",
    "h1": "Scanned PDF or text PDF? Choose OCR or direct conversion",
    "intro": [
      "A scan can look identical to a digital PDF on screen. The difference is whether the document contains characters a parser can extract. Try copying a sentence from each relevant page before choosing a converter."
    ],
    "sections": [
      {
        "h2": "Three common cases",
        "body": [
          "A digital invoice may have selectable text; a photo of an invoice has pixels only; a signed contract may combine text pages with an image-only annex."
        ]
      },
      {
        "h2": "Choose the right tool",
        "body": [
          "For a text layer, use PDF to Markdown. For scans, open Image & PDF OCR, select the document language and add the file. OCR downloads language data when needed; the document is processed on the device."
        ]
      },
      {
        "h2": "What a real test produced",
        "body": [
          "An image-only synthetic order PDF was classified as Scanned and its first page flagged. Tesseract recognized an order image with ITEM/QTY, PAPER 3 and PENS 7. The structured layout rebuilt a two-column table. The indented list was not preserved as a hierarchy, so check list numbering separately."
        ]
      },
      {
        "h2": "Mixed PDFs and automatic warnings",
        "body": [
          "The direct converter can return partial output. Compare the warning page numbers against your PDF, recognize the missing pages separately, then insert them in the correct order. For an entirely scanned file, use the OCR link in the error panel."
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
    "metaDescription": "区分文本层、纯扫描件和混合 PDF，选择相应工具，并核对 Markdown 输出。",
    "h1": "扫描版 PDF 和文本 PDF 怎么区分？何时使用 OCR",
    "intro": [
      "扫描件和电脑导出的 PDF 在屏幕上可能一模一样。先试着在阅读器中复制一句话，再决定是直接转换还是做文字识别。"
    ],
    "sections": [
      {
        "h2": "三种常见文件",
        "body": [
          "电子发票往往可以选中正文，拍照的发票只有像素，一份合同也可能同时有文字页和扫描附件。"
        ]
      },
      {
        "h2": "挑对工具",
        "body": [
          "文本版用 PDF 转 Markdown；扫描件打开图片/PDF OCR，选择文档语言后添加文件。语言数据按需下载，文档留在本机处理。"
        ]
      },
      {
        "h2": "实际测试得到什么",
        "body": [
          "合成的纯图片订单 PDF 被判为扫描件，第 1 页标记需 OCR。Tesseract 识别订单图片 ITEM/QTY、PAPER 3、PENS 7，结构化模式成功还原两列表格；缩进列表没有可靠保留层级，需要另行检查。"
        ]
      },
      {
        "h2": "混合文件不能只看是否成功",
        "body": [
          "文本转换可能只有部分结果。对照警告的页码，单独识别缺失的页面，再按原文顺序合并。纯扫描件报错时可直接进入 OCR 工具。"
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
    "metaDescription": "Text, Scan oder gemischte PDF erkennen, das richtige Werkzeug wählen und die Markdown-Ausgabe kontrollieren.",
    "h1": "Gescannte oder textbasierte PDF? Wann OCR nötig ist",
    "intro": [
      "Ein Scan kann genauso aussehen wie eine digitale PDF. Kopieren Sie zunächst einen Satz; so erkennen Sie, ob eine auslesbare Textebene vorhanden ist."
    ],
    "sections": [
      {
        "h2": "Drei typische PDFs",
        "body": [
          "Eine digitale Rechnung enthält meist Text, das Foto einer Rechnung nur Pixel. Ein Vertrag kann Textseiten und gescannte Anlagen enthalten."
        ]
      },
      {
        "h2": "Das passende Werkzeug",
        "body": [
          "Für Textseiten verwenden Sie PDF in Markdown. Für Scans öffnen Sie die Bild- und PDF-OCR und wählen die Dokumentsprache. Sprachdaten werden bei Bedarf heruntergeladen; die Datei bleibt auf Ihrem Gerät."
        ]
      },
      {
        "h2": "Ergebnis eines Tests",
        "body": [
          "Eine künstlich erzeugte Bild-PDF wurde als Scan erkannt, Seite 1 wurde für OCR markiert. Tesseract erkannte ITEM/QTY, PAPER 3 und PENS 7. Im strukturierten Modus entstand eine zweispaltige Tabelle. Die verschachtelte Liste blieb nicht zuverlässig erhalten; prüfen Sie Nummerierung und Einrückung."
        ]
      },
      {
        "h2": "Gemischte PDFs beachten",
        "body": [
          "Bei einer gemischten PDF kann die direkte Konvertierung unvollständig sein. Prüfen Sie die gemeldeten Seiten, erkennen Sie fehlende Seiten mit OCR und fügen Sie sie in der ursprünglichen Reihenfolge ein. Bei einer reinen Bild-PDF führt ein Link in der Fehlermeldung zur OCR."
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
    "metaDescription": "Comprueba si tu PDF tiene texto seleccionable, elige el conversor adecuado y revisa tablas y listas al exportar a Markdown.",
    "h1": "PDF escaneado o PDF con texto: cuándo necesitas OCR",
    "intro": [
      "Si un PDF te devuelve un archivo vacío, comprueba primero si puedes copiar una frase. El aspecto de la página no permite distinguir un escaneo de un PDF digital."
    ],
    "sections": [
      {
        "h2": "Tres tipos de archivo que puedes encontrar",
        "body": [
          "Una factura digital suele tener texto seleccionable. Una foto de la factura contiene píxeles. Un contrato también puede mezclar páginas de texto con anexos escaneados."
        ]
      },
      {
        "h2": "Qué herramienta usar",
        "body": [
          "Si puedes copiar texto, usa PDF a Markdown. Si es una imagen, abre el OCR de imágenes y PDF, selecciona el idioma y añade el archivo. Los datos de idioma se descargan cuando hacen falta; el documento se procesa en tu dispositivo."
        ]
      },
      {
        "h2": "Un ejemplo real de reconocimiento",
        "body": [
          "En una prueba con un PDF de imagen de un pedido, el motor de texto detectó un escaneo y señaló la página 1. Tesseract reconoció ITEM/QTY, PAPER 3 y PENS 7. El modo estructurado reconstruyó la tabla de dos columnas, pero no conservó la jerarquía de una lista anidada."
        ]
      },
      {
        "h2": "Documentos mixtos: comprueba las páginas",
        "body": [
          "El conversor puede producir solo una parte del texto. Lee las páginas indicadas, pasa las que falten por OCR y añade el texto en orden. Si todo el PDF es una imagen, el mensaje del conversor te lleva a la herramienta OCR."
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
    "metaDescription": "テキスト層とスキャンを判定し、混在文書や Markdown の表・リストを確認する方法。",
    "h1": "スキャン PDF とテキスト PDF の見分け方・OCR の使い方",
    "intro": [
      "画面での見た目が同じでも、コピーできる文字情報があるとは限りません。まず PDF ビューアーで一文をコピーできるか試してください。"
    ],
    "sections": [
      {
        "h2": "よくある3種類のPDF",
        "body": [
          "電子請求書には通常テキスト層があり、請求書の写真は画像です。契約書には文字ページとスキャンした別紙が混在することもあります。"
        ]
      },
      {
        "h2": "用途別のツール",
        "body": [
          "文字が選択できる PDF は PDF から Markdown に変換。画像だけなら画像・PDF OCR を開き、文書の言語を選択します。必要な言語データを取得しますが、文書は端末内で処理されます。"
        ]
      },
      {
        "h2": "実際のテスト例",
        "body": [
          "画像だけの注文書 PDF は Scanned と判定され、1 ページ目に OCR が必要と通知されました。Tesseract は ITEM/QTY、PAPER 3、PENS 7 を認識し、構造化モードで二列表が復元されました。一方、入れ子のリスト階層は正しく保持されませんでした。"
        ]
      },
      {
        "h2": "混在文書の注意点",
        "body": [
          "テキストの抽出結果が一部だけになる場合があります。通知されたページを確認し、足りない部分を OCR で認識して元の順序に並べます。全文字が画像の場合はエラー画面の OCR リンクが使えます。"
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
    "metaDescription": "Identifier une couche de texte, traiter les PDF mixtes et vérifier le Markdown après reconnaissance.",
    "h1": "PDF scanné ou PDF texte : quand faut-il utiliser l’OCR ?",
    "intro": [
      "Un document scanné ressemble à un PDF numérique. Essayez d’abord de copier une phrase dans le lecteur : l’apparence seule ne suffit pas."
    ],
    "sections": [
      {
        "h2": "Trois cas courants",
        "body": [
          "Une facture numérique contient généralement du texte, une photo uniquement des pixels. Un contrat peut mélanger des pages texte et des annexes scannées."
        ]
      },
      {
        "h2": "Choisir le bon outil",
        "body": [
          "Si le texte est sélectionnable, utilisez PDF vers Markdown. Pour un scan, ouvrez l’OCR des images et PDF et sélectionnez la langue. Les données linguistiques se téléchargent au besoin ; le fichier est traité localement."
        ]
      },
      {
        "h2": "Le résultat d’un test",
        "body": [
          "Un PDF de commande constitué d’une image a été détecté comme scan, page 1 à reconnaître. Tesseract a reconnu ITEM/QTY, PAPER 3 et PENS 7. Le mode structuré a reconstitué un tableau à deux colonnes ; la hiérarchie de liste imbriquée n’a pas été reproduite de façon fiable."
        ]
      },
      {
        "h2": "Attention aux PDF mixtes",
        "body": [
          "La sortie peut être partielle. Consultez les numéros de page signalés, reconnaissez séparément les pages manquantes et replacez-les dans le bon ordre. Pour un PDF uniquement composé d’images, le lien du message d’erreur ouvre l’OCR."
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
  "dateModified": "2026-12-26"
};
