// Localized editorial content; keep original publication date and stable slug.
export const article = {
  "slug": "docx-to-markdown-for-rag",
  "datePublished": "2026-12-07",
  "dateModified": "2026-12-26",
  "ctaPath": "/to-markdown/",
  "en": {
    "linkTitle": "DOCX for RAG",
    "metaTitle": "DOCX to Markdown for RAG and LLM Pipelines",
    "metaDescription": "Prepare Word documents for retrieval-augmented generation: keep headings and tables, emit single-line paragraphs, add YAML front matter and chunk by document structure.",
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
          "This site's converter exposes those choices directly. Turn on GFM for tables, enable the LLM-optimized mode for single-line paragraphs, and enable front matter when the DOCX has document properties worth keeping. Images are extracted to a media folder and referenced with relative paths, so the Markdown remains portable."
        ]
      },
      {
        "h2": "Converting DOCX in the browser",
        "body": [
          "Drop one file or a batch onto the converter. Each document queues separately, converts in a background worker, and can be downloaded alone or as a ZIP with its media folder. Nothing is uploaded: the Pandoc engine runs as WebAssembly inside the tab, and the Network panel stays quiet during conversion.",
          "The same pipeline accepts ODT, EPUB, HTML, LaTeX, RST, CSV and other formats, which matters when a knowledge base has mixed sources. For a first pass, convert a representative sample, inspect the headings and tables, then run the full batch with the options fixed."
        ]
      },
      {
        "h2": "Chunking the converted Markdown",
        "body": [
          "Split on headings first, then apply a size ceiling inside long sections. Carry the heading path with every chunk so the retriever can tell a chunk about installation from one about billing. Keep tables intact as single chunks where possible; a table split mid-row is worse than a slightly large chunk.",
          "Avoid splitting on fixed character counts alone. Markdown gives you semantic boundaries for free, and using them costs nothing. A simple pipeline that splits at heading boundaries and stores the heading trail will outperform a character splitter that has to guess where one topic ends."
        ]
      },
      {
        "h2": "Privacy and the limits that remain",
        "body": [
          "Word documents are often the least shareable files in an organization: contracts, internal reports, unpublished research. Because conversion happens locally, those files do not need to touch a conversion server. That is a property of the architecture, not a promise: you can disconnect the network and convert.",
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
    "metaDescription": "把 Word 文档整理成适合检索增强生成的 Markdown：保留标题与表格、输出单行段落、生成 YAML front matter，并按文档结构切块。文中包含 front matter 示例、表格转 Markdown 的注意事项，以及如何验证切块后仍能保留上下文。",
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
          "本站转换器把这些选择直接暴露出来：表格打开 GFM，段落打开 LLM 优化模式，DOCX 里有值得保留的文档属性时打开 front matter。图片会提取到 media 目录并用相对路径引用，Markdown 因此保持可移植。"
        ]
      },
      {
        "h2": "在浏览器里转换 DOCX",
        "body": [
          "把单个文件或一批文件拖进转换器。每份文档单独排队、在后台 worker 中转换，可以单独下载，也可以连同 media 目录打包成 ZIP。全程不上传：Pandoc 引擎以 WebAssembly 形式跑在标签页里，转换期间 Network 面板保持安静。",
          "同一条管线还接受 ODT、EPUB、HTML、LaTeX、RST、CSV 等格式，这对混合来源的知识库很重要。第一轮先转一个有代表性的样本，检查标题和表格，再固定选项跑完整批次。"
        ]
      },
      {
        "h2": "把转换后的 Markdown 切块",
        "body": [
          "先按标题切，再对过长的章节加大小上限。每个块都带上标题路径，检索器才能分清“安装”块和“计费”块。表格尽量整块保留；把表格从行中间切开，比块稍微大一点更糟。",
          "不要只按固定字符数切。Markdown 免费提供了语义边界，用它们没有额外成本。一个按标题切块并保存标题路径的简单管线，会胜过需要猜主题边界的字符切分器。"
        ]
      },
      {
        "h2": "隐私与仍然存在的限制",
        "body": [
          "Word 文档往往是组织里最不方便共享的文件：合同、内部报告、未发表研究。因为转换在本地完成，这些文件不需要经过转换服务器。这是架构属性，不是口头承诺：你可以断网再转换。",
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
    "metaDescription": "Word-Dokumente für Retrieval-Augmented Generation vorbereiten: Überschriften und Tabellen erhalten, einzeilige Absätze, YAML-Frontmatter und Chunking nach Struktur.",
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
          "Der Konverter dieser Website bietet diese Optionen direkt an. Aktivieren Sie GFM für Tabellen, den LLM-optimierten Modus für einzeilige Absätze und Frontmatter, wenn das DOCX nützliche Dokumenteigenschaften enthält. Bilder werden in einen media-Ordner extrahiert und mit relativen Pfaden referenziert, sodass das Markdown portabel bleibt."
        ]
      },
      {
        "h2": "DOCX im Browser konvertieren",
        "body": [
          "Legen Sie eine Datei oder einen Stapel auf dem Konverter ab. Jedes Dokument wird separat eingereiht, in einem Hintergrund-Worker konvertiert und kann einzeln oder als ZIP mit seinem media-Ordner heruntergeladen werden. Nichts wird hochgeladen: Die Pandoc-Engine läuft als WebAssembly im Tab, und das Netzwerk-Panel bleibt während der Konvertierung ruhig.",
          "Dieselbe Pipeline akzeptiert ODT, EPUB, HTML, LaTeX, RST, CSV und weitere Formate, was bei gemischten Quellen einer Wissensdatenbank zählt. Konvertieren Sie zuerst eine repräsentative Stichprobe, prüfen Sie Überschriften und Tabellen und starten Sie dann den ganzen Stapel mit festen Optionen."
        ]
      },
      {
        "h2": "Das konvertierte Markdown chunken",
        "body": [
          "Teilen Sie zuerst an Überschriften und setzen Sie dann eine Größenobergrenze innerhalb langer Abschnitte. Führen Sie den Überschriftenpfad in jedem Chunk mit, damit der Retriever einen Chunk zu Installation von einem zu Abrechnung unterscheiden kann. Behalten Sie Tabellen nach Möglichkeit als ganze Chunks; eine mitten in der Zeile geteilte Tabelle ist schlechter als ein etwas zu großer Chunk.",
          "Vermeiden Sie reines Teilen nach festen Zeichenzahlen. Markdown liefert semantische Grenzen gratis, und ihre Nutzung kostet nichts. Eine einfache Pipeline, die an Überschriften teilt und den Überschriftenpfad speichert, schlägt einen Zeichen-Splitter, der raten muss, wo ein Thema endet."
        ]
      },
      {
        "h2": "Datenschutz und verbleibende Grenzen",
        "body": [
          "Word-Dokumente sind oft die am wenigsten teilbaren Dateien einer Organisation: Verträge, interne Berichte, unveröffentlichte Forschung. Da die Konvertierung lokal stattfindet, müssen diese Dateien keinen Konvertierungsserver berühren. Das ist eine Eigenschaft der Architektur, kein Versprechen: Sie können das Netzwerk trennen und trotzdem konvertieren.",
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
    "metaDescription": "Prepara documentos Word para generación aumentada por recuperación: conserva títulos y tablas, emite párrafos de una línea, añade front matter YAML y divide por estructura.",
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
          "El conversor de este sitio expone esas opciones directamente. Activa GFM para tablas, el modo optimizado para LLM para párrafos de una línea y el front matter cuando el DOCX tenga propiedades de documento que merezca la pena conservar. Las imágenes se extraen a una carpeta media y se referencian con rutas relativas, así que el Markdown sigue siendo portable."
        ]
      },
      {
        "h2": "Convertir DOCX en el navegador",
        "body": [
          "Arrastra un archivo o un lote al conversor. Cada documento se encola por separado, se convierte en un worker en segundo plano y puede descargarse solo o como ZIP con su carpeta media. No se sube nada: el motor Pandoc se ejecuta como WebAssembly dentro de la pestaña y el panel de red permanece tranquilo durante la conversión.",
          "La misma pipeline acepta ODT, EPUB, HTML, LaTeX, RST, CSV y otros formatos, lo que importa cuando una base de conocimiento tiene fuentes mixtas. Para una primera pasada, convierte una muestra representativa, revisa los encabezados y las tablas y luego ejecuta el lote completo con las opciones fijadas."
        ]
      },
      {
        "h2": "Dividir el Markdown convertido",
        "body": [
          "Divide primero por encabezados y luego aplica un techo de tamaño dentro de las secciones largas. Lleva la ruta de encabezados con cada chunk para que el recuperador distinga un chunk sobre instalación de uno sobre facturación. Mantén las tablas como chunks completos cuando sea posible; una tabla partida a mitad de fila es peor que un chunk algo más grande.",
          "Evita dividir solo por recuentos fijos de caracteres. Markdown te da límites semánticos gratis y usarlos no cuesta nada. Una pipeline simple que divide en encabezados y guarda la ruta de encabezados superará a un divisor por caracteres que tiene que adivinar dónde termina un tema."
        ]
      },
      {
        "h2": "Privacidad y límites que permanecen",
        "body": [
          "Los documentos Word suelen ser los archivos menos compartibles de una organización: contratos, informes internos, investigación no publicada. Como la conversión ocurre localmente, esos archivos no necesitan tocar un servidor de conversión. Es una propiedad de la arquitectura, no una promesa: puedes desconectar la red y convertir.",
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
    "metaDescription": "Word 文書を検索拡張生成向けに整える方法：見出しと表を保持し、1 行 1 段落にし、YAML front matter を付け、文書構造でチャンク分割します。front matter の例、表を Markdown に変換する際の注意点、チャンク分割後も文脈が残るかの確認方法も紹介します。",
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
          "このサイトのコンバーターはこれらの選択肢を直接提供します。表には GFM を、段落には LLM 最適化モードを、DOCX に残す価値のある文書プロパティがあれば front matter を有効にします。画像は media フォルダーに抽出され相対パスで参照されるため、Markdown は移植性を保ちます。"
        ]
      },
      {
        "h2": "ブラウザで DOCX を変換する",
        "body": [
          "1 つのファイルでもまとめてでもコンバーターにドロップします。各文書は個別にキューに入り、バックグラウンド worker で変換され、単体または media フォルダー付きの ZIP でダウンロードできます。アップロードは一切ありません。Pandoc エンジンはタブ内で WebAssembly として動作し、変換中も Network パネルは静かなままです。",
          "同じパイプラインは ODT、EPUB、HTML、LaTeX、RST、CSV などの形式も受け付けます。知識ベースのソースが混在している場合に重要です。最初の一回は代表的なサンプルを変換して見出しと表を確認し、その後オプションを固定して全体をバッチ処理します。"
        ]
      },
      {
        "h2": "変換した Markdown をチャンク分割する",
        "body": [
          "まず見出しで分割し、長いセクション内ではサイズ上限を適用します。各チャンクに見出しパスを持たせると、検索側はインストールのチャンクと請求のチャンクを区別できます。表は可能な限り 1 チャンクとして保持します。行の途中で切れた表は、少し大きめのチャンクより悪い結果になります。",
          "固定文字数だけで分割するのは避けます。Markdown は意味の境界を無料で提供し、それを使うのにコストはかかりません。見出しで分割し見出しパスを保存する単純なパイプラインは、トピックの終わりを推測する文字数分割器より優れます。"
        ]
      },
      {
        "h2": "プライバシーと残る制約",
        "body": [
          "Word 文書は組織で最も共有しにくいファイルであることが多いです。契約書、社内レポート、未発表の研究などです。変換がローカルで行われるため、これらのファイルは変換サーバーに触れる必要がありません。これは約束ではなくアーキテクチャの性質で、ネットワークを切断しても変換できます。",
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
    "metaDescription": "Préparez des documents Word pour la génération augmentée par récupération : conservez titres et tableaux, produisez des paragraphes d'une ligne, ajoutez un front matter YAML et découpez par structure.",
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
          "Le convertisseur de ce site expose ces choix directement. Activez GFM pour les tableaux, le mode optimisé LLM pour les paragraphes d'une ligne et le front matter quand le DOCX contient des propriétés de document utiles. Les images sont extraites dans un dossier media et référencées par des chemins relatifs, ce qui garde le Markdown portable."
        ]
      },
      {
        "h2": "Convertir un DOCX dans le navigateur",
        "body": [
          "Déposez un fichier ou un lot sur le convertisseur. Chaque document est mis en file séparément, converti dans un worker en arrière-plan et peut être téléchargé seul ou en ZIP avec son dossier media. Rien n'est envoyé : le moteur Pandoc s'exécute en WebAssembly dans l'onglet, et le panneau Réseau reste calme pendant la conversion.",
          "Le même pipeline accepte ODT, EPUB, HTML, LaTeX, RST, CSV et d'autres formats, ce qui compte quand une base de connaissances mélange les sources. Pour un premier passage, convertissez un échantillon représentatif, inspectez les titres et les tableaux, puis lancez le lot complet avec les options figées."
        ]
      },
      {
        "h2": "Découper le Markdown converti",
        "body": [
          "Découpez d'abord sur les titres, puis appliquez un plafond de taille dans les longues sections. Transportez le chemin de titres avec chaque chunk pour que le récupérateur distingue un chunk sur l'installation d'un chunk sur la facturation. Gardez les tableaux en chunks entiers quand c'est possible ; un tableau coupé au milieu d'une ligne est pire qu'un chunk un peu plus gros.",
          "Évitez de découper uniquement selon un nombre fixe de caractères. Markdown fournit gratuitement des frontières sémantiques, et les utiliser ne coûte rien. Un pipeline simple qui découpe aux titres et stocke le chemin de titres surpassera un découpeur par caractères qui doit deviner où un sujet se termine."
        ]
      },
      {
        "h2": "Confidentialité et limites restantes",
        "body": [
          "Les documents Word sont souvent les fichiers les moins partageables d'une organisation : contrats, rapports internes, recherche non publiée. Comme la conversion se fait localement, ces fichiers n'ont pas besoin de toucher un serveur de conversion. C'est une propriété de l'architecture, pas une promesse : vous pouvez couper le réseau et convertir.",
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
