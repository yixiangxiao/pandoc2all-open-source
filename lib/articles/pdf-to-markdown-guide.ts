// Localized editorial content; keep original publication date and stable slug.
export const article = {
  "slug": "pdf-to-markdown-guide",
  "datePublished": "2026-10-12",
  "ctaPath": "/pdf-to-markdown/",
  "en": {
    "linkTitle": "PDF to Markdown Guide",
    "metaTitle": "How to convert PDF to Markdown: text, scans and tables",
    "metaDescription": "A practical guide to PDF to Markdown conversion: what survives, how tables behave, what the LLM toggle changes, and when a converter is the wrong tool.",
    "h1": "How to convert PDF to Markdown: text, scans and tables",
    "intro": [
      "First select and copy a sentence in your PDF reader. Use the text converter if it works; use Image & PDF OCR for image-only pages. Mixed PDFs may produce a partial result, with warnings identifying the pages that need OCR.",
      "This guide walks through what that rebuild can and cannot recover, how to convert a PDF in this site's browser-based converter, what the LLM-optimized toggle changes, and the situations where a converter is simply the wrong tool for the job."
    ],
    "sections": [
      {
        "h2": "Why PDF and Markdown are opposites",
        "body": [
          "A PDF is a print descendent: it records that a glyph sits at coordinate x, y, in a particular font at a particular size. Nothing in the file says \"this is a heading\" or \"these three columns form a table.\" The structure you see on screen was reconstructed by the viewing application, and the file only stores the ink.",
          "Markdown is the reverse. It stores almost nothing about appearance and everything about structure: a line starting with hashes is a heading, pipes delimit a table, indentation nests a list. The renderer decides fonts and spacing.",
          "So a PDF-to-Markdown converter is really a structure detector. It reads positioned text, notices which lines were set larger and bolder, which gaps separate paragraphs, which rules align into a grid, and re-expresses those findings in Markdown syntax. The quality of a converter is the quality of that detection."
        ]
      },
      {
        "h2": "What a good conversion preserves",
        "body": [
          "Reading order comes first. PDFs, especially two-column layouts, store text in an order that has nothing to do with how a human reads it. A converter must follow the visual flow: left column fully, then right column, headings in sequence, paragraphs in order. Get this wrong and the output is grammatically intact gibberish.",
          "Heading levels come next. Body text, captions, and headings differ in font size and weight, and a converter maps those differences to #, ##, and ###. Perfect mapping is impossible on a document whose designer used a 13-point bold font for body text, but most real documents follow consistent conventions the detector can pick up.",
          "Paragraph boundaries matter more than they seem. A PDF line break happens wherever the line happened to end on the page, not where the sentence ends. Rejoining those lines into single-line paragraphs is what separates Markdown you can edit from Markdown you have to repair line by line."
        ]
      },
      {
        "h2": "Converting a PDF in this tool",
        "body": [
          "Add the PDF, select Markdown, wait for conversion, then compare the preview and the source. Download the .md only after checking headings, reading order and any tables with the original. You can switch to HTML or Word if Markdown's table syntax is too restrictive.",
          "A mixed file may include an unrecognized scanned page. Check warnings before treating the result as complete. OCR can recover text from that page but does not extract embedded images or preserve every original cell."
        ]
      },
      {
        "h2": "The LLM-optimized toggle",
        "body": [
          "By default, text output is wrapped so that lines stay within a readable width, the way pandoc and most text tools have behaved for decades. That wrapping is invisible in a rendered view but costs tokens and complicates diffing for machine consumers.",
          "The LLM-optimized toggle disables the wrapping, so each paragraph is one long line. If you feed documents to ChatGPT, Claude, or a local model, single-line paragraphs tokenize slightly more efficiently, chunk cleanly on paragraph boundaries, and produce clean diffs when the source document changes.",
          "The toggle also switches the PDF engine's extraction profile to its compact mode, which prefers tight, plain output over layout-faithful verbosity. Use it whenever the destination is a model; leave it off when the destination is a human editing the file in an editor that wraps lines for you anyway."
        ]
      },
      {
        "h2": "Tables: the hard part",
        "body": [
          "Tables deserve their own article because they are genuinely the hardest object in the pipeline. The PDF format has no table concept; a table is just glyphs arranged in rows and columns, sometimes with drawn rules between them, sometimes with nothing but alignment.",
          "This converter applies table structure recognition to those arrangements and emits GitHub-flavored pipe tables. Simple ruled tables, the kind with a line under the header and between rows, usually survive intact. Borderless tables, multi-level headers, and merged cells are where information gets lost or flattened, and the section on tables in the FAQ covers the details.",
          "The practical advice is to expect correctness on clean tabular data and to verify anything numeric. A table that renders beautifully can still have shifted a single cell, and no visual inspection of the Markdown shows it. Compare a few cells against the original before trusting a converted table in production.",
          "In a controlled sample, a text PDF containing a ruled Item/Qty table returned |Item|Qty| and |Paper|3|. The same file's indented a. Check totals line did not retain reliable nesting. Neither default nor compact mode restored it; use the source editor or edit the .md to put the nested item back."
        ]
      },
      {
        "h2": "Beyond Markdown: HTML, RST and LaTeX",
        "body": [
          "Markdown is the default destination, but the same pipeline can hand its output to a second stage running the pandoc engine, which is how the site produces reStructuredText and LaTeX from a PDF source. The PDF engine produces Markdown, and pandoc reads that Markdown and writes the requested format.",
          "There is a reason the pipeline runs through Markdown instead of converting directly. Markdown is the most robust intermediate: pandoc's Markdown reader reconstructs an abstract document model from it, and the model drives every other writer. One extra hop, one well-tested path.",
          "Use HTML output when you need to paste rendered content into a web page or email, RST for Sphinx documentation, LaTeX for papers. For most PDF sources, though, plain Markdown is the deliverable, and the other formats are conveniences rather than the point."
        ]
      },
      {
        "h2": "When conversion is the wrong move",
        "body": [
          "Some PDFs are the wrong input entirely. Fillable forms carry their data in field structures, not in flowing text, so conversion yields the labels without the answers. Heavily designed documents, annual reports with charts as primary content, and anything where the visual arrangement carries meaning, like poetry with deliberate line breaks, will come out flattened.",
          "Certificates, scanned IDs, and image-heavy slides are image documents wearing a PDF wrapper. No amount of conversion logic extracts text that is stored as pixels; that requires OCR, which is a preprocessing step this tool deliberately leaves to dedicated software.",
          "For everything else, contracts, papers, reports, documentation, manual pages, conversion works and often works well. The fastest way to find out which side your document falls on is to convert it once and read the warnings: a clean run with no pages flagged is a strong signal the output is usable as-is.",
          "A mixed file may include an unrecognized scanned page. Check warnings before treating the result as complete. OCR can recover text from that page but does not extract embedded images or preserve every original cell."
        ]
      }
    ],
    "cta": "Convert a PDF to Markdown"
  },
  "zh": {
    "linkTitle": "PDF 转 Markdown 指南",
    "metaTitle": "PDF 转 Markdown：如何处理文本、扫描件和表格",
    "metaDescription": "了解如何在浏览器中把 PDF 转成可编辑的 Markdown，包括如何检查标题层级、多栏阅读顺序和复杂表格。指南还说明扫描件何时需要 OCR，以及如何用 LLM 优化选项为 AI 工具整理输出。文中还给出表格、多栏排版和扫描件的检查清单，帮助你在下载前判断结果是否可用。",
    "h1": "PDF 转 Markdown：如何处理文本、扫描件和表格",
    "intro": [
      "先在 PDF 阅读器复制一句正文。可以复制时用文本转换器；整页都是图片时用图片/PDF OCR。混合文件请核对转换后的缺失页号。",
      "本指南讲清楚这个重建过程能恢复什么、不能恢复什么，如何在本站的浏览器转换器里转换 PDF，LLM 优化开关改变了什么，以及哪些场景下转换器根本不是合适的工具。"
    ],
    "sections": [
      {
        "h2": "PDF 和 Markdown 为什么是对立的",
        "body": [
          "PDF 是印刷术的后裔：它记录的是某个字符以某种字体、某个字号摆在某个坐标上。文件里没有任何一处写着“这是标题”或“这三列构成一张表”。你在屏幕上看到的结构是阅读器实时重建出来的，文件本身只存了墨迹。",
          "Markdown 正好相反。它几乎不存外观，只存结构：井号开头的是标题，竖线分隔的是表格，缩进嵌套的是列表。字体和间距交给渲染器决定。",
          "所以 PDF 转 Markdown 的转换器本质上是一台结构探测器。它读取定位文本，判断哪些行更大更粗、哪些间距分隔段落、哪些横线对齐成了网格，再把判断结果用 Markdown 语法表达出来。转换器的好坏，就是这套探测的好坏。"
        ]
      },
      {
        "h2": "一次好的转换能保留什么",
        "body": [
          "第一是阅读顺序。PDF 尤其是双栏排版，存储文本的顺序和人类阅读顺序毫无关系。转换器必须跟随视觉流：左栏读完再读右栏，标题按序出现，段落依次排列。这一步错了，输出就是语法通顺的乱码。",
          "第二是标题层级。正文、图注、标题在字号和字重上不同，转换器把这些差异映射为 #、##、###。如果文档设计者用 13 磅粗体当正文，完美映射是不可能的，但大多数真实文档遵循一致的惯例，探测器可以识别。",
          "第三是段落边界，它比看起来更重要。PDF 的换行发生在页面那行恰好写满的地方，而不是句子结束的地方。把这些断行重新拼成单行段落，是“能直接编辑的 Markdown”和“要逐行修理的 Markdown”之间的分界线。"
        ]
      },
      {
        "h2": "在本工具里转换 PDF",
        "body": [
          "添加 PDF，选择 Markdown，转换后先查看预览和源码，对照原始文件确认标题、阅读顺序和表格。复杂表格需要时再选 HTML 或 Word，别直接把第一次输出当最终文件。",
          "混合文档可能缺少扫描页。先看警告、再做 OCR，并按照原页顺序合并输出。OCR 不提取原始嵌入图片，也无法保证单元格结构准确。"
        ]
      },
      {
        "h2": "LLM 优化开关",
        "body": [
          "默认情况下，文本输出会做自动换行，让每行保持可读宽度——pandoc 和大多数文本工具几十年来一直如此。这种换行在渲染视图里不可见，但对机器消费者来说既多耗 token，又让 diff 变得复杂。",
          "LLM 优化开关会关闭换行，让每个段落独占一行。如果你要把文档喂给 ChatGPT、Claude 或本地模型，单行段落的 token 效率略高，按段落边界切块更干净，源文档变更时 diff 也清爽。",
          "这个开关同时把 PDF 引擎的提取 profile 切到紧凑模式，偏向精炼的纯文本输出而不是忠实排版的冗长输出。目的地是模型就开；目的地是人就关——反正编辑器会替你折行。"
        ]
      },
      {
        "h2": "表格：最难的部分",
        "body": [
          "表格值得单独写一篇文章，因为它确实是整条管线里最难的对象。PDF 格式没有表格的概念；所谓表格只是按行列摆放的字符，有时中间画了线，有时只靠对齐。",
          "本转换器对这类排布应用表格结构识别，输出 GitHub 风格的管道表格。带横线的简单表格——表头下有线、行间有线的那种——通常完整保留。无边框表格、多级表头、合并单元格是信息丢失或被拍平的地方，FAQ 的表格部分有详细说明。",
          "实用建议是：干净的规整数据可以期待正确结果，但任何数字都要抽查。一张渲染得很漂亮的表格仍可能挪动了一个单元格，而看 Markdown 的排版发现不了。转换结果进入生产之前，挑几格和原文对比。",
          "合成文本 PDF 测试里，Item/Qty 网格输出 |Item|Qty|、|Paper|3|，但缩进的 a. Check totals 未可靠保留嵌套层级。默认与紧凑模式都如此，可在源码或下载的 .md 中手动整理。"
        ]
      },
      {
        "h2": "不止 Markdown：HTML、RST 与 LaTeX",
        "body": [
          "Markdown 是默认目的地，但同一条管线可以把输出交给第二级——pandoc 引擎，这正是本站能从 PDF 源产出 reStructuredText 和 LaTeX 的原因。PDF 引擎产出 Markdown，pandoc 读入这份 Markdown 再写出目标格式。",
          "管线绕道 Markdown 而不是直接转换是有理由的。Markdown 是最稳健的中间格式：pandoc 的 Markdown reader 能从它重建抽象文档模型，其余所有 writer 都由这个模型驱动。多一跳，换来一条久经考验的路径。",
          "需要把渲染后的内容贴进网页或邮件时用 HTML，写 Sphinx 文档用 RST，写论文用 LaTeX。但对大多数 PDF 源来说，纯 Markdown 就是最终交付物，其他格式只是顺手提供的便利。"
        ]
      },
      {
        "h2": "什么时候不该转换",
        "body": [
          "有些 PDF 根本是错的输入。可填写表单的数据存在字段结构里而不是正文流里，转换只能拿到标签拿不到答案。重设计的文档——以图表为主要内容的年报、视觉排版本身承载含义的内容（比如刻意断行的诗歌）——转出来都会被拍平。",
          "证书、扫描证件、以图为主的幻灯片是披着 PDF 外皮的图片文档。存成像素的文字没有任何转换逻辑能抠出来，那需要 OCR，而本工具刻意把 OCR 留给专门的软件去做。",
          "除此之外的一切——合同、论文、报告、文档、手册页——转换都能工作，而且往往工作得不错。你的文档属于哪一类，最快的判断办法是转一次看警告：一次干净的运行、没有页面被标记，输出不经修改就能用的把握就很大。",
          "混合文档可能缺少扫描页。先看警告、再做 OCR，并按照原页顺序合并输出。OCR 不提取原始嵌入图片，也无法保证单元格结构准确。"
        ]
      }
    ],
    "cta": "把 PDF 转成 Markdown"
  },
  "de": {
    "linkTitle": "PDF-zu-Markdown-Anleitung",
    "metaTitle": "PDF in Markdown umwandeln: Text, Scans und Tabellen",
    "metaDescription": "Praxisleitfaden zur Konvertierung von PDF in Markdown: was erhalten bleibt, wie Tabellen aussehen, was der LLM-Schalter bewirkt und wann Konverter falsch sind.",
    "h1": "PDF in Markdown umwandeln: Text, Scans und Tabellen",
    "intro": [
      "Versuchen Sie, einen Satz aus dem PDF-Reader zu kopieren. Bei Text verwenden Sie den PDF-Konverter; bei einem Scan wählen Sie die Bild- und PDF-OCR. Prüfen Sie bei gemischten Dateien die fehlenden Seiten.",
      "Dieser Leitfaden erklärt, was diese Rekonstruktion wiederherstellen kann und was nicht, wie Sie ein PDF mit dem browserbasierten Konverter dieser Website umwandeln, was der LLM-Schalter verändert und in welchen Situationen ein Konverter schlicht das falsche Werkzeug ist."
    ],
    "sections": [
      {
        "h2": "Warum PDF und Markdown Gegensätze sind",
        "body": [
          "Ein PDF ist ein Nachfahre des Drucks: Es verzeichnet, dass ein Zeichen an der Koordinate x, y in einer bestimmten Schrift und Größe steht. Nirgendwo in der Datei steht „dies ist eine Überschrift“ oder „diese drei Spalten bilden eine Tabelle“. Die Struktur, die Sie auf dem Bildschirm sehen, wurde vom Anzeigeprogramm rekonstruiert; die Datei speichert nur die Tinte.",
          "Markdown ist das Gegenteil. Es speichert fast nichts über das Erscheinungsbild und alles über die Struktur: Eine Zeile mit Rauten am Anfang ist eine Überschrift, senkrechte Striche begrenzen eine Tabelle, Einrückungen verschachteln eine Liste. Schriften und Abstände entscheidet der Renderer.",
          "Ein PDF-zu-Markdown-Konverter ist also in Wahrheit ein Strukturerkenner. Er liest positionierten Text, erkennt, welche Zeilen größer und fetter gesetzt waren, welche Abstände Absätze trennen, welche Linien sich zu einem Raster fügen, und drückt diese Erkenntnisse in Markdown-Syntax aus. Die Qualität eines Konverters ist die Qualität dieser Erkennung."
        ]
      },
      {
        "h2": "Was eine gute Konvertierung bewahrt",
        "body": [
          "An erster Stelle steht die Lesereihenfolge. PDFs, besonders zweispaltige Layouts, speichern Text in einer Reihenfolge, die nichts damit zu tun hat, wie ein Mensch liest. Ein Konverter muss dem visuellen Fluss folgen: erst die linke Spalte vollständig, dann die rechte, Überschriften der Reihe nach, Absätze in Ordnung. Geht das schief, ist das Ergebnis grammatikalisch intakter Unsinn.",
          "Danach kommen die Überschriftenebenen. Fließtext, Bildunterschriften und Überschriften unterscheiden sich in Schriftgröße und -gewicht, und ein Konverter bildet diese Unterschiede auf #, ## und ### ab. Eine perfekte Zuordnung ist unmöglich, wenn der Gestalter für Fließtext eine 13-Punkt-Fettschrift verwendet hat, aber die meisten echten Dokumente folgen konsistenten Konventionen, die der Erkenner aufgreifen kann.",
          "Absatzgrenzen sind wichtiger, als es scheint. Ein Zeilenumbruch im PDF passiert dort, wo die Zeile auf der Seite zufällig endete, nicht dort, wo der Satz endet. Diese Zeilen wieder zu einzeiligen Absätzen zu verbinden, ist der Unterschied zwischen Markdown, das Sie bearbeiten können, und Markdown, das Sie Zeile für Zeile reparieren müssen."
        ]
      },
      {
        "h2": "Ein PDF in diesem Tool konvertieren",
        "body": [
          "Fügen Sie die PDF hinzu, wählen Sie Markdown und vergleichen Sie anschließend Vorschau und Quelltext mit dem Original. Für aufwendige Tabellen ist gegebenenfalls HTML oder Word besser geeignet.",
          "Bei gemischten Dokumenten können gescannte Seiten fehlen. Lesen Sie die Warnungen, verwenden Sie OCR für diese Seiten und ordnen Sie den Text richtig ein. Die OCR extrahiert keine Originalbilder."
        ]
      },
      {
        "h2": "Der LLM-Optimierungsschalter",
        "body": [
          "Standardmäßig wird die Textausgabe umbrochen, damit die Zeilen eine lesbare Breite behalten – so verhalten sich pandoc und die meisten Textwerkzeuge seit Jahrzehnten. Dieser Umbruch ist in der gerenderten Ansicht unsichtbar, kostet aber Tokens und erschwert das Diffing für maschinelle Leser.",
          "Der LLM-Optimierungsschalter deaktiviert den Umbruch, sodass jeder Absatz eine einzige lange Zeile ist. Wenn Sie Dokumente an ChatGPT, Claude oder ein lokales Modell verfüttern, lassen sich einzeilige Absätze etwas effizienter tokenisieren, sauber an Absatzgrenzen aufteilen und erzeugen saubere Diffs, wenn sich das Quelldokument ändert.",
          "Der Schalter stellt außerdem das Extraktionsprofil der PDF-Engine auf den Kompaktmodus, der knappe, schlichte Ausgabe gegenüber layouttreuer Ausführlichkeit bevorzugt. Aktivieren Sie ihn, wann immer das Ziel ein Modell ist; lassen Sie ihn aus, wenn das Ziel ein Mensch ist, der die Datei in einem Editor bearbeitet, der Zeilen ohnehin umbricht."
        ]
      },
      {
        "h2": "Tabellen: der schwierige Teil",
        "body": [
          "Tabellen verdienen einen eigenen Artikel, denn sie sind wirklich das schwierigste Objekt in der Pipeline. Das PDF-Format kennt kein Tabellenkonzept; eine Tabelle ist nur eine Anordnung von Zeichen in Zeilen und Spalten, manchmal mit gezogenen Linien dazwischen, manchmal mit nichts als Ausrichtung.",
          "Dieser Konverter wendet Tabellenstrukturerkennung auf solche Anordnungen an und gibt GitHub-typische Pipe-Tabellen aus. Einfache Tabellen mit Linien – mit einer Linie unter der Kopfzeile und zwischen den Zeilen – überstehen die Umwandlung meist unversehrt. Rahmenlose Tabellen, mehrstufige Kopfzeilen und verbundene Zellen sind die Stellen, an denen Informationen verloren gehen oder eingeebnet werden; der Tabellenabschnitt in den FAQ geht auf die Details ein.",
          "Der praktische Rat: Erwarten Sie Korrektheit bei sauberen tabellarischen Daten, und prüfen Sie alles Numerische nach. Eine Tabelle, die wunderschön gerendert wird, kann trotzdem eine einzelne Zelle verschoben haben, und keine visuelle Prüfung des Markdown zeigt das. Vergleichen Sie einige Zellen mit dem Original, bevor Sie eine konvertierte Tabelle produktiv einsetzen.",
          "Im Test lieferte eine PDF mit einem einfachen Item/Qty-Raster |Item|Qty| und |Paper|3|. Der eingerückte Punkt a. Check totals wurde ohne zuverlässige Verschachtelung ausgegeben. Prüfen Sie die Einrückung im Markdown-Quelltext."
        ]
      },
      {
        "h2": "Mehr als Markdown: HTML, RST und LaTeX",
        "body": [
          "Markdown ist das Standardziel, aber dieselbe Pipeline kann ihre Ausgabe einer zweiten Stufe mit der pandoc-Engine übergeben – so erzeugt die Website reStructuredText und LaTeX aus einer PDF-Quelle. Die PDF-Engine produziert Markdown, und pandoc liest dieses Markdown und schreibt das gewünschte Format.",
          "Es gibt einen Grund, warum die Pipeline über Markdown läuft statt direkt zu konvertieren. Markdown ist das robusteste Zwischenformat: pandocs Markdown-Reader rekonstruiert daraus ein abstraktes Dokumentmodell, und dieses Modell steuert jeden anderen Writer. Ein zusätzlicher Schritt, ein bestens getesteter Pfad.",
          "Nutzen Sie die HTML-Ausgabe, wenn Sie gerenderte Inhalte in eine Webseite oder E-Mail einfügen müssen, RST für Sphinx-Dokumentation, LaTeX für wissenschaftliche Arbeiten. Für die meisten PDF-Quellen ist jedoch schlichtes Markdown das Lieferergebnis, und die anderen Formate sind Annehmlichkeiten, nicht der Zweck."
        ]
      },
      {
        "h2": "Wann Konvertierung der falsche Weg ist",
        "body": [
          "Manche PDFs sind schlicht der falsche Input. Ausfüllbare Formulare tragen ihre Daten in Feldstrukturen, nicht in fließendem Text – die Konvertierung liefert die Beschriftungen ohne die Antworten. Aufwendig gestaltete Dokumente, Jahresberichte mit Diagrammen als Hauptinhalt und alles, bei dem die visuelle Anordnung Bedeutung trägt, etwa Gedichte mit bewussten Zeilenumbrüchen, kommen eingeebnet heraus.",
          "Zertifikate, gescannte Ausweise und bildlastige Folien sind Bilddokumente im PDF-Gewand. Keine Konvertierungslogik extrahiert Text, der als Pixel gespeichert ist; das erfordert OCR, einen Vorverarbeitungsschritt, den dieses Tool bewusst spezieller Software überlässt.",
          "Für alles andere – Verträge, Paper, Berichte, Dokumentation, Handbuchseiten – funktioniert die Konvertierung, und oft funktioniert sie gut. Der schnellste Weg herauszufinden, auf welcher Seite Ihr Dokument steht, ist, es einmal zu konvertieren und die Warnungen zu lesen: Ein sauberer Lauf ohne markierte Seiten ist ein starkes Signal, dass die Ausgabe unverändert brauchbar ist.",
          "Bei gemischten Dokumenten können gescannte Seiten fehlen. Lesen Sie die Warnungen, verwenden Sie OCR für diese Seiten und ordnen Sie den Text richtig ein. Die OCR extrahiert keine Originalbilder."
        ]
      }
    ],
    "cta": "PDF kostenlos konvertieren"
  },
  "es": {
    "linkTitle": "Guía de PDF a Markdown",
    "metaTitle": "Cómo pasar PDF a Markdown: texto, OCR, tablas y listas",
    "metaDescription": "Guía práctica para convertir PDF a Markdown: qué se conserva, cómo quedan las tablas, qué hace el modo LLM y cuándo un conversor no es la opción adecuada.",
    "h1": "Cómo pasar PDF a Markdown: texto, OCR, tablas y listas",
    "intro": [
      "Antes de convertir, abre el PDF y copia una frase. Si puedes seleccionarla, usa el conversor de texto. En un documento escaneado, abre el OCR de imágenes y PDF. En uno mixto, comprueba las páginas señaladas en las advertencias.",
      "Esta guía explica qué puede y qué no puede recuperar esa reconstrucción, cómo convertir un PDF con el conversor que funciona en el navegador de este sitio, qué cambia el interruptor de optimización para LLM y en qué situaciones un conversor simplemente no es la herramienta adecuada."
    ],
    "sections": [
      {
        "h2": "Por qué PDF y Markdown son opuestos",
        "body": [
          "Un PDF es un descendiente de la imprenta: registra que un glifo se encuentra en la coordenada x, y, con una fuente y un tamaño concretos. Nada en el archivo dice «esto es un encabezado» o «estas tres columnas forman una tabla». La estructura que ves en pantalla fue reconstruida por la aplicación de lectura; el archivo solo guarda la tinta.",
          "Markdown es lo contrario. No guarda casi nada sobre la apariencia y todo sobre la estructura: una línea que empieza con almohadillas es un encabezado, las barras verticales delimitan una tabla, la sangría anida una lista. El renderizador decide las fuentes y los espacios.",
          "Así que un conversor de PDF a Markdown es en realidad un detector de estructuras. Lee texto posicionado, detecta qué líneas se compusieron más grandes y en negrita, qué huecos separan párrafos, qué líneas se alinean formando una cuadrícula, y expresa esos hallazgos en sintaxis Markdown. La calidad de un conversor es la calidad de esa detección."
        ]
      },
      {
        "h2": "Qué conserva una buena conversión",
        "body": [
          "Lo primero es el orden de lectura. Los PDF, sobre todo los de dos columnas, almacenan el texto en un orden que no tiene nada que ver con cómo lee una persona. Un conversor debe seguir el flujo visual: primero toda la columna izquierda, luego la derecha, los encabezados en secuencia, los párrafos en orden. Si esto falla, el resultado es un galimatías gramaticalmente intacto.",
          "Después vienen los niveles de encabezado. El cuerpo de texto, los pies de figura y los encabezados difieren en tamaño y grosor de fuente, y un conversor traduce esas diferencias a #, ## y ###. La correspondencia perfecta es imposible en un documento cuyo diseñador usó negrita de 13 puntos para el cuerpo, pero la mayoría de los documentos reales siguen convenciones coherentes que el detector puede aprovechar.",
          "Los límites de párrafo importan más de lo que parece. Un salto de línea en PDF ocurre donde la línea terminó en la página, no donde termina la frase. Reunir esas líneas en párrafos de una sola línea es lo que separa un Markdown que puedes editar de uno que tienes que reparar línea a línea."
        ]
      },
      {
        "h2": "Convertir un PDF con esta herramienta",
        "body": [
          "Abre la herramienta, añade el archivo, selecciona Markdown y compara la vista previa con el PDF. Si una tabla es compleja también puedes probar HTML o Word; la maquetación exacta no está garantizada.",
          "Si el PDF es mixto, el texto de las páginas escaneadas puede faltar. Usa el OCR de imágenes y PDF para esas páginas y combina los resultados respetando su orden. OCR reconoce texto, no extrae imágenes originales."
        ]
      },
      {
        "h2": "El interruptor de optimización para LLM",
        "body": [
          "Por defecto, el texto de salida se ajusta para que las líneas mantengan un ancho legible, como llevan haciendo pandoc y la mayoría de las herramientas de texto desde hace décadas. Ese ajuste es invisible en la vista renderizada, pero cuesta tokens y complica los diffs para los consumidores automáticos.",
          "El interruptor de optimización para LLM desactiva el ajuste, de modo que cada párrafo es una sola línea larga. Si alimentas documentos a ChatGPT, Claude o un modelo local, los párrafos de una línea se tokenizan algo más eficientemente, se trocean limpiamente en los límites de párrafo y producen diffs limpios cuando el documento fuente cambia.",
          "El interruptor también cambia el perfil de extracción del motor PDF a su modo compacto, que prefiere una salida escueta y plana frente a una verbosidad fiel al diseño. Úsalo siempre que el destino sea un modelo; déjalo apagado cuando el destino sea una persona que edita el archivo en un editor que ajusta las líneas por sí solo."
        ]
      },
      {
        "h2": "Tablas: la parte difícil",
        "body": [
          "Las tablas merecen su propio artículo porque son de verdad el objeto más difícil de la cadena. El formato PDF no tiene concepto de tabla; una tabla es solo glifos dispuestos en filas y columnas, a veces con líneas dibujadas entre ellos, a veces con nada más que la alineación.",
          "Este conversor aplica reconocimiento de estructura de tablas a esas disposiciones y emite tablas con barras verticales al estilo GitHub. Las tablas simples con líneas, con una línea bajo el encabezado y entre las filas, suelen sobrevivir intactas. Las tablas sin bordes, los encabezados de varios niveles y las celdas combinadas son donde la información se pierde o se aplana, y la sección de tablas en las FAQ cubre los detalles.",
          "El consejo práctico es esperar corrección con datos tabulares limpios y verificar cualquier cosa numérica. Una tabla que se renderiza de maravilla puede haber desplazado una sola celda, y ninguna inspección visual del Markdown lo revela. Compara algunas celdas con el original antes de confiar en una tabla convertida en producción.",
          "En un PDF de prueba una cuadrícula Item/Qty se convirtió en |Item|Qty| y |Paper|3|. La línea a. Check totals con sangría no conservó la jerarquía de lista. El modo normal y el compacto dieron el mismo resultado; corrige la sangría en el editor de código o el archivo .md."
        ]
      },
      {
        "h2": "Más allá de Markdown: HTML, RST y LaTeX",
        "body": [
          "Markdown es el destino por defecto, pero la misma cadena puede pasar su salida a una segunda etapa que ejecuta el motor pandoc, que es como el sitio produce reStructuredText y LaTeX a partir de una fuente PDF. El motor PDF produce Markdown, y pandoc lee ese Markdown y escribe el formato solicitado.",
          "Hay una razón para que la cadena pase por Markdown en lugar de convertir directamente. Markdown es el intermediario más robusto: el lector de Markdown de pandoc reconstruye a partir de él un modelo de documento abstracto, y ese modelo alimenta a todos los demás escritores. Un salto extra, un camino bien probado.",
          "Usa la salida HTML cuando necesites pegar contenido renderizado en una página web o un correo, RST para documentación con Sphinx, LaTeX para artículos académicos. Pero para la mayoría de las fuentes PDF, el Markdown simple es el entregable, y los demás formatos son comodidades más que el objetivo."
        ]
      },
      {
        "h2": "Cuándo convertir es una mala idea",
        "body": [
          "Algunos PDF son directamente una entrada equivocada. Los formularios rellenables guardan sus datos en estructuras de campos, no en texto corrido, así que la conversión devuelve las etiquetas sin las respuestas. Los documentos muy diseñados, los informes anuales con gráficos como contenido principal y cualquier cosa donde la disposición visual transmite significado, como la poesía con saltos de línea deliberados, saldrán aplanados.",
          "Los certificados, los documentos de identidad escaneados y las diapositivas cargadas de imágenes son documentos de imagen con envoltura de PDF. Ninguna lógica de conversión extrae texto almacenado como píxeles; eso requiere OCR, un paso de preprocesamiento que esta herramienta deja deliberadamente en manos de software especializado.",
          "Para todo lo demás —contratos, artículos, informes, documentación, páginas de manual— la conversión funciona, y a menudo funciona bien. La forma más rápida de saber de qué lado cae tu documento es convertirlo una vez y leer los avisos: una ejecución limpia, sin páginas marcadas, es una señal fuerte de que la salida se puede usar tal cual.",
          "Si el PDF es mixto, el texto de las páginas escaneadas puede faltar. Usa el OCR de imágenes y PDF para esas páginas y combina los resultados respetando su orden. OCR reconoce texto, no extrae imágenes originales."
        ]
      }
    ],
    "cta": "Convertir PDF a Markdown gratis"
  },
  "ja": {
    "linkTitle": "PDF から Markdown への変換ガイド",
    "metaTitle": "PDFをMarkdownに変換する方法：OCR・表・リスト",
    "metaDescription": "PDF を Markdown に変換するための実践的なガイドです。変換で何が保たれ何が失われるのか、表の変換がどう機能するのか、LLM 最適化スイッチが何を変えるのか、そして変換ツールを使うべきでない場面はどんなケースかを、実際の手順に沿ってわかりやすく解説します。",
    "h1": "PDFをMarkdownに変換する方法：OCR・表・リスト",
    "intro": [
      "PDF ビューアーで一文をコピーします。文字が選べればテキスト変換、スキャン画像なら画像・PDF OCR を使います。混在文書では警告されたページを確認してください。",
      "このガイドでは、その再構築で何が復元できて何が復元できないのか、このサイトのブラウザ内コンバーターで PDF を変換する方法、LLM 最適化スイッチが何を変えるのか、そしてコンバーターがそもそも適さない場面について順に解説します。"
    ],
    "sections": [
      {
        "h2": "PDF と Markdown が対極にある理由",
        "body": [
          "PDF は印刷の末裔です。あるグリフが特定のフォント・特定のサイズで座標 x, y に置かれている、という情報を記録します。ファイルのどこにも「これは見出しである」とか「この 3 列が表を構成する」とは書かれていません。画面に見える構造は閲覧アプリが再構築したもので、ファイルが保存しているのはインクの跡だけです。",
          "Markdown はその逆です。見た目に関する情報をほとんど持たず、構造のすべてを保持します。ハッシュで始まる行は見出し、パイプは表の区切り、インデントはリストの入れ子。フォントや余白はレンダラーが決めます。",
          "つまり PDF から Markdown へのコンバーターは、実質的に構造検出器です。位置情報付きのテキストを読み取り、どの行が大きく太く組まれたか、どの隙間が段落を分けるか、どの罫線がグリッドに整列しているかを見抜き、その結果を Markdown 記法で表現し直します。コンバーターの品質とは、この検出の品質のことです。"
        ]
      },
      {
        "h2": "良い変換が保つもの",
        "body": [
          "まず読み順です。PDF、とりわけ 2 段組みのレイアウトでは、テキストは人間の読む順序とは無関係な順番で格納されています。コンバーターは視覚的な流れに従わなければなりません。左の段を最後まで読み、次に右の段へ。見出しは順番通り、段落も順番通りに。ここを間違えると、出力は文法的には正しいのに意味不明な文章になります。",
          "次に見出しレベルです。本文、キャプション、見出しはフォントサイズとウェイトが異なり、コンバーターはその差を #、##、### に対応づけます。デザイナーが 13 ポイントの太字を本文に使った文書で完璧な対応は不可能ですが、実際の文書の多くは一貫した規則に従っており、検出器はそれを拾えます。",
          "段落の境界は見た目以上に重要です。PDF の改行は文が終わる場所ではなく、ページ上でその行がたまたま終わった場所で起きます。こうした行を 1 行の段落につなぎ直すことが、そのまま編集できる Markdown と、1 行ずつ修理が必要な Markdown を分ける境目です。"
        ]
      },
      {
        "h2": "このツールで PDF を変換する",
        "body": [
          "ファイルを追加し Markdown を選択して変換し、プレビューとソースを元の PDF と照合してから保存します。複雑な表は HTML や Word の出力も検討してください。",
          "スキャンページが抜けた場合は警告を見て OCR で補い、元の順序でまとめてください。OCR は画像に含まれた文字を認識するもので、元画像の抽出は行いません。"
        ]
      },
      {
        "h2": "LLM 最適化スイッチ",
        "body": [
          "デフォルトでは、テキスト出力は読みやすい幅に収まるよう折り返されます。pandoc や多くのテキストツールが何十年もそうしてきた挙動です。この折り返しはレンダリング表示では見えませんが、機械にとってはトークンの消費を増やし、diff を複雑にします。",
          "LLM 最適化スイッチはこの折り返しを無効にし、各段落を 1 つの長い行にします。ChatGPT や Claude、ローカルモデルにドキュメントを渡すなら、1 行段落のほうがトークン化がわずかに効率的で、段落境界でクリーンに分割でき、元ドキュメントが変わったときの diff もきれいになります。",
          "このスイッチは同時に、PDF エンジンの抽出プロファイルをコンパクトモードに切り替えます。レイアウト忠実な冗長さより、引き締まった簡潔な出力を優先するモードです。出力先がモデルならオンに、人間がエディターで編集するならオフに。エディター側が勝手に折り返してくれるからです。"
        ]
      },
      {
        "h2": "表：いちばんの難所",
        "body": [
          "表は単独の記事に値します。パイプライン全体で紛れもなく最も難しい対象だからです。PDF フォーマットに表という概念はありません。表とは行と列に配置されたグリフにすぎず、間に罫線が引かれていることもあれば、配置だけで成り立っていることもあります。",
          "このコンバーターは、そうした配置に表構造認識を適用し、GitHub スタイルのパイプテーブルを出力します。ヘッダー下と行間に線のある単純な罫線表は、たいてい無傷で残ります。罫線のない表、多段ヘッダー、結合セルは情報が失われたり平坦化されたりする部分で、FAQ の表に関するセクションが詳細を解説しています。",
          "実践的なアドバイスは、きれいな表形式データには正しさを期待し、数値は必ず検算することです。見事にレンダリングされる表でも、セルが 1 つずれていることがあり、Markdown を目視しただけでは気づけません。変換した表を本番で使う前に、いくつかのセルを原本と照合してください。",
          "テスト PDF の Item/Qty 罫線表は |Item|Qty| と |Paper|3| になりました。字下げされた a. Check totals は階層を保持できず、通常とコンパクトで同じでした。Markdown のソースを確認し必要に応じて直してください。"
        ]
      },
      {
        "h2": "Markdown の先へ：HTML、RST、LaTeX",
        "body": [
          "Markdown がデフォルトの出力先ですが、同じパイプラインは出力を第 2 段階、pandoc エンジンに渡すこともできます。これが、このサイトが PDF ソースから reStructuredText や LaTeX を生成できる仕組みです。PDF エンジンが Markdown を生成し、pandoc がその Markdown を読み込んで要求されたフォーマットを書き出します。",
          "パイプラインが直接変換せず Markdown を経由するのには理由があります。Markdown は最も堅牢な中間形式で、pandoc の Markdown リーダーはそこから抽象的なドキュメントモデルを再構築し、そのモデルが他のすべてのライターを駆動します。一手間増える代わりに、実績ある経路が使えます。",
          "レンダリング済みのコンテンツを Web ページやメールに貼りたいときは HTML 出力、Sphinx のドキュメントには RST、論文には LaTeX を使います。ただし多くの PDF ソースにとって、プレーンな Markdown こそが成果物であり、他のフォーマットは目的というより便利なおまけです。"
        ]
      },
      {
        "h2": "変換が間違いである場合",
        "body": [
          "そもそも入力として不向きな PDF もあります。入力可能なフォームはデータを流れるテキストではなくフィールド構造に保持しているため、変換するとラベルだけが残り、回答は得られません。デザインの凝ったドキュメント、グラフが主役の年次報告書、意図的な改行を持つ詩のように視覚的な配置そのものが意味を持つものは、平坦化されて出てきます。",
          "証明書、スキャンした身分証、画像中心のスライドは、PDF の皮をかぶった画像ドキュメントです。ピクセルとして保存されたテキストは、どんな変換ロジックでも取り出せません。そこには OCR が必要で、このツールは OCR をあえて専用ソフトウェアに任せる前処理と位置づけています。",
          "それ以外のもの、契約書、論文、レポート、ドキュメンテーション、マニュアルページであれば、変換は機能し、しばしば良好に機能します。あなたのドキュメントがどちら側かを知るいちばん速い方法は、一度変換して警告を読むことです。フラグの付いたページのないクリーンな実行は、出力がそのまま使える強いシグナルです。",
          "スキャンページが抜けた場合は警告を見て OCR で補い、元の順序でまとめてください。OCR は画像に含まれた文字を認識するもので、元画像の抽出は行いません。"
        ]
      }
    ],
    "cta": "PDF を無料で Markdown に変換"
  },
  "fr": {
    "linkTitle": "Guide PDF vers Markdown",
    "metaTitle": "Convertir un PDF en Markdown : texte, OCR et tableaux",
    "metaDescription": "Guide pratique : convertir un PDF en Markdown, ce qui est préservé, le sort des tableaux, l'option LLM et les cas où le convertisseur n'est pas adapté.",
    "h1": "Convertir un PDF en Markdown : texte, OCR et tableaux",
    "intro": [
      "Essayez de copier une phrase dans votre lecteur PDF. Si elle est sélectionnable, utilisez la conversion texte ; sinon, ouvrez l’OCR des images et PDF. Pour un document mixte, vérifiez les pages signalées.",
      "Ce guide explique ce que cette reconstruction peut et ne peut pas récupérer, comment convertir un PDF avec le convertisseur en navigateur de ce site, ce que change l'interrupteur d'optimisation LLM, et dans quelles situations un convertisseur est tout simplement le mauvais outil."
    ],
    "sections": [
      {
        "h2": "Pourquoi PDF et Markdown sont des opposés",
        "body": [
          "Un PDF est un descendant de l'imprimerie : il consigne qu'un glyphe se trouve à la coordonnée x, y, dans une police et une taille données. Rien dans le fichier n'indique « ceci est un titre » ou « ces trois colonnes forment un tableau ». La structure que vous voyez à l'écran a été reconstruite par l'application de lecture ; le fichier ne stocke que l'encre.",
          "Markdown fait l'inverse. Il ne stocke presque rien sur l'apparence et tout sur la structure : une ligne qui commence par des croisillons est un titre, des barres verticales délimitent un tableau, l'indentation imbrique une liste. Le moteur de rendu décide des polices et des espacements.",
          "Un convertisseur PDF vers Markdown est donc en réalité un détecteur de structure. Il lit du texte positionné, repère quelles lignes étaient composées plus grandes et plus grasses, quels espaces séparent les paragraphes, quels filets s'alignent en grille, et exprime ces constats en syntaxe Markdown. La qualité d'un convertisseur, c'est la qualité de cette détection."
        ]
      },
      {
        "h2": "Ce qu'une bonne conversion préserve",
        "body": [
          "L'ordre de lecture vient en premier. Les PDF, surtout les mises en page à deux colonnes, stockent le texte dans un ordre qui n'a rien à voir avec la lecture humaine. Un convertisseur doit suivre le flux visuel : toute la colonne de gauche, puis celle de droite, les titres dans l'ordre, les paragraphes à la suite. Si cette étape échoue, le résultat est un charabia grammaticalement intact.",
          "Viennent ensuite les niveaux de titre. Corps de texte, légendes et titres diffèrent par la taille et la graisse de la police, et un convertisseur traduit ces différences en #, ## et ###. Une correspondance parfaite est impossible quand le graphiste a utilisé du gras 13 points pour le corps de texte, mais la plupart des documents réels suivent des conventions constantes que le détecteur peut repérer.",
          "Les frontières de paragraphes comptent plus qu'il n'y paraît. Un saut de ligne PDF survient là où la ligne se terminait sur la page, pas là où la phrase se termine. Ressouder ces lignes en paragraphes d'une seule ligne, c'est ce qui sépare un Markdown que vous pouvez éditer d'un Markdown à réparer ligne par ligne."
        ]
      },
      {
        "h2": "Convertir un PDF avec cet outil",
        "body": [
          "Ajoutez le PDF, sélectionnez Markdown et comparez l’aperçu et le code source au PDF original avant le téléchargement. Pour un tableau complexe, vous pouvez aussi essayer HTML ou Word.",
          "Un PDF mixte peut perdre des pages scannées lors de la conversion directe. Utilisez l’OCR pour les pages concernées et réassemblez le texte. L’OCR ne récupère pas les images originales intégrées."
        ]
      },
      {
        "h2": "L'interrupteur d'optimisation LLM",
        "body": [
          "Par défaut, le texte produit est renvoyé à la ligne pour rester dans une largeur lisible, comme le font pandoc et la plupart des outils texte depuis des décennies. Ce retour à la ligne est invisible dans le rendu, mais il coûte des tokens et complique les diffs pour les consommateurs machines.",
          "L'interrupteur d'optimisation LLM désactive ce retour à la ligne : chaque paragraphe devient une seule longue ligne. Si vous alimentez ChatGPT, Claude ou un modèle local avec vos documents, les paragraphes d'une ligne se tokenisent un peu plus efficacement, se découpent proprement aux frontières de paragraphes et produisent des diffs propres quand le document source change.",
          "L'interrupteur bascule aussi le profil d'extraction du moteur PDF en mode compact, qui préfère une sortie concise et dépouillée à une verbosité fidèle à la mise en page. Activez-le dès que la destination est un modèle ; laissez-le éteint quand la destination est un humain qui édite le fichier dans un éditeur qui renvoie de toute façon les lignes à la ligne."
        ]
      },
      {
        "h2": "Les tableaux : la partie difficile",
        "body": [
          "Les tableaux méritent leur propre article, car ils sont vraiment l'objet le plus difficile de la chaîne. Le format PDF n'a pas de notion de tableau ; un tableau n'est que des glyphes disposés en lignes et colonnes, parfois avec des filets tracés entre eux, parfois avec rien d'autre que l'alignement.",
          "Ce convertisseur applique une reconnaissance de structure tabulaire à ces dispositions et émet des tableaux à barres verticales à la GitHub. Les tableaux simples avec filets, ceux qui ont un trait sous l'en-tête et entre les lignes, passent généralement intacts. Les tableaux sans bordures, les en-têtes multiniveaux et les cellules fusionnées sont les endroits où l'information se perd ou s'aplatit ; la section sur les tableaux de la FAQ détaille le sujet.",
          "Le conseil pratique : attendez-vous à l'exactitude sur des données tabulaires propres, et vérifiez tout ce qui est numérique. Un tableau au rendu magnifique peut avoir décalé une seule cellule, et aucune inspection visuelle du Markdown ne le révèle. Comparez quelques cellules avec l'original avant de faire confiance à un tableau converti en production.",
          "Dans un PDF de test, une grille Item/Qty a produit |Item|Qty| et |Paper|3|. La ligne a. Check totals en retrait n’a pas conservé sa hiérarchie de liste. Les modes fidèle et compact donnaient le même résultat ; corrigez le retrait si nécessaire."
        ]
      },
      {
        "h2": "Au-delà de Markdown : HTML, RST et LaTeX",
        "body": [
          "Markdown est la destination par défaut, mais la même chaîne peut transmettre sa sortie à une seconde étape qui fait tourner le moteur pandoc : c'est ainsi que le site produit du reStructuredText et du LaTeX à partir d'une source PDF. Le moteur PDF produit du Markdown, et pandoc lit ce Markdown et écrit le format demandé.",
          "Il y a une raison pour laquelle la chaîne passe par Markdown au lieu de convertir directement. Markdown est l'intermédiaire le plus robuste : le lecteur Markdown de pandoc en reconstruit un modèle de document abstrait, et ce modèle alimente tous les autres writers. Un saut de plus, un chemin éprouvé.",
          "Utilisez la sortie HTML pour coller du contenu rendu dans une page web ou un e-mail, RST pour la documentation Sphinx, LaTeX pour les articles. Mais pour la plupart des sources PDF, le Markdown brut est le livrable, et les autres formats sont des commodités plutôt que l'objectif."
        ]
      },
      {
        "h2": "Quand la conversion est un mauvais choix",
        "body": [
          "Certains PDF sont carrément la mauvaise entrée. Les formulaires remplissables portent leurs données dans des structures de champs, pas dans du texte continu : la conversion donne les étiquettes sans les réponses. Les documents très graphiques, les rapports annuels dont les graphiques sont le contenu principal, et tout ce dont la disposition visuelle porte le sens, comme la poésie aux sauts de ligne délibérés, ressortiront aplatis.",
          "Certificats, pièces d'identité numérisées et diapositives très visuelles sont des documents images déguisés en PDF. Aucune logique de conversion n'extrait du texte stocké en pixels ; cela exige de l'OCR, une étape de prétraitement que cet outil laisse délibérément aux logiciels dédiés.",
          "Pour tout le reste — contrats, articles, rapports, documentation, pages de manuel —, la conversion fonctionne, et souvent bien. Le moyen le plus rapide de savoir de quel côté tombe votre document est de le convertir une fois et de lire les avertissements : une exécution propre, sans page signalée, est un signal fort que la sortie est utilisable telle quelle.",
          "Un PDF mixte peut perdre des pages scannées lors de la conversion directe. Utilisez l’OCR pour les pages concernées et réassemblez le texte. L’OCR ne récupère pas les images originales intégrées."
        ]
      }
    ],
    "cta": "Convertir un PDF en Markdown gratuitement"
  },
  "dateModified": "2027-01-01"
};
