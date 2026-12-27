// 文章：制作 Pandoc reference.docx——Markdown 导出品牌化 Word（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "markdown-to-word-template",
  datePublished: "2026-10-10",
  en: {
    linkTitle: "Pandoc reference.docx guide",
    metaTitle: "Pandoc reference.docx: Markdown to branded Word templates",
    metaDescription:
      "Build a Pandoc reference.docx so Markdown exports to Word with your house styles: headings, tables, footnotes, captions, code, math, margins and headers.",
    h1: "Building a Pandoc reference.docx: Markdown to branded Word",
    intro: [
      "Markdown gives you a clean source of truth, but sooner or later someone asks for a Word file that looks like your company actually made it: house fonts, branded headings, consistent margins. Pandoc solves this with a single file called a reference docx. Every style in the exported document — headings, body text, tables, footnotes — is inherited from that file, so building a good one is the difference between a generic dump and a document that ships.",
      "This article walks through how a reference docx works, how to produce one, which styles deserve your attention, and how to test the result without going in circles. The ideas apply whether you convert on the command line or in the browser — and a finished reference docx plugs straight into Pandoc's --reference-doc flag.",
    ],
    sections: [
      {
        h2: "Why the reference docx decides everything",
        body: [
          "When Pandoc writes a docx file, it does not copy the layout of your Markdown. It generates a fresh document and attaches named styles to every element: Heading 1 for top-level sections, Body Text for ordinary paragraphs, Table Caption for captions. Word then decides what those styles look like — and the definitions come from the reference docx you supplied.",
          "The content of the reference file itself is ignored. Only its styles and its document properties matter: page size, margins, header and footer, even the default language. That separation is what makes the system stable. You never edit generated output by hand; you edit the template once, and every future conversion picks the change up automatically.",
        ],
      },
      {
        h2: "Producing your first template",
        body: [
          "There are two practical starting points. The first is to let Pandoc print its own default template: run pandoc with the --print-default-data-file reference.docx argument and save the output as a file such as custom-reference.docx. Open it in Word, modify the styles you care about, and save. Because you started from Pandoc's own file, every style the writer can use is already present and correctly named.",
          "The second route starts from real output. Convert a representative Markdown document to docx first, then open the result and restyle it directly. This keeps you honest, because you are editing exactly the structure your readers will see, including the quirks of your actual content rather than an abstract sample.",
        ],
      },
      {
        h2: "The styles that matter most",
        body: [
          "Start with the heading ladder. Heading 1 through Heading 6 set the tone of the whole document, so adjust font, size, spacing and numbering there first. Title, Subtitle, Author and Date style the title block that appears when your Markdown carries YAML front matter with those fields. Body Text governs ordinary paragraphs, and First Paragraph lets you treat the paragraph after a heading differently — a common typography trick for dropping the indent.",
          "Do not overlook Compact, the style Pandoc applies to tight lists. If your lists look cramped or over-spaced, that is the style to fix. Setting these few styles covers most of what a reader notices on any given page, and none of them require touching Word's more exotic dialogs.",
        ],
      },
      {
        h2: "Tables, footnotes and captions",
        body: [
          "Tables are styled through the Table style, which controls borders, cell padding and header-row shading. Word's table style editor is fiddly, so expect to spend more time here than on the headings. The payoff is that every converted table inherits consistent rules instead of whatever bare defaults the writer ships with.",
          "Footnote Text controls the note body at the bottom of the page, while Footnote Reference styles the superscript marker in the running text. Image Caption and Table Caption handle the captions Pandoc attaches to figures and tables respectively. Style them once and long documents stay consistent from the first chapter to the last appendix.",
        ],
      },
      {
        h2: "Code blocks and math",
        body: [
          "Code blocks land in the Source Code style, with inline code wrapped in Verbatim Char. Give Source Code a monospaced font, a light background shading and sensible line spacing, and technical documents instantly look intentional. Syntax highlighting colours, where enabled, are applied on top of the style, so the base formatting survives regardless of highlight theme.",
          "Math takes a different path entirely. Pandoc converts TeX notation into Word's native OMML equation format, so formulas arrive as real, editable equations rather than pictures. Their appearance follows the document's math font, which Word defaults to Cambria Math. You rarely need to restyle anything here; just be aware that equations live outside the paragraph-style system.",
        ],
      },
      {
        h2: "Using your template and closing the loop",
        body: [
          "On the command line the whole loop is one flag: pandoc --reference-doc=custom-reference.docx input.md -o output.docx. This site's Markdown to Word export currently relies on Pandoc's built-in styles, and its Pro template option accepts a Pandoc text template for Markdown, HTML, RST and LaTeX output — so for branded docx, the reference docx plus the CLI flag is the reliable path today.",
          "Make testing a loop rather than an event. Edit one or two styles, reconvert the same sample document, and compare against the previous output. Iterating with a small, representative file — two heading levels, a table, a footnote and one code block — surfaces problems in seconds and keeps you from restyling blind.",
        ],
      },
      {
        h2: "Handing the template to editors and publishers",
        body: [
          "The finished reference docx is a small, self-contained artefact that encodes your entire visual identity: fonts, margins, headers, footers, heading colours. Store it next to your content in version control, name it clearly, and any team member can regenerate on-brand Word files from Markdown without touching Word's style dialogs.",
          "Editors and publishers benefit too, because the document arrives with real named styles rather than direct formatting, so their own templates can remap or override anything downstream. One Markdown source and one template file can then serve a website, a PDF pipeline and a Word deliverable without manual reformatting.",
        ],
      },
    ],
    cta: "Convert Markdown to Word",
  },
  zh: {
    linkTitle: "Pandoc reference.docx 模板指南",
    metaTitle: "Pandoc reference.docx：Markdown 转 Word 模板制作",
    metaDescription:
      "做一份 Pandoc reference.docx，让 Markdown 导出的 Word 继承你的品牌样式：标题、表格、脚注、题注、代码、公式、页边距与页眉页脚，一次模板长期复用。文中给出模板制作步骤、样式映射说明和常见问题排查方法，适合需要统一文档外观的团队。",
    h1: "制作 Pandoc reference.docx：从 Markdown 导出品牌化 Word",
    intro: [
      "Markdown 管内容，交付却常绕不开 Word：字体、品牌色、页眉页脚都要对得上。Pandoc 用 reference.docx 解决这个问题——导出的每个样式都继承自它，模板质量决定成品观感。",
      "本文讲清 reference.docx 的原理、制作步骤、最值得改的样式，以及改完就重转的测试闭环。命令行与浏览器思路一致，做好的模板通过 pandoc 的 --reference-doc 参数即可直接使用。",
    ],
    sections: [
      {
        h2: "为什么 reference.docx 决定一切",
        body: [
          "Pandoc 生成 docx 时并不复刻 Markdown 的排版，而是新建文档并给每个元素挂命名样式：标题用 Heading 1，正文用 Body Text。样式长什么样由 Word 决定，定义正来自你提供的模板。",
          "模板内容本身会被忽略，起作用的只有样式表和文档属性：页面尺寸、页边距、页眉页脚乃至默认语言。这种分离让体系很稳定——你只改模板一次，之后每次转换都自动继承。",
        ],
      },
      {
        h2: "做出第一个模板",
        body: [
          "第一条起点：让 Pandoc 打印自带模板——用 --print-default-data-file reference.docx 参数存成文件，再到 Word 里改样式。从 Pandoc 自己的文件起步，writer 用到的样式都已存在且命名正确。",
          "第二条从真实输出入手：先把一篇有代表性的 Markdown 转成 docx，再打开结果直接改样式。所见即所得，你调整的正是读者将看到的那份结构，而不是抽象的示意样品。",
        ],
      },
      {
        h2: "最值得改的样式",
        body: [
          "先调标题阶梯：Heading 1 到 Heading 6 决定全篇基调，字体、字号、间距都从这里改起。Title、Subtitle、Author、Date 负责标题区，YAML front matter 写了字段就会落上去。First Paragraph 则处理标题后的第一段。",
          "别漏掉 Compact，它作用在 Pandoc 输出的紧凑列表上；列表看着局促或松散，多半是它的问题。把这几处改到位，读者能感知的版面观感就在你的控制之内。",
        ],
      },
      {
        h2: "表格、脚注与题注",
        body: [
          "表格样式挂在 Table 上，控制边框、单元格内边距和表头底纹。Word 的表格样式编辑比较繁琐，这里花的时间可能超过标题，但收益明显：每张表格都继承一致的规则，而不是默认裸框。",
          "脚注正文由 Footnote Text 控制，正文里的上标标记对应 Footnote Reference；图片与表格题注分别用 Image Caption 和 Table Caption。各调一次，长文档全篇一致。",
        ],
      },
      {
        h2: "代码块与公式",
        body: [
          "代码块落在 Source Code 样式里，行内代码用 Verbatim Char。给它等宽字体、浅色底纹和合适的行距，技术文档立刻显得讲究；开启语法高亮时颜色叠加在样式之上，底子不会乱。",
          "公式走另一条路：Pandoc 把 TeX 记号转成 Word 原生的 OMML，落地是可编辑的真公式而非截图。外观跟随文档数学字体（默认 Cambria Math），公式不受段落样式体系管辖。",
        ],
      },
      {
        h2: "用上模板并闭环验证",
        body: [
          "命令行里这条链路只要一个参数：pandoc --reference-doc=custom-reference.docx input.md -o output.docx。本站的 Markdown 转 Word 目前使用 Pandoc 内置样式，Pro 模板选项接受的是 Pandoc 文本模板（用于 Markdown、HTML、RST、LaTeX 输出）——品牌化 docx 当前最稳的路径就是 reference.docx 加 CLI 参数。",
          "测试要做成闭环：每次只改一两个样式，用同一样例重转并对比上次输出。样例要小而有代表性——两级标题、一张表、一个脚注、一段代码——几秒就能暴露问题，避免凭感觉盲改。",
        ],
      },
      {
        h2: "交给编辑与出版方",
        body: [
          "做好的模板小巧自包含，装着整套视觉规范：字体、页边距、页眉页脚、标题配色。把它与内容一起纳入版本库、命名清晰，任何同事都能从 Markdown 产出符合品牌规范的 Word，不必再碰样式面板。",
          "编辑与出版方同样受益：文档带着真正的命名样式而来，而非直接格式化，下游模板可随时重映射或覆盖。一份 Markdown 加一个模板，就能同时服务网站、PDF 流程与 Word 交付。",
        ],
      },
    ],
    cta: "把 Markdown 转成 Word",
  },
  de: {
    linkTitle: "Pandoc reference.docx-Anleitung",
    metaTitle: "Pandoc reference.docx: Markdown zu gebrandetem Word",
    metaDescription:
      "Erstellen Sie eine Pandoc reference.docx, damit Markdown-Exporte nach Word Ihre Hausstile übernehmen: Überschriften, Tabellen, Fußnoten, Code und Seitenränder.",
    h1: "Pandoc reference.docx erstellen: Markdown zu gebrandetem Word",
    intro: [
      "Markdown liefert Ihnen eine saubere Single Source of Truth, aber früher oder später verlangt jemand eine Word-Datei, die aussieht, als stamme sie wirklich aus Ihrem Unternehmen: Hausschriften, gebrandete Überschriften, konsistente Seitenränder. Pandoc löst das mit einer einzigen Datei: dem reference docx. Jeder Stil im exportierten Dokument — Überschriften, Fließtext, Tabellen, Fußnoten — wird aus dieser Datei geerbt. Eine gute Vorlage entscheidet also darüber, ob Sie einen beliebigen Dump oder ein versandfertiges Dokument erhalten.",
      "Dieser Artikel erklärt, wie ein reference docx funktioniert, wie Sie eines erstellen, welche Stile Ihre Aufmerksamkeit verdienen und wie Sie das Ergebnis testen, ohne sich im Kreis zu drehen. Die Prinzipien gelten gleichermaßen für die Kommandozeile und den Browser — und ein fertiges reference docx lässt sich direkt an Pandocs --reference-doc-Flag übergeben.",
    ],
    sections: [
      {
        h2: "Warum das reference docx alles entscheidet",
        body: [
          "Wenn Pandoc eine docx-Datei schreibt, kopiert es nicht das Layout Ihres Markdown. Es erzeugt ein frisches Dokument und hängt benannte Stile an jedes Element: Heading 1 für Abschnitte der obersten Ebene, Body Text für gewöhnliche Absätze, Table Caption für Tabellenunterschriften. Word entscheidet dann, wie diese Stile aussehen — und die Definitionen stammen aus dem von Ihnen gelieferten reference docx.",
          "Der Inhalt der Referenzdatei selbst wird ignoriert. Zählen tun nur ihre Stile und Dokumenteigenschaften: Seitengröße, Seitenränder, Kopf- und Fußzeilen, sogar die Standardsprache. Diese Trennung macht das System stabil. Sie bearbeiten nie die erzeugte Ausgabe von Hand; Sie bearbeiten die Vorlage einmal, und jede künftige Konvertierung übernimmt die Änderung automatisch.",
        ],
      },
      {
        h2: "Ihre erste Vorlage erstellen",
        body: [
          "Es gibt zwei praktikable Ausgangspunkte. Der erste: Lassen Sie Pandoc seine eigene Standardvorlage ausgeben — rufen Sie pandoc mit dem Argument --print-default-data-file reference.docx auf und speichern Sie die Ausgabe etwa als custom-reference.docx. Öffnen Sie die Datei in Word, passen Sie die gewünschten Stile an und speichern Sie. Da Sie von Pandocs eigener Datei ausgehen, ist jeder Stil, den der Writer verwenden kann, bereits vorhanden und korrekt benannt.",
          "Der zweite Weg geht von echter Ausgabe aus. Konvertieren Sie zuerst ein repräsentatives Markdown-Dokument nach docx, öffnen Sie das Ergebnis und gestalten Sie es direkt um. Das hält Sie ehrlich, denn Sie bearbeiten exakt die Struktur, die Ihre Leser sehen werden — inklusive der Eigenheiten Ihrer tatsächlichen Inhalte statt einer abstrakten Mustervorlage.",
        ],
      },
      {
        h2: "Die wichtigsten Stile",
        body: [
          "Beginnen Sie mit der Überschriftenleiter. Heading 1 bis Heading 6 geben dem ganzen Dokument den Ton vor — passen Sie dort zuerst Schrift, Größe, Abstände und Nummerierung an. Title, Subtitle, Author und Date gestalten den Titelblock, der erscheint, wenn Ihr Markdown YAML front matter mit diesen Feldern enthält. Body Text steuert gewöhnliche Absätze, und First Paragraph erlaubt es, den Absatz nach einer Überschrift anders zu behandeln — ein verbreiteter typografischer Trick, um den Einzug zu streichen.",
          "Übersehen Sie Compact nicht, den Stil, den Pandoc auf enge Listen anwendet. Wirken Ihre Listen gedrängt oder zu locker, ist das der Stil, den Sie korrigieren müssen. Mit diesen wenigen Stilen decken Sie das meiste ab, was ein Leser auf einer Seite wahrnimmt — und keiner davon erfordert Words exotischere Dialoge.",
        ],
      },
      {
        h2: "Tabellen, Fußnoten und Bildunterschriften",
        body: [
          "Tabellen werden über den Stil Table gestaltet, der Rahmen, Zellabstände und die Schattierung der Kopfzeile steuert. Words Tabellenformat-Editor ist fummelig — rechnen Sie damit, hier mehr Zeit zu verbringen als bei den Überschriften. Der Gewinn: Jede konvertierte Tabelle erbt konsistente Regeln statt der nackten Vorgaben, mit denen der Writer ausgeliefert wird.",
          "Footnote Text steuert den Notentext am Seitenfuß, Footnote Reference das hochgestellte Zeichen im Fließtext. Image Caption und Table Caption behandeln die Unterschriften, die Pandoc an Abbildungen beziehungsweise Tabellen hängt. Einmal gestaltet, bleiben lange Dokumente vom ersten Kapitel bis zum letzten Anhang konsistent.",
        ],
      },
      {
        h2: "Codeblöcke und Formeln",
        body: [
          "Codeblöcke landen im Stil Source Code, Inline-Code wird in Verbatim Char verpackt. Geben Sie Source Code eine Monospace-Schrift, eine helle Hintergrundschattierung und sinnvolle Zeilenabstände, und technische Dokumente wirken sofort durchdacht. Syntax-Highlighting-Farben werden, sofern aktiviert, über den Stil gelegt — die Grundformatierung übersteht also jedes Highlight-Theme.",
          "Formeln gehen einen völlig anderen Weg. Pandoc wandelt TeX-Notation in Words natives OMML-Formelformat um — Formeln kommen also als echte, bearbeitbare Gleichungen an, nicht als Bilder. Ihr Aussehen folgt der Mathematikschrift des Dokuments, die Word standardmäßig auf Cambria Math setzt. Hier müssen Sie selten etwas umgestalten; wichtig ist nur zu wissen, dass Gleichungen außerhalb des Absatzformatsystems leben.",
        ],
      },
      {
        h2: "Vorlage einsetzen und den Kreis schließen",
        body: [
          "Auf der Kommandozeile ist die ganze Schleife ein einziges Flag: pandoc --reference-doc=custom-reference.docx input.md -o output.docx. Der Markdown-zu-Word-Export dieser Website nutzt derzeit Pandocs eingebaute Stile, und die Pro-Vorlagenoption akzeptiert eine Pandoc-Textvorlage für Markdown-, HTML-, RST- und LaTeX-Ausgabe — für gebrandete docx ist das reference docx plus CLI-Flag heute der verlässliche Weg.",
          "Machen Sie das Testen zu einer Schleife, nicht zu einem Ereignis. Ändern Sie ein oder zwei Stile, konvertieren Sie dasselbe Beispieldokument erneut und vergleichen Sie mit der vorherigen Ausgabe. Das Iterieren mit einer kleinen, repräsentativen Datei — zwei Überschriftenebenen, eine Tabelle, eine Fußnote und ein Codeblock — bringt Probleme in Sekunden ans Licht und bewahrt Sie vor blindem Umgestalten.",
        ],
      },
      {
        h2: "Die Vorlage an Redaktionen und Verlage übergeben",
        body: [
          "Das fertige reference docx ist ein kleines, in sich geschlossenes Artefakt, das Ihre gesamte visuelle Identität kodiert: Schriften, Seitenränder, Kopf- und Fußzeilen, Überschriftenfarben. Legen Sie es neben Ihren Inhalten in der Versionsverwaltung ab, benennen Sie es eindeutig, und jedes Teammitglied kann markenkonforme Word-Dateien aus Markdown erzeugen, ohne Words Formatdialoge anzufassen.",
          "Auch Redaktionen und Verlage profitieren, denn das Dokument kommt mit echten benannten Stilen statt mit Direktformatierung — ihre eigenen Vorlagen können nachgelagert alles neu mappen oder überschreiben. Eine Markdown-Quelle und eine Vorlagendatei können dann eine Website, eine PDF-Pipeline und ein Word-Deliverable bedienen, ohne manuelle Nachformatierung.",
        ],
      },
    ],
    cta: "Markdown in Word konvertieren",
  },
  es: {
    linkTitle: "Guía de Pandoc reference.docx",
    metaTitle: "Pandoc reference.docx: Markdown a Word con tu marca",
    metaDescription:
      "Crea un Pandoc reference.docx para que Markdown exporte a Word con tus estilos: títulos, tablas, notas al pie, leyendas, código, fórmulas y márgenes.",
    h1: "Cómo crear un Pandoc reference.docx: de Markdown a Word con marca",
    intro: [
      "Markdown te da una fuente de verdad limpia, pero tarde o temprano alguien pide un archivo Word que parezca hecho de verdad por tu empresa: fuentes corporativas, títulos con la marca, márgenes coherentes. Pandoc lo resuelve con un único archivo llamado reference docx. Cada estilo del documento exportado — títulos, cuerpo de texto, tablas, notas al pie — se hereda de ese archivo, así que construir uno bueno es la diferencia entre un volcado genérico y un documento listo para entregar.",
      "Este artículo explica cómo funciona un reference docx, cómo producir uno, qué estilos merecen tu atención y cómo probar el resultado sin dar vueltas. Las ideas sirven tanto si conviertes en la línea de comandos como en el navegador — y un reference docx terminado se conecta directamente al flag --reference-doc de Pandoc.",
    ],
    sections: [
      {
        h2: "Por qué el reference docx lo decide todo",
        body: [
          "Cuando Pandoc escribe un archivo docx, no copia el diseño de tu Markdown. Genera un documento nuevo y asigna estilos con nombre a cada elemento: Heading 1 para las secciones de primer nivel, Body Text para los párrafos normales, Table Caption para las leyendas de tablas. Word decide entonces cómo se ven esos estilos — y las definiciones proceden del reference docx que proporcionaste.",
          "El contenido del archivo de referencia en sí se ignora. Solo importan sus estilos y sus propiedades de documento: tamaño de página, márgenes, encabezado y pie, incluso el idioma predeterminado. Esa separación es lo que hace estable al sistema. Nunca editas a mano la salida generada; editas la plantilla una vez, y cada conversión futura recoge el cambio automáticamente.",
        ],
      },
      {
        h2: "Cómo producir tu primera plantilla",
        body: [
          "Hay dos puntos de partida prácticos. El primero es dejar que Pandoc imprima su propia plantilla predeterminada: ejecuta pandoc con el argumento --print-default-data-file reference.docx y guarda la salida en un archivo como custom-reference.docx. Ábrelo en Word, modifica los estilos que te interesan y guarda. Como partes del propio archivo de Pandoc, todos los estilos que el writer puede usar ya están presentes y bien nombrados.",
          "La segunda ruta parte de una salida real. Convierte primero un documento Markdown representativo a docx, abre el resultado y reestilízalo directamente. Así no te engañas, porque editas exactamente la estructura que verán tus lectores, incluidas las peculiaridades de tu contenido real y no una muestra abstracta.",
        ],
      },
      {
        h2: "Los estilos que más importan",
        body: [
          "Empieza por la escalera de títulos. De Heading 1 a Heading 6 marcan el tono de todo el documento, así que ajusta ahí primero fuente, tamaño, espaciado y numeración. Title, Subtitle, Author y Date estilizan el bloque de título que aparece cuando tu Markdown lleva YAML front matter con esos campos. Body Text gobierna los párrafos normales, y First Paragraph te permite tratar de otra forma el párrafo que sigue a un título — un truco tipográfico habitual para quitar la sangría.",
          "No pases por alto Compact, el estilo que Pandoc aplica a las listas compactas. Si tus listas se ven apretadas o demasiado espaciadas, ese es el estilo que hay que corregir. Configurar estos pocos estilos cubre la mayor parte de lo que un lector percibe en cualquier página, y ninguno exige tocar los diálogos más exóticos de Word.",
        ],
      },
      {
        h2: "Tablas, notas al pie y leyendas",
        body: [
          "Las tablas se estilizan mediante el estilo Table, que controla bordes, relleno de celdas y sombreado de la fila de encabezado. El editor de estilos de tabla de Word es quisquilloso, así que espera pasar aquí más tiempo que con los títulos. La recompensa es que cada tabla convertida hereda reglas coherentes en lugar de los valores desnudos con los que viene el writer.",
          "Footnote Text controla el cuerpo de la nota al final de la página, mientras que Footnote Reference estiliza la marca en superíndice dentro del texto. Image Caption y Table Caption gestionan las leyendas que Pandoc adjunta a figuras y tablas respectivamente. Estilízalos una vez y los documentos largos se mantienen coherentes del primer capítulo al último apéndice.",
        ],
      },
      {
        h2: "Bloques de código y fórmulas",
        body: [
          "Los bloques de código caen en el estilo Source Code, y el código en línea se envuelve en Verbatim Char. Dale a Source Code una fuente monoespaciada, un sombreado de fondo claro y un interlineado razonable, y los documentos técnicos parecerán intencionados al instante. Los colores del resaltado de sintaxis, cuando están activados, se aplican sobre el estilo, así que el formato base sobrevive a cualquier tema de resaltado.",
          "Las fórmulas siguen un camino totalmente distinto. Pandoc convierte la notación TeX al formato de ecuaciones nativo de Word, OMML, así que las fórmulas llegan como ecuaciones reales y editables, no como imágenes. Su apariencia sigue la fuente matemática del documento, que Word deja por defecto en Cambria Math. Rara vez necesitas reestilizar nada aquí; solo ten en cuenta que las ecuaciones viven fuera del sistema de estilos de párrafo.",
        ],
      },
      {
        h2: "Usar tu plantilla y cerrar el ciclo",
        body: [
          "En la línea de comandos todo el ciclo es un solo flag: pandoc --reference-doc=custom-reference.docx input.md -o output.docx. La exportación de Markdown a Word de este sitio se apoya por ahora en los estilos integrados de Pandoc, y su opción de plantilla Pro acepta una plantilla de texto de Pandoc para salida en Markdown, HTML, RST y LaTeX — así que para docx con marca, el reference docx más el flag de CLI es hoy el camino fiable.",
          "Convierte las pruebas en un ciclo, no en un evento. Edita uno o dos estilos, reconvierte el mismo documento de muestra y compara con la salida anterior. Iterar con un archivo pequeño y representativo — dos niveles de título, una tabla, una nota al pie y un bloque de código — saca los problemas a la luz en segundos y te evita reestilizar a ciegas.",
        ],
      },
      {
        h2: "Entregar la plantilla a editores y editoriales",
        body: [
          "El reference docx terminado es un artefacto pequeño y autocontenido que codifica toda tu identidad visual: fuentes, márgenes, encabezados, pies, colores de títulos. Guárdalo junto a tu contenido en el control de versiones, dale un nombre claro, y cualquier miembro del equipo podrá regenerar archivos Word fieles a la marca desde Markdown sin tocar los diálogos de estilos de Word.",
          "Los editores y las editoriales también se benefician, porque el documento llega con estilos con nombre reales en lugar de formato directo, de modo que sus propias plantillas pueden reasignar o sobrescribir cualquier cosa más adelante. Una única fuente Markdown y un archivo de plantilla pueden servir entonces a un sitio web, a un flujo de PDF y a una entrega en Word sin reformatear a mano.",
        ],
      },
    ],
    cta: "Convertir Markdown a Word",
  },
  ja: {
    linkTitle: "Pandoc reference.docx ガイド",
    metaTitle: "Pandoc reference.docx：Markdown をブランド付き Word に",
    metaDescription:
      "Pandoc の reference.docx を作り、Markdown から Word への書き出しに自社スタイルを継承させる方法。見出し、表、脚注、キャプション、コード、数式、余白、ヘッダーまで網羅。テンプレートを一度整えれば、以後の変換に自動で引き継がれます。",
    h1: "Pandoc reference.docx の作り方：Markdown をブランド付き Word に",
    intro: [
      "Markdown はクリーンな正本を与えてくれますが、遅かれ早かれ「会社が作ったと分かる Word ファイル」を求められます。社内フォント、ブランド化された見出し、一貫した余白。Pandoc は reference docx と呼ばれる 1 つのファイルでこれを解決します。書き出される文書のすべてのスタイル——見出し、本文、表、脚注——はそのファイルから継承されるため、良いテンプレートを作るかどうかが、ありきたりな出力と出せる文書の分かれ目になります。",
      "この記事では、reference docx の仕組み、作り方、注目すべきスタイル、そして結果を堂々巡りせずにテストする方法を順に解説します。考え方はコマンドラインでもブラウザでも同じです。完成した reference docx は Pandoc の --reference-doc フラグにそのまま渡せます。",
    ],
    sections: [
      {
        h2: "reference docx がすべてを決める理由",
        body: [
          "Pandoc が docx ファイルを書き出すとき、Markdown のレイアウトをコピーするわけではありません。新しい文書を生成し、各要素に名前付きスタイルを割り当てます。最上位セクションには Heading 1、通常の段落には Body Text、キャプションには Table Caption です。それらのスタイルがどう見えるかを決めるのは Word で、その定義はあなたが渡した reference docx から来ます。",
          "参照ファイルそのものの内容は無視されます。意味を持つのはスタイルと文書プロパティだけです。ページサイズ、余白、ヘッダーとフッター、さらには既定の言語まで。この分離こそがこの仕組みを安定させています。生成された出力を手で直すことはなく、テンプレートを一度直せば、以後の変換すべてが自動的に変更を引き継ぎます。",
        ],
      },
      {
        h2: "最初のテンプレートを作る",
        body: [
          "実用的な出発点は 2 つあります。1 つ目は Pandoc に既定のテンプレートを出力させる方法です。--print-default-data-file reference.docx 引数を付けて pandoc を実行し、出力を custom-reference.docx などのファイル名で保存します。Word で開き、気になるスタイルを修正して保存しましょう。Pandoc 自身のファイルから始めるので、writer が使いうるスタイルはすべて正しい名前で揃っています。",
          "2 つ目の道は実際の出力から始める方法です。まず代表的な Markdown 文書を docx に変換し、その結果を開いて直接スタイルを整え直します。読者が実際に目にする構造そのものを、抽象的なサンプルではなく実コンテンツの癖ごと編集するので、現実から目を背けずに済みます。",
        ],
      },
      {
        h2: "最も重要なスタイル",
        body: [
          "まず見出しの階層から始めましょう。Heading 1 から Heading 6 が文書全体のトーンを決めるので、フォント、サイズ、間隔、番号付けはここから調整します。Title、Subtitle、Author、Date は、Markdown にそれらのフィールドを持つ YAML front matter があるときに現れるタイトルブロックを整えます。Body Text は通常の段落を司り、First Paragraph を使えば見出し直後の段落を特別扱いできます。字下げを落とす、よくある組版の技です。",
          "Pandoc がコンパクトなリストに適用する Compact も見落とさないでください。リストが窮屈に見えたり間が抜けて見えたりする場合、直すべきはこのスタイルです。この少数のスタイルを整えるだけで、どのページでも読者が気づく部分のほとんどをカバーでき、Word の珍しいダイアログに触れる必要もありません。",
        ],
      },
      {
        h2: "表・脚注・キャプション",
        body: [
          "表は Table スタイルで整えます。罫線、セルの余白、ヘッダー行の網掛けを制御します。Word の表スタイルエディタは扱いにくいので、見出しより時間がかかると思ってください。その見返りとして、変換されるすべての表が、writer 既定の素のままではなく一貫したルールを継承します。",
          "Footnote Text はページ下部の注の本文を、Footnote Reference は本文中の上付きマーカーを整えます。Image Caption と Table Caption は、Pandoc が図と表にそれぞれ付けるキャプションを担当します。一度整えれば、長い文書も最初の章から最後の付録まで一貫します。",
        ],
      },
      {
        h2: "コードブロックと数式",
        body: [
          "コードブロックは Source Code スタイルに、行内コードは Verbatim Char に包まれます。Source Code に等幅フォント、薄い背景の網掛け、適切な行間を与えれば、技術文書は一気に意図のある見た目になります。構文ハイライトを有効にした場合の色はスタイルの上に重ねられるので、ハイライトテーマが変わっても基本の書式は保たれます。",
          "数式はまったく別の道を通ります。Pandoc は TeX 記法を Word ネイティブの OMML 数式形式に変換するため、数式は画像ではなく本物の編集可能な方程式として届きます。見た目は文書の数式フォントに従い、Word の既定は Cambria Math です。ここでスタイルを直す必要はほとんどありません。方程式が段落スタイルの体系の外にあることだけ押さえておきましょう。",
        ],
      },
      {
        h2: "テンプレートを使い、ループを回す",
        body: [
          "コマンドラインでは、ループ全体が 1 つのフラグで済みます。pandoc --reference-doc=custom-reference.docx input.md -o output.docx です。このサイトの Markdown から Word への書き出しは現在 Pandoc 組み込みのスタイルに依存しており、Pro テンプレートオプションが受け付けるのは Markdown、HTML、RST、LaTeX 出力向けの Pandoc テキストテンプレートです。ブランド付き docx には、現時点で reference docx と CLI フラグの組み合わせが確実な道筋です。",
          "テストは一回きりの行事ではなくループにしましょう。スタイルを 1 つか 2 つ直し、同じサンプル文書を変換し直して前の出力と比較します。小さく代表的なファイル——2 段階の見出し、表 1 つ、脚注 1 つ、コードブロック 1 つ——で反復すれば、数秒で問題が浮かび上がり、闇雲なスタイル直しを防げます。",
        ],
      },
      {
        h2: "テンプレートを編集者や出版社へ渡す",
        body: [
          "完成した reference docx は、フォント、余白、ヘッダー、フッター、見出しの色という視覚的アイデンティティ全体を符号化した、小さな自己完結のアーティファクトです。コンテンツの隣に置いてバージョン管理し、分かりやすい名前を付ければ、誰でも Word のスタイルダイアログに触れずに Markdown からブランドに沿った Word ファイルを再生成できます。",
          "編集者や出版社にとっても利点があります。文書は直接書式ではなく本物の名前付きスタイルを伴って届くので、下流にある彼ら自身のテンプレートが何でも再マッピング・上書きできるからです。1 つの Markdown ソースと 1 つのテンプレートファイルで、ウェブサイト、PDF パイプライン、Word 納品のすべてを、手作業の再フォーマットなしに賄えます。",
        ],
      },
    ],
    cta: "Markdown を Word に変換",
  },
  fr: {
    linkTitle: "Guide du Pandoc reference.docx",
    metaTitle: "Pandoc reference.docx : Markdown vers Word à votre image",
    metaDescription:
      "Créez un Pandoc reference.docx pour que vos exports Markdown vers Word reprennent vos styles : titres, tableaux, notes de bas de page, légendes, code et marges.",
    h1: "Créer un Pandoc reference.docx : du Markdown au Word à votre image",
    intro: [
      "Markdown vous offre une source de vérité propre, mais tôt ou tard, quelqu'un réclame un fichier Word qui ait vraiment l'air de venir de votre entreprise : polices maison, titres aux couleurs de la marque, marges cohérentes. Pandoc résout ce problème avec un seul fichier, le reference docx. Chaque style du document exporté — titres, corps de texte, tableaux, notes de bas de page — est hérité de ce fichier, et en construire un bon fait toute la différence entre un vidage générique et un document prêt à livrer.",
      "Cet article explique comment fonctionne un reference docx, comment en produire un, quels styles méritent votre attention et comment tester le résultat sans tourner en rond. Les idées valent aussi bien en ligne de commande que dans le navigateur — et un reference docx terminé se branche directement sur le drapeau --reference-doc de Pandoc.",
    ],
    sections: [
      {
        h2: "Pourquoi le reference docx décide de tout",
        body: [
          "Quand Pandoc écrit un fichier docx, il ne copie pas la mise en page de votre Markdown. Il génère un document neuf et attache des styles nommés à chaque élément : Heading 1 pour les sections de premier niveau, Body Text pour les paragraphes ordinaires, Table Caption pour les légendes. Word décide ensuite de l'aspect de ces styles — et les définitions viennent du reference docx que vous avez fourni.",
          "Le contenu du fichier de référence lui-même est ignoré. Seuls comptent ses styles et ses propriétés de document : taille de page, marges, en-tête et pied de page, jusqu'à la langue par défaut. C'est cette séparation qui rend le système stable. Vous ne retouchez jamais la sortie générée à la main ; vous modifiez le modèle une fois, et chaque conversion future récupère le changement automatiquement.",
        ],
      },
      {
        h2: "Produire votre premier modèle",
        body: [
          "Il existe deux points de départ pratiques. Le premier consiste à laisser Pandoc imprimer son propre modèle par défaut : lancez pandoc avec l'argument --print-default-data-file reference.docx et enregistrez la sortie dans un fichier tel que custom-reference.docx. Ouvrez-le dans Word, modifiez les styles qui vous intéressent et enregistrez. Comme vous partez du fichier de Pandoc lui-même, chaque style que le writer peut utiliser est déjà présent et correctement nommé.",
          "La seconde voie part d'une sortie réelle. Convertissez d'abord un document Markdown représentatif en docx, puis ouvrez le résultat et restylisez-le directement. Cela vous oblige à rester honnête, car vous éditez exactement la structure que vos lecteurs verront, y compris les particularités de votre contenu réel plutôt qu'un échantillon abstrait.",
        ],
      },
      {
        h2: "Les styles qui comptent le plus",
        body: [
          "Commencez par l'échelle des titres. De Heading 1 à Heading 6, ils donnent le ton à tout le document : ajustez-y d'abord police, taille, espacement et numérotation. Title, Subtitle, Author et Date habillent le bloc de titre qui apparaît quand votre Markdown porte un YAML front matter avec ces champs. Body Text régit les paragraphes ordinaires, et First Paragraph permet de traiter différemment le paragraphe qui suit un titre — une astuce typographique courante pour supprimer le retrait.",
          "N'oubliez pas Compact, le style que Pandoc applique aux listes compactes. Si vos listes semblent tassées ou trop aérées, c'est le style à corriger. Régler ces quelques styles couvre l'essentiel de ce qu'un lecteur remarque sur une page, et aucun n'exige de toucher aux boîtes de dialogue les plus exotiques de Word.",
        ],
      },
      {
        h2: "Tableaux, notes de bas de page et légendes",
        body: [
          "Les tableaux se stylisent via le style Table, qui contrôle bordures, marges intérieures des cellules et ombrage de la ligne d'en-tête. L'éditeur de styles de tableau de Word est capricieux : prévoyez d'y passer plus de temps que sur les titres. En contrepartie, chaque tableau converti hérite de règles cohérentes au lieu des réglages nus avec lesquels le writer est livré.",
          "Footnote Text contrôle le corps de la note en bas de page, tandis que Footnote Reference stylise la marque en exposant dans le texte. Image Caption et Table Caption gèrent les légendes que Pandoc attache respectivement aux figures et aux tableaux. Stylisez-les une fois et les longs documents restent cohérents du premier chapitre à la dernière annexe.",
        ],
      },
      {
        h2: "Blocs de code et formules",
        body: [
          "Les blocs de code atterrissent dans le style Source Code, le code en ligne étant enveloppé dans Verbatim Char. Donnez à Source Code une police à chasse fixe, un léger ombrage de fond et un interligne raisonnable, et les documents techniques paraissent aussitôt intentionnels. Les couleurs de la coloration syntaxique, lorsqu'elle est activée, s'appliquent par-dessus le style : le formatage de base survit donc à n'importe quel thème de coloration.",
          "Les formules empruntent un chemin totalement différent. Pandoc convertit la notation TeX au format d'équation natif de Word, OMML : les formules arrivent donc comme de vraies équations modifiables, et non comme des images. Leur aspect suit la police mathématique du document, que Word fixe par défaut à Cambria Math. Vous n'aurez guère à restyliser quoi que ce soit ici ; sachez simplement que les équations vivent en dehors du système de styles de paragraphe.",
        ],
      },
      {
        h2: "Utiliser votre modèle et boucler la boucle",
        body: [
          "En ligne de commande, toute la boucle tient en un drapeau : pandoc --reference-doc=custom-reference.docx input.md -o output.docx. L'export Markdown vers Word de ce site s'appuie actuellement sur les styles intégrés de Pandoc, et son option de modèle Pro accepte un modèle texte Pandoc pour les sorties Markdown, HTML, RST et LaTeX — pour un docx à votre image, le reference docx plus le drapeau CLI reste aujourd'hui la voie fiable.",
          "Faites du test une boucle plutôt qu'un événement. Modifiez un ou deux styles, reconvertissez le même document échantillon et comparez avec la sortie précédente. Itérer avec un petit fichier représentatif — deux niveaux de titres, un tableau, une note de bas de page et un bloc de code — fait surgir les problèmes en quelques secondes et vous évite de restyliser à l'aveugle.",
        ],
      },
      {
        h2: "Remettre le modèle aux éditeurs et aux maisons d'édition",
        body: [
          "Le reference docx terminé est un petit artefact autonome qui encode toute votre identité visuelle : polices, marges, en-têtes, pieds de page, couleurs des titres. Rangez-le à côté de votre contenu dans le gestionnaire de versions, nommez-le clairement, et n'importe quel membre de l'équipe pourra régénérer des fichiers Word à la marque depuis Markdown sans toucher aux boîtes de dialogue de styles de Word.",
          "Les éditeurs et les maisons d'édition y gagnent aussi, car le document arrive avec de vrais styles nommés plutôt qu'un formatage direct : leurs propres modèles peuvent donc remapper ou écraser n'importe quoi en aval. Une seule source Markdown et un fichier modèle peuvent alors servir un site web, une chaîne PDF et un livrable Word sans reformatage manuel.",
        ],
      },
    ],
    cta: "Convertir Markdown en Word",
  },
};
