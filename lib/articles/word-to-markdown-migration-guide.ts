// 文章：从 Word 迁移到 Markdown：完整指南（含脚注/表格/LaTeX）（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "word-to-markdown-migration-guide",
  ctaPath: "/to-markdown/",
  datePublished: "2026-10-10",
  dateModified: "2027-01-01",
  en: {
    linkTitle: "Word to Markdown migration guide",
    metaTitle: "Word to Markdown Migration Guide: Footnotes, Tables, LaTeX",
    metaDescription:
      "A practical migration guide: scope the project, know what converts and what never will, and handle footnotes, tables, math, and front matter in one pass.",
    h1: "Migrating from Word to Markdown: the complete guide",
    intro: [
      "Migrating documents from Word to Markdown is mostly mechanical, but the failures are predictable and cheap to prevent. Every one of them traces back to treating the conversion as a single magic step instead of a small pipeline with a few decisions in it.",
      "This guide walks through those decisions in order: how much you are actually migrating, what survives conversion and what does not, how footnotes, tables, and math travel, and how to finish with a file your static site or wiki accepts on the first try.",
    ],
    sections: [
      {
        h2: "Decide the scope before converting",
        body: [
          "A single live document and a ten-year archive are different projects. For one document, the goal is a faithful conversion you can polish by hand in an afternoon. For an archive, the goal shifts to repeatability: one set of options applied consistently, with humans reviewing a sample rather than every file.",
          "Either way, start with a sample. Convert two or three representative documents, the ones with the worst tables and the most figures, and inspect the output closely. The sample tells you which options matter and how much cleanup the rest of the pile will need, before you commit to the full run.",
        ],
      },
      {
        h2: "What converts cleanly, and what does not",
        body: [
          "Real Word heading styles become Markdown headings, simple tables become tables, footnotes become footnotes, and embedded images extract to real files. Content that lives in the normal document flow transfers well, and that is most of what a typical document actually is.",
          "The exceptions cluster at the edges. Formatting applied directly, such as bold lines pretending to be headings, does not become structure, so apply real heading styles in Word first. Tracked changes convert as if every change were accepted, so resolve revisions before converting if the deleted text matters to you. Comments, text boxes, and floating shapes do not carry over reliably, and content inside them should be moved into the main flow or captured separately.",
        ],
      },
      {
        h2: "Footnotes come along",
        body: [
          "Word footnotes are one of the pleasant surprises. Pandoc reads them and Markdown output uses real footnote syntax: each marker in the text becomes a bracketed reference with a caret before its number, and all the definitions collect at the end of the document, linked back to their markers.",
          "Two things still deserve a check. Footnotes that reference each other, or that contain tables or images, can come out in a different order or shape than the original. And endnotes convert the same way as footnotes, which is usually what you want in Markdown anyway.",
        ],
      },
      {
        h2: "Tables and their limits",
        body: [
          "Enable the GFM option when the destination is GitHub, Obsidian, or most wikis, and simple tables convert into pipe tables: one header row, a separator line, and one row per line. That format renders everywhere and stays readable as plain text.",
          "The limit is structural. Merged cells, cells holding several paragraphs, and nested tables have no pipe-table representation, and pandoc falls back to Markdown dialects that those platforms ignore. The honest fix is upstream: unmerge and flatten complicated tables in Word, or accept that a few tables will need manual rework after migration.",
        ],
      },
      {
        h2: "Mathematics becomes LaTeX",
        body: [
          "Equations typed with Word's equation editor are stored as structured math, and pandoc converts them rather than discarding them. Markdown output wraps inline math in dollar-sign delimiters and puts display equations on their own lines; the LaTeX output format emits native math environments for rendering pipelines that expect them.",
          "After conversion, scan for the two weak spots: inline math that Word displayed ambiguously, and anything pasted into Word as a picture years ago, which is an image now, not math. Those need re-entry, and knowing that before the migration starts keeps the schedule honest.",
        ],
      },
      {
        h2: "One predictable image strategy",
        body: [
          "Every embedded image extracts to a media folder next to the converted file, with names the docx package assigned: image1.png and its siblings. The Markdown references those relative paths, and a ZIP download delivers both together, which keeps every converted document a self-contained pair.",
          "Decide before the run whether documents keep their own media folders or merge into a shared assets folder. Keeping them separate is safe and automatic; merging requires renaming with meaningful prefixes and updating the references to match. What you want to avoid is discovering the collision after several image1.png files have already overwritten each other.",
        ],
      },
      {
        h2: "Front matter for your static site",
        body: [
          "Static site generators such as Hugo and Jekyll expect YAML front matter at the top of each file: title, author, date. The converter can emit that block from the document properties stored in the docx, so files arrive already carrying metadata instead of needing it typed in afterward.",
          "That only works if the properties are real. Word files converted wholesale from older formats often have an empty Title field and a creator listed as a former employee's account. Spending ten minutes in Word before the run, filling in File Info for each document, is the difference between useful front matter and placeholders.",
        ],
      },
      {
        h2: "The batch migration pass",
        body: [
          "Once options are calibrated on the sample, the bulk run is uneventful. Add the folder of docx files to the converter on this site, let the queue process each one with its own status, and download the ZIP. Batch output gives every document its own subdirectory, so images from one paper can never shadow the images of another.",
          "Keep the original docx files until the migration is signed off. They are the source of truth for anything the conversion smoothed over or dropped, and re-running with adjusted options is always cheaper than reconstructing a lost detail from memory.",
        ],
      },
      {
        h2: "A checklist for the finished migration",
        body: [
          "For each document, verify six things: the heading hierarchy descends without jumps, every image reference resolves to a file that exists, tables render on the target platform, footnotes appear as real footnotes, math renders where it should, and front matter fields are populated rather than empty.",
          "Finally, run one document end to end in the real destination: build the static site, preview the wiki page, open the note in Obsidian. A migration is done when the target system renders the files, not when the converter reports success. That last check takes minutes and catches everything the file-level checks missed.",
        ],
      },
    ],
    cta: "Start migrating",
  },
  zh: {
    linkTitle: "Word 迁移 Markdown 完整指南",
    metaTitle: "从 Word 迁移到 Markdown：完整指南（脚注、表格、LaTeX）",
    metaDescription:
      "一份务实的迁移指南：先定范围，弄清什么能转什么不能，一次处理好脚注、表格、数学公式、图片和 front matter。文中覆盖范围界定、脚注与表格处理、数学公式、图片路径和 front matter 设置，并给出迁移后的检查清单，适合团队把历史 Word 文档逐步搬到 Markdown 工作流。",
    h1: "从 Word 迁移到 Markdown：完整指南",
    intro: [
      "把文档从 Word 迁到 Markdown 大部分是机械操作，但失败点完全可以预判、预防成本很低。每一个坑都源于把转换当成一步到位的魔法，而不是一条需要做几个决策的小流水线。",
      "本指南按顺序讲清这些决策：你到底在迁移多少东西、什么能活过转换什么不能、脚注表格公式怎么走，以及怎样让最终文件被静态站点或 wiki 一次接收。",
    ],
    sections: [
      {
        h2: "转换之前先定范围",
        body: [
          "单篇活跃文档和十年的存档是两个项目。单篇的目标是一次忠实的转换，一个下午手工润色完；存档的目标换成可重复：同一组选项一致地套用，人来抽查样本而不是逐篇细读。",
          "无论哪种，都从样本开始。挑两三篇有代表性的文档，表格最烂、图最多的那种，仔细检查输出。样本会告诉你哪些选项真正重要、剩下的文档需要多少清理，然后才值得放全量。",
        ],
      },
      {
        h2: "什么能转干净，什么不能",
        body: [
          "真正的 Word 标题样式会变成 Markdown 标题，简单表格变成表格，脚注变成脚注，内嵌图片解包成文件。活在正常文档流里的内容都能顺利迁移，而那正是一篇文档的大部分。",
          "例外都聚在边缘。直接刷格式的做法，比如用加粗行冒充标题，不会变成结构，所以先在 Word 里套真正的标题样式。修订会被当作全部接受来转换，删掉的文字你在意的话就先解决修订。批注、文本框、浮动图形不可靠地丢失，里面的内容要先挪进正文或单独留存。",
        ],
      },
      {
        h2: "脚注会跟着走",
        body: [
          "Word 脚注是迁移里让人愉快的意外。Pandoc 能读出它，Markdown 输出用的是真正的脚注语法：文中每个标记都会变成带脱字符的方括号引用，所有脚注定义会集中到文档末尾，并和标记互相链接。",
          "转换后有两处细节仍值得检查：互相引用或内含表格、图片的脚注，顺序和形态都可能与原文不同；尾注和脚注的转法是一样的，而在 Markdown 里这通常正是你想要的效果。",
        ],
      },
      {
        h2: "表格及其边界",
        body: [
          "目标是 GitHub、Obsidian 或多数 wiki 时，记得开启 GFM 选项，简单表格会转成管道表格：一行表头、一行分隔线、每行数据占一行。这种格式处处都能渲染，纯文本状态下也保持可读。",
          "边界在结构上。合并单元格、装着多段落的单元格、嵌套表格没有管道表格的对应写法，pandoc 会退回到那些平台不认识的 Markdown 方言。诚实的解法在上游：在 Word 里把复杂表格拆平，或者接受少数表格迁移后需要手工重做。",
        ],
      },
      {
        h2: "数学变成 LaTeX",
        body: [
          "用 Word 公式编辑器输入的公式以结构化数学存储，pandoc 会转换而不是丢弃。Markdown 输出用美元符号定界符包住行内公式、展示公式单独成行；LaTeX 输出格式直接产生原生数学环境，供期待它们的渲染管线使用。",
          "转换后扫两处弱点：Word 里显示含混的行内公式，以及多年前以图片形式粘进 Word 的公式——它现在是图片，不是数学。这些需要重录，迁移前知道这点，排期才不会失真。",
        ],
      },
      {
        h2: "一个可预测的图片策略",
        body: [
          "每张内嵌图片都会解包到转换文件旁边的 media 文件夹，文件名沿用 docx 包内分配的名字：image1.png 和它的兄弟们。Markdown 引用这些相对路径，ZIP 下载把两者一起交付，每个转换出的文档都是自洽的一对。",
          "跑全量之前就定好：各文档保留自己的 media 文件夹，还是合并成共享的 assets 目录。分开是安全且自动的；合并则要加前缀重命名并同步更新引用。真正要避免的是几个 image1.png 已经互相覆盖之后才发现撞名。",
        ],
      },
      {
        h2: "给静态站点生成 front matter",
        body: [
          "Hugo、Jekyll 这类静态站点生成器都期待每个文件顶部有 YAML front matter：title、author、date。转换器则可以直接从 docx 内部存储的文档属性生成这一块，文件落地时就自带元数据，不必再事后手工补录。",
          "前提是属性是真的。从旧格式整批转过来的 Word 文件，Title 字段常常是空的，作者一栏还挂着某位离职员工的账号。跑批之前花十分钟，在 Word 的文件信息里把每一篇都填好，决定了 front matter 是可用数据还是占位符。",
        ],
      },
      {
        h2: "批量迁移这一遍",
        body: [
          "选项在样本上校准好之后，全量跑是波澜不惊的。把整个 docx 文件夹加进本站转换器，让队列逐个处理并显示各自状态，最后下载 ZIP。批量输出给每个文档独立子目录，一篇论文的图片永远不会盖住另一篇的。",
          "迁移验收之前要保留好原始 docx 文件。它们是转换过程中被抹平之处的唯一事实来源，用调整后的选项重新转换一遍，永远比凭记忆重建一篇文档便宜。",
        ],
      },
      {
        h2: "迁移完成的校验清单",
        body: [
          "每篇文档核对六件事：标题层级连续不跳级、每个图片引用都能解析到真实存在的文件、表格在目标平台能正常渲染、脚注是真脚注、该渲染的数学都渲染、front matter 字段有值而不是空的。",
          "最后，挑一篇在真实目的地完整走一遍：构建静态站点、预览 wiki 页面、在 Obsidian 里打开笔记。目标系统渲染通过才算迁移完成，而不是转换器报成功。最后这步花几分钟，能抓住文件级检查漏掉的一切。",
        ],
      },
    ],
    cta: "开始迁移",
  },
  de: {
    linkTitle: "Word-zu-Markdown-Migrationsleitfaden",
    metaTitle: "Word zu Markdown migrieren: Fußnoten, Tabellen, LaTeX",
    metaDescription:
      "Praxisleitfaden: Umfang festlegen, wissen, was konvertiert wird und was nicht, und Fußnoten, Tabellen, Formeln und Front Matter in einem Durchgang erledigen.",
    h1: "Von Word zu Markdown migrieren: der vollständige Leitfaden",
    intro: [
      "Die Migration von Dokumenten von Word zu Markdown ist größtenteils mechanisch, doch die Fehler sind vorhersehbar und lassen sich günstig vermeiden. Jeder einzelne geht darauf zurück, dass die Konvertierung als ein einziger magischer Schritt behandelt wird statt als kleine Pipeline mit ein paar Entscheidungen.",
      "Dieser Leitfaden geht diese Entscheidungen der Reihe nach durch: wie viel Sie tatsächlich migrieren, was die Konvertierung überlebt und was nicht, wie Fußnoten, Tabellen und Formeln reisen, und wie Sie mit einer Datei abschließen, die Ihre statische Website oder Ihr Wiki beim ersten Versuch akzeptiert.",
    ],
    sections: [
      {
        h2: "Legen Sie den Umfang vor der Konvertierung fest",
        body: [
          "Ein einzelnes aktives Dokument und ein zehn Jahre altes Archiv sind zwei verschiedene Projekte. Bei einem Dokument ist das Ziel eine getreue Konvertierung, die Sie an einem Nachmittag von Hand nachpolieren. Bei einem Archiv verschiebt sich das Ziel auf Wiederholbarkeit: ein Satz Optionen, konsequent angewendet, wobei Menschen eine Stichprobe prüfen statt jede Datei.",
          "Beginnen Sie in beiden Fällen mit einer Stichprobe. Konvertieren Sie zwei oder drei repräsentative Dokumente – die mit den schlimmsten Tabellen und den meisten Abbildungen – und prüfen Sie das Ergebnis genau. Die Stichprobe zeigt Ihnen, welche Optionen wichtig sind und wie viel Nacharbeit der Rest des Stapels braucht, bevor Sie den vollständigen Lauf starten.",
        ],
      },
      {
        h2: "Was sauber konvertiert wird – und was nicht",
        body: [
          "Echte Word-Formatvorlagen für Überschriften werden zu Markdown-Überschriften, einfache Tabellen zu Tabellen, Fußnoten zu Fußnoten, und eingebettete Bilder werden als echte Dateien extrahiert. Inhalte im normalen Dokumentfluss übertragen sich gut – und das ist das meiste, aus dem ein typisches Dokument tatsächlich besteht.",
          "Die Ausnahmen sammeln sich an den Rändern. Direkt angewendete Formatierung, etwa fette Zeilen, die Überschriften vortäuschen, wird nicht zu Struktur – wenden Sie also zuerst echte Überschriften-Formatvorlagen in Word an. Die Änderungsverfolgung (Tracked Changes) wird so konvertiert, als wäre jede Änderung angenommen; klären Sie Revisionen vor der Konvertierung, wenn Ihnen der gelöschte Text wichtig ist. Kommentare, Textfelder und schwebende Formen werden nicht zuverlässig übernommen; deren Inhalte sollten in den Hauptfluss verschoben oder separat gesichert werden.",
        ],
      },
      {
        h2: "Fußnoten reisen mit",
        body: [
          "Word-Fußnoten sind eine der angenehmen Überraschungen. Pandoc liest sie, und die Markdown-Ausgabe nutzt echte Fußnotensyntax: Jede Markierung im Text wird zu einer Referenz in eckigen Klammern mit Caret-Zeichen vor der Nummer, und alle Definitionen sammeln sich am Dokumentende, zurückverlinkt zu ihren Markierungen.",
          "Zwei Dinge verdienen trotzdem eine Prüfung. Fußnoten, die einander referenzieren oder Tabellen bzw. Bilder enthalten, können in anderer Reihenfolge oder Form herauskommen als im Original. Und Endnoten werden genauso konvertiert wie Fußnoten – was in Markdown meist genau das ist, was Sie wollen.",
        ],
      },
      {
        h2: "Tabellen und ihre Grenzen",
        body: [
          "Aktivieren Sie die GFM-Option, wenn das Ziel GitHub, Obsidian oder die meisten Wikis ist: Einfache Tabellen werden zu Pipe-Tabellen – eine Kopfzeile, eine Trennzeile und eine Zeile pro Datenzeile. Dieses Format rendert überall und bleibt als Klartext lesbar.",
          "Die Grenze ist strukturell. Verbundene Zellen, Zellen mit mehreren Absätzen und verschachtelte Tabellen haben keine Pipe-Tabellen-Darstellung, und Pandoc fällt auf Markdown-Dialekte zurück, die diese Plattformen ignorieren. Die ehrliche Lösung liegt vorgelagert: Lösen Sie komplizierte Tabellen in Word auf und flachen Sie sie ab – oder akzeptieren Sie, dass einige Tabellen nach der Migration manuelle Nacharbeit brauchen.",
        ],
      },
      {
        h2: "Mathematik wird zu LaTeX",
        body: [
          "Mit dem Formel-Editor von Word eingegebene Gleichungen werden als strukturierte Mathematik gespeichert, und Pandoc konvertiert sie statt sie zu verwerfen. Die Markdown-Ausgabe umschließt Inline-Formeln mit Dollarzeichen und setzt abgesetzte Gleichungen auf eigene Zeilen; das LaTeX-Ausgabeformat erzeugt native Mathematik-Umgebungen für Render-Pipelines, die sie erwarten.",
          "Suchen Sie nach der Konvertierung nach den zwei Schwachstellen: Inline-Formeln, die Word mehrdeutig anzeigte, und alles, was vor Jahren als Bild in Word eingefügt wurde – das ist jetzt ein Bild, keine Mathematik. Diese müssen neu eingegeben werden; das vor Migrationsbeginn zu wissen, hält den Zeitplan ehrlich.",
        ],
      },
      {
        h2: "Eine vorhersehbare Bildstrategie",
        body: [
          "Jedes eingebettete Bild wird in einen media-Ordner neben der konvertierten Datei extrahiert, mit den Namen, die das docx-Paket vergeben hat: image1.png und seine Geschwister. Das Markdown referenziert diese relativen Pfade, und ein ZIP-Download liefert beides zusammen – jedes konvertierte Dokument bleibt ein in sich geschlossenes Paar.",
          "Entscheiden Sie vor dem Lauf, ob Dokumente ihre eigenen media-Ordner behalten oder in einem gemeinsamen assets-Ordner zusammenlaufen. Getrennt zu bleiben ist sicher und automatisch; Zusammenführen erfordert Umbenennen mit sinnvollen Präfixen und das Anpassen der Referenzen. Vermeiden sollten Sie, die Kollision erst zu entdecken, nachdem sich mehrere image1.png-Dateien bereits gegenseitig überschrieben haben.",
        ],
      },
      {
        h2: "Front Matter für Ihre statische Website",
        body: [
          "Statische Site-Generatoren wie Hugo und Jekyll erwarten YAML Front Matter am Anfang jeder Datei: title, author, date. Der Konverter kann diesen Block aus den im docx gespeicherten Dokumenteigenschaften erzeugen – die Dateien kommen also bereits mit Metadaten an, statt dass diese nachträglich getippt werden müssen.",
          "Das funktioniert nur, wenn die Eigenschaften echt sind. Word-Dateien, die en gros aus älteren Formaten konvertiert wurden, haben oft ein leeres Title-Feld und als Ersteller das Konto eines ehemaligen Mitarbeiters. Zehn Minuten in Word vor dem Lauf – Dateiinformationen für jedes Dokument ausfüllen – sind der Unterschied zwischen brauchbarem Front Matter und Platzhaltern.",
        ],
      },
      {
        h2: "Der Batch-Migrationsdurchlauf",
        body: [
          "Sobald die Optionen an der Stichprobe kalibriert sind, verläuft der Massenlauf ereignislos. Fügen Sie dem Konverter auf dieser Website den Ordner mit den docx-Dateien hinzu, lassen Sie die Warteschlange jede Datei mit eigenem Status verarbeiten und laden Sie das ZIP herunter. Die Batch-Ausgabe gibt jedem Dokument ein eigenes Unterverzeichnis, sodass Bilder einer Arbeit nie die Bilder einer anderen verdecken.",
          "Bewahren Sie die Original-docx-Dateien auf, bis die Migration abgenommen ist. Sie sind die Quelle der Wahrheit für alles, was die Konvertierung geglättet oder fallen gelassen hat, und ein erneuter Lauf mit angepassten Optionen ist immer billiger, als ein verlorenes Detail aus dem Gedächtnis zu rekonstruieren.",
        ],
      },
      {
        h2: "Eine Checkliste für die fertige Migration",
        body: [
          "Prüfen Sie für jedes Dokument sechs Dinge: Die Überschriftenhierarchie steigt ohne Sprünge ab, jede Bildreferenz löst zu einer existierenden Datei auf, Tabellen rendern auf der Zielplattform, Fußnoten erscheinen als echte Fußnoten, Mathematik rendert, wo sie soll, und Front-Matter-Felder sind gefüllt statt leer.",
          "Zum Schluss führen Sie ein Dokument im echten Ziel von Anfang bis Ende aus: Bauen Sie die statische Website, zeigen Sie die Wiki-Seite in der Vorschau, öffnen Sie die Notiz in Obsidian. Eine Migration ist fertig, wenn das Zielsystem die Dateien rendert – nicht, wenn der Konverter Erfolg meldet. Diese letzte Prüfung dauert Minuten und fängt alles ab, was die Prüfungen auf Dateiebene übersehen haben.",
        ],
      },
    ],
    cta: "Migration starten",
  },
  es: {
    linkTitle: "Guía de migración de Word a Markdown",
    metaTitle: "Migrar de Word a Markdown: notas, tablas y LaTeX",
    metaDescription:
      "Guía práctica de migración: define el alcance, sabe qué se convierte y qué nunca lo hará, y resuelve notas al pie, tablas, fórmulas y front matter de una vez.",
    h1: "Migrar de Word a Markdown: la guía completa",
    intro: [
      "Migrar documentos de Word a Markdown es en gran parte mecánico, pero los fallos son predecibles y baratos de prevenir. Todos ellos se remontan a tratar la conversión como un único paso mágico en lugar de una pequeña canalización con algunas decisiones dentro.",
      "Esta guía recorre esas decisiones en orden: cuánto estás migrando realmente, qué sobrevive a la conversión y qué no, cómo viajan las notas al pie, las tablas y las fórmulas, y cómo terminar con un archivo que tu sitio estático o wiki acepta a la primera.",
    ],
    sections: [
      {
        h2: "Define el alcance antes de convertir",
        body: [
          "Un único documento vivo y un archivo de diez años son proyectos distintos. Para un documento, el objetivo es una conversión fiel que puedas pulir a mano en una tarde. Para un archivo, el objetivo pasa a ser la repetibilidad: un mismo conjunto de opciones aplicado con coherencia, con personas revisando una muestra en lugar de cada archivo.",
          "En ambos casos, empieza con una muestra. Convierte dos o tres documentos representativos —los de peores tablas y más figuras— e inspecciona el resultado de cerca. La muestra te dice qué opciones importan y cuánta limpieza necesitará el resto de la pila, antes de comprometerte con la ejecución completa.",
        ],
      },
      {
        h2: "Qué se convierte limpiamente y qué no",
        body: [
          "Los estilos de título reales de Word se convierten en encabezados Markdown, las tablas simples en tablas, las notas al pie en notas al pie, y las imágenes incrustadas se extraen como archivos reales. El contenido que vive en el flujo normal del documento se transfiere bien, y eso es la mayor parte de lo que realmente es un documento típico.",
          "Las excepciones se agrupan en los bordes. El formato aplicado directamente, como líneas en negrita que fingen ser títulos, no se convierte en estructura: aplica primero estilos de título reales en Word. Los cambios controlados se convierten como si cada cambio hubiera sido aceptado, así que resuelve las revisiones antes de convertir si el texto eliminado te importa. Los comentarios, cuadros de texto y formas flotantes no se transfieren con fiabilidad; su contenido debe moverse al flujo principal o capturarse por separado.",
        ],
      },
      {
        h2: "Las notas al pie viajan contigo",
        body: [
          "Las notas al pie de Word son una de las sorpresas agradables. Pandoc las lee y la salida Markdown usa sintaxis de notas real: cada marca en el texto se convierte en una referencia entre corchetes con un acento circunflejo antes del número, y todas las definiciones se reúnen al final del documento, enlazadas de vuelta a sus marcas.",
          "Dos cosas aún merecen una revisión. Las notas que se referencian entre sí, o que contienen tablas o imágenes, pueden salir en un orden o forma distintos del original. Y las notas al final se convierten igual que las notas al pie, que en Markdown suele ser lo que quieres de todos modos.",
        ],
      },
      {
        h2: "Las tablas y sus límites",
        body: [
          "Activa la opción GFM cuando el destino sea GitHub, Obsidian o la mayoría de los wikis: las tablas simples se convierten en tablas de tubería (pipe tables): una fila de encabezado, una línea separadora y una fila por línea. Ese formato se renderiza en todas partes y sigue siendo legible como texto plano.",
          "El límite es estructural. Las celdas combinadas, las celdas con varios párrafos y las tablas anidadas no tienen representación en tablas de tubería, y Pandoc recurre a dialectos de Markdown que esas plataformas ignoran. La solución honesta está aguas arriba: descombina y aplana las tablas complicadas en Word, o acepta que algunas necesitarán retoques manuales tras la migración.",
        ],
      },
      {
        h2: "Las matemáticas se convierten en LaTeX",
        body: [
          "Las ecuaciones escritas con el editor de ecuaciones de Word se almacenan como matemáticas estructuradas, y Pandoc las convierte en lugar de descartarlas. La salida Markdown envuelve las fórmulas en línea con delimitadores de signo de dólar y coloca las ecuaciones destacadas en sus propias líneas; el formato de salida LaTeX emite entornos matemáticos nativos para las canalizaciones de renderizado que los esperan.",
          "Tras la conversión, busca los dos puntos débiles: fórmulas en línea que Word mostraba de forma ambigua, y cualquier cosa pegada en Word como imagen hace años, que ahora es una imagen, no matemáticas. Esas hay que reescribirlas, y saberlo antes de empezar la migración mantiene el calendario honesto.",
        ],
      },
      {
        h2: "Una estrategia de imágenes predecible",
        body: [
          "Cada imagen incrustada se extrae a una carpeta media junto al archivo convertido, con los nombres que asignó el paquete docx: image1.png y sus hermanos. El Markdown referencia esas rutas relativas, y una descarga ZIP entrega ambos juntos, manteniendo cada documento convertido como un par autocontenido.",
          "Decide antes de la ejecución si los documentos conservan sus propias carpetas media o se fusionan en una carpeta assets compartida. Mantenerlas separadas es seguro y automático; fusionar exige renombrar con prefijos significativos y actualizar las referencias. Lo que debes evitar es descubrir la colisión después de que varios image1.png ya se hayan sobrescrito entre sí.",
        ],
      },
      {
        h2: "Front matter para tu sitio estático",
        body: [
          "Los generadores de sitios estáticos como Hugo y Jekyll esperan front matter YAML al inicio de cada archivo: title, author, date. El conversor puede emitir ese bloque a partir de las propiedades del documento guardadas en el docx, de modo que los archivos llegan ya con metadatos en lugar de tener que escribirlos después.",
          "Eso solo funciona si las propiedades son reales. Los archivos de Word convertidos en masa desde formatos antiguos suelen tener el campo Title vacío y un creador que es la cuenta de un exempleado. Dedicar diez minutos en Word antes de la ejecución, rellenando la información del archivo de cada documento, es la diferencia entre un front matter útil y marcadores de posición.",
        ],
      },
      {
        h2: "La pasada de migración por lotes",
        body: [
          "Una vez calibradas las opciones con la muestra, la ejecución masiva transcurre sin sobresaltos. Añade la carpeta de archivos docx al conversor de este sitio, deja que la cola procese cada uno con su propio estado y descarga el ZIP. La salida por lotes da a cada documento su propio subdirectorio, así que las imágenes de un trabajo nunca pueden tapar las de otro.",
          "Conserva los docx originales hasta que la migración quede aprobada. Son la fuente de verdad de todo lo que la conversión suavizó o dejó caer, y volver a ejecutar con opciones ajustadas siempre es más barato que reconstruir de memoria un detalle perdido.",
        ],
      },
      {
        h2: "Una lista de verificación para la migración terminada",
        body: [
          "Para cada documento, verifica seis cosas: la jerarquía de encabezados desciende sin saltos, cada referencia de imagen resuelve a un archivo que existe, las tablas se renderizan en la plataforma de destino, las notas al pie aparecen como notas reales, las fórmulas se renderizan donde deben y los campos del front matter están rellenos, no vacíos.",
          "Por último, ejecuta un documento de principio a fin en el destino real: compila el sitio estático, previsualiza la página del wiki, abre la nota en Obsidian. Una migración está terminada cuando el sistema de destino renderiza los archivos, no cuando el conversor informa de éxito. Esa última comprobación lleva minutos y atrapa todo lo que las comprobaciones a nivel de archivo pasaron por alto.",
        ],
      },
    ],
    cta: "Empezar la migración",
  },
  ja: {
    linkTitle: "Word から Markdown への移行ガイド",
    metaTitle: "Word から Markdown への移行ガイド：脚注・表・LaTeX",
    metaDescription:
      "Word から Markdown への実践的な移行ガイド。範囲の決め方、変換で生き残るものと失われるものの見分け方、脚注・表・数式・front matter を一度の工程で処理する方法、静的サイトや wiki にそのまま受け入れられるファイルに仕上げるコツまで解説します。",
    h1: "Word から Markdown への移行：完全ガイド",
    intro: [
      "Word から Markdown への文書移行は、そのほとんどが機械的な作業です。しかし失敗には決まったパターンがあり、防ぐコストは小さく済みます。そのすべてが、変換を一発で決まる魔法の一手としてではなく、いくつかの判断を含む小さなパイプラインとして扱わなかったことに由来します。",
      "このガイドでは、それらの判断を順番にたどります。実際にどのくらいの量を移行するのか、何が変換を生き残り何が生き残らないのか、脚注・表・数式がどう移るのか、そして静的サイトや wiki が一度で受け入れるファイルに仕上げるにはどうすればよいのかを見ていきます。",
    ],
    sections: [
      {
        h2: "変換前に範囲を決める",
        body: [
          "現行の1文書と10年分のアーカイブでは、別のプロジェクトです。1文書なら、午後に手作業で磨き上げられる忠実な変換が目標です。アーカイブなら、目標は再現性に移ります。同じオプション群を一貫して適用し、人間は全ファイルではなくサンプルを確認する形です。",
          "どちらの場合も、サンプルから始めます。表がひどく、図が多い、代表的な文書を2〜3本変換し、出力を注意深く点検します。サンプルから、どのオプションが重要で、残りの山にどれだけのクリーンアップが必要かが、本番実行に踏み切る前に分かります。",
        ],
      },
      {
        h2: "きれいに変換できるもの、できないもの",
        body: [
          "Word の正規の見出しスタイルは Markdown の見出しに、単純な表は表に、脚注は脚注になり、埋め込み画像は実ファイルとして取り出されます。通常の文書フローの中にあるコンテンツは問題なく移行でき、典型的な文書の実体はその大部分が占めています。",
          "例外は周縁に集まります。太字の行で見出しを装うような直接書式は構造にならないため、先に Word で正規の見出しスタイルを適用してください。変更履歴（トラック変更）はすべての変更が承認されたものとして変換されるので、削除されたテキストが重要なら変換前に変更履歴を解消します。コメント、テキストボックス、フローティング図形は確実には引き継がれないため、その中身は本文のフローに移すか、別途保存しておく必要があります。",
        ],
      },
      {
        h2: "脚注は一緒に移る",
        body: [
          "Word の脚注はうれしい誤算の一つです。Pandoc が読み取り、Markdown 出力では本物の脚注記法が使われます。文中の各マーカーは番号の前にキャレットを付けた角括弧の参照になり、すべての定義は文書末尾に集められ、マーカーへ相互にリンクされます。",
          "それでも確認すべき点が2つあります。相互に参照し合う脚注や、表や画像を含む脚注は、元と異なる順序や形で出力されることがあります。また、文末脚注は脚注と同じように変換されますが、Markdown ではたいていそれが望む形です。",
        ],
      },
      {
        h2: "表とその限界",
        body: [
          "出力先が GitHub、Obsidian、ほとんどの wiki なら GFM オプションを有効にします。単純な表はパイプテーブルに変換されます。ヘッダー行1行、区切り行1行、データは1行につき1行です。この形式はどこでもレンダリングされ、プレーンテキストのままでも読みやすさを保ちます。",
          "限界は構造的なものです。結合セル、複数段落を含むセル、入れ子の表にはパイプテーブルでの表現方法がなく、pandoc はそれらのプラットフォームが無視する Markdown 方言にフォールバックします。誠実な解決策は上流にあります。Word 側で複雑な表の結合を解いて平坦化するか、少数の表は移行後の手直しが必要だと受け入れるかです。",
        ],
      },
      {
        h2: "数式は LaTeX になる",
        body: [
          "Word の数式エディターで入力された数式は構造化された数学として保存されており、pandoc は捨てずに変換します。Markdown 出力はインライン数式をドル記号のデリミタで囲み、ディスプレイ数式を独立した行に置きます。LaTeX 出力形式は、それを期待するレンダリングパイプライン向けにネイティブの数式環境を出力します。",
          "変換後は2つの弱点をスキャンします。Word が曖昧に表示していたインライン数式と、何年も前に画像として Word に貼り付けられたものです。後者は今や数式ではなく画像です。これらは再入力が必要で、移行開始前にそれを知っていれば、スケジュールを正直に保てます。",
        ],
      },
      {
        h2: "予測可能な画像戦略をひとつ",
        body: [
          "埋め込み画像はすべて、変換されたファイルの隣の media フォルダに、docx パッケージが割り当てた名前で取り出されます。image1.png とその仲間たちです。Markdown はこれらの相対パスを参照し、ZIP ダウンロードは両者をまとめて届けるため、変換された各文書は自己完結したペアになります。",
          "実行前に決めておきます。各文書が独自の media フォルダを持つか、共有の assets フォルダに統合するかを。分けておくのは安全で自動です。統合する場合は意味のある接頭辞で名前を付け直し、参照も合わせて更新する必要があります。避けたいのは、複数の image1.png が互いを上書きし終えてから衝突に気づくことです。",
        ],
      },
      {
        h2: "静的サイト向けの front matter",
        body: [
          "Hugo や Jekyll のような静的サイトジェネレーターは、各ファイルの先頭に YAML の front matter（title、author、date）を期待します。変換ツールは docx 内に保存された文書プロパティからそのブロックを生成できるため、ファイルはメタデータを備えた状態で届き、後から入力し直す必要がありません。",
          "それが成り立つのは、プロパティが本物の場合だけです。古い形式から一括変換された Word ファイルは、Title フィールドが空で、作成者が退職した社員のアカウントのままということがよくあります。実行前に Word で10分かけて各文書のファイル情報を埋めることが、使える front matter と単なるプレースホルダーの分かれ目です。",
        ],
      },
      {
        h2: "一括移行の実行",
        body: [
          "オプションがサンプルで調整済みなら、大量実行は無風です。docx ファイルのフォルダをこのサイトの変換ツールに追加し、キューが各ファイルを個別のステータス付きで処理するのを待ち、ZIP をダウンロードします。一括出力は各文書に独立したサブディレクトリを与えるため、ある論文の画像が別の論文の画像を覆い隠すことはありえません。",
          "移行が承認されるまで、元の docx ファイルは保持してください。それらは変換がならしたり落としたりした箇所の唯一の正本であり、調整済みオプションでの再実行は、失われた細部を記憶から再構築するより常に安くつきます。",
        ],
      },
      {
        h2: "移行完了のチェックリスト",
        body: [
          "各文書で6項目を確認します。見出し階層が飛躍なく降りていること、すべての画像参照が実在するファイルに解決されること、表が対象プラットフォームでレンダリングされること、脚注が本物の脚注として現れること、数式がレンダリングされるべき場所でレンダリングされること、front matter のフィールドが空ではなく埋まっていることです。",
          "最後に、1本の文書を実際の出力先で端から端まで通します。静的サイトをビルドし、wiki ページをプレビューし、Obsidian でノートを開きます。移行が完了したと言えるのは、変換ツールが成功を報告したときではなく、対象システムがファイルをレンダリングしたときです。この最終確認は数分で済み、ファイル単位のチェックが見逃したすべてを捕らえます。",
        ],
      },
    ],
    cta: "移行を始める",
  },
  fr: {
    linkTitle: "Guide de migration Word vers Markdown",
    metaTitle: "Migrer de Word vers Markdown : notes, tableaux, LaTeX",
    metaDescription:
      "Guide pratique : périmètre, ce qui se convertit ou non, notes de bas de page, tableaux, formules et front matter traités en une seule passe.",
    h1: "Migrer de Word vers Markdown : le guide complet",
    intro: [
      "Migrer des documents de Word vers Markdown est en grande partie mécanique, mais les échecs sont prévisibles et peu coûteux à prévenir. Chacun d'eux remonte au fait de traiter la conversion comme une étape magique unique plutôt que comme un petit pipeline comportant quelques décisions.",
      "Ce guide parcourt ces décisions dans l'ordre : combien vous migrez réellement, ce qui survit à la conversion et ce qui n'y survit pas, comment les notes de bas de page, les tableaux et les formules voyagent, et comment finir avec un fichier que votre site statique ou votre wiki accepte du premier coup.",
    ],
    sections: [
      {
        h2: "Définissez le périmètre avant de convertir",
        body: [
          "Un seul document vivant et une archive de dix ans sont deux projets différents. Pour un document, l'objectif est une conversion fidèle que vous pouvez peaufiner à la main en un après-midi. Pour une archive, l'objectif devient la répétabilité : un même jeu d'options appliqué de façon cohérente, avec des humains qui vérifient un échantillon plutôt que chaque fichier.",
          "Dans les deux cas, commencez par un échantillon. Convertissez deux ou trois documents représentatifs — ceux avec les pires tableaux et le plus de figures — et inspectez le résultat de près. L'échantillon vous indique quelles options comptent et combien de nettoyage le reste du lot demandera, avant de vous engager dans l'exécution complète.",
        ],
      },
      {
        h2: "Ce qui se convertit proprement, et ce qui ne se convertit pas",
        body: [
          "Les vrais styles de titre de Word deviennent des titres Markdown, les tableaux simples deviennent des tableaux, les notes de bas de page deviennent des notes de bas de page, et les images incorporées sont extraites en vrais fichiers. Le contenu qui vit dans le flux normal du document se transfère bien, et c'est l'essentiel de ce qu'est réellement un document typique.",
          "Les exceptions se concentrent aux marges. La mise en forme appliquée directement, comme des lignes en gras qui font semblant d'être des titres, ne devient pas de la structure : appliquez d'abord de vrais styles de titre dans Word. Le suivi des modifications est converti comme si chaque modification était acceptée ; résolvez donc les révisions avant de convertir si le texte supprimé compte pour vous. Les commentaires, zones de texte et formes flottantes ne sont pas repris de manière fiable ; leur contenu doit être déplacé dans le flux principal ou capturé séparément.",
        ],
      },
      {
        h2: "Les notes de bas de page suivent",
        body: [
          "Les notes de bas de page Word sont l'une des bonnes surprises. Pandoc les lit et la sortie Markdown utilise une vraie syntaxe de notes : chaque appel dans le texte devient une référence entre crochets avec un accent circonflexe devant son numéro, et toutes les définitions se regroupent en fin de document, liées en retour à leurs appels.",
          "Deux points méritent tout de même une vérification. Les notes qui se référencent entre elles, ou qui contiennent des tableaux ou des images, peuvent ressortir dans un ordre ou une forme différents de l'original. Et les notes de fin se convertissent de la même façon que les notes de bas de page, ce qui est en général exactement ce que vous voulez en Markdown.",
        ],
      },
      {
        h2: "Les tableaux et leurs limites",
        body: [
          "Activez l'option GFM lorsque la destination est GitHub, Obsidian ou la plupart des wikis : les tableaux simples se convertissent en tableaux à barres verticales (pipe tables) — une ligne d'en-tête, une ligne de séparation et une ligne par ligne. Ce format s'affiche partout et reste lisible en texte brut.",
          "La limite est structurelle. Cellules fusionnées, cellules contenant plusieurs paragraphes et tableaux imbriqués n'ont pas de représentation en pipe table, et Pandoc retombe sur des dialectes Markdown que ces plateformes ignorent. La solution honnête est en amont : défusionnez et aplatissez les tableaux compliqués dans Word, ou acceptez que quelques tableaux demanderont une reprise manuelle après la migration.",
        ],
      },
      {
        h2: "Les mathématiques deviennent du LaTeX",
        body: [
          "Les équations saisies avec l'éditeur d'équations de Word sont stockées comme des mathématiques structurées, et Pandoc les convertit au lieu de les abandonner. La sortie Markdown enrobe les formules en ligne de délimiteurs à signe dollar et place les équations hors texte sur leurs propres lignes ; le format de sortie LaTeX émet des environnements mathématiques natifs pour les pipelines de rendu qui les attendent.",
          "Après conversion, repérez les deux points faibles : les formules en ligne que Word affichait de façon ambiguë, et tout ce qui a été collé dans Word comme image il y a des années — c'est désormais une image, pas des mathématiques. Celles-là doivent être ressaisies, et le savoir avant le début de la migration garde le planning honnête.",
        ],
      },
      {
        h2: "Une stratégie d'images prévisible",
        body: [
          "Chaque image incorporée est extraite dans un dossier media à côté du fichier converti, avec les noms attribués par le paquet docx : image1.png et ses frères. Le Markdown référence ces chemins relatifs, et un téléchargement ZIP livre les deux ensemble, ce qui fait de chaque document converti une paire autonome.",
          "Décidez avant l'exécution si les documents gardent leurs propres dossiers media ou fusionnent dans un dossier assets partagé. Les garder séparés est sûr et automatique ; fusionner exige de renommer avec des préfixes parlants et de mettre à jour les références en conséquence. Ce qu'il faut éviter, c'est de découvrir la collision après que plusieurs image1.png se sont déjà écrasés les uns les autres.",
        ],
      },
      {
        h2: "Front matter pour votre site statique",
        body: [
          "Les générateurs de sites statiques comme Hugo et Jekyll attendent un front matter YAML en tête de chaque fichier : title, author, date. Le convertisseur peut émettre ce bloc à partir des propriétés du document stockées dans le docx, si bien que les fichiers arrivent déjà porteurs de métadonnées au lieu d'avoir à les saisir après coup.",
          "Cela ne fonctionne que si les propriétés sont réelles. Les fichiers Word convertis en masse depuis des formats plus anciens ont souvent un champ Title vide et un créateur qui est le compte d'un ancien employé. Passer dix minutes dans Word avant l'exécution, à remplir les informations de fichier de chaque document, fait la différence entre un front matter utile et des espaces réservés.",
        ],
      },
      {
        h2: "La passe de migration par lots",
        body: [
          "Une fois les options calibrées sur l'échantillon, l'exécution en masse se déroule sans incident. Ajoutez le dossier de fichiers docx au convertisseur de ce site, laissez la file traiter chacun avec son propre statut, puis téléchargez le ZIP. La sortie par lots donne à chaque document son propre sous-répertoire, si bien que les images d'un article ne peuvent jamais masquer celles d'un autre.",
          "Conservez les docx originaux jusqu'à ce que la migration soit validée. Ils sont la source de vérité pour tout ce que la conversion a lissé ou laissé tomber, et relancer avec des options ajustées coûte toujours moins cher que reconstruire de mémoire un détail perdu.",
        ],
      },
      {
        h2: "Une checklist pour la migration terminée",
        body: [
          "Pour chaque document, vérifiez six choses : la hiérarchie des titres descend sans saut, chaque référence d'image se résout vers un fichier existant, les tableaux s'affichent sur la plateforme cible, les notes de bas de page apparaissent comme de vraies notes, les formules s'affichent là où elles doivent, et les champs du front matter sont remplis plutôt que vides.",
          "Enfin, faites passer un document de bout en bout dans la destination réelle : compilez le site statique, prévisualisez la page du wiki, ouvrez la note dans Obsidian. Une migration est terminée quand le système cible rend les fichiers, pas quand le convertisseur annonce un succès. Cette dernière vérification prend quelques minutes et attrape tout ce que les contrôles au niveau fichier ont manqué.",
        ],
      },
    ],
    cta: "Lancer la migration",
  },
};
