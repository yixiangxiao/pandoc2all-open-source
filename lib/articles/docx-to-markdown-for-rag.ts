// Localized editorial content; keep original publication date and stable slug.
export const article = {
  "slug": "docx-to-markdown-for-rag",
  "datePublished": "2026-12-07",
  "dateModified": "2027-01-02",
  "ctaPath": "/word-to-rag/",
  "en": {
    "linkTitle": "DOCX for RAG",
    "metaTitle": "DOCX to Markdown for RAG and LLM Pipelines",
    "metaDescription": "Use a sample DOCX to check Markdown tables, heading paths and JSONL source fields before importing Word documents into a retrieval system.",
    "h1": "DOCX to Markdown for RAG: preparing Word documents for LLM pipelines",
    "intro": [
      "A Word document looks like clean text on screen, but its file format is a container for styles, revision history and layout instructions. When a RAG pipeline ingests a raw DOCX, most of that structure is either lost or turned into formatting noise before the text reaches an embedding model.",
      "Markdown is a better hand-off format: headings survive as headings, tables stay tables, and the file is small enough to inspect and diff. This guide covers what to change during conversion, how to chunk the result, and where Word's remaining limits still show up."
    ],
    "sections": [
      {
        "h2": "Why Word files need their own pipeline",
        "body": [
          "Word stores meaning in paragraph and character styles, not in HTML tags. A heading is a style called Heading 1, a list is a numbering definition, and a table is a grid with merge metadata. A generic DOCX extractor often flattens all of that into plain paragraphs, which removes exactly the signals a retrieval system uses to separate topics.",
          "Revision history adds another layer. Tracked changes, comments and deleted text can appear in extraction depending on the tool. Decide before conversion whether you want the accepted version or the markup, and accept or reject revisions in Word if the answer matters."
        ]
      },
      {
        "h2": "What a RAG-ready Markdown file looks like",
        "body": [
          "For retrieval, the useful properties are boring and structural: a real heading hierarchy, one paragraph per line, pipe tables that survive chunking, footnotes kept near their reference, and a short YAML front matter with title, author and date. These are fields a chunker can turn into metadata instead of guessing.",
          "For a single Markdown file with YAML, use the front matter option in the general converter. The Word to RAG tool takes DOCX and writes source details directly to JSONL, one record per chunk."
        ]
      },
      {
        "h2": "Converting DOCX in the browser",
        "body": [
          "Run the sample on the Word to RAG page. Expand the result and check that the table header and quantities 12 and 3 stay together. Open chunks.jsonl in a text editor and inspect source, heading and text on the first line.",
          "Download the ZIP if you need illustrations. Importing the JSONL alone gives you a relative path without the image data. Extract the ZIP in a fresh directory and open a Markdown file to test the link."
        ]
      },
      {
        "h2": "Chunking the converted Markdown",
        "body": [
          "Split on headings first, then apply a size ceiling inside long sections. Carry the heading path with every chunk so the retriever can tell a chunk about installation from one about billing. Keep tables intact as single chunks where possible; a table split mid-row is worse than a slightly large chunk.",
          "Chunk size is a target in characters. An intact table can exceed it. For a hard downstream limit, split large tables between rows, repeat the header and measure each piece with the target model’s tokenizer."
        ]
      },
      {
        "h2": "Privacy and the limits that remain",
        "body": [
          "The first run may download Pandoc. Conversion runs in the browser. Before sending JSONL to a retrieval service, check for sensitive names in source as well as in the text.",
          "Some Word features still do not survive. Comments are not part of the document body; tracked changes are resolved as text; merged table cells are flattened into GFM pipe tables; complex equations are simplified. Check a sample of the output before trusting a large ingestion run."
        ]
      },
      {
        "h2": "A small check before importing a DOCX into RAG",
        "body": [
          "Suppose two sections titled Delivery and Billing both contain a paragraph called Dates. Keep the heading path with each chunk (Delivery > Dates or Billing > Dates), the original file name and a source link or page reference. Otherwise a search for a date may return the wrong section, even when the text conversion itself is correct.",
          "Check one converted Markdown table against the DOCX and retain the original document. In particular, preserve a numeric field such as Order 17 or 0042 as written, and keep footnotes near their reference. A parser cannot reconstruct meaning that was lost in the Word-to-Markdown step."
        ]
      }
    ],
    "cta": "Convert DOCX for your RAG pipeline"
  },
  "zh": {
    "linkTitle": "给 RAG 准备 DOCX",
    "metaTitle": "DOCX 转 Markdown 喂给 RAG 与大模型管线",
    "metaDescription": "用 Word 盘点单练习知识库切块，核对 Markdown 表格、标题路径与 JSONL 来源字段，了解目标长度、修订和图片对检索结果的影响。",
    "h1": "DOCX 转 Markdown 喂给 RAG：为 LLM 管线准备 Word 文档",
    "intro": [
      "Word 文档在屏幕上看起来像干净文本，但它的文件格式其实是样式、修订历史和排版指令的容器。RAG 管线直接读取原始 DOCX 时，这些结构要么丢失，要么在文本到达嵌入模型之前变成格式噪音。",
      "Markdown 是更好的交接格式：标题仍是标题，表格仍是表格，文件也小到可以检查和 diff。本文讲转换时该开哪些选项、结果怎么切块，以及 Word 的哪些限制依然存在。"
    ],
    "sections": [
      {
        "h2": "为什么 Word 文件需要单独的管线",
        "body": [
          "Word 把语义存在段落样式和字符样式里，而不是 HTML 标签里。标题是一种叫“标题 1”的样式，列表是编号定义，表格是带合并元数据的网格。通用 DOCX 提取器经常把这些统统拍平成普通段落，正好抹掉检索系统用来区分主题的信号。",
          "修订历史又加了一层。批注、修订记录和已删除文字是否出现在提取结果里，取决于工具。转换前先决定你要接受修订后的版本还是带标记的版本；如果这件事重要，就在 Word 里先接受或拒绝修订。"
        ]
      },
      {
        "h2": "适合 RAG 的 Markdown 文件长什么样",
        "body": [
          "对检索真正有用的属性都很朴素：真实的标题层级、一段一行、能扛住切块的管道表格、跟在引用附近的脚注，以及包含标题、作者和日期的简短 YAML front matter。这些都是切块器可以直接变成元数据、而不用猜的字段。",
          "只需要一份带 YAML 的 Markdown 时，使用常规转换器的 front matter 选项。知识库工具接收 DOCX，直接把来源写入 JSONL，每行代表一个片段。"
        ]
      },
      {
        "h2": "在浏览器里转换 DOCX",
        "body": [
          "在 Word 转 RAG 页面点击试转示例。打开生成的片段，确认数量 12、3 和表头在一起。下载 chunks.jsonl，用文本编辑器查看第一行的 source、heading、text。",
          "需要插图时下载 ZIP。只导入 JSONL 能读到相对路径，无法读取图像本身。把 ZIP 解压到新目录，打开其中的 Markdown，核对图像链接。"
        ]
      },
      {
        "h2": "把转换后的 Markdown 切块",
        "body": [
          "先按标题切，再对过长的章节加大小上限。每个块都带上标题路径，检索器才能分清“安装”块和“计费”块。表格尽量整块保留；把表格从行中间切开，比块稍微大一点更糟。",
          "长度设置是按字符计算的目标值。较长的表格可能单独占一个片段并超过目标长度。若下游有硬性上限，在导入前按行分表并补上表头，再用目标模型的分词器计数。"
        ]
      },
      {
        "h2": "隐私与仍然存在的限制",
        "body": [
          "第一次转换可能需要下载 Pandoc。转换本身在浏览器中完成。如果要把 JSONL 交给外部检索服务，先检查 source 中的文件名和正文里是否含有敏感信息。",
          "有些 Word 特性仍然无法保留：批注不在正文里；修订按文本解析；合并单元格被拍平成 GFM 管道表格；复杂公式会被简化。大规模导入前，先抽查样本输出。"
        ]
      },
      {
        "h2": "导入知识库前，先检查一个小样本",
        "body": [
          "假设“交付”和“账单”下各有一个“日期”小节，切块时保留完整标题路径（交付 > 日期 / 账单 > 日期）、源文件名和出处。否则检索日期时可能命中另一个业务章节。",
          "抽查一个转换后的表格，保留 Word 原件，并核对 Order 17、0042 这类数字或编号是否与原文一致；脚注尽量和引用放一起。切块器无法恢复在转换过程中丢失的内容。"
        ]
      }
    ],
    "cta": "为 RAG 管线转换 DOCX"
  },
  "de": {
    "linkTitle": "DOCX für RAG",
    "metaTitle": "DOCX zu Markdown für RAG und LLM-Pipelines",
    "metaDescription": "Prüfen Sie mit einer DOCX-Beispieldatei Tabellen, Überschriftenpfade und Quellen in JSONL vor dem Import in eine Wissensdatenbank.",
    "h1": "DOCX zu Markdown für RAG: Word-Dokumente für LLM-Pipelines vorbereiten",
    "intro": [
      "Ein Word-Dokument sieht auf dem Bildschirm wie sauberer Text aus, doch sein Dateiformat ist ein Container für Stile, Versionshistorie und Layoutanweisungen. Wenn eine RAG-Pipeline ein rohes DOCX aufnimmt, geht ein Großteil dieser Struktur verloren oder wird zu Formatierungsrauschen, bevor der Text ein Embedding-Modell erreicht.",
      "Markdown ist ein besseres Übergabeformat: Überschriften bleiben Überschriften, Tabellen bleiben Tabellen, und die Datei ist klein genug zum Prüfen und Diffen. Dieser Leitfaden zeigt, welche Optionen Sie bei der Konvertierung setzen, wie Sie das Ergebnis chunken und wo die Grenzen von Word weiterhin sichtbar werden."
    ],
    "sections": [
      {
        "h2": "Warum Word-Dateien eine eigene Pipeline brauchen",
        "body": [
          "Word speichert Bedeutung in Absatz- und Zeichenstilen, nicht in HTML-Tags. Eine Überschrift ist ein Stil namens Überschrift 1, eine Liste eine Nummerierungsdefinition und eine Tabelle ein Raster mit Zusammenführungsmetadaten. Ein generischer DOCX-Extraktor flacht das oft zu einfachen Absätzen ab und entfernt genau die Signale, mit denen ein Retrieval-System Themen trennt.",
          "Die Versionshistorie kommt als zweite Ebene hinzu. Änderungen nachverfolgen, Kommentare und gelöschter Text können je nach Werkzeug in der Extraktion auftauchen. Entscheiden Sie vor der Konvertierung, ob Sie die akzeptierte Fassung oder die Markup-Fassung wollen, und akzeptieren oder verwerfen Sie Änderungen in Word, wenn das Ergebnis wichtig ist."
        ]
      },
      {
        "h2": "Wie eine RAG-taugliche Markdown-Datei aussieht",
        "body": [
          "Für Retrieval sind die nützlichen Eigenschaften unspektakulär und strukturell: eine echte Überschriftenhierarchie, ein Absatz pro Zeile, Pipe-Tabellen, die das Chunking überstehen, Fußnoten nahe ihrer Referenz und ein kurzes YAML-Frontmatter mit Titel, Autor und Datum. Das sind Felder, die ein Chunker in Metadaten verwandeln kann, statt zu raten.",
          "Für eine einzelne Markdown-Datei mit YAML nutzen Sie die Frontmatter-Option im allgemeinen Konverter. Word zu RAG liest DOCX und schreibt die Quelle pro Abschnitt in eine JSONL-Zeile."
        ]
      },
      {
        "h2": "DOCX im Browser konvertieren",
        "body": [
          "Starten Sie das Beispiel auf der Seite Word zu RAG. Klappen Sie das Ergebnis auf. Tabellenkopf und Mengen 12 und 3 gehören zusammen. Prüfen Sie in der ersten Zeile von chunks.jsonl die Felder source, heading und text.",
          "Für Abbildungen laden Sie das ZIP herunter. JSONL enthält nur den relativen Pfad. Entpacken Sie das ZIP in einem neuen Ordner und öffnen Sie die Markdown-Datei, um den Bildverweis zu testen."
        ]
      },
      {
        "h2": "Das konvertierte Markdown chunken",
        "body": [
          "Teilen Sie zuerst an Überschriften und setzen Sie dann eine Größenobergrenze innerhalb langer Abschnitte. Führen Sie den Überschriftenpfad in jedem Chunk mit, damit der Retriever einen Chunk zu Installation von einem zu Abrechnung unterscheiden kann. Behalten Sie Tabellen nach Möglichkeit als ganze Chunks; eine mitten in der Zeile geteilte Tabelle ist schlechter als ein etwas zu großer Chunk.",
          "Die Länge ist ein Zielwert in Zeichen. Eine Tabelle kann ihn überschreiten. Bei festen Grenzen trennen Sie zwischen den Zeilen, wiederholen den Tabellenkopf und zählen die Tokens mit dem Tokenizer des Zielmodells."
        ]
      },
      {
        "h2": "Datenschutz und verbleibende Grenzen",
        "body": [
          "Beim ersten Lauf wird eventuell Pandoc geladen. Die Umwandlung erfolgt im Browser. Prüfen Sie vor einem externen Import den Dateinamen in source und den Text auf vertrauliche Angaben.",
          "Einige Word-Funktionen überleben weiterhin nicht. Kommentare gehören nicht zum Dokumentkörper; Änderungen nachverfolgen werden als Text aufgelöst; verbundene Tabellenzellen werden zu GFM-Pipe-Tabellen abgeflacht; komplexe Gleichungen werden vereinfacht. Prüfen Sie eine Stichprobe der Ausgabe, bevor Sie einen großen Importlauf anvertrauen."
        ]
      },
      {
        "h2": "Vor dem RAG-Import",
        "body": [
          "Angenommen, Lieferung und Abrechnung enthalten jeweils einen Abschnitt Datum. Speichern Sie zu jedem Chunk den Überschriftenpfad, etwa Lieferung > Datum, den Dateinamen und den Quellenverweis. So verwechselt die Suche die Abschnitte nicht.",
          "Vergleichen Sie eine konvertierte Tabelle mit dem Original. Erhalten Sie Kennungen wie 0042, platzieren Sie Fußnoten nah am Verweis und behalten Sie die Original-DOCX. Beim Konvertieren verlorene Inhalte lassen sich nicht durch den Chunker zurückholen."
        ]
      }
    ],
    "cta": "DOCX für Ihre RAG-Pipeline konvertieren"
  },
  "es": {
    "linkTitle": "DOCX para RAG",
    "metaTitle": "DOCX a Markdown para RAG y pipelines LLM",
    "metaDescription": "Comprueba tablas, rutas de títulos y campos de origen en JSONL con un DOCX de ejemplo antes de importar los fragmentos en una base de conocimiento.",
    "h1": "DOCX a Markdown para RAG: preparar documentos Word para pipelines LLM",
    "intro": [
      "Un documento Word parece texto limpio en pantalla, pero su formato de archivo es un contenedor de estilos, historial de revisiones e instrucciones de maquetación. Cuando una pipeline RAG ingiere un DOCX en bruto, gran parte de esa estructura se pierde o se convierte en ruido de formato antes de que el texto llegue a un modelo de embeddings.",
      "Markdown es un formato de entrega mejor: los encabezados siguen siendo encabezados, las tablas siguen siendo tablas y el archivo es lo bastante pequeño para inspeccionarlo y compararlo. Esta guía cubre qué cambiar durante la conversión, cómo dividir el resultado en chunks y dónde siguen apareciendo los límites de Word."
    ],
    "sections": [
      {
        "h2": "Por qué los archivos Word necesitan su propia pipeline",
        "body": [
          "Word guarda el significado en estilos de párrafo y carácter, no en etiquetas HTML. Un título es un estilo llamado Título 1, una lista es una definición de numeración y una tabla es una cuadrícula con metadatos de combinación. Un extractor DOCX genérico suele aplanar todo eso en párrafos simples, eliminando justo las señales que un sistema de recuperación usa para separar temas.",
          "El historial de revisiones añade otra capa. Los cambios registrados, los comentarios y el texto eliminado pueden aparecer en la extracción según la herramienta. Decide antes de convertir si quieres la versión aceptada o la versión con marcas, y acepta o rechaza los cambios en Word si el resultado importa."
        ]
      },
      {
        "h2": "Cómo se ve un Markdown listo para RAG",
        "body": [
          "Para la recuperación, las propiedades útiles son aburridas y estructurales: una jerarquía real de encabezados, un párrafo por línea, tablas de tuberías que sobrevivan al chunking, notas al pie cerca de su referencia y un front matter YAML corto con título, autor y fecha. Son campos que un divisor puede convertir en metadatos en lugar de adivinar.",
          "Para obtener un Markdown con YAML, usa la opción de metadatos del conversor general. Word a RAG acepta DOCX y escribe el origen de cada fragmento en una línea JSONL."
        ]
      },
      {
        "h2": "Convertir DOCX en el navegador",
        "body": [
          "Prueba el ejemplo de Word a RAG. Expande el resultado y busca los encabezados y las cantidades 12 y 3 en el mismo fragmento. Abre chunks.jsonl y revisa source, heading y text en la primera línea.",
          "Para conservar las imágenes, descarga el ZIP. El JSONL solo contiene rutas relativas. Descomprime el ZIP en una carpeta nueva y abre el Markdown para verificar el enlace."
        ]
      },
      {
        "h2": "Dividir el Markdown convertido",
        "body": [
          "Divide primero por encabezados y luego aplica un techo de tamaño dentro de las secciones largas. Lleva la ruta de encabezados con cada chunk para que el recuperador distinga un chunk sobre instalación de uno sobre facturación. Mantén las tablas como chunks completos cuando sea posible; una tabla partida a mitad de fila es peor que un chunk algo más grande.",
          "La longitud es un objetivo en caracteres. Una tabla entera puede superarlo. Si existe un límite estricto, separa las filas en grupos, repite la cabecera y cuenta los tokens con el tokenizador de destino."
        ]
      },
      {
        "h2": "Privacidad y límites que permanecen",
        "body": [
          "El primer uso puede descargar Pandoc. La conversión se realiza en el navegador. Antes de compartir el JSONL, revisa si hay datos sensibles en el nombre del archivo en source y en el texto.",
          "Algunas funciones de Word siguen sin sobrevivir. Los comentarios no forman parte del cuerpo del documento; los cambios registrados se resuelven como texto; las celdas combinadas se aplanan en tablas de tuberías GFM; las ecuaciones complejas se simplifican. Revisa una muestra de la salida antes de confiar en una ingesta grande."
        ]
      },
      {
        "h2": "Prueba un documento antes de importarlo a RAG",
        "body": [
          "Imagina dos apartados Entrega y Facturación con un subtítulo Fechas. Guarda la ruta de encabezados para cada fragmento (Entrega > Fechas o Facturación > Fechas), el archivo y la referencia de origen. Así reduces confusiones entre ambos resultados.",
          "Compara una tabla Markdown con el DOCX, conserva códigos como 0042 y deja las notas al pie cerca de su referencia. Conserva el original; un sistema de fragmentación no puede recuperar lo que desapareció en la conversión."
        ]
      }
    ],
    "cta": "Convertir DOCX para tu pipeline RAG"
  },
  "ja": {
    "linkTitle": "RAG 向け DOCX",
    "metaTitle": "RAG・LLM パイプライン向け DOCX to Markdown",
    "metaDescription": "Word の棚卸表を使い、Markdown の表、見出しの階層、JSONL の出典を確認します。検索システムに登録する前に、分割した文章と画像を点検します。",
    "h1": "RAG 向け DOCX to Markdown：LLM パイプライン用に Word 文書を準備する",
    "intro": [
      "Word 文書は画面上ではきれいなテキストに見えますが、ファイル形式自体はスタイル、変更履歴、レイアウト指示の入れ物です。RAG パイプラインが生の DOCX を取り込むと、その構造の多くは失われるか、テキストが埋め込みモデルに届く前に書式ノイズになります。",
      "Markdown は受け渡し形式として優れています。見出しは見出しのまま、表は表のまま残り、ファイルは検査や diff ができるほど小さくなります。この記事では、変換時にどのオプションを有効にするか、結果をどうチャンク分割するか、Word のどの制約が残るかを説明します。"
    ],
    "sections": [
      {
        "h2": "Word ファイルに専用のパイプラインが必要な理由",
        "body": [
          "Word は意味を HTML タグではなく段落スタイルと文字スタイルに保存します。見出しは「見出し 1」というスタイル、リストは番号付け定義、表は結合メタデータを持つグリッドです。汎用の DOCX 抽出器はこれらを単純な段落に平坦化しがちで、検索システムがトピックを分けるための信号をちょうど失わせます。",
          "変更履歴がさらに層を増やします。ツールによっては、変更の記録、コメント、削除済みテキストが抽出結果に現れます。変換前に、承諾済みの版とマーク付きの版のどちらが必要かを決め、重要なら Word で変更を承諾または拒否しておきます。"
        ]
      },
      {
        "h2": "RAG 向け Markdown ファイルの姿",
        "body": [
          "検索に役立つ性質は地味で構造的です。本物の見出し階層、1 行 1 段落、チャンク分割に耐えるパイプ表、参照の近くに残る脚注、タイトル・著者・日付を含む短い YAML front matter。これらはチャンク分割器が推測ではなくメタデータに変換できるフィールドです。",
          "YAML 付きの Markdown が 1 つ必要な場合は通常の変換画面でフロントマターを有効にします。Word から RAG への変換では DOCX を読み込み、チャンクごとに出典を JSONL の各行に記録します。"
        ]
      },
      {
        "h2": "ブラウザで DOCX を変換する",
        "body": [
          "Word から RAG への変換画面でサンプルを実行します。結果を開き、表の見出しと数量 12、3 が同じチャンクにあるか確認します。chunks.jsonl の先頭行で source、heading、text を確認します。",
          "図が必要なら ZIP を保存します。JSONL だけでは相対パスしか取得できません。新しいフォルダーに展開し、Markdown を開いてリンクを確認します。"
        ]
      },
      {
        "h2": "変換した Markdown をチャンク分割する",
        "body": [
          "まず見出しで分割し、長いセクション内ではサイズ上限を適用します。各チャンクに見出しパスを持たせると、検索側はインストールのチャンクと請求のチャンクを区別できます。表は可能な限り 1 チャンクとして保持します。行の途中で切れた表は、少し大きめのチャンクより悪い結果になります。",
          "文字数の設定は目安です。大きな表は上限を超える場合があります。厳密な制限がある場合は行の境界で分け、各表に見出しを付けて使用先のトークナイザーで計測します。"
        ]
      },
      {
        "h2": "プライバシーと残る制約",
        "body": [
          "初回は Pandoc を取得する場合があります。処理はブラウザー内で行います。外部サービスに JSONL を渡す前に、本文と source のファイル名に機密情報がないか確認します。",
          "一部の Word 機能は依然として残りません。コメントは本文の一部ではありません。変更の記録はテキストとして解決されます。結合セルは GFM パイプ表に平坦化されます。複雑な数式は簡略化されます。大規模な取り込みの前に、出力のサンプルを確認してください。"
        ]
      },
      {
        "h2": "RAG に入れる前に小さな文書を確認する",
        "body": [
          "「配送」と「請求」双方に「日付」という節がある場合、チャンクに 配送 > 日付 または 請求 > 日付 の見出しパス、元ファイル名、出典を付けます。同じ語が異なる意味で返るのを防ぐ手掛かりになります。",
          "変換した表を DOCX と比較し、0042 のような識別子が変わっていないか、脚注が参照近くにあるか確認してください。原本を保存し、変換時に失われた情報がチャンク分割で戻ると考えないでください。"
        ]
      }
    ],
    "cta": "RAG パイプライン用に DOCX を変換"
  },
  "fr": {
    "linkTitle": "DOCX pour RAG",
    "metaTitle": "DOCX en Markdown pour RAG et pipelines LLM",
    "metaDescription": "Avec un DOCX de test, vérifiez les tableaux, la hiérarchie des titres et les sources JSONL avant d’importer les blocs dans une base documentaire.",
    "h1": "DOCX en Markdown pour RAG : préparer des documents Word pour les pipelines LLM",
    "intro": [
      "Un document Word ressemble à du texte propre à l'écran, mais son format de fichier est un conteneur de styles, d'historique de révisions et d'instructions de mise en page. Quand un pipeline RAG ingère un DOCX brut, une grande partie de cette structure est perdue ou transformée en bruit de mise en forme avant que le texte n'atteigne un modèle d'embedding.",
      "Markdown est un meilleur format de passage : les titres restent des titres, les tableaux restent des tableaux, et le fichier est assez petit pour être inspecté et comparé. Ce guide couvre les options à activer pendant la conversion, la façon de découper le résultat en chunks et les limites de Word qui subsistent."
    ],
    "sections": [
      {
        "h2": "Pourquoi les fichiers Word méritent leur propre pipeline",
        "body": [
          "Word stocke le sens dans des styles de paragraphe et de caractère, pas dans des balises HTML. Un titre est un style nommé Titre 1, une liste est une définition de numérotation, et un tableau est une grille avec des métadonnées de fusion. Un extracteur DOCX générique aplatit souvent tout cela en paragraphes simples, supprimant précisément les signaux qu'un système de récupération utilise pour séparer les sujets.",
          "L'historique des révisions ajoute une couche. Les modifications suivies, les commentaires et le texte supprimé peuvent apparaître dans l'extraction selon l'outil. Décidez avant la conversion si vous voulez la version acceptée ou la version balisée, et acceptez ou refusez les révisions dans Word si le résultat compte."
        ]
      },
      {
        "h2": "À quoi ressemble un Markdown prêt pour le RAG",
        "body": [
          "Pour la récupération, les propriétés utiles sont banales et structurelles : une vraie hiérarchie de titres, un paragraphe par ligne, des tableaux à tuyaux qui survivent au découpage, des notes de bas de page près de leur référence et un court front matter YAML avec titre, auteur et date. Ce sont des champs qu'un découpeur peut transformer en métadonnées au lieu de deviner.",
          "Pour un Markdown avec YAML, activez les métadonnées du convertisseur général. L’outil Word vers RAG lit les DOCX et enregistre la source de chaque bloc dans une ligne JSONL."
        ]
      },
      {
        "h2": "Convertir un DOCX dans le navigateur",
        "body": [
          "Lancez l’exemple de Word vers RAG. Dépliez le résultat et vérifiez que les en-têtes et les quantités 12 et 3 restent ensemble. Dans chunks.jsonl, examinez source, heading et text sur la première ligne.",
          "Pour conserver les illustrations, téléchargez le ZIP. Le JSONL contient seulement le chemin relatif. Décompressez le ZIP dans un autre dossier et ouvrez le Markdown pour vérifier le lien."
        ]
      },
      {
        "h2": "Découper le Markdown converti",
        "body": [
          "Découpez d'abord sur les titres, puis appliquez un plafond de taille dans les longues sections. Transportez le chemin de titres avec chaque chunk pour que le récupérateur distingue un chunk sur l'installation d'un chunk sur la facturation. Gardez les tableaux en chunks entiers quand c'est possible ; un tableau coupé au milieu d'une ligne est pire qu'un chunk un peu plus gros.",
          "La longueur visée se mesure en caractères. Un tableau peut la dépasser. En cas de limite stricte, séparez les lignes en groupes, répétez les en-têtes et comptez les jetons avec l’outil du modèle cible."
        ]
      },
      {
        "h2": "Confidentialité et limites restantes",
        "body": [
          "Le premier essai peut télécharger Pandoc. La conversion se fait dans le navigateur. Examinez le nom du fichier dans source et le texte avant d’envoyer le JSONL à un service externe.",
          "Certaines fonctions Word ne survivent toujours pas. Les commentaires ne font pas partie du corps du document ; les modifications suivies sont résolues en texte ; les cellules fusionnées sont aplaties en tableaux à tuyaux GFM ; les équations complexes sont simplifiées. Vérifiez un échantillon de la sortie avant de faire confiance à une ingestion massive."
        ]
      },
      {
        "h2": "Vérifier un échantillon avant l’import dans un RAG",
        "body": [
          "Deux chapitres Livraison et Facturation peuvent chacun contenir un titre Dates. Associez au fragment le chemin des titres (Livraison > Dates ou Facturation > Dates), le nom du fichier et la référence source. Cela aide à distinguer les réponses.",
          "Comparez une table convertie au DOCX, conservez les identifiants comme 0042 et gardez les notes près de leur renvoi. Conservez le document original : le découpage ne peut pas rétablir le contenu perdu pendant la conversion."
        ]
      }
    ],
    "cta": "Convertir un DOCX pour votre pipeline RAG"
  }
};
