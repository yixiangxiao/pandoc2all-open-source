// 文章：PDF 回转 DOCX / HTML——双引擎串联的往返之旅（6 语言）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "pdf-to-docx-html-roundtrip",
  datePublished: "2026-10-16",
  dateModified: "2027-01-01",
  ctaPath: "/pdf-to-docx/",
  en: {
    linkTitle: "PDF to DOCX / HTML",
    metaTitle: "PDF to DOCX or HTML: How the Two-Engine Round Trip Works",
    metaDescription:
      "PDF is a one-way street — until you chain a text-layer extractor to a document writer. How local PDF to DOCX and HTML conversion works, and what survives.",
    h1: "PDF to DOCX or HTML: how the two-engine round trip works",
    intro: [
      "PDF is where documents go to be finished. It freezes layout, fonts, and pagination into something that prints identically everywhere — which is exactly what makes it a dead end when you need to edit the content again, republish it on the web, or pull it into another workflow.",
      "Getting back out of a PDF means a round trip through two specialized engines: one that reads the text layer and reconstructs structure, and one that writes a real DOCX or HTML file. This article explains how that chain works on this site, what survives the journey, and how to choose between the two targets.",
    ],
    sections: [
      {
        h2: "PDF is a destination, not a source",
        body: [
          "The PDF format was designed to make a page look the same on every screen and printer. To do that, it stores glyphs with exact coordinates: this character, this font, this position on the page. What it does not store is what the text means — there are no paragraph objects, no heading styles, no list structures, only marks at positions.",
          "That design is why copying text out of a PDF so often produces garbled line breaks and lost formatting. The reading software has to guess where paragraphs begin and end from whitespace and geometry. Converting a PDF back to an editable format is that same guessing game, played carefully and at scale.",
        ],
      },
      {
        h2: "Why one engine can't make the trip alone",
        body: [
          "Reading a text layer and writing a Word document are different crafts. The first is geometry: sorting positioned glyphs into lines, merging lines into paragraphs, detecting headings from font sizes, and separating real content from running headers and page numbers. The second is a serialization problem: emitting valid OOXML with proper styles, or clean HTML with the right element hierarchy.",
          "Chaining two engines that each do one job well beats asking one engine to do both. On this site the first engine is a dedicated PDF text-layer extractor and the second is Pandoc — the reference document converter — running as WebAssembly in your browser. Between them sits an intermediate both sides understand: Markdown.",
        ],
      },
      {
        h2: "The chain: extract, structure, write",
        body: [
          "Stage one: the extractor walks every page's text layer, orders the glyphs into reading sequence, and rebuilds logical structure — headings from font weight and size, paragraphs from spacing, lists from their markers. The output is Markdown: a faithful structural skeleton of the original document.",
          "Stage two: Pandoc takes that Markdown and writes the target format. Ask for DOCX and you get a real .docx — styles, headings, lists, and tables as native Word constructs that open in Word, LibreOffice, or Google Docs. Ask for HTML and you get a clean standalone page ready to paste into a CMS. Both stages run locally, so the file never leaves your machine.",
        ],
      },
      {
        h2: "What survives the round trip",
        body: [
          "Structure survives well. Heading levels, paragraphs, bulleted and numbered lists, bold and italic emphasis, and hyperlinks all map cleanly from a text layer through Markdown into DOCX or HTML. For text-centric documents — reports, contracts, manuals, letters — the output is genuinely editable, not a facsimile you have to retype.",
          "Presentation does not survive, by design. Exact fonts, precise spacing, multi-column layouts, and floating text boxes are PDF's rendering decisions, not content, and the chain deliberately discards them. Tables sit in between: simple grids come through as tables, but complex merged-cell layouts degrade into pieces that need manual repair. The right expectation is a well-structured draft, not a pixel-perfect reconstruction.",
        ],
      },
      {
        h2: "DOCX or HTML: choosing the target",
        body: [
          "Choose DOCX when a person will edit the result. Contracts that need redlining, reports awaiting comments, templates being repurposed — anywhere the next step happens in Word or a compatible editor. The native styles mean tracked changes, comments, and restyling all work as expected.",
          "Choose HTML when the content is heading back to the web. Migrating old PDF documentation into a help center, republishing a brochure as a landing page, feeding content into a static site generator — HTML skips the word processor entirely and produces markup you can inspect. The two targets share the same extraction stage, so when in doubt, produce both; they cost you nothing extra.",
        ],
      },
      {
        h2: "Scanned PDFs need OCR first",
        body: [
          "The whole chain depends on a text layer. A scanned PDF — photographs of pages in a PDF wrapper — has none, and no extractor can read what is not there. The two-second test: try selecting a sentence in your PDF reader. If you cannot highlight words, you are holding a scan.",
          "The fix is to add a recognition stage in front: run the file through OCR first — this site's image-to-Markdown tool does it locally — and feed the recognized text into the conversion chain. Recognition errors become the new weak link, so proofread names and numbers in the output with extra care.",
        ],
      },
      {
        h2: "Trust, but spot-check",
        body: [
          "Every PDF-to-editable conversion is a reconstruction, and reconstructions deserve review. Check the heading hierarchy first — a missed font-size cue can demote a chapter title to body text. Then the tables, then any numbers that matter, then the first and last lines of each section where headers and footers like to leak in.",
          "That five-minute pass is not a defect in the workflow; it is the workflow. The chain turns an untouchable PDF into a draft you can actually work with, and a draft that has been verified is worth far more than an original you cannot edit at all.",
        ],
      },
    ],
    cta: "Convert PDF to DOCX",
  },
  zh: {
    linkTitle: "PDF 转 DOCX / HTML",
    metaTitle: "PDF 转 DOCX 或 HTML：双引擎串联的往返之旅",
    metaDescription:
      "PDF 是条单行道——直到你把文本层提取器和文档写出器串联起来。本地 PDF 转 DOCX / HTML 是怎么工作的，以及什么能在这趟旅程中存活。文章拆解文本层提取、结构重建与格式写出的每一步，并说明表格、图片和阅读顺序在往返转换中的表现，附验证清单。",
    h1: "PDF 转 DOCX 或 HTML：双引擎串联的往返是怎么工作的",
    intro: [
      "PDF 是文档的终点。它把版式、字体、分页冻结成在任何地方打印都一致的东西——这正是它的价值，也正是当你需要重新编辑内容、发布到网页、或拉进其他工作流时它成为死胡同的原因。",
      "从 PDF 里走出来，需要两个各司其职的引擎串成一条往返管线：一个读文本层、重建结构，一个写出真正的 DOCX 或 HTML 文件。这篇文章讲清楚这条链在本站怎么工作、什么能在旅程中存活，以及如何在两个目标格式之间选择。",
    ],
    sections: [
      {
        h2: "PDF 是目的地，不是出发地",
        body: [
          "PDF 格式的设计目标是让页面在每个屏幕和每台打印机上看起来一样。为此它存储的是带精确坐标的字形：这个字符、这个字体、页面上的这个位置。它不存储文本的含义——没有段落对象、没有标题样式、没有列表结构，只有位置上的一堆痕迹。",
          "这个设计正是从 PDF 复制文本常常得到错乱换行和丢失格式的原因。阅读软件只能靠空白和几何位置猜段落从哪开始、到哪结束。把 PDF 转回可编辑格式，就是同一个猜测游戏——只是玩得更仔细、规模更大。",
        ],
      },
      {
        h2: "为什么单个引擎走不完这趟旅程",
        body: [
          "读文本层和写 Word 文档是两门不同的手艺。前者是几何学：把带坐标的字形排序成行、把行合并成段落、按字号识别标题、把正文与页眉页脚和页码分开。后者是序列化问题：产出带正确样式的合法 OOXML，或元素层级正确的干净 HTML。",
          "把两个各自做好一件事的引擎串联起来，胜过要求一个引擎两件事都做。本站的第一个引擎是专门的 PDF 文本层提取器，第二个是作为 WebAssembly 在浏览器里运行的 Pandoc——文档转换的参考实现。两者之间坐着一个双方都懂的中间格式：Markdown。",
        ],
      },
      {
        h2: "这条链：提取、结构化、写出",
        body: [
          "第一阶段：提取器走遍每一页的文本层，把字形排成阅读顺序，重建逻辑结构——按字重和字号认出标题、按间距认出段落、按标记认出列表。产出是 Markdown：原始文档忠实的结构骨架。",
          "第二阶段：Pandoc 接过这份 Markdown，写出目标格式。要 DOCX，得到的是真正的 .docx——样式、标题、列表、表格都是 Word 原生构件，能在 Word、LibreOffice 或 Google Docs 里打开。要 HTML，得到的是可以直接贴进 CMS 的干净独立页面。两个阶段都在本地运行，文件从不离开你的机器。",
        ],
      },
      {
        h2: "什么能在往返中存活",
        body: [
          "结构存活得很好。标题层级、段落、无序和有序列表、加粗和斜体、超链接，都能干净地从文本层经 Markdown 映射进 DOCX 或 HTML。对以文本为中心的文档——报告、合同、手册、信函——产出是真正可编辑的，而不是你得重新打字的摹本。",
          "外观按设计不存活。精确的字体、精确的间距、多栏版式、浮动文本框，都是 PDF 的渲染决策而不是内容，这条链刻意把它们丢弃。表格介于两者之间：简单的网格能作为表格通过，复杂的合并单元格版式会退化成需要手工修复的碎片。正确的预期是一份结构良好的草稿，而不是像素级完美的重建。",
        ],
      },
      {
        h2: "DOCX 还是 HTML：选择目标",
        body: [
          "当结果要由人来编辑时，选 DOCX。需要修订的合同、等待批注的报告、被改作他用的模板——下一步发生在 Word 或兼容编辑器里的任何场景。原生样式意味着修订跟踪、评论和重新排版都如常工作。",
          "当内容要回到网页时，选 HTML。把旧的 PDF 文档迁移进帮助中心、把宣传册重新发布成着陆页、把内容喂给静态站点生成器——HTML 完全绕过文字处理软件，产出可以直接检查的标记。两个目标共享同一个提取阶段，所以拿不准时两个都出；不额外花你任何成本。",
        ],
      },
      {
        h2: "扫描版 PDF 需要先过 OCR",
        body: [
          "整条链依赖文本层。扫描版 PDF——包在 PDF 壳里的页面照片——没有文本层，任何提取器都读不出不存在的东西。两秒钟的测试：在 PDF 阅读器里试着选中一句话。如果高亮不了文字，你手里就是扫描件。",
          "解法是在前面加一级识别：先让文件过一遍 OCR——本站的图片转 Markdown 工具就在本地完成——再把识别出的文本喂进转换链。识别错误成了新的薄弱环节，所以对输出里的姓名和数字要格外仔细地校对。",
        ],
      },
      {
        h2: "信任，但要抽查",
        body: [
          "每一次 PDF 转可编辑格式的转换都是一次重建，而重建值得复核。先查标题层级——一个漏掉的字号线索能把章节标题降格成正文。然后查表格，再查要紧的数字，最后查每一节的首尾行——页眉页脚最喜欢从那里混进来。",
          "这五分钟不是工作流的缺陷，它就是工作流本身。这条链把一份碰不得的 PDF 变成一份真正能用的草稿，而一份经过核验的草稿，远比一份根本编辑不了的“原件”值钱。",
        ],
      },
    ],
    cta: "把 PDF 转成 DOCX",
  },
  de: {
    linkTitle: "PDF zu DOCX / HTML",
    metaTitle: "PDF zu DOCX oder HTML: der Rundtrip mit zwei Engines",
    metaDescription:
      "PDF ist eine Einbahnstraße — bis Textebenen-Extraktor und Dokument-Writer verkettet werden. Wie lokale PDF-zu-DOCX- und PDF-zu-HTML-Konvertierung funktioniert.",
    h1: "PDF zu DOCX oder HTML: So funktioniert der Rundtrip mit zwei Engines",
    intro: [
      "PDF ist der Ort, an dem Dokumente fertig werden. Es friert Layout, Schriften und Paginierung zu etwas ein, das überall identisch druckt — genau das macht es zur Sackgasse, wenn man den Inhalt wieder bearbeiten, im Web neu veröffentlichen oder in einen anderen Workflow übernehmen muss.",
      "Der Weg zurück aus einer PDF führt über zwei spezialisierte Engines: eine, die die Textebene liest und Struktur rekonstruiert, und eine, die eine echte DOCX- oder HTML-Datei schreibt. Dieser Artikel erklärt, wie diese Kette auf dieser Website funktioniert, was die Reise übersteht und wie man zwischen den beiden Zielen wählt.",
    ],
    sections: [
      {
        h2: "PDF ist ein Ziel, keine Quelle",
        body: [
          "Das PDF-Format wurde entworfen, damit eine Seite auf jedem Bildschirm und Drucker gleich aussieht. Dafür speichert es Glyphen mit exakten Koordinaten: dieses Zeichen, diese Schrift, diese Position auf der Seite. Was es nicht speichert, ist die Bedeutung des Textes — es gibt keine Absatzobjekte, keine Überschriftenstile, keine Listenstrukturen, nur Markierungen an Positionen.",
          "Dieses Design ist der Grund, warum das Kopieren von Text aus einer PDF so oft verstümmelte Zeilenumbrüche und verlorene Formatierung liefert. Die Lesesoftware muss aus Leerräumen und Geometrie raten, wo Absätze beginnen und enden. Eine PDF zurück in ein bearbeitbares Format zu konvertieren ist dasselbe Ratespiel — sorgfältig und im großen Maßstab gespielt.",
        ],
      },
      {
        h2: "Warum eine Engine den Weg nicht allein schafft",
        body: [
          "Eine Textebene zu lesen und ein Word-Dokument zu schreiben sind verschiedene Handwerke. Das erste ist Geometrie: positionierte Glyphen zu Zeilen sortieren, Zeilen zu Absätzen verschmelzen, Überschriften an Schriftgrößen erkennen und echten Inhalt von Kopfzeilen und Seitenzahlen trennen. Das zweite ist ein Serialisierungsproblem: valides OOXML mit sauberen Stilen emittieren oder sauberes HTML mit der richtigen Elementhierarchie.",
          "Zwei Engines zu verketten, die jeweils eine Aufgabe gut beherrschen, schlägt eine Engine, die beides können soll. Auf dieser Website ist die erste Engine ein spezialisierter PDF-Textebenen-Extraktor und die zweite Pandoc — der Referenz-Dokumentkonverter —, der als WebAssembly in Ihrem Browser läuft. Dazwischen sitzt ein Zwischenformat, das beide Seiten verstehen: Markdown.",
        ],
      },
      {
        h2: "Die Kette: extrahieren, strukturieren, schreiben",
        body: [
          "Stufe eins: Der Extraktor durchläuft die Textebene jeder Seite, ordnet die Glyphen in Lesereihenfolge und baut die logische Struktur wieder auf — Überschriften aus Schriftgewicht und -größe, Absätze aus Abständen, Listen aus ihren Markierungen. Die Ausgabe ist Markdown: ein getreues Strukturgerüst des Originaldokuments.",
          "Stufe zwei: Pandoc nimmt dieses Markdown und schreibt das Zielformat. Verlangen Sie DOCX, erhalten Sie eine echte .docx — Stile, Überschriften, Listen und Tabellen als native Word-Konstrukte, die in Word, LibreOffice oder Google Docs aufgehen. Verlangen Sie HTML, erhalten Sie eine saubere eigenständige Seite, bereit zum Einfügen in ein CMS. Beide Stufen laufen lokal — die Datei verlässt Ihren Rechner nie.",
        ],
      },
      {
        h2: "Was den Rundtrip übersteht",
        body: [
          "Struktur übersteht gut. Überschriftenebenen, Absätze, Aufzählungen und nummerierte Listen, Fett- und Kursivdruck sowie Hyperlinks bilden sich sauber von der Textebene über Markdown in DOCX oder HTML ab. Bei textzentrierten Dokumenten — Berichte, Verträge, Handbücher, Briefe — ist die Ausgabe wirklich bearbeitbar, kein Faksimile, das man abtippen muss.",
          "Das Erscheinungsbild übersteht absichtlich nicht. Exakte Schriften, präzise Abstände, mehrspaltige Layouts und frei schwebende Textboxen sind Renderentscheidungen der PDF, kein Inhalt, und die Kette verwirft sie bewusst. Tabellen liegen dazwischen: Einfache Raster kommen als Tabellen durch, aber komplexe Layouts mit verbundenen Zellen zerfallen in Stücke, die manuelle Reparatur brauchen. Die richtige Erwartung ist ein gut strukturierter Entwurf, keine pixelperfekte Rekonstruktion.",
        ],
      },
      {
        h2: "DOCX oder HTML: die Wahl des Ziels",
        body: [
          "Wählen Sie DOCX, wenn ein Mensch das Ergebnis bearbeiten wird. Verträge, die Redlining brauchen, Berichte, die auf Kommentare warten, Vorlagen, die umfunktioniert werden — überall dort, wo der nächste Schritt in Word oder einem kompatiblen Editor stattfindet. Die nativen Stile bedeuten, dass Änderungsverfolgung, Kommentare und Umformatieren wie erwartet funktionieren.",
          "Wählen Sie HTML, wenn der Inhalt zurück ins Web soll. Alte PDF-Dokumentation in ein Hilfecenter migrieren, eine Broschüre als Landingpage neu veröffentlichen, Inhalt in einen Static-Site-Generator speisen — HTML umgeht die Textverarbeitung ganz und liefert Markup, das Sie inspizieren können. Beide Ziele teilen dieselbe Extraktionsstufe; im Zweifel also beide erzeugen — es kostet Sie nichts extra.",
        ],
      },
      {
        h2: "Gescannte PDFs brauchen zuerst OCR",
        body: [
          "Die ganze Kette hängt von einer Textebene ab. Eine gescannte PDF — Seitenfotos im PDF-Mantel — hat keine, und kein Extraktor kann lesen, was nicht da ist. Der Zwei-Sekunden-Test: Versuchen Sie, einen Satz in Ihrem PDF-Reader zu markieren. Können Sie keine Wörter hervorheben, halten Sie einen Scan.",
          "Die Lösung ist eine vorgeschaltete Erkennungsstufe: Lassen Sie die Datei zuerst durch OCR laufen — das Bild-zu-Markdown-Werkzeug dieser Website erledigt das lokal — und speisen Sie den erkannten Text in die Konvertierungskette. Erkennungsfehler werden zum neuen schwachen Glied; lesen Sie Namen und Zahlen in der Ausgabe also mit besonderer Sorgfalt Korrektur.",
        ],
      },
      {
        h2: "Vertrauen, aber stichproben",
        body: [
          "Jede Konvertierung von PDF in ein bearbeitbares Format ist eine Rekonstruktion, und Rekonstruktionen verdienen Überprüfung. Prüfen Sie zuerst die Überschriftenhierarchie — ein übersehener Schriftgrößen-Hinweis kann einen Kapiteltitel zu Fließtext degradieren. Dann die Tabellen, dann alle wichtigen Zahlen, dann die ersten und letzten Zeilen jedes Abschnitts, wo sich Kopf- und Fußzeilen gern einschleichen.",
          "Diese fünf Minuten sind kein Mangel des Workflows; sie sind der Workflow. Die Kette verwandelt eine unantastbare PDF in einen Entwurf, mit dem Sie wirklich arbeiten können — und ein verifizierter Entwurf ist weit mehr wert als ein Original, das Sie gar nicht bearbeiten können.",
        ],
      },
    ],
    cta: "PDF in DOCX umwandeln",
  },
  es: {
    linkTitle: "PDF a DOCX / HTML",
    metaTitle: "PDF a DOCX o HTML: el viaje de ida y vuelta con dos motores",
    metaDescription:
      "El PDF es de sentido único — hasta encadenar un extractor de texto con un escritor de documentos. Cómo funciona la conversión local de PDF a DOCX y HTML.",
    h1: "PDF a DOCX o HTML: cómo funciona el viaje de ida y vuelta con dos motores",
    intro: [
      "El PDF es adonde van los documentos a terminarse. Congela diseño, fuentes y paginación en algo que se imprime idéntico en todas partes — que es exactamente lo que lo convierte en un callejón sin salida cuando necesitas editar el contenido de nuevo, republicarlo en la web o llevarlo a otro flujo de trabajo.",
      "Salir de un PDF exige un viaje de ida y vuelta a través de dos motores especializados: uno que lee la capa de texto y reconstruye la estructura, y otro que escribe un archivo DOCX o HTML de verdad. Este artículo explica cómo funciona esa cadena en este sitio, qué sobrevive al trayecto y cómo elegir entre los dos destinos.",
    ],
    sections: [
      {
        h2: "El PDF es un destino, no una fuente",
        body: [
          "El formato PDF fue diseñado para que una página se vea igual en cada pantalla e impresora. Para lograrlo, almacena glifos con coordenadas exactas: este carácter, esta fuente, esta posición en la página. Lo que no almacena es lo que el texto significa — no hay objetos de párrafo, ni estilos de encabezado, ni estructuras de lista, solo marcas en posiciones.",
          "Ese diseño es la razón de que copiar texto de un PDF produzca tan a menudo saltos de línea desordenados y formato perdido. El software lector tiene que adivinar dónde empiezan y terminan los párrafos a partir de espacios en blanco y geometría. Convertir un PDF de vuelta a un formato editable es ese mismo juego de adivinanzas, jugado con cuidado y a escala.",
        ],
      },
      {
        h2: "Por qué un solo motor no puede hacer el viaje",
        body: [
          "Leer una capa de texto y escribir un documento Word son oficios distintos. El primero es geometría: ordenar glifos posicionados en líneas, fusionar líneas en párrafos, detectar encabezados por tamaños de fuente y separar el contenido real de los encabezados de página y los números de página. El segundo es un problema de serialización: emitir OOXML válido con estilos correctos, o HTML limpio con la jerarquía de elementos adecuada.",
          "Encadenar dos motores que cada uno hace bien una cosa supera a pedir a un motor que haga ambas. En este sitio el primer motor es un extractor dedicado de la capa de texto del PDF y el segundo es Pandoc — el conversor de documentos de referencia — ejecutándose como WebAssembly en tu navegador. Entre ambos se sienta un intermediario que los dos entienden: Markdown.",
        ],
      },
      {
        h2: "La cadena: extraer, estructurar, escribir",
        body: [
          "Primera etapa: el extractor recorre la capa de texto de cada página, ordena los glifos en secuencia de lectura y reconstruye la estructura lógica — encabezados por grosor y tamaño de fuente, párrafos por espaciado, listas por sus marcadores. La salida es Markdown: un esqueleto estructural fiel del documento original.",
          "Segunda etapa: Pandoc toma ese Markdown y escribe el formato de destino. Pide DOCX y obtienes un .docx real — estilos, encabezados, listas y tablas como construcciones nativas de Word que se abren en Word, LibreOffice o Google Docs. Pide HTML y obtienes una página independiente y limpia, lista para pegar en un CMS. Ambas etapas se ejecutan en local, así que el archivo nunca abandona tu máquina.",
        ],
      },
      {
        h2: "Qué sobrevive al viaje de ida y vuelta",
        body: [
          "La estructura sobrevive bien. Los niveles de encabezado, los párrafos, las listas con viñetas y numeradas, la negrita y la cursiva y los hipervínculos se traducen limpiamente desde la capa de texto a través de Markdown hacia DOCX o HTML. En documentos centrados en texto — informes, contratos, manuales, cartas — la salida es genuinamente editable, no un facsímil que haya que reescribir.",
          "La presentación no sobrevive, por diseño. Las fuentes exactas, el espaciado preciso, los diseños a varias columnas y los cuadros de texto flotantes son decisiones de renderizado del PDF, no contenido, y la cadena los descarta deliberadamente. Las tablas quedan a medio camino: las cuadrículas simples pasan como tablas, pero los diseños complejos con celdas combinadas se degradan en piezas que necesitan reparación manual. La expectativa correcta es un borrador bien estructurado, no una reconstrucción perfecta al píxel.",
        ],
      },
      {
        h2: "DOCX o HTML: elegir el destino",
        body: [
          "Elige DOCX cuando una persona vaya a editar el resultado. Contratos que necesitan marcas de revisión, informes que esperan comentarios, plantillas que se reutilizan — en cualquier caso donde el siguiente paso ocurre en Word o un editor compatible. Los estilos nativos significan que el control de cambios, los comentarios y el reformateo funcionan como se espera.",
          "Elige HTML cuando el contenido vuelva a la web. Migrar documentación antigua en PDF a un centro de ayuda, republicar un folleto como página de destino, alimentar contenido a un generador de sitios estáticos — el HTML se salta el procesador de textos por completo y produce marcado que puedes inspeccionar. Los dos destinos comparten la misma etapa de extracción, así que en caso de duda, produce ambos; no te cuestan nada extra.",
        ],
      },
      {
        h2: "Los PDF escaneados necesitan OCR primero",
        body: [
          "Toda la cadena depende de una capa de texto. Un PDF escaneado — fotografías de páginas en una envoltura PDF — no la tiene, y ningún extractor puede leer lo que no está ahí. La prueba de dos segundos: intenta seleccionar una oración en tu lector de PDF. Si no puedes resaltar palabras, tienes un escaneado en las manos.",
          "La solución es añadir una etapa de reconocimiento al frente: pasa primero el archivo por OCR — la herramienta de imagen a Markdown de este sitio lo hace en local — y alimenta el texto reconocido a la cadena de conversión. Los errores de reconocimiento se convierten en el nuevo eslabón débil, así que corrige nombres y números en la salida con especial cuidado.",
        ],
      },
      {
        h2: "Confía, pero verifica por muestras",
        body: [
          "Toda conversión de PDF a formato editable es una reconstrucción, y las reconstrucciones merecen revisión. Comprueba primero la jerarquía de encabezados — una pista de tamaño de fuente perdida puede degradar un título de capítulo a texto de cuerpo. Luego las tablas, después cualquier número que importe, y por último las primeras y últimas líneas de cada sección, donde a los encabezados y pies de página les gusta colarse.",
          "Esos cinco minutos no son un defecto del flujo de trabajo; son el flujo de trabajo. La cadena convierte un PDF intocable en un borrador con el que realmente puedes trabajar, y un borrador verificado vale mucho más que un original que no puedes editar en absoluto.",
        ],
      },
    ],
    cta: "Convertir PDF a DOCX",
  },
  ja: {
    linkTitle: "PDF → DOCX / HTML",
    metaTitle: "PDF から DOCX / HTML へ：2 エンジン連携の往復の仕組み",
    metaDescription:
      "PDF は一方通行——テキストレイヤーの抽出器と文書ライターを連鎖させるまでは。ローカルで動く PDF→DOCX / HTML 変換の仕組みと、往復で生き残るものを解説します。テキスト抽出、構造の再構築、各形式への書き出しを順に解説し、往復変換で表や画像、読み順がどうなるかも確認します。",
    h1: "PDF から DOCX または HTML へ：2 エンジン連携の往復はどう機能するのか",
    intro: [
      "PDF は文書が完成しに行く場所です。レイアウト、フォント、ページ割りを凍結し、どこで印刷しても同一になるものにします。それこそが、内容を再編集したり、ウェブで再公開したり、別のワークフローに取り込んだりする必要が生じたとき、PDF が行き止まりになる理由です。",
      "PDF から引き返すには、2 つの専門エンジンによる往復が必要です。テキストレイヤーを読んで構造を再構成するエンジンと、本物の DOCX や HTML ファイルを書き出すエンジンです。この記事では、当サイトでその連鎖がどう機能するか、旅を生き残るものは何か、そして 2 つの出力先の選び方を説明します。",
    ],
    sections: [
      {
        h2: "PDF は目的地であって、出発地ではない",
        body: [
          "PDF フォーマットは、どの画面でもプリンターでもページが同じに見えるように設計されました。そのために、正確な座標を持つグリフを保存します。この文字、このフォント、ページ上のこの位置、という具合です。保存されないのはテキストの意味です。段落オブジェクトも、見出しスタイルも、リスト構造もなく、あるのは位置上の痕跡だけです。",
          "この設計こそ、PDF からテキストをコピーすると改行が乱れ、書式が失われがちな理由です。閲覧ソフトは空白と幾何学から、段落がどこで始まりどこで終わるかを推測しなければなりません。PDF を編集可能な形式に戻す変換は、同じ推測ゲームを、慎重に、大規模に行うものです。",
        ],
      },
      {
        h2: "なぜ 1 つのエンジンでは往復できないのか",
        body: [
          "テキストレイヤーを読むことと Word 文書を書くことは、別の職能です。前者は幾何学です。位置づけられたグリフを行に並べ、行を段落に融合し、フォントサイズから見出しを検出し、本文と実行中のヘッダーやページ番号を分離する。後者はシリアライズの問題です。適切なスタイルを持つ有効な OOXML、あるいは正しい要素階層のクリーンな HTML を出力する。",
          "それぞれ 1 つの仕事をうまくこなす 2 つのエンジンを連鎖させるほうが、1 つのエンジンに両方を求めるより優れています。当サイトでは、最初のエンジンは専用の PDF テキストレイヤー抽出器、2 番目は文書変換のリファレンスである Pandoc で、ブラウザー内で WebAssembly として動作します。両者の間には、双方が理解する中間形式——Markdown——が座っています。",
        ],
      },
      {
        h2: "連鎖：抽出、構造化、書き出し",
        body: [
          "第 1 段階：抽出器はすべてのページのテキストレイヤーをたどり、グリフを読み順に並べ、論理構造を再構築します。フォントの太さとサイズから見出しを、間隔から段落を、マーカーからリストを。出力は Markdown です。元文書の忠実な構造骨格です。",
          "第 2 段階：Pandoc がその Markdown を受け取り、目的のフォーマットを書き出します。DOCX を求めれば、本物の .docx が得られます。スタイル、見出し、リスト、表が Word ネイティブの構築物として、Word、LibreOffice、Google Docs で開けます。HTML を求めれば、CMS に貼り付けられるクリーンな独立ページが得られます。両段階ともローカルで実行され、ファイルがマシンから出ることはありません。",
        ],
      },
      {
        h2: "往復で生き残るもの",
        body: [
          "構造はよく生き残ります。見出しレベル、段落、箇条書きと番号付きリスト、太字と斜体、ハイパーリンクは、テキストレイヤーから Markdown を経て DOCX や HTML へとクリーンに対応づきます。テキスト中心の文書——レポート、契約書、マニュアル、手紙——では、出力は本当に編集可能であり、打ち直さなければならないファクシミリではありません。",
          "見た目は設計上、生き残りません。正確なフォント、精密な間隔、多段組レイアウト、浮動テキストボックスは、PDF のレンダリング上の決定であって内容ではなく、連鎖は意図的にそれらを捨てます。表は中間に位置します。単純なグリッドは表として通りますが、複雑なセル結合のレイアウトは、手作業の修復が必要な断片に劣化します。正しい期待値は、構造の整った下書きであって、ピクセルパーフェクトな再構築ではありません。",
        ],
      },
      {
        h2: "DOCX か HTML か：出力先の選択",
        body: [
          "人が結果を編集するなら DOCX を選びましょう。赤字修正が必要な契約書、コメント待ちのレポート、転用されるテンプレート——次のステップが Word や互換エディターで起こるあらゆる場面で。ネイティブのスタイルにより、変更履歴、コメント、再スタイル設定が期待どおりに機能します。",
          "内容がウェブに戻るなら HTML を選びましょう。古い PDF ドキュメントをヘルプセンターに移行する、パンフレットをランディングページとして再公開する、静的サイトジェネレーターにコンテンツを供給する——HTML はワープロを完全に迂回し、検査可能なマークアップを生成します。2 つの出力先は同じ抽出段階を共有するので、迷ったら両方を出力しましょう。追加のコストはかかりません。",
        ],
      },
      {
        h2: "スキャン PDF には先に OCR が必要",
        body: [
          "連鎖全体がテキストレイヤーに依存します。スキャン PDF——PDF の殻に包まれたページの写真——にはそれがなく、存在しないものをどんな抽出器も読めません。2 秒のテスト：PDF リーダーで文を選択してみてください。単語をハイライトできなければ、それはスキャンです。",
          "解決策は、前段に認識ステージを追加することです。まずファイルを OCR に通し——当サイトの画像→Markdown ツールはローカルで処理します——認識されたテキストを変換チェーンに供給します。認識エラーが新しい弱い環になるため、出力中の名前と数字は特に注意して校正してください。",
        ],
      },
      {
        h2: "信頼しつつ、スポットチェック",
        body: [
          "PDF から編集可能形式への変換はすべて再構築であり、再構築にはレビューが値します。まず見出し階層を確認しましょう。フォントサイズの手がかりを 1 つ見逃すと、章タイトルが本文に降格することがあります。次に表、重要な数字、そして各セクションの最初と最後の行——ヘッダーとフッターが紛れ込みやすい場所です。",
          "この 5 分間はワークフローの欠陥ではありません。それがワークフローです。連鎖は、手のつけられない PDF を、実際に作業できる下書きに変えます。検証済みの下書きは、まったく編集できないオリジナルよりはるかに価値があります。",
        ],
      },
    ],
    cta: "PDF を DOCX に変換",
  },
  fr: {
    linkTitle: "PDF vers DOCX / HTML",
    metaTitle: "PDF vers DOCX ou HTML : l'aller-retour à deux moteurs",
    metaDescription:
      "Le PDF est une voie sans issue — jusqu'à chaîner un extracteur de texte et un rédacteur de documents. Comment marche la conversion locale PDF vers DOCX et HTML.",
    h1: "PDF vers DOCX ou HTML : comment fonctionne l'aller-retour à deux moteurs",
    intro: [
      "Le PDF est l'endroit où les documents vont pour être terminés. Il fige mise en page, polices et pagination en quelque chose qui s'imprime à l'identique partout — ce qui en fait exactement une impasse quand vous devez rééditer le contenu, le republier sur le web ou l'aspirer dans un autre flux de travail.",
      "Ressortir d'un PDF suppose un aller-retour à travers deux moteurs spécialisés : l'un qui lit la couche texte et reconstruit la structure, l'autre qui écrit un vrai fichier DOCX ou HTML. Cet article explique comment cette chaîne fonctionne sur ce site, ce qui survit au voyage, et comment choisir entre les deux destinations.",
    ],
    sections: [
      {
        h2: "Le PDF est une destination, pas une source",
        body: [
          "Le format PDF a été conçu pour qu'une page ait la même allure sur chaque écran et chaque imprimante. Pour cela, il stocke des glyphes avec des coordonnées exactes : ce caractère, cette police, cette position sur la page. Ce qu'il ne stocke pas, c'est ce que le texte signifie — il n'y a pas d'objets paragraphe, pas de styles de titre, pas de structures de liste, seulement des marques à des positions.",
          "Cette conception est la raison pour laquelle copier du texte hors d'un PDF produit si souvent des sauts de ligne chaotiques et une mise en forme perdue. Le logiciel de lecture doit deviner où les paragraphes commencent et finissent à partir des blancs et de la géométrie. Convertir un PDF vers un format éditable, c'est ce même jeu de devinettes, joué avec soin et à grande échelle.",
        ],
      },
      {
        h2: "Pourquoi un seul moteur ne peut pas faire le voyage",
        body: [
          "Lire une couche texte et écrire un document Word sont deux métiers différents. Le premier relève de la géométrie : trier des glyphes positionnés en lignes, fusionner les lignes en paragraphes, détecter les titres d'après les tailles de police, et séparer le vrai contenu des en-têtes courants et des numéros de page. Le second est un problème de sérialisation : émettre un OOXML valide avec des styles propres, ou un HTML propre avec la bonne hiérarchie d'éléments.",
          "Chaîner deux moteurs qui font chacun bien une chose vaut mieux que demander à un seul moteur de faire les deux. Sur ce site, le premier moteur est un extracteur dédié de la couche texte PDF et le second est Pandoc — le convertisseur de documents de référence — exécuté en WebAssembly dans votre navigateur. Entre eux se trouve un intermédiaire que les deux comprennent : Markdown.",
        ],
      },
      {
        h2: "La chaîne : extraire, structurer, écrire",
        body: [
          "Première étape : l'extracteur parcourt la couche texte de chaque page, ordonne les glyphes en séquence de lecture et reconstruit la structure logique — titres d'après graisse et taille de police, paragraphes d'après l'espacement, listes d'après leurs marqueurs. La sortie est du Markdown : un squelette structurel fidèle du document d'origine.",
          "Deuxième étape : Pandoc prend ce Markdown et écrit le format cible. Demandez du DOCX et vous obtenez un vrai .docx — styles, titres, listes et tableaux comme constructions natives de Word, qui s'ouvrent dans Word, LibreOffice ou Google Docs. Demandez du HTML et vous obtenez une page autonome et propre, prête à coller dans un CMS. Les deux étapes s'exécutent en local : le fichier ne quitte jamais votre machine.",
        ],
      },
      {
        h2: "Ce qui survit à l'aller-retour",
        body: [
          "La structure survit bien. Les niveaux de titre, les paragraphes, les listes à puces et numérotées, le gras et l'italique et les hyperliens se traduisent proprement de la couche texte à travers le Markdown vers DOCX ou HTML. Pour les documents centrés sur le texte — rapports, contrats, manuels, lettres — la sortie est réellement éditable, pas un fac-similé à retaper.",
          "La présentation ne survit pas, par conception. Les polices exactes, l'espacement précis, les mises en page multi-colonnes et les zones de texte flottantes sont des décisions de rendu du PDF, pas du contenu, et la chaîne les écarte délibérément. Les tableaux se situent entre les deux : les grilles simples passent comme des tableaux, mais les mises en page complexes à cellules fusionnées se dégradent en morceaux à réparer à la main. La bonne attente est un brouillon bien structuré, pas une reconstruction au pixel près.",
        ],
      },
      {
        h2: "DOCX ou HTML : choisir la destination",
        body: [
          "Choisissez DOCX quand une personne éditera le résultat. Contrats à annoter, rapports en attente de commentaires, modèles à réemployer — partout où l'étape suivante se déroule dans Word ou un éditeur compatible. Les styles natifs signifient que le suivi des modifications, les commentaires et le reformatage fonctionnent comme prévu.",
          "Choisissez HTML quand le contenu repart vers le web. Migrer une vieille documentation PDF vers un centre d'aide, republier une brochure en page de destination, alimenter un générateur de site statique — le HTML saute entièrement le traitement de texte et produit un balisage que vous pouvez inspecter. Les deux destinations partagent la même étape d'extraction, donc en cas de doute, produisez les deux ; cela ne vous coûte rien de plus.",
        ],
      },
      {
        h2: "Les PDF scannés ont d'abord besoin d'OCR",
        body: [
          "Toute la chaîne dépend d'une couche texte. Un PDF scanné — des photographies de pages dans une enveloppe PDF — n'en a pas, et aucun extracteur ne peut lire ce qui n'existe pas. Le test de deux secondes : essayez de sélectionner une phrase dans votre lecteur PDF. Si vous ne pouvez pas surligner les mots, vous tenez un scan.",
          "La solution est d'ajouter un étage de reconnaissance en amont : faites d'abord passer le fichier par un OCR — l'outil image-vers-Markdown de ce site le fait en local — et alimentez le texte reconnu dans la chaîne de conversion. Les erreurs de reconnaissance deviennent le nouveau maillon faible, alors relisez noms et chiffres dans la sortie avec un soin particulier.",
        ],
      },
      {
        h2: "Faites confiance, mais vérifiez par sondage",
        body: [
          "Toute conversion de PDF vers un format éditable est une reconstruction, et les reconstructions méritent d'être revues. Vérifiez d'abord la hiérarchie des titres — un indice de taille de police manqué peut rétrograder un titre de chapitre en texte courant. Puis les tableaux, puis tous les chiffres qui comptent, puis les premières et dernières lignes de chaque section, là où les en-têtes et pieds de page aiment s'infiltrer.",
          "Ces cinq minutes ne sont pas un défaut du flux de travail ; elles sont le flux de travail. La chaîne transforme un PDF intouchable en un brouillon avec lequel vous pouvez réellement travailler, et un brouillon vérifié vaut bien plus qu'un original que vous ne pouvez pas éditer du tout.",
        ],
      },
    ],
    cta: "Convertir un PDF en DOCX",
  },
};
