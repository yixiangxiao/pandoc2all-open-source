// Localized editorial content; keep original publication date and stable slug.
export const article = {
  "slug": "mammoth-vs-pandoc-wasm",
  "datePublished": "2026-10-10",
  "en": {
    "linkTitle": "Mammoth vs Pandoc WASM",
    "metaTitle": "Mammoth.js vs Pandoc WASM: Word to HTML or Markdown?",
    "metaDescription": "Mammoth.js vs Pandoc WASM for Word to Markdown: tables, footnotes, math, revisions, style maps, bundle size and output formats, compared honestly.",
    "h1": "Mammoth.js vs Pandoc WASM: Word to HTML or Markdown?",
    "intro": [
      "Mammoth.js creates semantic HTML from DOCX and supplies style mappings, links, images and footnotes. Its documented Markdown output is deprecated; for Markdown, a separate HTML-to-Markdown step is usually the more appropriate comparison. See its official README (mwilliamson/mammoth.js).",
      "Pandoc reads DOCX into a document model and writes Markdown or HTML directly. A simple table can become pipes in GFM, but merged cells and exact Word layout cannot be guaranteed. HTML may keep a richer table structure. Test the shape you actually need rather than assuming all rows and cells survive."
    ],
    "sections": [
      {
        "h2": "Two pipelines, two philosophies",
        "body": [
          "Mammoth reads the OOXML inside a docx file and walks it with one goal: semantic content, not appearance. Paragraph styles it recognises become HTML elements, and everything it deems decorative — most colours, fonts, spacing, text boxes, shapes — is discarded. The result is famously clean HTML that needs little post-processing before it enters a CMS.",
          "Pandoc takes the same file apart with a native docx reader, but instead of emitting HTML directly it builds a typed abstract syntax tree. Every reader — docx, odt, epub, LaTeX — produces that same tree, and every writer consumes it. The indirection is what lets one parse produce Markdown, HTML, reStructuredText, LaTeX or even a fresh docx."
        ]
      },
      {
        "h2": "How mammoth's style map works",
        "body": [
          "Mammoth's extension point is the style map: a list of rules that map Word styles onto HTML elements. A rule can declare that a paragraph carrying a particular style becomes an h1, or that bold runs using a custom character style become strong. Style maps let you adapt mammoth to house templates without touching its code, and they are the main reason teams with a single, well-disciplined source template get excellent results.",
          "The trade-off is that anything outside the map and outside mammoth's supported feature set simply disappears. For memos and blog posts that is a feature — the output stays clean. For dense reports with footnotes and equations, silence is not golden."
        ]
      },
      {
        "h2": "Tables, footnotes and math",
        "body": [
          "Add a footnote to the quantity 12 in the sample Word table and replace another quantity with an equation. Export to HTML and Markdown. Check the row of each number, follow the footnote to its text and open the equation in the intended reader. An intact grid can hide a detached note."
        ]
      },
      {
        "h2": "Images, lists and revisions",
        "body": [
          "Images work in both. Mammoth inlines them as data URIs in the browser by default and lets you swap in a custom handler; pandoc extracts the media into a folder alongside your Markdown, or embeds it as base64 when you need a single self-contained file. Everyday bulleted and numbered lists are solid in both engines, including multi-level nesting.",
          "Tracked changes are the subtle one. Pandoc exposes an explicit trackChanges option with accept, reject and all, so you choose which revision state lands in the output. Mammoth has no revision model; the text comes out as if every change had been accepted, with no record of what was accepted. Neither tool replaces Word for legal review — but only one of them gives you a choice."
        ]
      },
      {
        "h2": "Bundle size and delivery",
        "body": [
          "The size gap is the honest cost of fidelity. Mammoth's browser bundle weighs a few hundred kilobytes and loads with the page. Pandoc compiled to WebAssembly is roughly 58 megabytes — a real download on first use. Inside a Web Worker, though, the cost is paid once: this site caches the engine in the browser's Cache API, so the Network panel stays empty on every conversion after the first, and an open tab keeps converting even if the connection drops.",
          "Caching changes the arithmetic. An engine that downloads exactly once, per browser, and then behaves like a local binary is a very different proposition from re-downloading it every session. For a team converting daily, the one-off cost is trivial against the hours saved re-fixing broken tables."
        ]
      },
      {
        "h2": "Output reach and citations",
        "body": [
          "Mammoth outputs HTML and, with a little help, Markdown — nothing else. Pandoc's writer list is the point of the AST: the same parse that yields Markdown can yield reStructuredText for Sphinx docs, LaTeX for a journal submission, or a re-styled docx via a reference template. Citations close the loop: pandoc runs citeproc against a bibliography and a CSL style, resolving cite keys into formatted references inline — mammoth has no equivalent.",
          "Reach extends to input formats too. Pandoc reads odt, epub, HTML, LaTeX, Org and more, so one engine covers a whole content pipeline. Mammoth is a docx specialist by design, and a very good one; just do not ask it to be a hub."
        ]
      },
      {
        "h2": "Choosing between them",
        "body": [
          "The two tools are not really competitors; they answer different questions. If your documents are simple, your bundle budget is tight, and HTML or Markdown is the only target, mammoth is excellent — small, fast and predictable, especially paired with a style map tuned to your template.",
          "If your source files carry footnotes, equations, complex tables or citations, or you need more than two output formats, pandoc is the honest pick, and running it as WebAssembly preserves the zero-upload privacy both tools share. This site chose the pandoc route for exactly that reason: fidelity first, with the download paid once and cached. Try your hardest document in both and let the output decide."
        ]
      },
      {
        "h2": "A practical decision test",
        "body": [
          "Try a small DOCX with a Heading 1, two list levels, one footnote and a table containing a merged cell. Open each output and check whether the footnote is reachable, the nested list is still nested and the cell values line up. Use Mammoth for semantic HTML integrated in a JavaScript CMS, or this converter for downloadable Markdown and additional formats. This is a documented feature comparison and a reproducible test plan, not a measured Mammoth speed benchmark."
        ]
      }
    ],
    "cta": "Try Pandoc in your browser"
  },
  "zh": {
    "linkTitle": "Mammoth 对比 Pandoc WASM",
    "metaTitle": "Mammoth.js 与 Pandoc WASM：Word 转 HTML 还是 Markdown？",
    "metaDescription": "从表格、脚注、数学到修订，逐维度对比 Mammoth.js 与 Pandoc WASM 的 Word 转 Markdown 质量：style map、引擎体积、输出格式与各自的适用场景。文中用真实文档逐项测试，并给出按文档类型选择引擎的建议。",
    "h1": "Mammoth.js 与 Pandoc WASM：Word 转 HTML 还是 Markdown？",
    "intro": [
      "Mammoth.js 专注 DOCX 到语义化 HTML，官方文档支持样式映射、链接、图片、脚注等，直接 Markdown 输出已弃用。如果目标是 Markdown，合理的比较通常是 HTML 转 Markdown 的二段管线。参见项目 README（mwilliamson/mammoth.js）。",
      "Pandoc 先读入 DOCX 的文档模型再直接输出 Markdown 或 HTML。简单表格可以变成 GFM 管道表，合并单元格和 Word 原有版式却不能保证保留；HTML 的表达能力更强。请检查输出，不要假定所有单元格必然原样存在。"
    ],
    "sections": [
      {
        "h2": "两条管线，两种哲学",
        "body": [
          "Mammoth 读取 docx 内部的 OOXML，只求语义内容，不求外观。认识的样式映射成 HTML 元素，其余被判定为装饰的东西——颜色、字体、间距、文本框——一律丢弃。",
          "Pandoc 用原生 reader 拆解 docx，不直接输出 HTML，先构建抽象语法树（AST）：各 reader 产出同一种 AST，writer 消费它。同一棵树可产出 Markdown、HTML、reStructuredText、LaTeX。"
        ]
      },
      {
        "h2": "Mammoth 的 style map",
        "body": [
          "Mammoth 的扩展点 style map 是一组 Word 样式到 HTML 的映射规则，例如某样式的段落输出为 h1、某字符样式的加粗输出为 strong。不改代码就能适配自家模板。",
          "代价是：style map 与支持范围之外的东西会直接消失。对备忘录和博客这是优点，输出干净；对带脚注与公式的重度报告，沉默就不是金了。"
        ]
      },
      {
        "h2": "表格、脚注与数学",
        "body": [
          "在示例 Word 的表格里给数量 12 加一条脚注，再把另一行数量改成公式。分别导出 HTML 和 Markdown，检查数字是否仍在原行、脚注能否找到注释、公式能否在目标阅读器里显示。保留了表格外观也可能丢掉注释的对应关系。"
        ]
      },
      {
        "h2": "图片、列表与修订",
        "body": [
          "图片两边都行。Mammoth 默认以 data URI 内联，也可换自定义处理器；Pandoc 把媒体提取成文件夹，或转 base64 得到单文件。日常列表两边都稳。",
          "修订很微妙。Pandoc 有显式的 trackChanges 选项，accept、reject、all 三选一；Mammoth 没有修订模型，文本按全部接受后输出。若审阅依赖修订痕迹，只有一家给你选择权。"
        ]
      },
      {
        "h2": "体积与交付",
        "body": [
          "体积差距是保真度的代价。Mammoth 只有几百 KB；Pandoc 编译成 WebAssembly 约 58 MB，首次下载实打实。放进 Web Worker 后只付一次：本站把引擎缓存在 Cache API，此后转换 Network 面板为空，已打开的页面断网也能继续。",
          "缓存改变了算术：一次下载、按浏览器缓存、之后像本地二进制，与每次会话重复传输是两回事。对天天转换的团队，这点成本远低于反复修复坏表格的时间。"
        ]
      },
      {
        "h2": "输出广度与引用",
        "body": [
          "Mammoth 输出 HTML 和 Markdown。Pandoc 的 writer 才是 AST 的价值：同一次解析可产出 reStructuredText 喂给 Sphinx，或经模板产出有样式的 docx。引用也能闭环——citeproc 配 .bib 与 .csl 解析引用键，Mammoth 无此能力。",
          "广度也不止输出：Pandoc 还能读 odt、epub、LaTeX、Org 等格式，一个工具覆盖整条管线。Mammoth 是专注的 docx 专家，只是别指望它当枢纽。"
        ]
      },
      {
        "h2": "怎么选",
        "body": [
          "两者并非对手，而是两个问题的答案。若文档简单、包体预算紧、目标只有 HTML 或 Markdown，Mammoth 非常出色：小、快、可预测，配上调好的 style map 更是如此。",
          "若源文件带脚注、公式、复杂表格或引用，或需要两种以上输出格式，Pandoc 是诚实的选择；WebAssembly 运行保留零上传隐私。本站正因此选了 pandoc wasm：保真度优先，下载一次永久缓存。拿最难的文档试试。"
        ]
      },
      {
        "h2": "怎样做一次可复现的选型测试",
        "body": [
          "拿一份有一级标题、两层列表、一个脚注和合并单元格的小 DOCX，检查脚注引用能否跳转，嵌套列表是否仍嵌套，表格数据有无错位。CMS 内集成语义 HTML 可考虑 Mammoth；需要直接下载 Markdown、切换输出格式则可试本站。本文依据功能文档进行比较，未给出 Mammoth 的实测速度排名。"
        ]
      }
    ],
    "cta": "在浏览器里试试 Pandoc"
  },
  "de": {
    "linkTitle": "Mammoth vs Pandoc WASM",
    "metaTitle": "Mammoth.js oder Pandoc WASM: Word als HTML oder Markdown?",
    "metaDescription": "Mammoth.js vs Pandoc WASM für Word zu Markdown: Tabellen, Fußnoten, Formeln, Revisionen, Style Maps, Bundle-Größe und Ausgabeformate – ehrlich verglichen.",
    "h1": "Mammoth.js oder Pandoc WASM: Word als HTML oder Markdown?",
    "intro": [
      "Mammoth.js erstellt semantisches HTML aus DOCX, mit Stilzuordnungen, Links, Bildern und Fußnoten. Die direkte Markdown-Ausgabe ist laut Projektdokumentation veraltet. Eine HTML-zu-Markdown-Umwandlung ist daher meist der passende Vergleich; siehe README von mwilliamson/mammoth.js.",
      "Pandoc kann das Dokumentmodell direkt als Markdown oder HTML schreiben. Einfache Tabellen sind in GFM möglich, verbundene Zellen und Originalseitenlayout sind jedoch nicht garantiert. Prüfen Sie die Ausgabe für den tatsächlichen Zieltyp."
    ],
    "sections": [
      {
        "h2": "Zwei Pipelines, zwei Philosophien",
        "body": [
          "Mammoth liest das OOXML innerhalb einer docx-Datei und durchläuft es mit einem einzigen Ziel: semantischer Inhalt, nicht Erscheinungsbild. Absatzformate, die es erkennt, werden zu HTML-Elementen, und alles, was es für dekorativ hält – die meisten Farben, Schriften, Abstände, Textfelder, Formen – wird verworfen. Das Ergebnis ist berühmt sauberes HTML, das kaum Nachbearbeitung braucht, bevor es in ein CMS gelangt.",
          "Pandoc zerlegt dieselbe Datei mit einem nativen docx-Reader, baut aber statt direktem HTML einen typisierten abstrakten Syntaxbaum. Jeder Reader – docx, odt, epub, LaTeX – erzeugt denselben Baum, und jeder Writer konsumiert ihn. Diese Indirektion ermöglicht es, dass ein einziger Parse Markdown, HTML, reStructuredText, LaTeX oder sogar ein frisches docx liefert."
        ]
      },
      {
        "h2": "Wie Mammoths Style Map funktioniert",
        "body": [
          "Mammoths Erweiterungspunkt ist die Style Map: eine Liste von Regeln, die Word-Formatvorlagen auf HTML-Elemente abbilden. Eine Regel kann festlegen, dass ein Absatz mit einer bestimmten Formatvorlage zu einem h1 wird oder dass fette Textläufe mit einer benutzerdefinierten Zeichenformatvorlage zu strong werden. Style Maps ermöglichen es, Mammoth an hauseigene Vorlagen anzupassen, ohne den Code anzufassen – und sie sind der Hauptgrund, warum Teams mit einer einzigen, gut gepflegten Quellvorlage hervorragende Ergebnisse erzielen.",
          "Der Preis dafür: Alles außerhalb der Map und außerhalb von Mammoths Funktionsumfang verschwindet einfach. Für Memos und Blogbeiträge ist das ein Vorteil – die Ausgabe bleibt sauber. Für dichte Berichte mit Fußnoten und Formeln ist Schweigen nicht golden."
        ]
      },
      {
        "h2": "Tabellen, Fußnoten und Formeln",
        "body": [
          "Ergänzen Sie die Menge 12 in der Word-Beispieltabelle um eine Fußnote und ersetzen Sie die andere Menge durch eine Formel. Exportieren Sie HTML und Markdown. Prüfen Sie die Zeilen, das Ziel der Fußnote und die Darstellung der Formel im vorgesehenen Programm. Auch bei intaktem Raster kann die Zuordnung der Fußnote fehlen."
        ]
      },
      {
        "h2": "Bilder, Listen und Revisionen",
        "body": [
          "Bilder funktionieren bei beiden. Mammoth bindet sie im Browser standardmäßig als data-URIs ein und erlaubt einen eigenen Handler; Pandoc extrahiert die Medien in einen Ordner neben Ihrem Markdown oder bettet sie als base64 ein, wenn Sie eine einzelne eigenständige Datei benötigen. Alltägliche Aufzählungs- und nummerierte Listen sind in beiden Engines solide, einschließlich mehrstufiger Verschachtelung.",
          "Die Änderungsverfolgung ist der heikle Punkt. Pandoc bietet eine explizite trackChanges-Option mit accept, reject und all – Sie wählen also, welcher Revisionsstand in der Ausgabe landet. Mammoth hat kein Revisionsmodell; der Text kommt heraus, als wäre jede Änderung angenommen worden, ohne Aufzeichnung darüber, was angenommen wurde. Keines der beiden Werkzeuge ersetzt Word für die juristische Prüfung – aber nur eines gibt Ihnen die Wahl."
        ]
      },
      {
        "h2": "Bundle-Größe und Auslieferung",
        "body": [
          "Der Größenunterschied ist der ehrliche Preis der Wiedergabetreue. Mammoths Browser-Bundle wiegt einige hundert Kilobyte und lädt mit der Seite. Pandoc, kompiliert nach WebAssembly, bringt rund 58 Megabyte auf die Waage – beim ersten Mal ein echter Download. In einem Web Worker wird dieser Preis jedoch nur einmal gezahlt: Diese Website legt die Engine in der Cache-API des Browsers ab, sodass das Network-Panel bei jeder weiteren Konvertierung leer bleibt und ein geöffneter Tab selbst bei getrennter Verbindung weiterarbeitet.",
          "Caching verändert die Rechnung. Eine Engine, die exakt einmal pro Browser heruntergeladen wird und sich danach wie eine lokale Binärdatei verhält, ist eine ganz andere Sache als ein erneuter Download in jeder Sitzung. Für ein Team, das täglich konvertiert, sind die einmaligen Kosten trivial gegenüber den Stunden, die das erneute Reparieren kaputter Tabellen kostet."
        ]
      },
      {
        "h2": "Ausgabevielfalt und Zitate",
        "body": [
          "Mammoth gibt HTML und, mit etwas Hilfe, Markdown aus – nichts weiter. Pandocs Writer-Liste ist der eigentliche Sinn des AST: Derselbe Parse, der Markdown liefert, kann reStructuredText für Sphinx-Dokumentationen, LaTeX für eine Zeitschrifteinreichung oder ein neu gestaltetes docx über eine Referenzvorlage erzeugen. Zitate schließen den Kreis: Pandoc führt citeproc gegen eine Bibliografie und einen CSL-Stil aus und löst Zitierschlüssel direkt in formatierte Referenzen auf – Mammoth hat kein Äquivalent.",
          "Die Reichweite gilt auch für Eingabeformate. Pandoc liest odt, epub, HTML, LaTeX, Org und mehr – eine Engine deckt also eine ganze Content-Pipeline ab. Mammoth ist bewusst ein docx-Spezialist, und ein sehr guter; verlangen Sie nur nicht, dass es als zentrale Drehscheibe dient."
        ]
      },
      {
        "h2": "Die Wahl zwischen beiden",
        "body": [
          "Die beiden Werkzeuge sind keine echten Konkurrenten; sie beantworten unterschiedliche Fragen. Wenn Ihre Dokumente einfach sind, Ihr Bundle-Budget knapp ist und HTML oder Markdown das einzige Ziel, ist Mammoth exzellent – klein, schnell und berechenbar, besonders zusammen mit einer auf Ihre Vorlage abgestimmten Style Map.",
          "Wenn Ihre Quelldateien Fußnoten, Formeln, komplexe Tabellen oder Zitate enthalten oder Sie mehr als zwei Ausgabeformate brauchen, ist Pandoc die ehrliche Wahl – und der Betrieb als WebAssembly bewahrt den Zero-Upload-Datenschutz, den beide Werkzeuge teilen. Diese Website hat sich genau deshalb für den Pandoc-Weg entschieden: Wiedergabetreue zuerst, mit einem Download, der einmal bezahlt und danach gecacht wird. Testen Sie Ihr schwierigstes Dokument in beiden und lassen Sie die Ausgabe entscheiden."
        ]
      },
      {
        "h2": "Ein kleiner Praxistest",
        "body": [
          "Nehmen Sie eine DOCX mit Überschrift, zwei Listenebenen, Fußnote und verbundener Tabellenzelle. Prüfen Sie den Fußnotenverweis, die Einrückung und die Zellenwerte. Für HTML im CMS eignet sich Mammoth, für herunterladbares Markdown und andere Formate dieser Konverter. Das ist ein Funktionsvergleich nach Dokumentation, kein gemessener Mammoth-Geschwindigkeitstest."
        ]
      }
    ],
    "cta": "Pandoc im Browser testen"
  },
  "es": {
    "linkTitle": "Mammoth vs Pandoc WASM",
    "metaTitle": "Mammoth.js frente a Pandoc WASM: Word a HTML o Markdown",
    "metaDescription": "Mammoth.js vs Pandoc WASM para Word a Markdown: tablas, notas al pie, fórmulas, revisiones, mapas de estilo, tamaño y formatos, comparados con honestidad.",
    "h1": "Mammoth.js frente a Pandoc WASM: Word a HTML o Markdown",
    "intro": [
      "Mammoth.js genera HTML semántico a partir de DOCX y permite asignar estilos, conservar enlaces, imágenes y notas al pie. Según su propia documentación, la salida directa a Markdown está obsoleta. Para ese formato conviene comparar con una segunda etapa HTML a Markdown. Véase el README de mwilliamson/mammoth.js.",
      "Pandoc lee el modelo del documento y puede escribir Markdown o HTML directamente. Las tablas simples se pueden expresar en GFM, pero las celdas combinadas y el diseño exacto no se conservan necesariamente. Comprueba cada formato en la aplicación donde lo utilizarás."
    ],
    "sections": [
      {
        "h2": "Dos pipelines, dos filosofías",
        "body": [
          "Mammoth lee el OOXML dentro de un archivo docx y lo recorre con un único objetivo: contenido semántico, no apariencia. Los estilos de párrafo que reconoce se convierten en elementos HTML, y todo lo que considera decorativo — la mayoría de colores, fuentes, espaciados, cuadros de texto, formas — se descarta. El resultado es un HTML famoso por su limpieza que apenas necesita posprocesado antes de entrar en un CMS.",
          "Pandoc desmonta el mismo archivo con un lector nativo de docx, pero en lugar de emitir HTML directamente construye un árbol de sintaxis abstracta tipado. Cada lector — docx, odt, epub, LaTeX — produce ese mismo árbol, y cada escritor lo consume. Esa indirección es lo que permite que un solo análisis produzca Markdown, HTML, reStructuredText, LaTeX o incluso un docx nuevo."
        ]
      },
      {
        "h2": "Cómo funciona el mapa de estilos de Mammoth",
        "body": [
          "El punto de extensión de Mammoth es el mapa de estilos: una lista de reglas que asignan estilos de Word a elementos HTML. Una regla puede declarar que un párrafo con un estilo determinado se convierte en h1, o que los fragmentos en negrita con un estilo de carácter personalizado se convierten en strong. Los mapas de estilo permiten adaptar Mammoth a plantillas propias sin tocar su código, y son la razón principal por la que los equipos con una única plantilla de origen bien disciplinada obtienen resultados excelentes.",
          "La contrapartida es que todo lo que queda fuera del mapa y fuera del conjunto de funciones compatibles de Mammoth simplemente desaparece. Para memorandos y entradas de blog eso es una ventaja: la salida se mantiene limpia. Para informes densos con notas al pie y ecuaciones, el silencio no es oro."
        ]
      },
      {
        "h2": "Tablas, notas al pie y fórmulas",
        "body": [
          "Añade una nota al pie a la cantidad 12 de la tabla de Word de ejemplo y sustituye la otra cantidad por una fórmula. Exporta a HTML y Markdown. Revisa la fila de cada valor, el enlace a la nota y la fórmula en el lector de destino. La cuadrícula puede verse bien aunque se pierda el vínculo con la nota."
        ]
      },
      {
        "h2": "Imágenes, listas y revisiones",
        "body": [
          "Las imágenes funcionan en ambos. Mammoth las incrusta como data URIs en el navegador por defecto y te permite usar un manejador personalizado; Pandoc extrae los medios a una carpeta junto a tu Markdown, o los incrusta como base64 cuando necesitas un único archivo autocontenido. Las listas con viñetas y numeradas de cada día son sólidas en ambos motores, incluido el anidamiento de varios niveles.",
          "El control de cambios es el punto sutil. Pandoc expone una opción trackChanges explícita con accept, reject y all, así que eliges qué estado de revisión termina en la salida. Mammoth no tiene modelo de revisiones; el texto sale como si todos los cambios hubieran sido aceptados, sin registro de lo que se aceptó. Ninguna herramienta sustituye a Word para la revisión legal, pero solo una de ellas te da a elegir."
        ]
      },
      {
        "h2": "Tamaño del bundle y entrega",
        "body": [
          "La diferencia de tamaño es el coste honesto de la fidelidad. El bundle de Mammoth para navegador pesa unos cientos de kilobytes y carga con la página. Pandoc compilado a WebAssembly ronda los 58 megabytes — una descarga real en el primer uso. Dentro de un Web Worker, sin embargo, el coste se paga una sola vez: este sitio guarda el motor en la Cache API del navegador, de modo que el panel Network permanece vacío en cada conversión posterior a la primera, y una pestaña abierta sigue convirtiendo aunque se pierda la conexión.",
          "La caché cambia las cuentas. Un motor que se descarga exactamente una vez por navegador y luego se comporta como un binario local es una propuesta muy distinta a volver a descargarlo en cada sesión. Para un equipo que convierte a diario, el coste único es trivial frente a las horas ahorradas reparando tablas rotas."
        ]
      },
      {
        "h2": "Alcance de salida y citas",
        "body": [
          "Mammoth genera HTML y, con un poco de ayuda, Markdown — nada más. La lista de escritores de Pandoc es la razón de ser del AST: el mismo análisis que produce Markdown puede producir reStructuredText para documentación de Sphinx, LaTeX para una revista académica o un docx reestilizado mediante una plantilla de referencia. Las citas cierran el círculo: Pandoc ejecuta citeproc contra una bibliografía y un estilo CSL, resolviendo las claves de cita en referencias formateadas en línea — Mammoth no tiene equivalente.",
          "El alcance también abarca los formatos de entrada. Pandoc lee odt, epub, HTML, LaTeX, Org y más, de modo que un solo motor cubre todo un pipeline de contenido. Mammoth es un especialista en docx por diseño, y uno muy bueno; solo que no le pidas que actúe como centro neurálgico."
        ]
      },
      {
        "h2": "Cómo elegir entre ambos",
        "body": [
          "Las dos herramientas no son realmente competidoras; responden a preguntas diferentes. Si tus documentos son simples, tu presupuesto de bundle es ajustado y HTML o Markdown es el único destino, Mammoth es excelente: pequeño, rápido y predecible, especialmente junto a un mapa de estilos ajustado a tu plantilla.",
          "Si tus archivos de origen llevan notas al pie, ecuaciones, tablas complejas o citas, o necesitas más de dos formatos de salida, Pandoc es la elección honesta, y ejecutarlo como WebAssembly conserva la privacidad de cero subidas que ambas herramientas comparten. Este sitio eligió la vía de Pandoc exactamente por eso: fidelidad primero, con la descarga pagada una vez y en caché. Prueba tu documento más difícil en ambos y deja que la salida decida."
        ]
      },
      {
        "h2": "Una prueba breve para elegir",
        "body": [
          "Usa un DOCX pequeño con un título, dos niveles de lista, una nota al pie y una celda combinada. Comprueba la referencia de la nota, la sangría y los valores de las celdas. Mammoth encaja si necesitas HTML semántico en un CMS de JavaScript; este conversor si necesitas Markdown directamente descargable u otros formatos. La comparación parte de la documentación, no de una medición de velocidad de Mammoth."
        ]
      }
    ],
    "cta": "Prueba Pandoc en tu navegador"
  },
  "ja": {
    "linkTitle": "Mammoth vs Pandoc WASM 比較",
    "metaTitle": "Mammoth.js と Pandoc WASM の違い：Word を HTML または Markdown に",
    "metaDescription": "どちらもブラウザで完結する Word→Markdown 変換エンジン、Mammoth.js と Pandoc WASM。表・脚注・数式・画像・変更履歴・style map・バンドルサイズ・出力形式を実際の観点から正直に比較し、用途に合った選び方を解説します。",
    "h1": "Mammoth.js と Pandoc WASM の違い：Word を HTML または Markdown に",
    "intro": [
      "Mammoth.js は DOCX から意味的な HTML を生成し、スタイルマッピング、リンク、画像、脚注をサポートしています。公式 README では Markdown 直接出力は非推奨です。Markdown が目的なら HTML から Markdown への二段階処理との比較が適切です（mwilliamson/mammoth.js）。",
      "Pandoc は文書モデルを読み取り Markdown や HTML を直接書き出します。GFM は単純な表を表現できますが、結合セルや Word のレイアウトをそのまま保持する保証はありません。対象の形式ごとに確認してください。"
    ],
    "sections": [
      {
        "h2": "二つのパイプライン、二つの哲学",
        "body": [
          "Mammoth は docx ファイル内の OOXML を読み取り、一つの目標――外観ではなくセマンティックな内容――を掲げてそれをたどります。認識した段落スタイルは HTML 要素になり、装飾と判断したもの――ほとんどの色、フォント、間隔、テキストボックス、図形――はすべて破棄されます。その結果、CMS に入れる前の後処理がほとんど要らない、評判のクリーンな HTML が得られます。",
          "Pandoc は同じファイルをネイティブの docx リーダーで分解しますが、HTML を直接出力する代わりに、型付きの抽象構文木（AST）を構築します。docx、odt、epub、LaTeX など、すべてのリーダーが同じ木を生成し、すべてのライターがそれを消費します。この間接層があるからこそ、一度のパースから Markdown、HTML、reStructuredText、LaTeX、さらには新しい docx まで出力できるのです。"
        ]
      },
      {
        "h2": "Mammoth の style map の仕組み",
        "body": [
          "Mammoth の拡張ポイントは style map です。Word のスタイルを HTML 要素に対応づけるルールのリストで、たとえば特定のスタイルを持つ段落を h1 にする、カスタム文字スタイルの太字ランを strong にする、といった指定ができます。style map を使えば、コードに触れずに Mammoth を自社テンプレートに合わせられます。統制の取れた単一のソーステンプレートを持つチームが優れた結果を得られる主な理由は、ここにあります。",
          "その代償として、map の外側、そして Mammoth のサポート対象外の機能は、問答無用で消えます。メモやブログ記事ならそれは利点です――出力はクリーンなままです。しかし脚注や数式の多い高密度なレポートでは、沈黙は金ならずです。"
        ]
      },
      {
        "h2": "表、脚注、数式",
        "body": [
          "Word サンプルの表で数量 12 に脚注を付け、もう一方の数量を数式に変えます。HTML と Markdown に書き出し、数値の行、脚注のリンク先、利用先での数式表示を確認します。表の枠が整っていても脚注の対応が失われることがあります。"
        ]
      },
      {
        "h2": "画像、リスト、変更履歴",
        "body": [
          "画像は両方で扱えます。Mammoth はブラウザではデフォルトで data URI としてインライン化し、カスタムハンドラーへの差し替えも可能です。Pandoc はメディアを Markdown と並ぶフォルダーに展開するか、自己完結の単一ファイルが必要なときは base64 として埋め込みます。日常的な箇条書き・番号付きリストは、複数レベルの入れ子を含め、どちらのエンジンでも安定しています。",
          "微妙なのが変更履歴です。Pandoc には accept、reject、all を選べる明示的な trackChanges オプションがあり、どの改訂状態を出力に載せるかを自分で決められます。Mammoth には改訂モデルがなく、すべての変更が承認されたかのようなテキストが出てきて、何が承認されたかの記録は残りません。法的レビューで Word の代わりになるツールはありませんが、選択肢をくれるのは片方だけです。"
        ]
      },
      {
        "h2": "バンドルサイズと配信",
        "body": [
          "サイズ差は忠実度の正直な代償です。Mammoth のブラウザバンドルは数百 KB 程度で、ページと一緒に読み込まれます。WebAssembly にコンパイルされた Pandoc は約 58 MB。初回利用時には確かなダウンロードになります。ただし Web Worker の中では、このコストは一度だけ支払えば済みます。当サイトはブラウザの Cache API にエンジンをキャッシュするため、初回以降の変換では Network パネルが空のままになり、開いているタブなら接続が切れても動き続けます。",
          "キャッシュは計算を変えます。ブラウザごとに一度だけダウンロードされ、その後はローカルバイナリのように振る舞うエンジンと、セッションごとに再ダウンロードするのとでは、まったく話が違います。毎日変換するチームにとって、一度きりのコストは、壊れた表を直し続ける時間に比べれば些細なものです。"
        ]
      },
      {
        "h2": "出力の広さと引用",
        "body": [
          "Mammoth が出力できるのは HTML と、少し手を加えれば Markdown――それだけです。Pandoc のライター群こそ AST の存在意義で、Markdown を生む同じパースから、Sphinx ドキュメント用の reStructuredText、学術誌投稿用の LaTeX、参照テンプレート経由でスタイルを整え直した docx を出力できます。引用で輪は閉じます。Pandoc は citeproc を文献目録と CSL スタイルに対して実行し、cite key をインラインの整形済み参照に解決します。Mammoth に相当するものはありません。",
          "広さは入力形式にも及びます。Pandoc は odt、epub、HTML、LaTeX、Org などを読めるため、一つのエンジンでコンテンツパイプライン全体をカバーできます。Mammoth は設計上 docx の専門家であり、しかもとても優秀です。ただ、ハブの役目を期待してはいけません。"
        ]
      },
      {
        "h2": "どちらを選ぶか",
        "body": [
          "この二つは本当の競合ではありません。答える問いが違うのです。ドキュメントが単純で、バンドルの予算が厳しく、ターゲットが HTML か Markdown だけなら、Mammoth は優秀です。小さく、速く、予測可能で、テンプレートに合わせて調整した style map と組み合わせればなおさらです。",
          "ソースファイルに脚注、数式、複雑な表、引用が含まれる場合、あるいは出力形式が三つ以上必要な場合は、Pandoc が正直な選択です。WebAssembly として実行すれば、両者が共有するゼロアップロードのプライバシーも保たれます。当サイトが Pandoc ルートを選んだのはまさにそのためです。忠実度を優先し、ダウンロードは一度だけ支払ってキャッシュする。いちばん手強いドキュメントを両方に投げて、出力に決めてもらいましょう。"
        ]
      },
      {
        "h2": "小さなファイルで比較する",
        "body": [
          "見出し、二階層のリスト、脚注、結合セルのある DOCX で、参照先、字下げ、表の値を見比べましょう。CMS へ意味的な HTML を組み込むなら Mammoth、Markdown を直接保存して形式も切り替えるならこのツールが候補です。公式機能の比較であり、Mammoth の速度を測定した結果ではありません。"
        ]
      }
    ],
    "cta": "ブラウザで Pandoc を試す"
  },
  "fr": {
    "linkTitle": "Mammoth vs Pandoc WASM",
    "metaTitle": "Mammoth.js ou Pandoc WASM : Word en HTML ou Markdown ?",
    "metaDescription": "Mammoth.js vs Pandoc WASM pour Word en Markdown : tableaux, notes de bas de page, formules, révisions, taille et formats de sortie, comparés honnêtement.",
    "h1": "Mammoth.js ou Pandoc WASM : Word en HTML ou Markdown ?",
    "intro": [
      "Mammoth.js transforme le DOCX en HTML sémantique avec correspondances de styles, liens, images et notes de bas de page. La sortie Markdown directe est dépréciée selon la documentation du projet. Il est donc utile de comparer avec une seconde étape HTML vers Markdown (README de mwilliamson/mammoth.js).",
      "Pandoc lit le modèle du document et sait écrire directement du Markdown ou du HTML. Les tableaux simples peuvent devenir des tableaux GFM, mais ni les cellules fusionnées ni la mise en page Word exacte ne sont garanties. Contrôlez le résultat."
    ],
    "sections": [
      {
        "h2": "Deux pipelines, deux philosophies",
        "body": [
          "Mammoth lit l'OOXML contenu dans un fichier docx et le parcourt avec un seul objectif : le contenu sémantique, pas l'apparence. Les styles de paragraphe qu'il reconnaît deviennent des éléments HTML, et tout ce qu'il juge décoratif — la plupart des couleurs, polices, espacements, zones de texte, formes — est abandonné. Le résultat est un HTML d'une propreté réputée, qui demande peu de post-traitement avant d'entrer dans un CMS.",
          "Pandoc démonte le même fichier avec un lecteur docx natif, mais au lieu d'émettre directement du HTML, il construit un arbre de syntaxe abstraite typé. Chaque lecteur — docx, odt, epub, LaTeX — produit ce même arbre, et chaque writer le consomme. Cette indirection permet à une seule analyse de produire du Markdown, du HTML, du reStructuredText, du LaTeX ou même un docx tout neuf."
        ]
      },
      {
        "h2": "Comment fonctionne le style map de Mammoth",
        "body": [
          "Le point d'extension de Mammoth est le style map : une liste de règles qui associent les styles Word aux éléments HTML. Une règle peut déclarer qu'un paragraphe portant un style donné devient un h1, ou que des passages en gras utilisant un style de caractère personnalisé deviennent du strong. Les style maps permettent d'adapter Mammoth à vos gabarits maison sans toucher à son code, et c'est la principale raison pour laquelle les équipes disposant d'un modèle source unique et bien discipliné obtiennent d'excellents résultats.",
          "En contrepartie, tout ce qui se trouve en dehors de la map et en dehors des fonctionnalités prises en charge par Mammoth disparaît purement et simplement. Pour les notes de service et les articles de blog, c'est un atout — la sortie reste propre. Pour les rapports denses truffés de notes de bas de page et d'équations, le silence n'est pas d'or."
        ]
      },
      {
        "h2": "Tableaux, notes de bas de page et formules",
        "body": [
          "Ajoutez une note de bas de page à la quantité 12 du tableau Word fourni et remplacez l’autre quantité par une formule. Exportez en HTML et en Markdown. Contrôlez la ligne de chaque valeur, le lien vers la note et l’affichage de la formule dans le lecteur prévu. Une grille intacte peut masquer une note détachée."
        ]
      },
      {
        "h2": "Images, listes et révisions",
        "body": [
          "Les images fonctionnent dans les deux. Mammoth les intègre par défaut en data URIs dans le navigateur et vous laisse brancher un gestionnaire personnalisé ; Pandoc extrait les médias dans un dossier à côté de votre Markdown, ou les embarque en base64 quand vous avez besoin d'un fichier unique et autonome. Les listes à puces et numérotées du quotidien sont solides dans les deux moteurs, y compris avec plusieurs niveaux d'imbrication.",
          "Le suivi des modifications est le point délicat. Pandoc expose une option trackChanges explicite avec accept, reject et all : vous choisissez donc quel état de révision aboutit dans la sortie. Mammoth n'a pas de modèle de révisions ; le texte ressort comme si chaque modification avait été acceptée, sans trace de ce qui l'a été. Aucun des deux outils ne remplace Word pour la relecture juridique — mais un seul vous laisse le choix."
        ]
      },
      {
        "h2": "Taille du bundle et livraison",
        "body": [
          "L'écart de taille est le coût honnête de la fidélité. Le bundle navigateur de Mammoth pèse quelques centaines de kilo-octets et se charge avec la page. Pandoc compilé en WebAssembly avoisine les 58 mégaoctets — un vrai téléchargement à la première utilisation. Dans un Web Worker, cependant, ce coût n'est payé qu'une fois : ce site met le moteur en cache dans la Cache API du navigateur, si bien que le panneau Network reste vide à chaque conversion après la première, et un onglet ouvert continue de convertir même si la connexion tombe.",
          "La mise en cache change l'arithmétique. Un moteur téléchargé exactement une fois par navigateur, qui se comporte ensuite comme un binaire local, n'a rien à voir avec un re-téléchargement à chaque session. Pour une équipe qui convertit chaque jour, le coût unique est dérisoire face aux heures gagnées à ne plus réparer des tableaux cassés."
        ]
      },
      {
        "h2": "Portée des sorties et citations",
        "body": [
          "Mammoth produit du HTML et, avec un peu d'aide, du Markdown — rien d'autre. La liste des writers de Pandoc est la raison d'être de l'AST : la même analyse qui produit du Markdown peut produire du reStructuredText pour la documentation Sphinx, du LaTeX pour une soumission à une revue, ou un docx re-stylé via un modèle de référence. Les citations bouclent la boucle : Pandoc exécute citeproc contre une bibliographie et un style CSL, résolvant les clés de citation en références formatées en ligne — Mammoth n'a pas d'équivalent.",
          "La portée s'étend aussi aux formats d'entrée. Pandoc lit odt, epub, HTML, LaTeX, Org et bien d'autres, si bien qu'un seul moteur couvre tout un pipeline de contenu. Mammoth est un spécialiste du docx par conception, et un très bon ; ne lui demandez simplement pas de jouer les plaques tournantes."
        ]
      },
      {
        "h2": "Comment choisir entre les deux",
        "body": [
          "Les deux outils ne sont pas vraiment concurrents ; ils répondent à des questions différentes. Si vos documents sont simples, si votre budget de bundle est serré et si HTML ou Markdown est la seule cible, Mammoth est excellent — petit, rapide et prévisible, surtout accompagné d'un style map ajusté à votre modèle.",
          "Si vos fichiers sources comportent des notes de bas de page, des équations, des tableaux complexes ou des citations, ou si vous avez besoin de plus de deux formats de sortie, Pandoc est le choix honnête, et l'exécuter en WebAssembly préserve la confidentialité zéro upload que partagent les deux outils. Ce site a choisi la voie Pandoc exactement pour cette raison : la fidélité d'abord, avec un téléchargement payé une fois puis mis en cache. Essayez votre document le plus coriace dans les deux et laissez la sortie décider."
        ]
      },
      {
        "h2": "Un petit test pour choisir",
        "body": [
          "Prenez un DOCX avec un titre, deux niveaux de liste, une note et une cellule fusionnée. Vérifiez la note, le retrait et les valeurs des cellules. Mammoth peut convenir à un CMS JavaScript nécessitant du HTML ; notre convertisseur est adapté au Markdown téléchargeable et à d’autres formats. La comparaison s’appuie sur les fonctionnalités documentées et ne prétend pas mesurer la vitesse de Mammoth."
        ]
      }
    ],
    "cta": "Essayez Pandoc dans votre navigateur"
  },
  "dateModified": "2027-01-02"
};
