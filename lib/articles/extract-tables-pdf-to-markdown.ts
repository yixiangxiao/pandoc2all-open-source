// 文章：从 PDF 提取表格到 Markdown（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "extract-tables-pdf-to-markdown",
  datePublished: "2026-10-12",
  dateModified: "2027-01-01",
  ctaPath: "/pdf-to-markdown/",
  en: {
    linkTitle: "PDF Tables to Markdown",
    metaTitle: "Extract Tables from PDF to Markdown (Free, In Your Browser)",
    metaDescription:
      "Why tables are the hardest part of PDF conversion, how structure recognition rebuilds them as Markdown pipe tables, and where merged cells still fall short.",
    h1: "Extracting tables from PDF into Markdown",
    intro: [
      "Ask anyone who converts PDFs regularly what breaks most often, and the answer is almost always the same: tables. Headings, paragraphs, and lists convert reliably; tables are the part that needs eyeballing every single time.",
      "This article explains why tables are structurally hard in the PDF format, how modern converters rebuild them into Markdown pipe tables, which table features Markdown cannot express at all, and how to verify a converted table instead of trusting it blindly.",
    ],
    sections: [
      {
        h2: "PDF has no tables — that is the whole problem",
        body: [
          "Word documents, HTML pages, and spreadsheets all have a real table object: rows, columns, cells, spans. The PDF format has none of that. What looks like a table in a PDF is a set of text fragments placed at coordinates, plus optionally a set of drawn lines and rectangles nearby.",
          "That means extracting a table is not retrieval, it is inference. The converter must decide which fragments belong to the same row, which column each belongs to, whether a nearby rule is a cell border or page decoration, and where the table ends and the next paragraph begins.",
          "This is also why the same table can convert perfectly in one PDF and badly in another. The difference is not the table's complexity but how much evidence the document carries: explicit rules and consistent alignment give the detector something to work with, and their absence forces guesswork.",
        ],
      },
      {
        h2: "Ruled tables vs whitespace tables",
        body: [
          "Ruled tables, the ones with visible lines between cells, are the forgiving case. The lines segment the page into regions, each region holds one cell's text, and the structure recognition problem reduces to reading order inside a known grid. Most converters, including the one on this site, handle these well.",
          "Borderless or whitespace-aligned tables are the opposite. With no rules to segment by, the detector clusters text fragments by their coordinates: fragments whose baselines align form a row, fragments whose x-positions cluster form a column. Alignment that is even slightly inconsistent, a cell shifted two points off its column, can ripple into misassigned values.",
          "Financial statements exported from reporting software tend to be ruled and convert cleanly. Tables pasted from decks, tables typeset with only spacing, and tables split across pages with repeated headers are the borderless and fragmented cases where inspection is non-negotiable.",
        ],
      },
      {
        h2: "How structure recognition rebuilds the grid",
        body: [
          "The PDF engine behind this site's converter performs table structure recognition as part of extraction: it detects table regions on the page, segments them into rows and columns, assigns each text fragment to a cell, and emits the result as a GitHub-flavored Markdown pipe table.",
          "That output is the honest, lossy-but-useful common denominator. A pipe table preserves the essential semantics — which value belongs to which row and column header — while discarding visual details like column widths, cell shading, and alignment that Markdown has no way to record.",
          "Recognition quality on public table-extraction benchmarks has improved dramatically in recent years, and engines like this one score far above the naive text-dump approach of copying a PDF and pasting it. But a benchmark score is an average, and your table might be below average. Verification advice follows below, and it exists for a reason.",
        ],
      },
      {
        h2: "What arrives in your Markdown",
        body: [
          "A clean conversion looks exactly like what a human would write: a header row, a separator line, and one row of pipes per data row. Empty cells stay empty, numeric columns keep their values, and the table renders as a proper table on GitHub, in Obsidian, and in every mainstream Markdown renderer.",
          "Surrounding context survives too. The paragraph above the table, the table's caption if it was set as regular text, and the footnotes below it convert as normal content, so the table keeps its context instead of floating unexplained.",
          "What does not survive is any two-dimensional structure beyond rows and columns. Column groups, summary rows that span the table width, and nested sub-headers all get flattened into extra rows or merged into cell text. The data is still there; the shape it took in the original is not.",
        ],
      },
      {
        h2: "Merged cells and other GFM limits",
        body: [
          "GitHub-flavored Markdown pipe tables are deliberately minimal. They have exactly one header row, no cell spans, no row spans, and no alignment beyond per-column left/center/right. Anything richer in the source PDF must be flattened to fit.",
          "A merged cell across three columns becomes text in the first cell and empty cells after it, or text repeated in each. A two-level header becomes a single header row where the levels are joined, sometimes with a separator. Whether that flattening is acceptable depends entirely on what you do next: readable in a document, lossy in a spreadsheet import.",
          "If the destination actually needs the merged structure, the table has outgrown Markdown, not the converter. CSV export from the original source, or a spreadsheet tool's own PDF import, is the better path for that one table — a converter should not be forced to pretend the semantics survived.",
        ],
      },
      {
        h2: "Always spot-check the numbers",
        body: [
          "The failure modes of table conversion are quiet by nature. A shifted column renders as a perfectly ordinary table with one value in the wrong place. A row split by a page break can become two rows. A minus sign read as a hyphen turns a negative into a positive without changing the table's appearance.",
          "So verify proportionally to consequence. For a table in a blog post, glance at it rendered. For a financial or scientific table feeding a report, compare row counts, column sums, and a random sample of cells against the original. For anything feeding a model or a database, this check is part of the pipeline, not an optional step.",
          "The converter helps where it can: pages whose tables look like they need review are flagged in the conversion warnings rather than passed over in silence. Treat those flags as pointers to exactly the rows worth checking first.",
        ],
      },
      {
        h2: "Routing tables onward with Pandoc",
        body: [
          "Once a table is a Markdown pipe table, it is a first-class citizen of the pandoc engine that powers this site's other output formats. Choose HTML output and the table becomes real <table> markup; choose LaTeX and it becomes a tabular; choose RST and it becomes grid syntax.",
          "That second stage is lossless in the sense that pandoc parses the pipe table into a document model before writing, so column alignment and header structure are preserved into every format. What was lost at PDF-to-Markdown time does not come back, but nothing further is lost either.",
          "For most workflows the chain stops at Markdown because that is what the destination speaks. When it does not — a LaTeX paper, a Sphinx site — the conversion path is already there, one dropdown away, running on the same local, private pipeline.",
        ],
      },
    ],
    cta: "Extract a table from PDF",
  },
  zh: {
    linkTitle: "PDF 表格转 Markdown",
    metaTitle: "从 PDF 提取表格转成 Markdown（免费、纯浏览器内完成）",
    metaDescription:
      "表格为什么是 PDF 转换里最难的部分、结构识别如何把它重建为 Markdown 管道表格，以及合并单元格和无边框排版在哪里仍然会失真。文章还会说明如何检查转换后的对齐、数字与合并单元格，并给出遇到错位时的补救办法，适合需要把财务报表、研究数据或产品规格整理进知识库的读者。",
    h1: "把 PDF 里的表格提取成 Markdown",
    intro: [
      "问任何一个经常转 PDF 的人什么东西最容易坏，答案几乎只有一个：表格。标题、段落、列表都转换得很可靠，唯独表格每一次都要人眼把关。",
      "这篇文章讲清楚表格在 PDF 格式里为什么结构性地难、现代转换器怎么把它重建为 Markdown 管道表格、哪些表格特性 Markdown 根本表达不了，以及如何验证一张转换后的表格而不是盲信。",
    ],
    sections: [
      {
        h2: "PDF 没有“表格”这个概念——问题的全部根源",
        body: [
          "Word 文档、HTML 页面、电子表格都有真实的表格对象：行、列、单元格、跨行跨列。PDF 格式什么都没有。你在 PDF 里看到的表格，只是一组按坐标摆放的文本片段，外加附近可选的一堆画线和矩形。",
          "这意味着提取表格不是“取回”，而是“推断”。转换器必须判断哪些片段属于同一行、各自属于哪一列、旁边的线是单元格边框还是页面装饰、表格在哪里结束下一段从哪里开始。",
          "这也解释了为什么同一张表在这个 PDF 里转得很好、在另一个里一塌糊涂。差别不在表格本身的复杂度，而在文档携带了多少证据：明确的框线和一致的对齐给了探测器抓手，它们缺席时就只能靠猜。",
        ],
      },
      {
        h2: "带线表格 vs 空白对齐表格",
        body: [
          "带线表格——单元格之间有可见线条的那种——是宽容的情形。线条把页面切成区域，每个区域放一个单元格的文本，结构识别问题退化成“在已知网格里读顺序”。大多数转换器（包括本站的）都能处理得很好。",
          "无边框、靠空白对齐的表格正相反。没有线可依，探测器只能按坐标聚类文本片段：基线对齐的聚成一行，x 坐标扎堆的聚成一列。对齐哪怕差之毫厘——某个单元格偏出它的列两个点——都会波及整行值的归属。",
          "报表软件导出的财务对账单多半带线，转换干净。从幻灯片贴出来的表、纯靠空格排的表、跨页断开又重复表头的表，属于无边框和碎片化的情形，人眼检查没有商量余地。",
        ],
      },
      {
        h2: "结构识别如何重建网格",
        body: [
          "本站转换器背后的 PDF 引擎把表格结构识别做进了提取流程：检测页面上的表格区域、切分成行列、把每个文本片段归入单元格，然后以 GitHub 风格的 Markdown 管道表格输出。",
          "这个输出是诚实、有损但有用的最大公约数。管道表格保住了最核心的语义——哪个值对应哪个行头列头——同时丢弃 Markdown 无处记录的视觉细节：列宽、底纹、对齐。",
          "近年来公开表格提取基准上的识别质量进步巨大，这类引擎的得分远超“复制粘贴 PDF 文本”的朴素路线。但基准分是平均值，你的表格可能低于平均。下面有验证建议，它存在自有道理。",
        ],
      },
      {
        h2: "你的 Markdown 里会出现什么",
        body: [
          "干净的转换产出的正是人手写的样子：一行表头、一行分隔线、每个数据行一行管道。空单元格保持为空，数字列的值原样保留，表格在 GitHub、Obsidian 和所有主流 Markdown 渲染器里都是真正的表格。",
          "上下文也保留。表格上方的段落、以普通文本排版的表题、下方的脚注都按正常内容转换，表格带着它的上下文，而不是孤零零地悬在那里。",
          "保不住的是行列之外的任何二维结构。列组、横贯整表的汇总行、嵌套的子表头，都会被拍平成额外的行或并进单元格文本。数据还在，它原本的形状不在了。",
        ],
      },
      {
        h2: "合并单元格和 GFM 的天花板",
        body: [
          "GitHub 风格的管道表格刻意保持极简：恰好一行表头、没有单元格跨列、没有跨行、除每列左/中/右对齐外没有任何合并。源 PDF 里任何更富的结构都必须拍平来适配。",
          "横跨三列的合并单元格会变成首格有文本、后两格为空，或者每个格子都重复一遍。两级表头变成一行表头，层级用分隔符拼起来。拍平能不能接受完全取决于下一步：在文档里读没问题，导进电子表格就有损。",
          "如果目的地真的需要合并结构，说明这张表已经超出了 Markdown 的能力范围，而不是转换器的。对那一张表，从原始来源导出 CSV、或用电子表格软件自己的 PDF 导入，才是更好的路——不该逼转换器假装语义还在。",
        ],
      },
      {
        h2: "数字永远要抽查",
        body: [
          "表格转换的失败模式天然安静。挪了一列的表格渲染出来完全正常，只是有一个值站错了位置。被分页切断的行会变成两行。负号被读成连字符，负数变正数，表格外观毫无变化。",
          "所以验证力度要和后果成正比。博客文章里的表格，渲染后扫一眼；进报告的财务或科研表格，对行数、列合计、随机抽样单元格和原文核对；喂给模型或数据库的任何表格，这一步是管线的一部分，不是可选项。",
          "转换器能帮的地方它会帮：看起来需要复核的页面会在转换警告里被标记出来，而不是沉默放过。把这些标记当作指针——指向最值得先查的那几行。",
        ],
      },
      {
        h2: "用 Pandoc 把表格送往更远",
        body: [
          "表格一旦成为 Markdown 管道表，就是本站其他输出格式背后的 pandoc 引擎里的一等公民。选 HTML 输出，表格变成真正的 <table> 标记；选 LaTeX，变成 tabular；选 RST，变成 grid 语法。",
          "第二级转换是无损的：pandoc 先把管道表解析进文档模型再写出，列对齐和表头结构在每种格式里都保留。PDF 转 Markdown 那一步丢掉的东西不会回来，但后续也不再丢任何东西。",
          "大多数工作流到 Markdown 就停了，因为目的地只说 Markdown。当目的地不是——LaTeX 论文、Sphinx 站点——转换路径已经铺好，一个下拉框的事，跑在同一条本地私密的管线上。",
        ],
      },
    ],
    cta: "从 PDF 提取表格",
  },
  de: {
    linkTitle: "PDF-Tabellen zu Markdown",
    metaTitle: "PDF-Tabellen zu Markdown extrahieren (kostenlos im Browser)",
    metaDescription:
      "Warum Tabellen der härteste Teil der PDF-Konvertierung sind, wie Strukturerkennung sie als Markdown-Pipe-Tables aufbaut und wo verbundene Zellen noch scheitern.",
    h1: "Tabellen aus PDF in Markdown extrahieren",
    intro: [
      "Fragen Sie jemanden, der regelmäßig PDFs konvertiert, was am häufigsten kaputtgeht – die Antwort ist fast immer dieselbe: Tabellen. Überschriften, Absätze und Listen werden zuverlässig konvertiert; Tabellen sind der Teil, der jedes einzelne Mal nachgeprüft werden muss.",
      "Dieser Artikel erklärt, warum Tabellen im PDF-Format strukturell schwierig sind, wie moderne Konverter sie in Markdown-Pipe-Tables wieder aufbauen, welche Tabellenfunktionen Markdown gar nicht ausdrücken kann und wie Sie eine konvertierte Tabelle überprüfen, statt ihr blind zu vertrauen.",
    ],
    sections: [
      {
        h2: "PDF kennt keine Tabellen – das ist das ganze Problem",
        body: [
          "Word-Dokumente, HTML-Seiten und Tabellenkalkulationen haben ein echtes Tabellenobjekt: Zeilen, Spalten, Zellen, Verbindungen. Das PDF-Format hat nichts davon. Was in einer PDF wie eine Tabelle aussieht, ist eine Menge von Textfragmenten an Koordinaten, plus optional ein paar gezeichnete Linien und Rechtecke in der Nähe.",
          "Das bedeutet: Eine Tabelle zu extrahieren ist kein Abrufen, sondern ein Schlussfolgern. Der Konverter muss entscheiden, welche Fragmente zur selben Zeile gehören, zu welcher Spalte jedes gehört, ob eine nahe Linie ein Zellenrand oder eine Seitendekoration ist und wo die Tabelle endet und der nächste Absatz beginnt.",
          "Das erklärt auch, warum dieselbe Tabelle in einer PDF perfekt und in einer anderen miserabel konvertiert wird. Der Unterschied liegt nicht in der Komplexität der Tabelle, sondern darin, wie viele Anhaltspunkte das Dokument liefert: Deutliche Linien und konsistente Ausrichtung geben der Erkennung etwas zum Arbeiten; fehlen sie, bleibt nur Raten.",
        ],
      },
      {
        h2: "Liniertabellen vs. Leerraumtabellen",
        body: [
          "Liniertabellen – solche mit sichtbaren Linien zwischen den Zellen – sind der dankbare Fall. Die Linien unterteilen die Seite in Bereiche, jeder Bereich enthält den Text einer Zelle, und das Strukturerkennungsproblem reduziert sich auf die Lesereihenfolge innerhalb eines bekannten Rasters. Die meisten Konverter, auch der auf dieser Website, kommen damit gut zurecht.",
          "Rahmenlose, an Leerräumen ausgerichtete Tabellen sind das Gegenteil. Ohne Linien als Orientierung clustert die Erkennung Textfragmente nach ihren Koordinaten: Fragmente mit ausgerichteten Grundlinien bilden eine Zeile, Fragmente mit gruppierten x-Positionen eine Spalte. Schon eine minimal inkonsistente Ausrichtung – eine Zelle, die zwei Punkte neben ihrer Spalte liegt – kann falsch zugeordnete Werte zur Folge haben.",
          "Aus Berichtssoftware exportierte Finanzausweise sind meist liniert und werden sauber konvertiert. Aus Präsentationen kopierte Tabellen, nur mit Abständen gesetzte Tabellen und über Seitenumbrüche verteilte Tabellen mit wiederholten Kopfzeilen sind die rahmenlosen, fragmentierten Fälle, bei denen eine Kontrolle unverzichtbar ist.",
        ],
      },
      {
        h2: "Wie die Strukturerkennung das Raster wieder aufbaut",
        body: [
          "Die PDF-Engine hinter dem Konverter dieser Website führt die Tabellenstrukturerkennung als Teil der Extraktion durch: Sie erkennt Tabellenbereiche auf der Seite, segmentiert sie in Zeilen und Spalten, ordnet jedes Textfragment einer Zelle zu und gibt das Ergebnis als GitHub-Flavored-Markdown-Pipe-Table aus.",
          "Diese Ausgabe ist der ehrliche, verlustbehaftete, aber nützliche gemeinsame Nenner. Eine Pipe-Table bewahrt die wesentliche Semantik – welcher Wert zu welcher Zeilen- und Spaltenüberschrift gehört – und verwirft dabei visuelle Details wie Spaltenbreiten, Zellenschattierungen und Ausrichtung, für die Markdown keine Ausdrucksmöglichkeit hat.",
          "Die Erkennungsqualität hat sich in öffentlichen Benchmarks zur Tabellenextraktion in den letzten Jahren deutlich verbessert, und Engines wie diese liegen weit über dem naiven Ansatz, eine PDF zu kopieren und den Text einzufügen. Aber ein Benchmark-Wert ist ein Durchschnitt – und Ihre Tabelle könnte unterdurchschnittlich sein. Hinweise zur Überprüfung folgen unten, und sie haben ihren Grund.",
        ],
      },
      {
        h2: "Was in Ihrem Markdown ankommt",
        body: [
          "Eine saubere Konvertierung sieht genau so aus, wie es ein Mensch schreiben würde: eine Kopfzeile, eine Trennlinie und eine Pipe-Zeile pro Datenzeile. Leere Zellen bleiben leer, numerische Spalten behalten ihre Werte, und die Tabelle wird auf GitHub, in Obsidian und in jedem gängigen Markdown-Renderer als echte Tabelle dargestellt.",
          "Auch der umgebende Kontext bleibt erhalten. Der Absatz über der Tabelle, die Tabellenüberschrift, sofern sie als normaler Text gesetzt war, und die Fußnoten darunter werden als normale Inhalte konvertiert – die Tabelle behält also ihren Kontext, statt unerklärt für sich zu stehen.",
          "Was nicht überlebt, ist jede zweidimensionale Struktur jenseits von Zeilen und Spalten. Spaltengruppen, über die gesamte Tabellenbreite reichende Summenzeilen und verschachtelte Unterüberschriften werden zu zusätzlichen Zeilen verflacht oder in Zellentext eingearbeitet. Die Daten sind noch da; die Form, die sie im Original hatten, nicht.",
        ],
      },
      {
        h2: "Verbundene Zellen und andere GFM-Grenzen",
        body: [
          "GitHub-Flavored-Markdown-Pipe-Tables sind bewusst minimal gehalten. Sie haben genau eine Kopfzeile, keine Zellverbindungen, keine Zeilenverbindungen und keine Ausrichtung außer links/zentriert/rechts pro Spalte. Alles Reichhaltigere in der Quell-PDF muss verflacht werden, um zu passen.",
          "Eine über drei Spalten verbundene Zelle wird zu Text in der ersten Zelle mit leeren Zellen danach – oder zu in jeder Zelle wiederholtem Text. Eine zweistufige Kopfzeile wird zu einer einzigen Kopfzeile, in der die Ebenen verbunden sind, manchmal mit einem Trennzeichen. Ob diese Verflachung akzeptabel ist, hängt ganz davon ab, was Sie als Nächstes tun: lesbar in einem Dokument, verlustbehaftet beim Import in eine Tabellenkalkulation.",
          "Wenn das Ziel die verbundene Struktur tatsächlich braucht, ist die Tabelle über Markdown hinausgewachsen, nicht über den Konverter. Ein CSV-Export aus der Originalquelle oder der eigene PDF-Import eines Tabellenprogramms ist für diese eine Tabelle der bessere Weg – ein Konverter sollte nicht gezwungen werden, so zu tun, als hätte die Semantik überlebt.",
        ],
      },
      {
        h2: "Kontrollieren Sie die Zahlen stichprobenartig",
        body: [
          "Die Fehlermodi der Tabellenkonvertierung sind von Natur aus leise. Eine verschobene Spalte wird als völlig normale Tabelle mit einem Wert an der falschen Stelle dargestellt. Eine durch einen Seitenumbruch geteilte Zeile kann zu zwei Zeilen werden. Ein als Bindestrich gelesenes Minuszeichen macht aus einer negativen eine positive Zahl, ohne das Erscheinungsbild der Tabelle zu ändern.",
          "Überprüfen Sie also proportional zur Tragweite. Bei einer Tabelle in einem Blogbeitrag genügt ein Blick auf die gerenderte Version. Bei einer Finanz- oder Wissenschaftstabelle, die in einen Bericht einfließt, vergleichen Sie Zeilenanzahl, Spaltensummen und eine Stichprobe von Zellen mit dem Original. Bei allem, was in ein Modell oder eine Datenbank fließt, ist diese Prüfung Teil der Pipeline, kein optionaler Schritt.",
          "Der Konverter hilft, wo er kann: Seiten, deren Tabellen überprüfungsbedürftig wirken, werden in den Konvertierungswarnungen markiert, statt stillschweigend übergangen zu werden. Behandeln Sie diese Markierungen als Hinweise auf genau die Zeilen, die zuerst geprüft werden sollten.",
        ],
      },
      {
        h2: "Tabellen mit Pandoc weiterreichen",
        body: [
          "Sobald eine Tabelle eine Markdown-Pipe-Table ist, ist sie ein erstklassiger Bestandteil der Pandoc-Engine, die die anderen Ausgabeformate dieser Website antreibt. Wählen Sie HTML als Ausgabe, wird die Tabelle zu echtem <table>-Markup; wählen Sie LaTeX, wird sie zu einer tabular-Umgebung; wählen Sie RST, wird sie zu Grid-Syntax.",
          "Diese zweite Stufe ist insofern verlustfrei, als Pandoc die Pipe-Table vor dem Schreiben in ein Dokumentmodell parst, sodass Spaltenausrichtung und Kopfstruktur in jedem Format erhalten bleiben. Was beim PDF-zu-Markdown-Schritt verloren ging, kommt nicht zurück – aber es geht auch nichts weiter verloren.",
          "Für die meisten Workflows endet die Kette bei Markdown, weil das Ziel Markdown spricht. Wenn nicht – eine LaTeX-Arbeit, eine Sphinx-Site –, ist der Konvertierungspfad bereits da, einen Dropdown-Eintrag entfernt, und läuft auf derselben lokalen, privaten Pipeline.",
        ],
      },
    ],
    cta: "PDF kostenlos konvertieren",
  },
  es: {
    linkTitle: "Tablas PDF a Markdown",
    metaTitle: "Extraer tablas de PDF a Markdown (gratis, en tu navegador)",
    metaDescription:
      "Por qué las tablas son lo más difícil en un PDF, cómo el reconocimiento las reconstruye en pipe tables de Markdown y dónde fallan las celdas combinadas.",
    h1: "Extraer tablas de un PDF a Markdown",
    intro: [
      "Pregunta a cualquiera que convierta PDF con regularidad qué es lo que más se rompe, y la respuesta casi siempre es la misma: las tablas. Los encabezados, los párrafos y las listas se convierten de forma fiable; las tablas son la parte que hay que revisar a ojo cada vez.",
      "Este artículo explica por qué las tablas son estructuralmente difíciles en el formato PDF, cómo los conversores modernos las reconstruyen en pipe tables de Markdown, qué características de las tablas Markdown no puede expresar en absoluto y cómo verificar una tabla convertida en lugar de confiar ciegamente.",
    ],
    sections: [
      {
        h2: "El PDF no tiene tablas: ese es todo el problema",
        body: [
          "Los documentos de Word, las páginas HTML y las hojas de cálculo tienen un objeto de tabla real: filas, columnas, celdas, combinaciones. El formato PDF no tiene nada de eso. Lo que parece una tabla en un PDF es un conjunto de fragmentos de texto colocados en coordenadas, más, opcionalmente, algunas líneas y rectángulos dibujados cerca.",
          "Eso significa que extraer una tabla no es recuperarla, es inferirla. El conversor debe decidir qué fragmentos pertenecen a la misma fila, a qué columna pertenece cada uno, si una línea cercana es un borde de celda o una decoración de página, y dónde termina la tabla y comienza el siguiente párrafo.",
          "Esto también explica por qué la misma tabla se convierte a la perfección en un PDF y mal en otro. La diferencia no está en la complejidad de la tabla, sino en cuánta evidencia aporta el documento: líneas explícitas y una alineación consistente le dan al detector algo con lo que trabajar, y su ausencia obliga a adivinar.",
        ],
      },
      {
        h2: "Tablas con líneas frente a tablas de espacios en blanco",
        body: [
          "Las tablas con líneas, las que tienen líneas visibles entre celdas, son el caso sencillo. Las líneas dividen la página en regiones, cada región contiene el texto de una celda, y el problema de reconocimiento de estructura se reduce al orden de lectura dentro de una cuadrícula conocida. La mayoría de los conversores, incluido el de este sitio, las manejan bien.",
          "Las tablas sin bordes, alineadas por espacios, son lo contrario. Sin líneas por las que segmentar, el detector agrupa los fragmentos de texto por sus coordenadas: los fragmentos cuyas líneas de base se alinean forman una fila; los que se agrupan en posiciones x, una columna. Una alineación incluso ligeramente inconsistente —una celda desplazada dos puntos de su columna— puede derivar en valores mal asignados.",
          "Los estados financieros exportados desde software de informes suelen llevar líneas y se convierten limpiamente. Las tablas pegadas desde presentaciones, las compuestas solo con espaciado y las partidas entre páginas con encabezados repetidos son los casos sin bordes y fragmentados en los que la inspección no es negociable.",
        ],
      },
      {
        h2: "Cómo el reconocimiento de estructura reconstruye la cuadrícula",
        body: [
          "El motor PDF detrás del conversor de este sitio realiza el reconocimiento de estructura de tablas como parte de la extracción: detecta las regiones de tabla en la página, las segmenta en filas y columnas, asigna cada fragmento de texto a una celda y emite el resultado como una pipe table de Markdown con estilo GitHub.",
          "Esa salida es el denominador común honesto, con pérdidas pero útil. Una pipe table conserva la semántica esencial —qué valor pertenece a qué encabezado de fila y columna— mientras descarta detalles visuales como anchos de columna, sombreado de celdas y alineación, que Markdown no tiene forma de registrar.",
          "La calidad del reconocimiento en los benchmarks públicos de extracción de tablas ha mejorado enormemente en los últimos años, y motores como este puntúan muy por encima del enfoque ingenuo de copiar un PDF y pegarlo. Pero una puntuación de benchmark es un promedio, y tu tabla puede estar por debajo. A continuación hay consejos de verificación, y existen por una razón.",
        ],
      },
      {
        h2: "Lo que llega a tu Markdown",
        body: [
          "Una conversión limpia se ve exactamente como lo que escribiría una persona: una fila de encabezado, una línea separadora y una fila de pipes por fila de datos. Las celdas vacías permanecen vacías, las columnas numéricas conservan sus valores y la tabla se renderiza como una tabla de verdad en GitHub, en Obsidian y en cualquier renderizador de Markdown convencional.",
          "El contexto que la rodea también sobrevive. El párrafo sobre la tabla, el título de la tabla si estaba compuesto como texto normal y las notas al pie debajo se convierten como contenido normal, de modo que la tabla conserva su contexto en lugar de quedar flotando sin explicación.",
          "Lo que no sobrevive es cualquier estructura bidimensional más allá de filas y columnas. Los grupos de columnas, las filas de resumen que abarcan todo el ancho y los subencabezados anidados se aplastan en filas adicionales o se funden en el texto de las celdas. Los datos siguen ahí; la forma que tenían en el original, no.",
        ],
      },
      {
        h2: "Celdas combinadas y otros límites de GFM",
        body: [
          "Las pipe tables de Markdown con estilo GitHub son deliberadamente mínimas. Tienen exactamente una fila de encabezado, sin combinación de celdas, sin combinación de filas y sin alineación más allá de izquierda/centro/derecha por columna. Cualquier cosa más rica en el PDF de origen debe aplanarse para encajar.",
          "Una celda combinada en tres columnas se convierte en texto en la primera celda y celdas vacías después, o en texto repetido en cada una. Un encabezado de dos niveles se convierte en una sola fila de encabezado donde los niveles se unen, a veces con un separador. Si ese aplanamiento es aceptable depende por completo de lo que hagas después: legible en un documento, con pérdidas en una importación a hoja de cálculo.",
          "Si el destino realmente necesita la estructura combinada, la tabla ha superado a Markdown, no al conversor. Exportar CSV desde la fuente original, o la propia importación de PDF de una herramienta de hojas de cálculo, es el mejor camino para esa tabla: no se debe obligar a un conversor a fingir que la semántica sobrevivió.",
        ],
      },
      {
        h2: "Haz comprobaciones puntuales de los números",
        body: [
          "Los modos de fallo de la conversión de tablas son silenciosos por naturaleza. Una columna desplazada se renderiza como una tabla perfectamente normal con un valor en el lugar equivocado. Una fila partida por un salto de página puede convertirse en dos filas. Un signo menos leído como un guion convierte un negativo en positivo sin cambiar el aspecto de la tabla.",
          "Así que verifica en proporción a las consecuencias. Para una tabla en una entrada de blog, échale un vistazo renderizada. Para una tabla financiera o científica que alimenta un informe, compara el recuento de filas, las sumas de columnas y una muestra aleatoria de celdas con el original. Para cualquier cosa que alimente un modelo o una base de datos, esta comprobación forma parte del pipeline, no es un paso opcional.",
          "El conversor ayuda donde puede: las páginas cuyas tablas parecen necesitar revisión se marcan en las advertencias de conversión en lugar de pasarse por alto en silencio. Trata esas marcas como señales hacia exactamente las filas que conviene comprobar primero.",
        ],
      },
      {
        h2: "Enviar las tablas más lejos con Pandoc",
        body: [
          "Una vez que una tabla es una pipe table de Markdown, es ciudadana de primera clase del motor Pandoc que impulsa los demás formatos de salida de este sitio. Elige la salida HTML y la tabla se convierte en marcado <table> real; elige LaTeX y se convierte en un tabular; elige RST y se convierte en sintaxis grid.",
          "Esa segunda etapa no tiene pérdidas en el sentido de que Pandoc analiza la pipe table en un modelo de documento antes de escribir, de modo que la alineación de columnas y la estructura del encabezado se conservan en cada formato. Lo que se perdió en el paso de PDF a Markdown no vuelve, pero tampoco se pierde nada más.",
          "En la mayoría de los flujos de trabajo la cadena se detiene en Markdown porque es lo que habla el destino. Cuando no lo es —un artículo en LaTeX, un sitio en Sphinx—, la ruta de conversión ya está ahí, a un desplegable de distancia, ejecutándose en el mismo pipeline local y privado.",
        ],
      },
    ],
    cta: "Convertir PDF gratis",
  },
  ja: {
    linkTitle: "PDF の表を Markdown に変換",
    metaTitle: "PDF から表を抽出して Markdown に変換（無料・ブラウザ内で完結）",
    metaDescription:
      "表が PDF 変換で最も難しい部分である理由、表構造認識がそれを Markdown の pipe table として再構築する仕組み、結合セルや罫線なしレイアウトがいまだに苦手な理由、そして変換結果を鵜呑みにせず検証する方法を詳しく解説します。",
    h1: "PDF から表を抽出して Markdown にする",
    intro: [
      "PDF をよく変換する人に、いちばんよく壊れるのは何かと尋ねると、答えはほぼいつも同じです。表です。見出し、段落、リストは安定して変換できますが、表だけは毎回目視での確認が欠かせません。",
      "この記事では、PDF 形式で表が構造的に難しい理由、最新のコンバーターが表を Markdown の pipe table に再構築する仕組み、Markdown ではまったく表現できない表の機能、そして変換後の表を盲信せず検証する方法を説明します。",
    ],
    sections: [
      {
        h2: "PDF に「表」は存在しない――それが問題のすべてです",
        body: [
          "Word 文書、HTML ページ、スプレッドシートには、行・列・セル・結合を持つ本物の表オブジェクトがあります。PDF 形式にはそれが一切ありません。PDF で表に見えるものは、座標に配置されたテキスト断片の集まりに、任意で描かれた近くの線や矩形が加わったものにすぎません。",
          "つまり、表の抽出は「取り出し」ではなく「推論」です。コンバーターは、どの断片が同じ行に属するか、それぞれがどの列に属するか、近くの罫線がセルの境界なのかページの装飾なのか、表がどこで終わり次の段落がどこから始まるかを判断しなければなりません。",
          "同じ表がある PDF では完璧に、別の PDF ではひどく変換されるのもこのためです。違いは表の複雑さではなく、文書がどれだけの証拠を持っているかです。明確な罫線と一貫した整列は検出器の手がかりになり、それがなければ推測に頼るしかありません。",
        ],
      },
      {
        h2: "罫線ありの表と空白整列の表",
        body: [
          "セル間に見える線がある罫線ありの表は、扱いやすいケースです。線がページを領域に分割し、各領域に 1 つのセルのテキストが収まるため、構造認識の問題は「既知のグリッド内での読み順」にまで単純化されます。このサイトのコンバーターを含め、ほとんどのコンバーターはこれをうまく処理します。",
          "罫線なし・空白で整列された表はその逆です。分割の手がかりとなる線がないため、検出器は座標でテキスト断片をクラスタリングします。ベースラインが揃う断片が行になり、x 座標が集まる断片が列になります。わずかにずれた整列――セルが列から 2 ポイントずれているだけでも――値の割り当てミスへと波及しかねません。",
          "レポートソフトからエクスポートされた財務諸表は罫線があることが多く、きれいに変換されます。スライドから貼り付けた表、余白だけで組まれた表、ページをまたいで分割されヘッダーが繰り返される表は、罫線なし・断片化のケースであり、目視確認は絶対に省略できません。",
        ],
      },
      {
        h2: "構造認識がグリッドを再構築する仕組み",
        body: [
          "このサイトのコンバーターを支える PDF エンジンは、抽出処理の一環として表構造認識を行います。ページ上の表領域を検出し、行と列に分割し、各テキスト断片をセルに割り当て、結果を GitHub 風 Markdown の pipe table として出力します。",
          "この出力は、正直で、不可逆だが有用な共通分母です。pipe table は「どの値がどの行ヘッダー・列ヘッダーに対応するか」という本質的な意味を保ちつつ、列幅、セルの網掛け、整列といった Markdown では記録しようのない視覚的詳細を捨てます。",
          "公開されている表抽出ベンチマークでの認識精度は近年劇的に向上し、この種のエンジンは「PDF をコピーして貼り付ける」素朴な方法を大きく上回るスコアを出します。ただしベンチマークのスコアは平均値であり、あなたの表は平均以下かもしれません。検証のアドバイスは後述しますが、それには理由があります。",
        ],
      },
      {
        h2: "Markdown 側に届くもの",
        body: [
          "きれいに変換された結果は、人間が手で書くものとまったく同じ見た目です。ヘッダー行、区切り行、データ行ごとの pipe 行。空のセルは空のまま、数値列は値を保ち、GitHub、Obsidian、あらゆる主要 Markdown レンダラーで正しい表として表示されます。",
          "周囲のコンテキストも生き残ります。表の上の段落、通常のテキストとして組まれた表のキャプション、下の脚注は通常のコンテンツとして変換されるため、表は説明なく浮くのではなく、文脈を保ったままになります。",
          "残らないのは、行と列を超えた二次元構造です。列グループ、表全体にまたがる集計行、入れ子のサブヘッダーは、すべて追加の行に平坦化されるか、セルのテキストに吸収されます。データは残っていますが、元の形は失われます。",
        ],
      },
      {
        h2: "結合セルと GFM の限界",
        body: [
          "GitHub 風 Markdown の pipe table は意図的に最小限に設計されています。ヘッダー行はちょうど 1 行、セルの結合も行の結合もなく、整列も列ごとの左・中央・右のみです。元の PDF にそれ以上のリッチな構造があれば、収まるように平坦化しなければなりません。",
          "3 列にまたがる結合セルは、先頭のセルにテキストが入り後続が空になるか、各セルにテキストが繰り返されます。2 段のヘッダーは 1 行のヘッダーになり、階層が区切り文字などで連結されます。その平坦化が許容できるかどうかは、次に何をするか次第です。文書で読む分には問題なく、スプレッドシートへのインポートでは情報が欠落します。",
          "出力先が本当に結合構造を必要とするなら、その表はコンバーターではなく Markdown の枠を超えています。その 1 枚の表には、元のソースからの CSV エクスポートや、スプレッドシートツール自身の PDF インポートが適しています。コンバーターに意味が生き残ったふりを強いるべきではありません。",
        ],
      },
      {
        h2: "数字は必ずスポットチェックを",
        body: [
          "表変換の失敗は本質的に静かです。列がずれても、普通の表として表示され、値が 1 つ間違った場所にあるだけです。改ページで分かれた行は 2 行になることがあります。マイナス記号がハイフンと読み取られれば、見た目を変えずに負の数が正の数になります。",
          "だから、影響の大きさに比例して検証してください。ブログ記事の表なら、レンダリング結果をざっと見るだけで十分です。レポートに使う財務・科学の表なら、行数、列の合計、ランダムに選んだセルを原本と照合します。モデルやデータベースに流し込むものなら、このチェックは任意のステップではなく、パイプラインの一部です。",
          "コンバーターはできる範囲で助けます。確認が必要そうな表があるページは、黙って見過ごすのではなく、変換時の警告でフラグが立てられます。そのフラグは、まず確認すべき行への道標として扱ってください。",
        ],
      },
      {
        h2: "Pandoc で表を次へ送る",
        body: [
          "表が Markdown の pipe table になれば、このサイトの他の出力形式を支える Pandoc エンジンの第一級市民です。HTML 出力を選べば本物の <table> マークアップに、LaTeX を選べば tabular に、RST を選べば grid 構文になります。",
          "この第 2 段階は、Pandoc が書き出す前に pipe table を文書モデルにパースするため、列の整列やヘッダー構造がすべての形式で保持されるという意味で無損失です。PDF→Markdown の時点で失われたものは戻りませんが、それ以上失われることもありません。",
          "多くのワークフローでは、出力先が Markdown を話すため、チェーンは Markdown で止まります。LaTeX の論文や Sphinx のサイトのようにそうでない場合でも、変換パスはすでに用意されており、同じローカルでプライベートなパイプライン上を、ドロップダウン 1 つで進めます。",
        ],
      },
    ],
    cta: "PDF を無料で変換",
  },
  fr: {
    linkTitle: "Tableaux PDF vers Markdown",
    metaTitle: "Extraire des tableaux PDF en Markdown (gratuit, navigateur)",
    metaDescription:
      "Pourquoi les tableaux sont le point le plus dur d'un PDF, comment la structure les reconstruit en pipe tables Markdown et où les cellules fusionnées échouent.",
    h1: "Extraire des tableaux d'un PDF vers Markdown",
    intro: [
      "Demandez à quiconque convertit régulièrement des PDF ce qui casse le plus souvent : la réponse est presque toujours la même, les tableaux. Titres, paragraphes et listes se convertissent de façon fiable ; les tableaux sont la partie à vérifier visuellement à chaque fois.",
      "Cet article explique pourquoi les tableaux sont structurellement difficiles dans le format PDF, comment les convertisseurs modernes les reconstruisent en pipe tables Markdown, quelles fonctionnalités de tableau Markdown ne peut absolument pas exprimer, et comment vérifier un tableau converti au lieu de lui faire aveuglément confiance.",
    ],
    sections: [
      {
        h2: "Le PDF n'a pas de tableaux — c'est tout le problème",
        body: [
          "Les documents Word, les pages HTML et les tableurs possèdent un véritable objet tableau : lignes, colonnes, cellules, fusions. Le format PDF n'a rien de tout cela. Ce qui ressemble à un tableau dans un PDF est un ensemble de fragments de texte placés à des coordonnées, plus, éventuellement, quelques lignes et rectangles dessinés à proximité.",
          "Cela signifie qu'extraire un tableau n'est pas une récupération, mais une inférence. Le convertisseur doit décider quels fragments appartiennent à la même ligne, à quelle colonne chacun appartient, si une ligne proche est une bordure de cellule ou une décoration de page, et où le tableau se termine et où le paragraphe suivant commence.",
          "C'est aussi pourquoi un même tableau peut se convertir parfaitement dans un PDF et mal dans un autre. La différence ne tient pas à la complexité du tableau, mais à la quantité d'indices que le document transporte : des lignes explicites et un alignement cohérent donnent au détecteur de quoi travailler ; leur absence le condamne à deviner.",
        ],
      },
      {
        h2: "Tableaux à lignes contre tableaux à espaces",
        body: [
          "Les tableaux à lignes, ceux qui ont des lignes visibles entre les cellules, sont le cas indulgent. Les lignes segmentent la page en régions, chaque région contient le texte d'une cellule, et le problème de reconnaissance de structure se réduit à l'ordre de lecture dans une grille connue. La plupart des convertisseurs, y compris celui de ce site, les gèrent bien.",
          "Les tableaux sans bordures, alignés par des espaces, sont l'inverse. Sans lignes pour segmenter, le détecteur regroupe les fragments de texte par leurs coordonnées : les fragments dont les lignes de base s'alignent forment une ligne, ceux dont les positions x se regroupent forment une colonne. Un alignement même légèrement incohérent — une cellule décalée de deux points par rapport à sa colonne — peut se propager en valeurs mal attribuées.",
          "Les états financiers exportés depuis des logiciels de reporting ont généralement des lignes et se convertissent proprement. Les tableaux collés depuis des présentations, les tableaux composés uniquement d'espacements et les tableaux coupés entre pages avec en-têtes répétés sont les cas sans bordures et fragmentés où l'inspection est non négociable.",
        ],
      },
      {
        h2: "Comment la reconnaissance de structure reconstruit la grille",
        body: [
          "Le moteur PDF derrière le convertisseur de ce site effectue la reconnaissance de structure de tableau dans le cadre de l'extraction : il détecte les régions de tableau sur la page, les segmente en lignes et colonnes, attribue chaque fragment de texte à une cellule et produit le résultat sous forme de pipe table Markdown à la GitHub.",
          "Ce résultat est le dénominateur commun honnête, avec pertes mais utile. Une pipe table préserve la sémantique essentielle — quelle valeur appartient à quel en-tête de ligne et de colonne — tout en écartant les détails visuels comme les largeurs de colonnes, les ombrages de cellules et l'alignement, que Markdown n'a aucun moyen d'enregistrer.",
          "La qualité de reconnaissance sur les benchmarks publics d'extraction de tableaux s'est nettement améliorée ces dernières années, et des moteurs comme celui-ci obtiennent des scores bien supérieurs à l'approche naïve consistant à copier un PDF et à le coller. Mais un score de benchmark est une moyenne, et votre tableau peut être en dessous. Des conseils de vérification suivent, et ils existent pour une raison.",
        ],
      },
      {
        h2: "Ce qui arrive dans votre Markdown",
        body: [
          "Une conversion propre ressemble exactement à ce qu'un humain écrirait : une ligne d'en-tête, une ligne de séparation et une ligne de pipes par ligne de données. Les cellules vides restent vides, les colonnes numériques gardent leurs valeurs, et le tableau s'affiche comme un vrai tableau sur GitHub, dans Obsidian et dans tous les moteurs de rendu Markdown courants.",
          "Le contexte environnant survit aussi. Le paragraphe au-dessus du tableau, sa légende si elle était composée en texte normal, et les notes de bas de page en dessous se convertissent comme du contenu normal : le tableau garde son contexte au lieu de flotter sans explication.",
          "Ce qui ne survit pas, c'est toute structure bidimensionnelle au-delà des lignes et colonnes. Les groupes de colonnes, les lignes de synthèse qui couvrent toute la largeur et les sous-en-têtes imbriqués sont aplaties en lignes supplémentaires ou fusionnés dans le texte des cellules. Les données sont toujours là ; la forme qu'elles avaient dans l'original ne l'est plus.",
        ],
      },
      {
        h2: "Cellules fusionnées et autres limites de GFM",
        body: [
          "Les pipe tables Markdown à la GitHub sont volontairement minimales. Elles ont exactement une ligne d'en-tête, aucune fusion de cellules, aucune fusion de lignes et aucun alignement au-delà de gauche/centré/droite par colonne. Tout ce qui est plus riche dans le PDF source doit être aplati pour tenir.",
          "Une cellule fusionnée sur trois colonnes devient du texte dans la première cellule suivi de cellules vides, ou du texte répété dans chacune. Un en-tête à deux niveaux devient une seule ligne d'en-tête où les niveaux sont joints, parfois avec un séparateur. Que cet aplatissement soit acceptable dépend entièrement de ce que vous faites ensuite : lisible dans un document, avec pertes dans un import de tableur.",
          "Si la destination a réellement besoin de la structure fusionnée, le tableau a dépassé Markdown, pas le convertisseur. L'export CSV depuis la source d'origine, ou l'import PDF propre à un tableur, est la meilleure voie pour ce tableau-là — un convertisseur ne devrait pas être forcé de faire semblant que la sémantique a survécu.",
        ],
      },
      {
        h2: "Vérifiez toujours les chiffres par échantillonnage",
        body: [
          "Les modes d'échec de la conversion de tableaux sont silencieux par nature. Une colonne décalée s'affiche comme un tableau parfaitement ordinaire avec une valeur au mauvais endroit. Une ligne coupée par un saut de page peut devenir deux lignes. Un signe moins lu comme un trait d'union transforme un négatif en positif sans changer l'apparence du tableau.",
          "Vérifiez donc proportionnellement aux conséquences. Pour un tableau dans un article de blog, jetez un œil au rendu. Pour un tableau financier ou scientifique alimentant un rapport, comparez le nombre de lignes, les sommes de colonnes et un échantillon aléatoire de cellules avec l'original. Pour tout ce qui alimente un modèle ou une base de données, cette vérification fait partie du pipeline, ce n'est pas une étape optionnelle.",
          "Le convertisseur aide là où il peut : les pages dont les tableaux semblent nécessiter une révision sont signalées dans les avertissements de conversion au lieu d'être passées sous silence. Traitez ces signaux comme des pointeurs vers exactement les lignes à vérifier en premier.",
        ],
      },
      {
        h2: "Acheminer les tableaux plus loin avec Pandoc",
        body: [
          "Une fois qu'un tableau est une pipe table Markdown, il est un citoyen de premier ordre du moteur Pandoc qui alimente les autres formats de sortie de ce site. Choisissez la sortie HTML et le tableau devient un véritable balisage <table> ; choisissez LaTeX et il devient un tabular ; choisissez RST et il devient une syntaxe grid.",
          "Cette seconde étape est sans perte en ce sens que Pandoc analyse la pipe table dans un modèle de document avant d'écrire : l'alignement des colonnes et la structure d'en-tête sont préservés dans chaque format. Ce qui a été perdu au moment du PDF vers Markdown ne revient pas, mais rien de plus ne se perd non plus.",
          "Pour la plupart des flux de travail, la chaîne s'arrête au Markdown parce que c'est ce que parle la destination. Quand ce n'est pas le cas — un article LaTeX, un site Sphinx — le chemin de conversion est déjà là, à un menu déroulant de distance, sur le même pipeline local et privé.",
        ],
      },
    ],
    cta: "Convertir un PDF gratuitement",
  },
};
