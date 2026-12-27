import type { Locale } from "@/i18n/config";
export const WORD_LANDING_SLUGS = ["latex-to-word", "extract-word-images", "word-to-rag"] as const;
export type WordLandingSlug = typeof WORD_LANDING_SLUGS[number];
const content: Record<Locale, string[][]> = {
  "en": [
    [
      "LaTeX to Word converter",
      "Convert .tex files to editable DOCX with native Word equations, tables and local images. Choose a reference document or an academic style. Conversion runs in your browser.",
      "Make a Word copy of your LaTeX manuscript without installing TeX. Mathematical expressions are written as editable Office Math when Pandoc recognizes them.",
      "Convert a manuscript",
      "Select the main .tex file or paste its source. If it references figures, chapters or a bibliography, add those files below with their relative paths intact. Choose Academic manuscript or your own reference DOCX, then convert and download.",
      "Check the Word document",
      "Inspect the heading hierarchy, fraction and matrix equations, image captions, table cells and the bibliography in Word. Word page breaks and numbering may differ from the PDF; a structural conversion is not a TeX rendering engine.",
      "What will not convert exactly?",
      "Custom class packages, TikZ/PGF drawings, manual layout commands and unusual macros may not translate. Export drawings as local PNG or SVG beforehand. Bibliography conversion needs the source bibliography and supported citation commands."
    ],
    [
      "Extract images from Word",
      "Download original image files embedded in DOCX, individually or in a ZIP. Keep their original formats and bytes without uploading the document.",
      "Extract the stored pictures rather than copying a screenshot of the document.",
      "Choose a DOCX",
      "Select one or several Word documents. Each document is inspected for its word/media files. Header and footer pictures can be included; identical images may be stored once.",
      "Download the originals",
      "Review each filename, format and size. Download individual files or one ZIP for the entire selection. The packed images retain their original bytes; a browser preview is not a conversion.",
      "What is not an image file?",
      "Charts, shapes, WordArt and external image links may not exist as stored picture files. WMF and EMF are downloadable but may not preview in the browser. Old .doc files must be saved as DOCX first."
    ],
    [
      "Word to RAG knowledge base",
      "Turn DOCX documents into organized Markdown chunks and JSONL with heading paths and source filenames, locally in the browser.",
      "Prepare meeting notes, manuals and policies as traceable knowledge-base chunks, rather than splitting text in the middle of a table.",
      "Prepare documents",
      "Add DOCX files and choose a target chunk length. The converter reads Word headings, paragraphs, lists and tables as Markdown. Chunks retain the source filename and heading path.",
      "Check before indexing",
      "Review the generated Markdown or JSONL. Keep rows and their table headers together and use the heading path to identify the surrounding context. Download a ZIP or JSONL and import it into your own retrieval system.",
      "What should I expect?",
      "The length target is soft: a single long table, list or code block stays intact. This tool does not generate embeddings, upload files or claim page numbers. Inspect diagrams, footnotes and unusual formatting separately."
    ]
  ],
  "zh": [
    [
      "LaTeX 转 Word",
      "将 .tex 转成可编辑 DOCX，保留原生 Word 公式、表格和本地图片，可选论文样式或参考文档，全程在浏览器内完成。",
      "不用安装 TeX，就能把 LaTeX 论文转换为 Word 文档。Pandoc 能识别的数学公式会写为可编辑的 Office Math 公式。",
      "转换论文",
      "选择主 .tex 文件或直接粘贴源码。如果文中引用了插图、子章节和参考文献，将相关文件按原相对路径一并添加。选择学术论文样式或自定义 Word 参考模板，再转换下载。",
      "在 Word 中核对",
      "检查标题层级、分式、矩阵、图片题注、表格和文献。Word 分页和编号与原 PDF 可能不同；这不是完整的 TeX 排版引擎。",
      "哪些内容不能原样转换？",
      "自定义文档类、TikZ/PGF 绘图、手工排版命令和特殊宏可能不兼容。可先将绘图输出为本地 PNG 或 SVG。参考文献需要原文献数据库和受支持的引用命令。"
    ],
    [
      "提取 Word 图片",
      "从 DOCX 中提取原始图片，单独下载或打包 ZIP，不重编码、不上传文档。",
      "直接提取文件中保存的图片，而不是截取 Word 页面。",
      "选择 DOCX",
      "添加一个或多个 Word 文档。工具读取各文档的 word/media 文件，页眉和页脚图片也可能包含在内；同一张图片可能只存了一份。",
      "下载原图",
      "查看每张图片的名称、格式与大小，单独下载或将全部文件打包。保留图片原始字节，预览并非重新转换。",
      "哪些内容不是原图？",
      "图表、形状、艺术字、外链图片未必以图片文件形式存储。WMF、EMF 可以下载但浏览器未必预览。旧 .doc 文件须先保存为 DOCX。"
    ],
    [
      "Word 转 AI 知识库",
      "将 DOCX 转为带标题路径和来源文件名的 Markdown 分块与 JSONL，全程在本地浏览器中处理。",
      "把会议记录、制度和手册整理为有出处的知识库文本块，避免把一张表格从中间切开。",
      "准备文档",
      "添加 DOCX，设置目标分块长度。工具将标题、段落、列表和表格转换为 Markdown，保留文件名及标题层级。",
      "导入前核对",
      "查看 Markdown 或 JSONL 文件，检查表头与表格内容是否一起保留，通过标题路径确认上下文。下载 ZIP 或 JSONL，再导入自己的检索系统。",
      "有哪些处理边界？",
      "长度目标并非硬限制，长表格、列表和代码块会整体保留。不生成向量、不上传文件，也不会编造页码。图示、脚注和复杂排版需另行检查。"
    ]
  ],
  "de": [
    [
      "LaTeX in Word konvertieren",
      "Wandeln Sie .tex in bearbeitbares DOCX mit Word-Formeln, Tabellen und lokalen Bildern um. Mit Referenz-DOCX oder wissenschaftlichem Stil, lokal im Browser.",
      "Erstellen Sie eine Word-Fassung Ihres Manuskripts ohne TeX-Installation. Erkannte Formeln schreibt Pandoc als bearbeitbare Office-Math-Formeln.",
      "Manuskript konvertieren",
      "Wählen Sie die zentrale .tex-Datei oder fügen Sie Quelltext ein. Ergänzen Sie Bilder, Kapitel und Bibliografie mit ihren relativen Pfaden. Wählen Sie eine wissenschaftliche oder eigene DOCX-Vorlage.",
      "In Word prüfen",
      "Kontrollieren Sie Überschriften, Brüche und Matrizen, Bildunterschriften, Tabellen und Literaturangaben. Seitenumbrüche und Nummerierungen können vom LaTeX-PDF abweichen.",
      "Grenzen der Konvertierung",
      "Eigene Dokumentklassen, TikZ/PGF, manuelle Satzbefehle und spezielle Makros können fehlen. Exportieren Sie Zeichnungen vorher als PNG oder SVG. Literaturangaben brauchen die Quelldatei und unterstützte Zitierbefehle."
    ],
    [
      "Bilder aus Word extrahieren",
      "Laden Sie eingebettete Bilddateien aus DOCX unverändert einzeln oder als ZIP herunter. Alles bleibt im Browser.",
      "Extrahieren Sie die gespeicherten Bilddateien statt eines Bildschirmfotos der Word-Seite.",
      "DOCX wählen",
      "Wählen Sie eine oder mehrere Word-Dateien. Das Werkzeug liest word/media, einschließlich möglicher Bilder in Kopf- und Fußzeilen. Mehrfach verwendete Bilder können nur einmal gespeichert sein.",
      "Originale herunterladen",
      "Prüfen Sie Name, Dateityp und Größe. Laden Sie jedes Bild oder ein ZIP herunter; die ursprünglichen Bytes bleiben erhalten.",
      "Was fehlt?",
      "Diagramme, Formen, WordArt und externe Bildverweise sind nicht unbedingt Bilddateien. WMF und EMF sind herunterladbar, aber nicht immer darstellbar. Speichern Sie alte .doc-Dateien zuerst als DOCX."
    ],
    [
      "Word für eine RAG-Wissensbasis",
      "Erstellen Sie aus DOCX Markdown-Abschnitte und JSONL mit Überschriftenpfad und Quelldatei, lokal im Browser.",
      "Bereiten Sie Handbücher, Regeln und Besprechungsnotizen als nachvollziehbare Textabschnitte vor, ohne Tabellen mitten in der Zeile zu trennen.",
      "Dokumente vorbereiten",
      "Fügen Sie DOCX hinzu und wählen Sie die Ziellänge. Überschriften, Absätze, Listen und Tabellen werden als Markdown gelesen; Quelldatei und Überschriftenpfad bleiben erhalten.",
      "Vor dem Indexieren prüfen",
      "Prüfen Sie Markdown oder JSONL, besonders Tabellenkopf und Zeilen. Laden Sie ZIP oder JSONL für Ihr eigenes Suchsystem herunter.",
      "Grenzen",
      "Die Länge ist ein Richtwert: lange Tabellen, Listen und Codeblöcke bleiben zusammen. Keine Vektorerzeugung, kein Upload und keine erfundenen Seitenzahlen. Prüfen Sie Grafiken und Fußnoten gesondert."
    ]
  ],
  "es": [
    [
      "Convertir LaTeX a Word",
      "Convierte .tex a DOCX editable con ecuaciones de Word, tablas e imágenes locales. Plantilla académica o DOCX de referencia, en el navegador.",
      "Obtén una versión Word de tu manuscrito sin instalar TeX. Pandoc escribe las fórmulas reconocidas como ecuaciones editables de Office Math.",
      "Convertir el manuscrito",
      "Selecciona el .tex principal o pega su código. Añade figuras, capítulos y bibliografía manteniendo sus rutas relativas. Elige un estilo académico o tu propio DOCX de referencia.",
      "Revisar el resultado en Word",
      "Comprueba títulos, fracciones, matrices, pies de figura, tablas y referencias. Los saltos de página y la numeración pueden diferir del PDF de LaTeX.",
      "Qué no se reproduce exactamente",
      "Las clases personalizadas, TikZ/PGF, los comandos de maquetación y algunas macros pueden perderse. Exporta dibujos a PNG o SVG. La bibliografía requiere su archivo fuente y comandos de cita compatibles."
    ],
    [
      "Extraer imágenes de Word",
      "Descarga las imágenes originales de DOCX, por separado o en ZIP, sin recodificar ni subir el documento.",
      "Recupera las imágenes guardadas en Word en vez de hacer una captura de pantalla.",
      "Seleccionar DOCX",
      "Añade uno o varios documentos. Se inspeccionan los archivos word/media, incluidas posibles imágenes de encabezado y pie. Una imagen repetida puede estar almacenada solo una vez.",
      "Descargar originales",
      "Consulta nombre, formato y tamaño. Descarga archivos por separado o un ZIP; los bytes originales se conservan.",
      "Qué no aparece como imagen",
      "Gráficos, formas, WordArt y enlaces externos no siempre se guardan como imágenes. WMF y EMF pueden descargarse aunque el navegador no los muestre. Guarda primero los .doc antiguos como DOCX."
    ],
    [
      "Word para una base de conocimiento RAG",
      "Convierte DOCX en bloques Markdown y JSONL con ruta de títulos y archivo de origen. Procesamiento local en el navegador.",
      "Prepara manuales, actas y políticas como fragmentos con origen reconocible, sin cortar las tablas a la mitad.",
      "Preparar documentos",
      "Añade DOCX y selecciona una longitud orientativa. Se convierten títulos, párrafos, listas y tablas a Markdown; se conserva la ruta de títulos y el nombre del documento.",
      "Revisar antes de indexar",
      "Comprueba Markdown o JSONL y que cada tabla mantiene sus encabezados. Descarga ZIP o JSONL para importarlo en tu propio sistema de recuperación.",
      "Límites",
      "La longitud es orientativa: se mantienen las tablas, listas y bloques de código completos. No genera vectores, no sube archivos y no inventa números de página. Revisa diagramas y notas por separado."
    ]
  ],
  "ja": [
    [
      "LaTeX を Word に変換",
      "tex から編集可能な DOCX へ。Word の数式、表、ローカル画像に対応し、論文スタイルや参照 DOCX を指定できます。ブラウザー内で処理。",
      "TeX をインストールせずに原稿を Word 化できます。Pandoc が認識した数式は Office Math の編集可能な数式になります。",
      "原稿を変換",
      "メインの .tex を選択するか、ソースを貼り付けます。図、章ファイル、文献データは相対パスを保って追加します。論文スタイルまたは参照 DOCX を選択して変換します。",
      "Word で確認",
      "見出し階層、分数、行列、図のキャプション、表、参考文献を確認してください。元の PDF と改ページや採番が異なることがあります。",
      "変換の限界",
      "独自の文書クラス、TikZ/PGF、組版命令、特殊マクロは再現できない場合があります。図は事前に PNG/SVG 化してください。参考文献には元ファイルと対応する引用命令が必要です。"
    ],
    [
      "Word から画像を抽出",
      "DOCX 内の画像を元のまま個別または ZIP ダウンロード。再圧縮やアップロードは不要です。",
      "Word ページのスクリーンショットではなく、保存済みの画像ファイルを取り出します。",
      "DOCX を選択",
      "Word ファイルを追加すると word/media を調べます。ヘッダー・フッターの図も含まれる場合があります。同じ画像が一つだけ保存されていることもあります。",
      "元画像を保存",
      "名前、形式、容量を確認し、個別または ZIP で保存します。元のバイト列は変更しません。",
      "画像ファイルにならない要素",
      "グラフ、図形、WordArt、外部参照画像は抽出できない場合があります。WMF/EMF は保存できますが表示できないことがあります。古い .doc は先に DOCX に保存してください。"
    ],
    [
      "Word を RAG 知識ベース向けに変換",
      "DOCX を見出しパスと出典ファイル名付きの Markdown チャンク・JSONL に変換。ブラウザー内で処理。",
      "マニュアル、議事録、規程を出典の確認できるテキスト断片に整理し、表の途中で分割しないようにします。",
      "文書を準備",
      "DOCX を追加して目標の長さを指定します。見出し、段落、リスト、表を Markdown 化し、出典名と見出しパスを保持します。",
      "登録前に確認",
      "Markdown と JSONL の表、列見出し、文脈を確認して、ZIP または JSONL を自分の検索システムへ取り込みます。",
      "制約",
      "長さは目安であり、長い表、リスト、コードブロックは一体で保持します。埋め込み生成やアップロードは行わず、ページ番号を推定しません。図と脚注は別途確認してください。"
    ]
  ],
  "fr": [
    [
      "Convertir LaTeX en Word",
      "Convertissez .tex en DOCX modifiable, avec équations Word, tableaux et images locales. Modèle universitaire ou DOCX de référence, dans le navigateur.",
      "Obtenez une version Word de votre manuscrit sans installer TeX. Pandoc produit des équations Office Math modifiables pour les formules reconnues.",
      "Convertir le manuscrit",
      "Sélectionnez le .tex principal ou collez le code. Ajoutez figures, chapitres et bibliographie en conservant les chemins relatifs. Choisissez un style universitaire ou votre propre DOCX de référence.",
      "Contrôler dans Word",
      "Vérifiez titres, fractions, matrices, légendes, tableaux et bibliographie. Les sauts de page et la numérotation peuvent différer du PDF de LaTeX.",
      "Limites de la conversion",
      "Classes personnalisées, TikZ/PGF, commandes de mise en page et certaines macros peuvent ne pas être reproduits. Exportez les figures en PNG/SVG. La bibliographie nécessite son fichier source et des commandes compatibles."
    ],
    [
      "Extraire les images d’un document Word",
      "Téléchargez les images originales des DOCX, individuellement ou en ZIP, sans réencodage ni envoi du document.",
      "Récupérez les fichiers stockés dans Word plutôt qu'une capture de la page.",
      "Choisir les DOCX",
      "Ajoutez un ou plusieurs documents. L'outil examine word/media, qui peut inclure des images d'en-tête et de pied de page. Une image répétée peut être stockée une seule fois.",
      "Télécharger les originaux",
      "Vérifiez le nom, le format et la taille. Téléchargez une image ou un ZIP; les octets d’origine sont conservés.",
      "Ce qui n’est pas une image stockée",
      "Graphiques, formes, WordArt et liens externes ne correspondent pas toujours à un fichier image. WMF et EMF sont téléchargeables mais pas toujours affichables. Enregistrez d'abord les anciens .doc en DOCX."
    ],
    [
      "Word vers une base de connaissances RAG",
      "Transformez vos DOCX en fragments Markdown et JSONL avec chemin des titres et nom du fichier source. Traitement dans le navigateur.",
      "Préparez des manuels, comptes rendus et procédures sous forme de fragments traçables, sans sectionner les tableaux en cours de route.",
      "Préparer les documents",
      "Ajoutez des DOCX et choisissez la taille cible. Les titres, paragraphes, listes et tableaux sont convertis en Markdown; le chemin et la source restent disponibles.",
      "Vérifier avant indexation",
      "Contrôlez les fichiers Markdown ou JSONL, notamment les en-têtes de tableaux. Téléchargez le ZIP ou le JSONL pour votre propre système de recherche.",
      "Limites",
      "La taille cible est indicative : les tableaux, listes et blocs de code longs restent entiers. Aucun calcul d'embeddings, aucun transfert ni numéro de page inventé. Vérifiez les schémas et les notes séparément."
    ]
  ]
};
export function wordLanding(locale: Locale, slug: WordLandingSlug){ const [title,description,intro,h1,p1,h2,p2,h3,p3]=content[locale][WORD_LANDING_SLUGS.indexOf(slug)];return {title,description,intro,sections:[{title:h1,text:p1},{title:h2,text:p2},{title:h3,text:p3}]}; }

export const markdownLandingHero:Record<Locale,{title:string;subtitle:string}>={
  "en": {
    "title": "Markdown to Word (DOCX)",
    "subtitle": "Convert Markdown to Word, HTML, LaTeX, ODT or RST. Add local images, choose a Word style or reference DOCX, and preview the actual output."
  },
  "zh": {
    "title": "Markdown 转 Word（DOCX）",
    "subtitle": "将 Markdown 转为 Word、HTML、LaTeX、ODT 或 RST。添加本地图片，选择 Word 样式或参考模板，预览实际输出。"
  },
  "de": {
    "title": "Markdown in Word (DOCX)",
    "subtitle": "Konvertieren Sie Markdown zu Word, HTML, LaTeX, ODT oder RST. Fügen Sie lokale Bilder hinzu und wählen Sie eine Word-Formatvorlage."
  },
  "es": {
    "title": "Convertir Markdown a Word (DOCX)",
    "subtitle": "Convierte Markdown a Word, HTML, LaTeX, ODT o RST. Añade imágenes locales, elige un DOCX de referencia y revisa el resultado."
  },
  "ja": {
    "title": "Markdown を Word (DOCX) に変換",
    "subtitle": "Markdown を Word、HTML、LaTeX、ODT、RST に変換。ローカル画像や参照 DOCX を追加して出力を確認できます。"
  },
  "fr": {
    "title": "Convertir Markdown en Word (DOCX)",
    "subtitle": "Convertissez Markdown en Word, HTML, LaTeX, ODT ou RST. Ajoutez des images locales, choisissez un DOCX de référence et vérifiez le résultat."
  }
};

export const editorDescription:Record<Locale,string>={
  "en": "Open DOCX locally, edit ordinary text, find and replace, choose accept or reject for tracked changes, and export a reconstructed DOCX. Unmodified recognized equations are preserved as native math; the preview shows linear text.",
  "zh": "在本地打开 DOCX，编辑正文、查找替换，选择接受或拒绝修订，并导出重建的 DOCX。可识别的未修改公式保留为原生数学公式，编辑器显示线性文本。",
  "de": "Öffnen Sie DOCX lokal, bearbeiten und ersetzen Sie Text, nehmen Sie Änderungen an oder lehnen Sie sie ab. Erkannte unveränderte Gleichungen bleiben native Word-Formeln; der Editor zeigt linearen Text.",
  "es": "Abre DOCX localmente, edita y reemplaza texto, selecciona aceptar o rechazar cambios y exporta un DOCX reconstruido. Las ecuaciones reconocidas que no cambies conservan Office Math; el editor muestra texto lineal.",
  "ja": "DOCX をローカルで開いて本文の置換、変更の承諾・拒否、再構築した文書の保存を行えます。変更していない対応数式は Word 数式として保持され、編集画面では線形テキスト表示になります。",
  "fr": "Ouvrez DOCX localement, modifiez ou remplacez le texte, acceptez ou refusez les modifications, puis exportez un DOCX reconstruit. Les équations reconnues et inchangées restent des formules Word ; l'éditeur les affiche en texte linéaire."
};
