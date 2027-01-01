// 文章：Excel xlsx → Markdown：工作表、合并单元格、GFM 管道表（6 语言全译）。
// 由 lib/articles/index.ts 聚合。
export const article = {
  slug: "xlsx-to-markdown-pipe-tables",
  datePublished: "2026-10-22",
  dateModified: "2027-01-01",
  ctaPath: "/excel-to-markdown/",

  en: {
    linkTitle: "Excel to Markdown: sheets, merged cells, pipe tables",
    metaTitle: "Excel to Markdown: Sheets, Merged Cells, GFM Pipe Tables",
    metaDescription:
      "Convert xlsx and xls workbooks to clean Markdown tables: every worksheet exported, merged cells expanded, dates as Excel shows them. Runs locally.",
    h1: "Excel to Markdown: from spreadsheet grid to pipe tables",
    intro: [
      "Copy-pasting an Excel range into a Markdown file almost works — until the sheet has merged cells, wide formula columns, or three worksheets instead of one. The plain-text table you get is readable in Notepad but breaks when you paste it into GitHub, Obsidian, or a wiki, because the converter never understood the grid structure it was looking at.",
      "This article walks through what an xlsx → Markdown conversion actually does: how to keep every worksheet, expand merged ranges into honest cells, preserve the dates and numbers Excel itself displays, and land on GFM pipe tables that render everywhere. Everything described here runs in your browser — no upload, no account, no server touching your workbook.",
    ],
    sections: [
      {
        h2: "The spreadsheet and the table are not the same thing",
        body: [
          "An xlsx workbook is a ZIP of XML. Inside it live several worksheets, each one a rectangular grid of cells. A cell may be blank, hold a string, a date stored as a serial number, a formula, or a formatted value like $1,240.50. Ranges of cells can be merged into one visible cell. The whole structure has layout, formulas, and display metadata that Markdown tables simply have no room for.",
          "A Markdown pipe table — the GFM form that GitHub, Obsidian, and most wikis all render — is two rows of metadata followed by one row per data row, every row having the same number of columns. No merged cells, no formulas, no layout. A faithful converter's job is the translation between these two very different worlds: flatten the grid into rows, and make every cell contain the value that Excel would actually show you on screen.",
        ],
      },
      {
        h2: "Exporting every worksheet, not just the first",
        body: [
          "Most quick tools export only the active sheet, which silently drops the rest of the workbook. A real conversion should iterate through every worksheet, skip the truly empty ones, and emit each one as its own Markdown table — with the sheet name as a level-2 heading above it. That way your workbook lands as a single Markdown document that still mirrors the original structure.",
          "On this site the default is \"all sheets\", but you can also choose \"first sheet only\" from the worksheet options when you want just one. Empty sheets and sheets that contain nothing but headers are filtered out automatically so they do not become a broken h2 with no table under it.",
        ],
      },
      {
        h2: "Merged cells: the invisible problem",
        body: [
          "Merged cells are the single biggest reason copy-paste produces broken tables. When Excel merges A1:D1 into one visible cell, the underlying grid still has four cells — only A1 holds the value, B1 through D1 are empty. A naive copy-paste or simple converter outputs four columns, three of them blank, which breaks the row count and produces a table that no Markdown parser will render correctly.",
          "The fix is expansion: SheetJS tells us every merged range in the workbook before we build the table. We copy the top-left value of each merged cell into every other cell in that range, so the grid we feed to Pandoc has no gaps. The resulting pipe table has the same cell count as Excel's visible grid, every row lines up, and the table renders cleanly.",
        ],
      },
      {
        h2: "Dates, currency, and numbers: show what Excel shows",
        body: [
          "Excel stores dates as serial numbers — 46095 means January 15, 2026. Raw numeric values like that are useless in Markdown, but a converter that reformats with arbitrary rules will get dates wrong (is that cell 1/2 or 2/1?). The only trustworthy source is the text Excel itself displays, which SheetJS reads directly with the raw:false option.",
          "Currency, percentages, decimal places, thousand separators — all come through as the text you see in the formula bar. 1,240.50 stays 1,240.50, 0.12 stays as 12% if Excel displayed it that way, and 1/15/26 stays exactly that instead of being silently reformatted to 2026-01-15.",
        ],
      },
      {
        h2: "Formulas versus values",
        body: [
          "Excel cells can contain either a formula (=SUM(A1:A10)) or its computed value (1240.50). Markdown tables can hold only the value. Some converters try to preserve the formula syntax, which is rarely useful outside of Excel. We read the computed value — the number or text Excel would show after evaluating the formula — and output that. If you need the formulas themselves, export the workbook to CSV first; this converter is for the readable result, not the calculation.",
        ],
      },
      {
        h2: "Wide tables and what to do about them",
        body: [
          "A worksheet with fifteen columns converts just fine — Pandoc emits a perfectly valid pipe table. Whether it looks good depends on where you read it. Most Markdown renderers wrap pipe tables naturally; Obsidian, GitHub, and Hugo all handle widths well. For destinations that do not, split the workbook into narrower sheets before converting, or accept that a wide table is the honest representation and let the renderer scroll horizontally.",
          "What we do not do is silently drop columns or collapse the data. The table that comes out is exactly the grid that was in the workbook — no surprises, no missing columns.",
        ],
      },
      {
        h2: "Why two engines: SheetJS reads, Pandoc formats",
        body: [
          "This site uses SheetJS Community Edition for the workbook parsing, then hands the resulting HTML table to Pandoc to emit Markdown (GFM). SheetJS handles the tricky Excel internals — merged ranges, date serials, display formats, the ZIP package itself. Pandoc handles the tricky Markdown dialect bits — pipe-table syntax, alignment hints, and the final CommonMark compliance.",
          "Running both in the browser means nothing touches a server. The SheetJS library is only downloaded when you actually drop an xlsx file, and Pandoc is already resident in the tab from your first use of the converter. Total end-to-end time on a typical multi-sheet workbook is under ten seconds.",
        ],
      },
    ],
    cta: "Convert Excel to Markdown",
  },

  zh: {
    linkTitle: "Excel 转 Markdown：工作表、合并单元格、管道表",
    metaTitle: "Excel 转 Markdown：多工作表、合并单元格、GFM 管道表",
    metaDescription:
      "将任意 .xlsx / .xls 工作簿转换为干净的 Markdown 表格语法：每个工作表独立导出、合并单元格自动展开、日期按 Excel 显示格式输出。纯浏览器本地，不上传。文中说明多工作表、合并单元格、日期格式与空值的处理方式，并给出转换后核对数据的实用清单。",
    h1: "Excel 转 Markdown：从电子表格网格到管道表",
    intro: [
      "把 Excel 区域复制粘贴进 Markdown 看起来差不多能用——直到工作表里出现合并单元格、宽公式列或三个以上工作表。你得到的纯文本表格在记事本里可读，但一贴到 GitHub、Obsidian 或 wiki 上就坏了，因为转换器根本没理解它面前那张表的结构。",
      "本文讲清 xlsx → Markdown 转换到底在做什么：怎么保留每一个工作表、怎么把合并区展开成真正的单元格、怎么保留 Excel 自身显示的日期和数字、最终产出在处处能渲染的 GFM 管道表。文中描述的一切都跑在你的浏览器里——不上传、不登录、服务器根本碰不到你的工作簿。",
    ],
    sections: [
      {
        h2: "电子表格和表格不是一回事",
        body: [
          "xlsx 工作簿本质是一个 ZIP 里装着一堆 XML。里面有多个工作表，每个是一个矩形的单元格网格。单元格可以是空的、存字符串、存序列编号日期、存公式，也可以是带格式的值，比如 ¥1,240.50。一片单元格区域可以合并成一个可见单元格。整个结构还带布局、公式和显示元数据，这些是 Markdown 表格根本放不下的。",
          "Markdown 管道表——GitHub、Obsidian 和大多数 wiki 都渲染的 GFM 形式——只有两行元数据，后面每行数据占一行，所有行必须列数相同。没有合并单元格，没有公式，没有布局。一个忠实的转换器要做的就是在这两个截然不同的世界之间翻译：把网格压平成行，让每个单元格装 Excel 屏幕上实际显示给你的那个值。",
        ],
      },
      {
        h2: "导出每一个工作表，而不是只导第一个",
        body: [
          "大多数小工具只导出当前活动的工作表，其余的就悄悄丢了。真正的转换应该遍历所有工作表、跳过完全空白的、每张输出成自己的 Markdown 表——工作表名作为上方的二级标题。这样你的工作簿落地就是一份 Markdown 文档，还保留着原来的结构。",
          "本站默认是「全部工作表」，如果你只要一个，也可以在工作表选项里选「仅第一个」。完全空白或只有表头的表会自动过滤，不会生成一个空的 h2 标题却没有表格。",
        ],
      },
      {
        h2: "合并单元格：看不见的大麻烦",
        body: [
          "合并单元格是复制粘贴产出坏表的第一原因。Excel 把 A1:D1 合并成一个可见单元格时，底层网格其实还是四格——只有 A1 有值，B1 到 D1 都是空的。幼稚的复制粘贴或简单转换器会输出四列，其中三列空白，这会破坏行计数，产出任何 Markdown 解析器都渲染不了的表格。",
          "解法叫展开：SheetJS 在我们构建表格之前就告诉我们工作簿里每一处合并范围。我们把每个合并区左上角的值复制到该区的所有其他单元格里，这样喂给 Pandoc 的网格就没有空位了。产出的管道表列数和 Excel 可见网格一致，每行都对齐，渲染干净。",
        ],
      },
      {
        h2: "日期、货币和数字：显示 Excel 显示的",
        body: [
          "Excel 把日期存成序列编号——46095 就是 2026 年 1 月 15 日。原始序列号在 Markdown 里毫无用处，而转换器如果自己套格式化规则又很容易错日期（这个单元格是 1/2 还是 2/1？）。唯一可信的来源是 Excel 自身显示的文本，SheetJS 用 raw:false 选项直接读这个。",
          "货币、百分比、小数位、千分位分隔符——全都按你在公式栏看到的那个文本原样过来。1,240.50 还是 1,240.50，0.12 显示成 12% 就保留 12%，1/15/26 还是 1/15/26，不会被悄悄格式化成 2026-01-15。",
        ],
      },
      {
        h2: "公式 vs 值",
        body: [
          "Excel 单元格可以存公式（=SUM(A1:A10)）也可以存它算出来的值（1240.50）。Markdown 表格只能存值。有些转换器尝试保留公式语法，但这在 Excel 之外几乎没用。我们读的是计算后的值——Excel 运行公式后会显示给你的那个数字或文本。如果你要公式本身，先把工作簿导出成 CSV；这个转换器要的是可读的结果，不是计算过程。",
        ],
      },
      {
        h2: "宽表怎么处理",
        body: [
          "有十五列的工作表转起来没问题——Pandoc 会输出完全有效的管道表。好不好看取决于你在哪看。大多数 Markdown 渲染器会自然换行或横向滚动，Obsidian、GitHub、Hugo 都能处理。如果目标平台不行，就在转换前把工作簿拆成几个窄点的表，或者接受宽表就是表里实际的样子，让渲染器自己横向滚动。",
          "我们不会悄悄丢列或折叠数据。出来的表就是工作簿里那份网格——没有惊喜，没有丢失。",
        ],
      },
      {
        h2: "为什么要两个引擎：SheetJS 读，Pandoc 格式化",
        body: [
          "本站用 SheetJS Community Edition 解析工作簿，再把产出的 HTML 表格交给 Pandoc 来输出 Markdown（GFM）。SheetJS 搞定 Excel 的那些麻烦细节——合并范围、日期序列、显示格式、ZIP 包本身。Pandoc 搞定 Markdown 方言的麻烦细节——管道表语法、对齐提示、最终 CommonMark 合规。",
          "两个都跑在浏览器里意味着什么都不会碰服务器。SheetJS 库只在你真的丢 xlsx 文件进来时才下载一次，Pandoc 在你第一次使用转换器时就已经常驻标签页了。一个典型多工作表的工作簿端到端不到十秒。",
        ],
      },
    ],
    cta: "把 Excel 转成 Markdown",
  },

  de: {
    linkTitle: "Excel zu Markdown: Tabellenblätter, verbundene Zellen, Pipe-Tabellen",
    metaTitle: "Excel zu Markdown: Blätter, verbundene Zellen, GFM-Tabellen",
    metaDescription:
      "xlsx- und xls-Arbeitsmappen in saubere Markdown-Tabellen umwandeln: alle Blätter, verbundene Zellen aufgelöst, Datumsangaben wie in Excel angezeigt.",
    h1: "Excel zu Markdown: vom Tabellenblatt zur Pipe-Tabelle",
    intro: [
      "Ein Excel-Bereich kopieren und in eine Markdown-Datei einfügen funktioniert fast – bis das Blatt verbundene Zellen, breite Formelspalten oder drei Arbeitsblätter statt eines hat. Die Text-Tabelle ist in Notepad lesbar, bricht aber, wenn Sie sie in GitHub, Obsidian oder ein Wiki einfügen, weil der Konverter die Struktur nicht verstanden hat.",
      "Dieser Artikel erklärt, was eine xlsx-zu-Markdown-Konvertierung wirklich tut: wie man jedes Arbeitsblatt behält, verbundene Bereiche in echte Zellen auflöst, Datums- und Zahlenformate beibehält, die Excel selbst anzeigt, und auf GFM-Pipe-Tabellen landet, die überall rendern. Alles läuft in Ihrem Browser – kein Upload, kein Konto, kein Server in Ihrer Arbeitsmappe.",
    ],
    sections: [
      {
        h2: "Tabellenblatt und Markdown-Tabelle sind nicht dasselbe",
        body: [
          "Eine xlsx-Arbeitsmappe ist ein ZIP aus XML. Darin liegen mehrere Arbeitsblätter, jedes ein rechteckiges Raster aus Zellen. Eine Zelle kann leer sein, einen String, ein als Seriennummer gespeichertes Datum, eine Formel oder einen formatierten Wert wie 1.240,50 enthalten. Zellbereiche können zu einer sichtbaren Zelle verbunden werden. Die Struktur hat Layout, Formeln und Anzeige-Metadaten, für die Markdown-Tabellen einfach keinen Platz haben.",
          "Eine Markdown-Pipe-Tabelle – die GFM-Form, die GitHub, Obsidian und die meisten Wikis rendern – hat zwei Zeilen Metadaten und pro Datenzeile eine Zeile, jede mit gleich vielen Spalten. Keine verbundenen Zellen, keine Formeln, kein Layout. Die Aufgabe eines Konverters ist die Übersetzung zwischen diesen Welten: das Raster in Zeilen auflösen und jede Zelle mit dem Wert füllen, den Excel auf dem Bildschirm zeigt.",
        ],
      },
      {
        h2: "Jedes Arbeitsblatt exportieren, nicht nur das erste",
        body: [
          "Die meisten Quick-Tools exportieren nur das aktive Blatt und lassen den Rest still liegen. Eine echte Konvertierung geht jedes Arbeitsblatt durch, überspringt völlig leere und gibt jedes als eigene Markdown-Tabelle aus – mit dem Blattnamen als Überschrift der Ebene 2 darüber. So landet Ihre Arbeitsmappe als einziges Markdown-Dokument, das die ursprüngliche Struktur widerspiegelt.",
          "Die Standardeinstellung auf dieser Seite lautet „alle Blätter“; Sie können aber auch „nur das erste Blatt“ aus den Arbeitsblattoptionen wählen, wenn Sie nur eins wollen. Leere Blätter und Blätter mit nur Überschriften werden automatisch herausgefiltert, damit kein h2 ohne darunterliegende Tabelle entsteht.",
        ],
      },
      {
        h2: "Verbundene Zellen: das unsichtbare Problem",
        body: [
          "Verbundene Zellen sind der größte Grund für kaputte Tabellen beim Kopieren und Einfügen. Wenn Excel A1:D1 zu einer sichtbaren Zelle verbindet, hat das zugrunde liegende Raster trotzdem vier Zellen – nur A1 enthält den Wert, B1 bis D1 sind leer. Ein naiver Konverter gibt vier Spalten aus, drei davon leer, was die Zeilenanzahl zerstört und eine Tabelle erzeugt, die kein Markdown-Parser korrekt rendert.",
          "Die Lösung heißt Auflösung: SheetJS liefert uns jeden verbundenen Bereich in der Arbeitsmappe, bevor wir die Tabelle bauen. Wir kopieren den Wert der oberen linken Zelle in jede andere Zelle dieses Bereichs, damit das Raster, das wir an Pandoc übergeben, keine Lücken hat. Die resultierende Pipe-Tabelle hat so viele Zellen wie das sichtbare Raster von Excel, jede Zeile passt, die Tabelle rendert sauber.",
        ],
      },
      {
        h2: "Datum, Währung, Zahlen: zeigen Sie, was Excel zeigt",
        body: [
          "Excel speichert Datumsangaben als Seriennummern – 46095 bedeutet 15. Januar 2026. Rohe Zahlen sind in Markdown nutzlos, aber ein Konverter, der mit beliebigen Regeln neu formatiert, vertauscht leicht Datumsangaben (ist die Zelle 1/2 oder 2/1?). Die einzige vertrauenswürdige Quelle ist der Text, den Excel selbst anzeigt, den SheetJS mit der Option raw:false direkt liest.",
          "Währung, Prozent, Dezimalstellen, Tausendertrennzeichen – alles kommt als der Text durch, den Sie in der Formelleiste sehen. 1.240,50 bleibt 1.240,50, 0,12 bleibt 12 %, wenn Excel es so angezeigt hat, und 15.01.2026 bleibt genau das, statt still auf 2026-01-15 umformatiert zu werden.",
        ],
      },
      {
        h2: "Formeln versus Werte",
        body: [
          "Excel-Zellen können entweder eine Formel (=SUMME(A1:A10)) oder ihren berechneten Wert (1240,50) enthalten. Markdown-Tabellen können nur Werte halten. Einige Konverter versuchen, die Formelsyntax zu behalten, was außerhalb von Excel selten nützt. Wir lesen den berechneten Wert – die Zahl oder den Text, den Excel nach Auswertung der Formel anzeigen würde – und geben diesen aus. Wenn Sie die Formeln selbst brauchen, exportieren Sie die Arbeitsmappe zuerst nach CSV; dieser Konverter ist für das lesbare Ergebnis da, nicht für die Berechnung.",
        ],
      },
      {
        h2: "Breite Tabellen und was man damit macht",
        body: [
          "Ein Arbeitsblatt mit fünfzehn Spalten konvertiert problemlos – Pandoc gibt eine vollständige, gültige Pipe-Tabelle aus. Ob sie gut aussieht, hängt davon ab, wo Sie sie lesen. Die meisten Markdown-Renderer wickeln Pipe-Tabellen natürlich um; Obsidian, GitHub und Hugo kommen mit Breiten gut zurecht. Für Ziele, die das nicht tun, teilen Sie die Arbeitsmappe vor der Konvertierung in schmalere Blätter, oder akzeptieren Sie, dass eine breite Tabelle die ehrliche Darstellung ist und der Renderer horizontal scrollen soll.",
          "Was wir nicht tun, ist still Spalten löschen oder Daten zusammenbrechen. Die Tabelle, die herauskommt, ist genau das Raster aus der Arbeitsmappe – keine Überraschungen, keine fehlenden Spalten.",
        ],
      },
      {
        h2: "Warum zwei Engines: SheetJS liest, Pandoc formatiert",
        body: [
          "Diese Seite nutzt SheetJS Community Edition zum Parsen der Arbeitsmappe und übergibt die resultierende HTML-Tabelle dann an Pandoc, um Markdown (GFM) auszugeben. SheetJS kümmert sich um die kniffligen Excel-Interna – verbundene Bereiche, Datumsreihen, Anzeigeformate, das ZIP-Paket selbst. Pandoc kümmert sich um die kniffligen Markdown-Dialekte – Pipe-Tabellensyntax, Ausrichtungshinweise und die endgültige CommonMark-Konformität.",
          "Beides im Browser bedeutet: nichts berührt einen Server. Die SheetJS-Bibliothek wird nur dann heruntergeladen, wenn Sie tatsächlich eine xlsx-Datei ablegen, und Pandoc ist seit Ihrer ersten Nutzung des Konverters bereits im Tab vorhanden. Die gesamte Bearbeitungszeit für eine typische Arbeitsmappe mit mehreren Blättern liegt unter zehn Sekunden.",
        ],
      },
    ],
    cta: "Excel zu Markdown konvertieren",
  },

  es: {
    linkTitle: "Excel a Markdown: hojas, celdas combinadas, tablas de tubería",
    metaTitle: "Excel a Markdown: hojas, celdas combinadas y tablas GFM",
    metaDescription:
      "Convierte libros .xlsx o .xls en tablas Markdown limpias: todas las hojas, celdas combinadas expandidas y fechas como las muestra Excel. En tu navegador.",
    h1: "Excel a Markdown: de cuadrícula de hoja de cálculo a tablas de tubería",
    intro: [
      "Copiar y pegar un rango de Excel en un archivo Markdown casi funciona — hasta que la hoja tiene celdas combinadas, columnas de fórmulas anchas o tres hojas en lugar de una. La tabla de texto plano que obtienes es legible en el bloc de notas, pero se rompe al pegarla en GitHub, Obsidian o un wiki, porque el conversor no entendió la estructura.",
      "Este artículo explica qué hace realmente una conversión xlsx → Markdown: cómo conservar cada hoja de cálculo, expandir rangos combinados en celdas honestas, preservar fechas y números como los muestra Excel y terminar con tablas de tubería GFM que se renderizan en todas partes. Todo lo descrito corre en tu navegador — sin subida, sin cuenta, sin servidor tocando tu libro.",
    ],
    sections: [
      {
        h2: "La hoja de cálculo y la tabla Markdown no son lo mismo",
        body: [
          "Un libro xlsx es un ZIP de XML. Dentro viven varias hojas de cálculo, cada una una cuadrícula rectangular de celdas. Una celda puede estar vacía, contener una cadena, una fecha guardada como número de serie, una fórmula o un valor con formato como $1.240,50. Rangos de celdas pueden combinarse en una sola celda visible. Toda la estructura tiene diseño, fórmulas y metadatos de visualización que las tablas Markdown simplemente no tienen espacio para.",
          "Una tabla de tubería Markdown — la forma GFM que GitHub, Obsidian y la mayoría de los wikis renderizan — tiene dos filas de metadatos seguidas de una fila por cada fila de datos, todas con el mismo número de columnas. Sin celdas combinadas, sin fórmulas, sin diseño. El trabajo del conversor fiel es traducir entre estos dos mundos: aplanar la cuadrícula en filas y hacer que cada celda contenga el valor que Excel mostraría en pantalla.",
        ],
      },
      {
        h2: "Exportar cada hoja, no solo la primera",
        body: [
          "La mayoría de las herramientas rápidas exportan solo la hoja activa, dejando en silencio el resto del libro. Una conversión real debe iterar por cada hoja de cálculo, saltar las que están completamente vacías y emitir cada una como su propia tabla Markdown — con el nombre de la hoja como encabezado de nivel 2 encima. Así tu libro aterriza como un solo documento Markdown que aún refleja la estructura original.",
          "En este sitio el valor predeterminado es \"todas las hojas\", pero también puedes elegir \"solo la primera hoja\" desde las opciones de hojas de cálculo cuando quieras solo una. Las hojas vacías y las que no contienen nada más que encabezados se filtran automáticamente para no generar un h2 roto sin tabla debajo.",
        ],
      },
      {
        h2: "Celdas combinadas: el problema invisible",
        body: [
          "Las celdas combinadas son la mayor razón por la que copiar y pegar produce tablas rotas. Cuando Excel combina A1:D1 en una sola celda visible, la cuadrícula subyacente aún tiene cuatro celdas — solo A1 contiene el valor, B1 a D1 están vacías. Un conversor ingenuo o simple produce cuatro columnas, tres de ellas en blanco, lo que rompe el conteo de filas y genera una tabla que ningún parser Markdown renderizará correctamente.",
          "La solución se llama expansión: SheetJS nos indica cada rango combinado en el libro antes de construir la tabla. Copiamos el valor de la esquina superior izquierda de cada celda combinada a todas las demás celdas de ese rango, así la cuadrícula que alimentamos a Pandoc no tiene huecos. La tabla de tubería resultante tiene el mismo conteo de celdas que la cuadrícula visible de Excel, cada fila se alinea y la tabla se renderiza limpia.",
        ],
      },
      {
        h2: "Fechas, monedas y números: mostrar lo que Excel muestra",
        body: [
          "Excel almacena las fechas como números de serie — 46095 significa 15 de enero de 2026. Los valores numéricos sin procesar así son inútiles en Markdown, pero un conversor que reformatifica con reglas arbitrarias equivocará las fechas (¿esa celda es 1/2 o 2/1?). La única fuente confiable es el texto que Excel mismo muestra, el cual SheetJS lee directamente con la opción raw:false.",
          "Monedas, porcentajes, decimales, separadores de miles — todo pasa como el texto que ves en la barra de fórmulas. 1.240,50 permanece 1.240,50, 0,12 se queda como 12% si Excel lo mostró así, y 15/1/26 permanece exactamente eso en lugar de ser reformatificado silenciosamente a 2026-01-15.",
        ],
      },
      {
        h2: "Fórmulas versus valores",
        body: [
          "Las celdas de Excel pueden contener una fórmula (=SUMA(A1:A10)) o su valor calculado (1240,50). Las tablas Markdown solo pueden contener valores. Algunos conversores intentan preservar la sintaxis de la fórmula, lo que rara vez es útil fuera de Excel. Leemos el valor calculado — el número o texto que Excel mostraría después de evaluar la fórmula — y emitimos ese. Si necesitas las fórmulas mismas, exporta primero el libro a CSV; este conversor es para el resultado legible, no para el cálculo.",
        ],
      },
      {
        h2: "Tablas anchas y qué hacer con ellas",
        body: [
          "Una hoja de cálculo con quince columnas convierte sin problemas — Pandoc emite una tabla de tubería perfectamente válida. Si se ve bien depende de dónde la leas. La mayoría de los renderizadores Markdown envuelven las tablas de tubería naturalmente; Obsidian, GitHub y Hugo manejan bien los anchos. Para destinos que no lo hacen, divide el libro en hojas más estrechas antes de convertir, o acepta que una tabla ancha es la representación honesta y deja que el renderizador despliegue horizontalmente.",
          "Lo que no hacemos es eliminar columnas silenciosamente o colapsar los datos. La tabla que sale es exactamente la cuadrícula que estaba en el libro — sin sorpresas, sin columnas faltantes.",
        ],
      },
      {
        h2: "Por qué dos motores: SheetJS lee, Pandoc formatea",
        body: [
          "Este sitio usa SheetJS Community Edition para el parseo del libro, luego entrega la tabla HTML resultante a Pandoc para que emita Markdown (GFM). SheetJS maneja los detalles internos difíciles de Excel — rangos combinados, series de fechas, formatos de visualización, el propio paquete ZIP. Pandoc maneja los detalles de dialectos Markdown — sintaxis de tabla de tubería, pistas de alineación y la conformidad final con CommonMark.",
          "Ejecutar ambos en el navegador significa que nada toca un servidor. La librería SheetJS solo se descarga cuando realmente sueltas un archivo xlsx, y Pandoc ya reside en la pestaña desde tu primer uso del conversor. El tiempo total de extremo a extremo en un libro típico de varias hojas es inferior a diez segundos.",
        ],
      },
    ],
    cta: "Convertir Excel a Markdown",
  },

  ja: {
    linkTitle: "Excel を Markdown に：シート・結合セル・パイプテーブル",
    metaTitle: "Excel を Markdown に：複数シート・結合セル・GFM パイプテーブル",
    metaDescription:
      "任意の .xlsx / .xls ブックをクリーンな Markdown テーブル構文に変換。各ワークシートを個別にエクスポート、結合セルを展開、日付は Excel の表示通り。ブラウザ内のみ、アップロードなし。複数シート、結合セル、日付形式、空値の扱いと、変換後にデータを検証するためのチェックリストも紹介します。",
    h1: "Excel を Markdown に：スプレッドシート格子からパイプテーブルへ",
    intro: [
      "Excel の範囲をコピーして Markdown に貼り付けるとだいたい動く——シートに結合セル、幅の広い数式列、あるいはシートが3つ以上あるまでは。出てくるプレーンテキストのテーブルはメモ帳では読めますが、GitHub、Obsidian、wiki に貼り付けると壊れます。変換ツールが目の前の格子構造を理解していないからです。",
      "この記事では、xlsx → Markdown 変換が実際に何をしているかを解説します。各ワークシートをどう残すか、結合範囲をどう本物のセルに展開するか、Excel 自身が表示する日付や数字をどう保つか、そしてどこでもレンダリングされる GFM パイプテーブルにどうたどり着くか。文中で述べているすべてはあなたのブラウザ内で実行されます——アップロードなし、アカウントなし、サーバーがブックに触れることもありません。",
    ],
    sections: [
      {
        h2: "スプレッドシートと Markdown テーブルは別物",
        body: [
          "xlsx ブックは XML を詰めた ZIP です。中には複数のワークシートがあり、それぞれが長方形のセル格子です。セルは空、文字列、シリアル番号で保存された日付、数式、または $1,240.50 のような書式付き値を持ちえます。セル範囲を結合して1つの可視セルにすることもできます。構造全体にはレイアウト、数式、表示メタデータがあり、Markdown テーブルにはそれを格納する場所がありません。",
          "Markdown パイプテーブル——GitHub、Obsidian、ほとんどの wiki がレンダリングする GFM 形式——は2行のメタデータのあと、1データ行につき1行ずつ続き、すべて同じ列数です。結合セルなし、数式なし、レイアウトなし。忠実な変換ツールの仕事は、このまったく異なる2つの世界の橋渡しです：格子を行に潰し、各セルに Excel が画面上で実際に見せてくれる値を入れます。",
        ],
      },
      {
        h2: "すべてのワークシートをエクスポートする、最初だけでなく",
        body: [
          "ほとんどのクイックツールはアクティブなシートしかエクスポートせず、残りを黙って捨てます。本物の変換は各ワークシートを走査し、完全に空のものをスキップし、それぞれを独立した Markdown テーブルとして出力すべきです——シート名を上に h2 見出しとして付けて。そうすることでブックは元の構造を反映したまま、1本の Markdown 文書になります。",
          "このサイトのデフォルトは「すべてのシート」ですが、1つだけ欲しい場合はワークシートオプションから「最初のシートのみ」も選べます。完全に空、あるいは見出しだけのシートは自動でフィルタされ、空の h2 となってテーブルが下にない、という状態を防ぎます。",
        ],
      },
      {
        h2: "結合セル：見えない大きな問題",
        body: [
          "結合セルは、コピー&ペーストで壊れたテーブルができる一番の原因です。Excel が A1:D1 を1つの可視セルに結合したとき、下地の格子は実際には4セルのままです——A1だけに値があり、B1 から D1 は空です。素朴なコピー&ペーストや単純な変換ツールは4列を出力し、うち3列が空白になり、行カウントを壊してどの Markdown パーサーも正しくレンダリングできないテーブルを生成します。",
          "解法は展開です。SheetJS がテーブルを作る前に、ブック内のすべての結合範囲を教えてくれます。各結合セルの左上の値をその範囲内の他のすべてのセルにコピーし、Pandoc に渡す格子に隙間がないようにします。出来上がるパイプテーブルは Excel の可視格子と同じセル数で、各行が揃い、テーブルはきれいにレンダリングされます。",
        ],
      },
      {
        h2: "日付・通貨・数値：Excel が表示するものを表示する",
        body: [
          "Excel は日付をシリアル番号で保存します——46095 は 2026 年 1 月 15 日です。この生の数値は Markdown では役に立ちませんが、変換ツールが任意のルールで再フォーマットすると日付を間違えます（このセルは 1/2 なのか 2/1 なのか？）。唯一信頼できる情報源は Excel 自身が表示するテキストで、SheetJS が raw:false オプションで直接読み取ります。",
          "通貨、パーセント、小数点以下、千分位区切り——すべて数式バーに表示されている通りのテキストで通ります。1,240.50 は 1,240.50 のまま、0.12 は Excel が 12% と表示していれば 12% のまま、1/15/26 は 2026-01-15 に黙って再フォーマットされることなくそのままです。",
        ],
      },
      {
        h2: "数式 vs 値",
        body: [
          "Excel のセルには数式（=SUM(A1:A10)）か計算結果（1240.50）のどちらかが入ります。Markdown テーブルには値しか入れられません。数式構文を残そうとする変換ツールもありますが、Excel の外ではめったに役に立ちません。私たちは計算後の値——Excel が数式を評価した後に表示する数字またはテキスト——を読み取って出力します。数式そのものが必要な場合は、先にブックを CSV にエクスポートしてください。この変換ツールは読みやすい結果のためのもので、計算過程のためのものではありません。",
        ],
      },
      {
        h2: "幅の広いテーブルとその扱い",
        body: [
          "15列あるワークシートも問題なく変換されます——Pandoc は完全に有効なパイプテーブルを出力します。見た目が良いかはどこで読むかによります。ほとんどの Markdown レンダラはパイプテーブルを自然に折り返します。Obsidian、GitHub、Hugo は幅をうまく扱います。うまく扱わない出力先については、変換前にブックを幅の狭いシートに分割するか、幅の広いテーブルがそのままの表現だと受け入れてレンダラに横スクロールさせてください。",
          "列を黙って落としたりデータを折り畳んだりはしません。出てくるテーブルはブックにあった格子そのもの——驚きなし、列の欠落なしです。",
        ],
      },
      {
        h2: "なぜ2つのエンジンか：SheetJS が読み、Pandoc がフォーマットする",
        body: [
          "このサイトでは SheetJS Community Edition でブックをパースし、出来上がった HTML テーブルを Pandoc に渡して Markdown（GFM）を出力しています。SheetJS は Excel の厄介な内部事項——結合範囲、日付シリアル、表示形式、ZIP パッケージそのもの——を扱います。Pandoc は Markdown 方言の厄介な事項——パイプテーブル構文、配置ヒント、最終的な CommonMark 準拠——を扱います。",
          "両方をブラウザ内で実行すると、サーバーに何も触れません。SheetJS ライブラリは実際に xlsx ファイルをドロップしたときにだけダウンロードされ、Pandoc は変換ツールを最初に使ったときからタブ内に常駐しています。典型的な複数シートのブックで端から端まで十秒未満です。",
        ],
      },
    ],
    cta: "Excel を Markdown に変換",
  },

  fr: {
    linkTitle: "Excel vers Markdown : feuilles, cellules fusionnées, tableaux à barres",
    metaTitle: "Excel vers Markdown : feuilles multiples et tableaux GFM",
    metaDescription:
      "Convertissez vos classeurs .xlsx ou .xls en tableaux Markdown propres : toutes les feuilles, cellules fusionnées dépliées, dates comme Excel les affiche.",
    h1: "Excel vers Markdown : de la grille du tableur aux tableaux à barres",
    intro: [
      "Copier-coller une plage Excel dans un fichier Markdown fonctionne presque — jusqu'à ce que la feuille ait des cellules fusionnées, des colonnes de formules larges ou trois feuilles au lieu d'une. Le tableau en texte brut obtenu est lisible dans le bloc-notes, mais se casse quand vous le collez dans GitHub, Obsidian ou un wiki, car le convertisseur n'a jamais compris la structure qu'il regardait.",
      "Cet article passe en revue ce que fait réellement une conversion xlsx → Markdown : comment conserver chaque feuille de calcul, déplier les plages fusionnées en véritables cellules, préserver les dates et les nombres que Excel lui-même affiche, et aboutir à des tableaux à barres GFM qui se rendent partout. Tout ce qui est décrit ici tourne dans votre navigateur — aucun upload, aucun compte, aucun serveur qui touche votre classeur.",
    ],
    sections: [
      {
        h2: "Le tableur et le tableau Markdown ne sont pas la même chose",
        body: [
          "Un classeur xlsx est un ZIP de XML. À l'intérieur vivent plusieurs feuilles de calcul, chacune une grille rectangulaire de cellules. Une cellule peut être vide, contenir une chaîne, une date stockée comme numéro de série, une formule ou une valeur formatée comme 1 240,50. Des plages de cellules peuvent être fusionnées en une seule cellule visible. Toute la structure a une mise en page, des formules et des métadonnées d'affichage que les tableaux Markdown n'ont simplement pas la place de contenir.",
          "Un tableau Markdown à barres — la forme GFM que GitHub, Obsidian et la plupart des wikis rendent — est deux lignes de métadonnées suivies d'une ligne par ligne de données, chaque ligne ayant le même nombre de colonnes. Pas de cellules fusionnées, pas de formules, pas de mise en page. Le travail d'un convertisseur fidèle est la traduction entre ces deux mondes : aplanir la grille en lignes et faire en sorte que chaque cellule contienne la valeur que Excel montrerait réellement à l'écran.",
        ],
      },
      {
        h2: "Exporter chaque feuille, pas seulement la première",
        body: [
          "La plupart des outils rapides n'exportent que la feuille active, laissant silencieusement tomber le reste du classeur. Une vraie conversion doit parcourir chaque feuille de calcul, sauter celles qui sont complètement vides et émettre chacune comme son propre tableau Markdown — avec le nom de la feuille comme titre de niveau 2 au-dessus. Ainsi votre classeur arrive comme un seul document Markdown qui reflète encore la structure originale.",
          "Sur ce site, la valeur par défaut est « toutes les feuilles », mais vous pouvez aussi choisir « première feuille uniquement » dans les options de feuilles de calcul quand vous n'en voulez qu'une. Les feuilles vides et celles qui ne contiennent que des en-têtes sont automatiquement filtrées pour ne pas produire un h2 cassé sans tableau en dessous.",
        ],
      },
      {
        h2: "Cellules fusionnées : le problème invisible",
        body: [
          "Les cellules fusionnées sont la raison numéro un pour laquelle le copier-coller produit des tableaux cassés. Quand Excel fusionne A1:D1 en une seule cellule visible, la grille sous-jacente a toujours quatre cellules — seule A1 contient la valeur, B1 à D1 sont vides. Un copier-coller naïf ou un convertisseur simple émet quatre colonnes, trois d'entre elles vides, ce qui casse le décompte des lignes et produit un tableau qu'aucun parseur Markdown ne rendra correctement.",
          "La solution s'appelle le déploiement : SheetJS nous indique chaque plage fusionnée dans le classeur avant que nous construisions le tableau. Nous copions la valeur de la cellule en haut à gauche de chaque fusion dans toutes les autres cellules de cette plage, de sorte que la grille que nous envoyons à Pandoc n'ait aucun trou. Le tableau à barres résultant a le même nombre de cellules que la grille visible de Excel, chaque ligne s'aligne, et le tableau se rend proprement.",
        ],
      },
      {
        h2: "Dates, devises et nombres : montrer ce que Excel montre",
        body: [
          "Excel stocke les dates comme numéros de série — 46095 signifie le 15 janvier 2026. Les valeurs numériques brutes comme cela sont inutiles en Markdown, mais un convertisseur qui reformate avec des règles arbitraires se trompera sur les dates (cette cellule est-elle 1/2 ou 2/1 ?). La seule source digne de confiance est le texte que Excel lui-même affiche, que SheetJS lit directement avec l'option raw:false.",
          "Devises, pourcentages, décimales, séparateurs de milliers — tout passe comme le texte que vous voyez dans la barre de formule. 1 240,50 reste 1 240,50, 0,12 reste 12 % si Excel l'affiche ainsi, et 15/1/26 reste exactement cela au lieu d'être silencieusement reformaté en 2026-01-15.",
        ],
      },
      {
        h2: "Formules versus valeurs",
        body: [
          "Les cellules Excel peuvent contenir soit une formule (=SOMME(A1:A10)) soit sa valeur calculée (1240,50). Les tableaux Markdown ne peuvent contenir que des valeurs. Certains convertisseurs tentent de préserver la syntaxe de la formule, ce qui est rarement utile hors Excel. Nous lisons la valeur calculée — le nombre ou le texte que Excel montrerait après avoir évalué la formule — et nous émettons celle-ci. Si vous avez besoin des formules elles-mêmes, exportez d'abord le classeur en CSV ; ce convertisseur est pour le résultat lisible, pas pour le calcul.",
        ],
      },
      {
        h2: "Tableaux larges et ce qu'en faire",
        body: [
          "Une feuille de calcul avec quinze colonnes convertit sans problème — Pandoc émet un tableau à barres parfaitement valide. Que cela soit beau ou non dépend de où vous le lisez. La plupart des rendus Markdown enveloppent naturellement les tableaux à barres ; Obsidian, GitHub et Hugo gèrent bien les largeurs. Pour les destinations qui ne le font pas, divisez le classeur en feuilles plus étroites avant de convertir, ou acceptez qu'un tableau large est la représentation honnête et laissez le rendu défiler horizontalement.",
          "Ce que nous ne faisons pas, c'est supprimer silencieusement des colonnes ou réduire les données. Le tableau qui sort est exactement la grille qui était dans le classeur — pas de surprises, pas de colonnes manquantes.",
        ],
      },
      {
        h2: "Pourquoi deux moteurs : SheetJS lit, Pandoc formate",
        body: [
          "Ce site utilise SheetJS Community Edition pour le parsing du classeur, puis remet le tableau HTML résultant à Pandoc pour émettre du Markdown (GFM). SheetJS gère les détails internes délicats de Excel — plages fusionnées, séries de dates, formats d'affichage, le propre paquet ZIP. Pandoc gère les détails dialectaux délicats du Markdown — syntaxe du tableau à barres, indices d'alignement et la conformité finale CommonMark.",
          "Faire tourner les deux dans le navigateur signifie que rien ne touche un serveur. La bibliothèque SheetJS n'est téléchargée que lorsque vous déposez réellement un fichier xlsx, et Pandoc réside déjà dans l'onglet depuis votre première utilisation du convertisseur. Le temps total de bout en bout sur un classeur typique à plusieurs feuilles est inférieur à dix secondes.",
        ],
      },
    ],
    cta: "Convertir Excel vers Markdown",
  },
};
