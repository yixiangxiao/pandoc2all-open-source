// 文章：Pandoc 替代方案：各工具的真实边界与浏览器版 Pandoc WASM（en/zh/de/es/ja/fr 全量译毕）。
// 由 lib/articles/index.ts 聚合。
export const article = {
  slug: "pandoc-alternatives",
  datePublished: "2026-10-26",
  dateModified: "2026-11-08",
  ctaPath: "/pandoc/",

  en: {
    linkTitle: "Pandoc alternatives: browser, Mammoth and Turndown",
    metaTitle: "Pandoc Alternatives: Browser, Mammoth & Turndown Compared",
    metaDescription: "Compare Pandoc alternatives for DOCX, HTML and Markdown: browser-based Pandoc, Mammoth and Turndown. See format support, upload needs and CLI trade-offs.",
    h1: "Pandoc alternatives: which tool fits your document?",
    intro: [
      "Pandoc is the reference tool for converting between document formats — but it is a command-line program, and that alone rules it out for many people: locked-down work laptops without install rights, a borrowed machine, or a one-off conversion that doesn't justify setting up a toolchain. Searches for \"Pandoc alternative\" are almost always this exact frustration, not a complaint about conversion quality.",
      "This article walks through the real alternatives — online converters, mammoth, Turndown, scripting wrappers — and one option that is often overlooked: the full Pandoc engine compiled to WebAssembly and running in a browser tab. You get the same readers and writers as the CLI, with no installation and no upload. Each option below is judged by the same three criteria: format coverage, output quality, and what happens to your file.",
    ],
    sections: [
      {
        h2: "Which Pandoc alternative should you choose?",
        body: [
          "For occasional DOCX, EPUB or LaTeX conversions without installing a command-line tool, try browser-based Pandoc on this site. It runs Pandoc through WebAssembly and processes document contents locally. It is another way to use Pandoc, rather than a separate conversion engine.",
          "For a DOCX-to-HTML integration, consider Mammoth; for HTML-to-Markdown, consider Turndown. Both are libraries that need an integration or a tool built around them. For repeatable scripts and build pipelines, keep the Pandoc CLI. For scanned PDFs, start with OCR before choosing an output format.",
        ],
      },
      {
        h2: "The landscape: what each alternative actually is",
        body: [
          "Online document converters are the first search result for most people. They handle Word, PDF and a few office formats, but their format knowledge is shallow — complex tables, footnotes and style-based heading hierarchies usually degrade — and the model is upload-based: the file leaves your machine. For public marketing PDFs that may be fine; for contracts, research manuscripts or internal reports it is a real cost.",
          "mammoth is a focused library that converts .docx to clean HTML or Markdown. Its output is genuinely good for Word documents, but it only reads one input format, and it is a library — using it means writing a script or finding a tool that embeds it. Turndown is the mirror image: HTML to Markdown only, excellent at its single job, silent about everything else. Scripting wrappers like pypandoc are not alternatives at all in the strict sense — they drive the real Pandoc binary, so the installation problem remains.",
          "That leaves a gap: tools that keep Pandoc's breadth but drop the terminal. The closest thing to filling it is running Pandoc itself under a different runtime.",
        ],
      },
      {
        h2: "The overlooked option: the same engine in your browser",
        body: [
          "Pandoc compiles to WebAssembly. Not a reimplementation, not a subset — the actual Haskell codebase, cross-compiled so it runs inside a browser tab. A site embedding this build gives you the same docx, odt, EPUB, LaTeX, RST, MediaWiki, DocBook and Org readers the CLI has, and the same Markdown, HTML and other writers. The conversion quality is the conversion quality of Pandoc, because it is Pandoc.",
          "The trade-offs are mechanical rather than qualitative. A 50+ MB engine has to be downloaded once per site (then cached), and each conversion runs in a Web Worker so very large batch jobs are less comfortable than a shell loop. But nothing is installed, nothing is uploaded, and the tool works on any machine with a modern browser — including the locked-down ones that started this search.",
        ],
      },
      {
        h2: "What you keep, and what you give up",
        body: [
          "Kept: the full reader set (14 document formats on this site, plus PDF via a dedicated layout-parsing engine and Excel via SheetJS), GitHub Flavored Markdown output with pipe tables and footnotes, and even the advanced features — citation processing with CSL styles and Lua filters work in the browser build through a virtual file system. Drag-and-drop, paste, batch queues and ZIP downloads cover the ergonomic side.",
          "Given up: shell-level automation (the CLI will always win for \"convert every file in this folder\" inside a build pipeline), PDF output via the LaTeX toolchain, and the long tail of Pandoc's dozens of additional writers. If your workflow is a scheduled script or a static-site build step, the CLI remains the right tool — the browser build is for the humans, not the pipelines.",
        ],
      },
      {
        h2: "Privacy: upload-based converters vs local execution",
        body: [
          "The structural difference is simple: an online converter receives your file on its server before any conversion happens, while the browser build and the CLI both convert on your own hardware. Whether that matters depends entirely on the document — but you should be the one making that decision, not the tool making it for you by default.",
          "Local execution is also verifiable in a way server claims are not. Open the browser's network panel during a conversion and watch: the request list stays empty because the engines are already-loaded WebAssembly binaries. No request to audit, no retention policy to trust, no GDPR question to ask.",
        ],
      },
      {
        h2: "Choosing by scenario",
        body: [
          "Migrating Word archives into Obsidian, Logseq or a wiki on a machine where you can't install anything: the browser-based Pandoc build is the direct answer — docx in, clean GFM Markdown out, images extracted alongside the .md file. One-off conversions of EPUB, LaTeX, RST or MediaWiki sources: same answer, since few alternatives read those formats at all.",
          "Batch converting hundreds of files as part of a build: install the CLI, script it, done — no browser tool competes with a for-loop. Scanned or image-only PDFs: whatever you pick, make sure it includes OCR, because no text-level converter can read pixels. And confidential documents that policy forbids uploading: local execution of either flavor, never an upload-based site.",
        ],
      },
    ],
    cta: "Try Pandoc in your browser",
  },

  zh: {
    linkTitle: "Pandoc 替代方案：浏览器版、Mammoth 与 Turndown",
    metaTitle: "Pandoc 替代方案对比：浏览器版、Mammoth、Turndown",
    metaDescription: "对比适用于 DOCX、HTML 和 Markdown 的 Pandoc 替代方案：浏览器版 Pandoc、Mammoth 与 Turndown。了解格式支持、上传要求及命令行的适用场景。文中按输入格式、输出质量、隐私与部署成本逐项对比，并给出不同场景下的选择建议。",
    h1: "Pandoc 替代方案：哪种工具适合你的文档？",
    intro: [
      "Pandoc 是文档格式转换的事实标准——但它是一个命令行程序，仅此一点就挡住了很多人：公司电脑没有安装权限、临时借用的机器、或者只是一次性转换，犯不着为此搭一套工具链。搜「Pandoc 替代品」的人，几乎都是被这个具体的卡点逼来的，而不是嫌它转换质量不好。",
      "这篇文章把真正的替代选项过一遍——在线转换器、mammoth、Turndown、脚本封装——还有一个常被忽略的选项：把完整的 Pandoc 引擎编译成 WebAssembly，直接跑在浏览器标签页里。你得到和 CLI 相同的 reader 和 writer，却不需要安装、不上传文件。下面每个选项都用同样三条标准衡量：格式覆盖、输出质量、以及你的文件会经历什么。",
    ],
    sections: [
      {
        h2: "如何选择 Pandoc 替代方案",
        body: [
          "偶尔转换 DOCX、EPUB 或 LaTeX，又不想安装命令行工具时，可以使用本站的浏览器版 Pandoc。它通过 WebAssembly 运行 Pandoc，在本地处理文档内容；这是使用 Pandoc 的另一种方式，并非独立的转换引擎。",
          "在应用中集成 DOCX 转 HTML 可考虑 Mammoth；HTML 转 Markdown 可考虑 Turndown。两者都是库，需要集成或使用基于它们的工具。可重复执行的脚本和构建流水线适合继续使用 Pandoc CLI。扫描版 PDF 则需要先做 OCR，再选择输出格式。",
        ],
      },
      {
        h2: "各替代品的真实面目",
        body: [
          "在线文档转换器是大多数人的第一个搜索结果。它们处理 Word、PDF 和少数办公格式，但对格式的理解很浅——复杂表格、脚注、基于样式的标题层级通常会退化；而且模式是上传制：文件先离开你的机器。公开的营销 PDF 无所谓；合同、研究手稿或内部报告，这就是实实在在的代价。",
          "mammoth 是一个专注的库，把 .docx 转成干净的 HTML 或 Markdown，对 Word 文档的输出质量确实不错——但它只读一种输入格式，而且它是个库，用它意味着写脚本或找嵌入了它的工具。Turndown 正好是镜像：只做 HTML 转 Markdown，单点做得极好，其余一概不管。pypandoc 这类脚本封装严格说不算替代品——它们驱动的还是真正的 Pandoc 二进制，安装问题原封不动。",
          "于是留下一块空白：保留 Pandoc 的广度、但去掉终端的工具。最接近填上这块空白的，就是让 Pandoc 本身在另一个运行时里跑起来。",
        ],
      },
      {
        h2: "被忽略的选项：同一个引擎，跑在浏览器里",
        body: [
          "Pandoc 可以编译成 WebAssembly。不是重新实现，也不是子集——就是那套 Haskell 代码库，交叉编译后在浏览器标签页里运行。嵌入了这个构建的网站，给你的是和 CLI 相同的 docx、odt、EPUB、LaTeX、RST、MediaWiki、DocBook、Org reader，以及相同的 Markdown、HTML 等 writer。转换质量就是 Pandoc 的质量，因为它就是 Pandoc。",
          "代价是机械层面的而非质量层面的：50 多 MB 的引擎每个站点要下载一次（之后有缓存），每次转换跑在 Web Worker 里，超大批量任务不如 shell 循环顺手。但什么都不用装、什么都不上传，任何有现代浏览器的机器都能用——包括把你逼到这次搜索的那些锁死权限的电脑。",
        ],
      },
      {
        h2: "保住了什么，放弃了什么",
        body: [
          "保住的：完整的 reader 集（本站 14 种文档格式，外加独立布局解析引擎处理的 PDF 和 SheetJS 处理的 Excel）、带管道表和脚注的 GitHub Flavored Markdown 输出，甚至包括进阶功能——引文处理（CSL 样式）和 Lua 过滤器在浏览器版里通过虚拟文件系统完整可用。拖拽、粘贴、批量队列、ZIP 打包下载把交互体验补齐了。",
          "放弃的：shell 级自动化（「把这个文件夹里的文件全转了」这种活，CLI 永远赢）、经 LaTeX 工具链的 PDF 输出，以及 Pandoc 几十个额外 writer 的长尾。如果你的工作流是定时脚本或静态站点构建步骤，CLI 仍是对的工具——浏览器版是给人用的，不是给流水线用的。",
        ],
      },
      {
        h2: "隐私：上传式转换器与本地执行",
        body: [
          "结构差异很简单：在线转换器在任何转换发生之前，先让你的文件到达它的服务器；浏览器版和 CLI 都在你自己的硬件上完成转换。这是否要紧完全取决于文档本身——但做决定的应该是你，而不是替你默认做决定的技术选型。",
          "本地执行还有一个服务器承诺给不了的好处：可验证。转换时打开浏览器的 Network 面板看一眼——请求列表是空的，因为引擎是已加载的 WebAssembly 二进制。没有请求要审计，没有保留策略要信任，没有 GDPR 问题要问。",
        ],
      },
      {
        h2: "按场景选型",
        body: [
          "在一台装不了任何东西的电脑上，把 Word 归档迁移进 Obsidian、Logseq 或 wiki：浏览器版 Pandoc 就是直接答案——docx 进，干净的 GFM Markdown 出，图片随 .md 一起提取。EPUB、LaTeX、RST、MediaWiki 来源的一次性转换：同样选它，因为几乎没有替代品认识这些格式。",
          "作为构建流程的一部分批量转换成百上千个文件：装 CLI、写脚本、完事——没有任何浏览器工具能和一个 for 循环竞争。扫描版或纯图片 PDF：无论选谁，确认它带 OCR，因为文本层转换器读不了像素。还有政策禁止上传的机密文档：两种口味的本地执行任选，唯独不要用上传式网站。",
        ],
      },
    ],
    cta: "在浏览器里试试 Pandoc",
  },

  de: {
    linkTitle: "Pandoc-Alternativen: Browser, Mammoth und Turndown",
    metaTitle: "Pandoc-Alternativen: Browser, Mammoth und Turndown",
    metaDescription: "Pandoc-Alternativen für DOCX, HTML und Markdown im Vergleich: Browser-Pandoc, Mammoth und Turndown. Formate, Uploads und Grenzen gegenüber der CLI.",
    h1: "Pandoc-Alternativen: Welches Tool passt zu Ihrem Dokument?",
    intro: [
      "Pandoc ist das Referenzwerkzeug, um Dokumentformate ineinander zu konvertieren — aber es ist ein Kommandozeilenprogramm, und allein das schließt es für viele aus: gesperrte Arbeits-Laptops ohne Installationsrechte, ein geliehener Rechner oder eine einmalige Umwandlung, für die sich der Aufbau einer Toolchain nicht lohnt. Suchanfragen nach einer „Pandoc-Alternative“ entspringen fast immer genau dieser Frustration — keine Klage über die Konvertierungsqualität.",
      "Dieser Artikel geht die echten Alternativen durch — Online-Konverter, mammoth, Turndown, Skript-Wrapper — und eine oft übersehene Option: die komplette Pandoc-Engine, nach WebAssembly kompiliert und direkt im Browser-Tab laufend. Sie erhalten dieselben Reader und Writer wie über die CLI, ohne Installation und ohne Upload. Jede Option unten wird an denselben drei Kriterien gemessen: Formatabdeckung, Ausgabequalität und was mit Ihrer Datei passiert.",
    ],
    sections: [
      {
        h2: "Welche Pandoc-Alternative passt zu Ihrer Aufgabe?",
        body: [
          "Für gelegentliche DOCX-, EPUB- oder LaTeX-Konvertierungen ohne Installation eignet sich das Browser-Pandoc auf dieser Website. Es führt Pandoc über WebAssembly aus und verarbeitet Dokumentinhalte lokal. Es ist eine andere Art, Pandoc zu nutzen, keine eigenständige Konvertierungsengine.",
          "Für die Integration von DOCX zu HTML kommt Mammoth infrage, für HTML zu Markdown Turndown. Beide sind Bibliotheken und benötigen eine Integration oder ein darauf aufbauendes Tool. Für wiederholbare Skripte und Build-Pipelines bleibt die Pandoc-CLI sinnvoll. Gescannte PDF benötigen zuerst OCR.",
        ],
      },
      {
        h2: "Der Überblick: Was jede Alternative wirklich ist",
        body: [
          "Online-Dokumentkonverter sind für die meisten das erste Suchergebnis. Sie beherrschen Word, PDF und einige Office-Formate, doch ihr Formatwissen ist oberflächlich — komplexe Tabellen, Fußnoten und stilbasierte Überschriftenhierarchien verlieren meist an Qualität — und das Modell basiert auf Uploads: Die Datei verlässt Ihren Rechner. Bei öffentlichen Marketing-PDFs mag das egal sein; bei Verträgen, Forschungsmanuskripten oder internen Berichten ist es ein echter Preis.",
          "mammoth ist eine spezialisierte Bibliothek, die .docx in sauberes HTML oder Markdown konvertiert. Die Ausgabe ist für Word-Dokumente wirklich gut, aber gelesen wird nur ein Eingabeformat, und es ist eine Bibliothek — ihre Nutzung bedeutet, ein Skript zu schreiben oder ein Tool zu finden, das sie einbettet. Turndown ist das Spiegelbild: nur HTML zu Markdown, exzellent in dieser einen Aufgabe, für alles andere stumm. Skript-Wrapper wie pypandoc sind im strengen Sinne gar keine Alternativen — sie steuern die echte Pandoc-Binary an, das Installationsproblem bleibt also bestehen.",
          "Es bleibt also eine Lücke: Werkzeuge, die Pandocs Breite bewahren, aber das Terminal überflüssig machen. Am ehesten schließt diese Lücke, Pandoc selbst unter einer anderen Laufzeitumgebung auszuführen.",
        ],
      },
      {
        h2: "Die übersehene Option: dieselbe Engine im Browser",
        body: [
          "Pandoc lässt sich nach WebAssembly kompilieren. Keine Neuimplementierung, keine Teilmenge — der tatsächliche Haskell-Code, cross-kompiliert, sodass er in einem Browser-Tab läuft. Eine Website, die diesen Build einbettet, bietet dieselben Reader für docx, odt, EPUB, LaTeX, RST, MediaWiki, DocBook und Org wie die CLI — und dieselben Writer für Markdown, HTML und mehr. Die Konvertierungsqualität ist die von Pandoc, denn es ist Pandoc.",
          "Die Abstriche sind mechanischer statt qualitativer Natur. Eine Engine von über 50 MB muss pro Website einmal heruntergeladen werden (danach wird sie gecacht), und jede Konvertierung läuft in einem Web Worker, sodass sehr große Batch-Aufträge unbequemer sind als eine Shell-Schleife. Aber nichts wird installiert, nichts hochgeladen, und das Werkzeug läuft auf jedem Rechner mit modernem Browser — auch auf den gesperrten, die diese Suche überhaupt erst ausgelöst haben.",
        ],
      },
      {
        h2: "Was Sie behalten — und was Sie aufgeben",
        body: [
          "Behalten: den kompletten Reader-Satz (auf dieser Website 14 Dokumentformate, dazu PDF über eine eigene Engine zum Layout-Parsing und Excel über SheetJS), die GitHub-Flavored-Markdown-Ausgabe mit Pipe-Tabellen und Fußnoten sowie sogar die fortgeschrittenen Funktionen — Literaturverarbeitung mit CSL-Stilen und Lua-Filter funktionieren im Browser-Build über ein virtuelles Dateisystem. Drag-and-Drop, Einfügen, Batch-Warteschlangen und ZIP-Downloads decken die ergonomische Seite ab.",
          "Aufgeben: Automatisierung auf Shell-Ebene (bei „alle Dateien in diesem Ordner konvertieren“ innerhalb einer Build-Pipeline gewinnt die CLI immer), die PDF-Ausgabe über die LaTeX-Toolchain sowie den Long Tail der Dutzenden zusätzlichen Writer von Pandoc. Wenn Ihr Workflow ein geplantes Skript oder ein Build-Schritt einer statischen Website ist, bleibt die CLI das richtige Werkzeug — der Browser-Build ist für Menschen da, nicht für Pipelines.",
        ],
      },
      {
        h2: "Datenschutz: Upload-basierte Konverter vs. lokale Ausführung",
        body: [
          "Der strukturelle Unterschied ist einfach: Ein Online-Konverter erhält Ihre Datei auf seinem Server, bevor irgendeine Konvertierung stattfindet, während Browser-Build und CLI beide auf Ihrer eigenen Hardware konvertieren. Ob das wichtig ist, hängt ganz vom Dokument ab — aber die Entscheidung sollte bei Ihnen liegen, nicht beim Tool, das sie per Voreinstellung für Sie trifft.",
          "Lokale Ausführung lässt sich außerdem auf eine Weise überprüfen, die Serverversprechen nicht bieten. Öffnen Sie während einer Konvertierung das Netzwerk-Panel des Browsers und beobachten Sie: Die Anfrageliste bleibt leer, denn die Engines sind bereits geladene WebAssembly-Binaries. Keine Anfrage zu prüfen, keine Aufbewahrungsrichtlinie zu vertrauen, keine DSGVO-Frage zu stellen.",
        ],
      },
      {
        h2: "Die Wahl nach Szenario",
        body: [
          "Word-Archive auf einen Rechner migrieren, auf dem sich nichts installieren lässt, etwa nach Obsidian, Logseq oder in ein Wiki: der browserbasierte Pandoc-Build ist die direkte Antwort — docx hinein, sauberes GFM-Markdown heraus, Bilder werden zusammen mit der .md-Datei extrahiert. Einmalige Konvertierungen von EPUB-, LaTeX-, RST- oder MediaWiki-Quellen: dieselbe Antwort, denn kaum eine Alternative liest diese Formate überhaupt.",
          "Hunderte Dateien als Teil eines Builds im Batch konvertieren: CLI installieren, per Skript lösen, fertig — kein Browser-Tool kommt gegen eine for-Schleife an. Gescannte oder rein bildbasierte PDFs: Was Sie auch wählen, stellen Sie sicher, dass OCR enthalten ist, denn kein Textebenen-Konverter kann Pixel lesen. Und vertrauliche Dokumente, deren Upload die Richtlinie verbietet: lokale Ausführung in welcher Variante auch immer, niemals eine Upload-basierte Website.",
        ],
      },
    ],
    cta: "Pandoc im Browser ausprobieren",
  },

  es: {
    linkTitle: "Alternativas a Pandoc: navegador, Mammoth y Turndown",
    metaTitle: "Alternativas a Pandoc: navegador, Mammoth y Turndown",
    metaDescription: "Compara alternativas a Pandoc para DOCX, HTML y Markdown: Pandoc en el navegador, Mammoth y Turndown. Formatos, subidas y límites frente a la CLI.",
    h1: "Alternativas a Pandoc: ¿qué herramienta elegir?",
    intro: [
      "Pandoc es la herramienta de referencia para convertir entre formatos de documentos — pero es un programa de línea de comandos, y con eso solo queda descartado para mucha gente: portátiles de trabajo bloqueados sin permisos de instalación, un equipo prestado o una conversión puntual que no justifica montar una cadena de herramientas. Quien busca «alternativa a Pandoc» casi siempre llega movido por esa frustración concreta, no por una queja sobre la calidad de la conversión.",
      "Este artículo repasa las alternativas reales — convertidores online, mammoth, Turndown, envoltorios de scripts — y una opción que suele pasarse por alto: el motor completo de Pandoc compilado a WebAssembly y ejecutándose en una pestaña del navegador. Obtienes los mismos readers y writers que con la CLI, sin instalación y sin subidas. Cada opción se evalúa con los mismos tres criterios: cobertura de formatos, calidad de la salida y qué le ocurre a tu archivo.",
    ],
    sections: [
      {
        h2: "¿Qué alternativa a Pandoc elegir?",
        body: [
          "Para convertir DOCX, EPUB o LaTeX ocasionalmente sin instalar una herramienta de línea de comandos, prueba Pandoc en el navegador en este sitio. Ejecuta Pandoc mediante WebAssembly y procesa el contenido localmente. Es otra forma de usar Pandoc, no un motor de conversión distinto.",
          "Para integrar DOCX a HTML, considera Mammoth; para HTML a Markdown, Turndown. Son bibliotecas que necesitan una integración o una herramienta que las utilice. Para scripts repetibles y procesos de compilación, conserva la CLI de Pandoc. Los PDF escaneados necesitan OCR antes de elegir el formato de salida.",
        ],
      },
      {
        h2: "El panorama: qué es realmente cada alternativa",
        body: [
          "Los convertidores de documentos online son el primer resultado de búsqueda para la mayoría. Manejan Word, PDF y unos pocos formatos de ofimática, pero su conocimiento de los formatos es superficial — las tablas complejas, las notas al pie y las jerarquías de encabezados basadas en estilos suelen degradarse — y el modelo se basa en subir el archivo: este sale de tu equipo. Para PDF públicos de marketing puede estar bien; para contratos, manuscritos de investigación o informes internos es un coste real.",
          "mammoth es una biblioteca centrada que convierte .docx a HTML o Markdown limpio. Su salida es realmente buena para documentos de Word, pero solo lee un formato de entrada, y es una biblioteca — usarla implica escribir un script o encontrar una herramienta que la incorpore. Turndown es la imagen especular: solo de HTML a Markdown, excelente en su único trabajo, muda sobre todo lo demás. Los envoltorios de scripting como pypandoc no son alternativas en sentido estricto — manejan el binario real de Pandoc, así que el problema de la instalación sigue ahí.",
          "Eso deja un hueco: herramientas que conserven la amplitud de Pandoc pero eliminen la terminal. Lo más cercano a llenarlo es ejecutar el propio Pandoc bajo otro entorno de ejecución.",
        ],
      },
      {
        h2: "La opción que se pasa por alto: el mismo motor en tu navegador",
        body: [
          "Pandoc se compila a WebAssembly. No es una reimplementación ni un subconjunto — es la base de código Haskell real, sometida a compilación cruzada para ejecutarse dentro de una pestaña del navegador. Un sitio que incorpore esta compilación te ofrece los mismos readers de docx, odt, EPUB, LaTeX, RST, MediaWiki, DocBook y Org que la CLI, y los mismos writers de Markdown, HTML y otros formatos. La calidad de la conversión es la de Pandoc, porque es Pandoc.",
          "Las contrapartidas son mecánicas, no de calidad. Un motor de más de 50 MB debe descargarse una vez por sitio (luego queda en la caché), y cada conversión se ejecuta en un Web Worker, así que los lotes muy grandes son menos cómodos que un bucle de shell. Pero no se instala nada, no se sube nada, y la herramienta funciona en cualquier equipo con un navegador moderno — incluidos los bloqueados que motivaron esta búsqueda.",
        ],
      },
      {
        h2: "Lo que conservas y a qué renuncias",
        body: [
          "Se conserva: el conjunto completo de readers (14 formatos de documento en este sitio, además de PDF mediante un motor dedicado al análisis de maquetación y Excel mediante SheetJS), la salida en GitHub Flavored Markdown con tablas de barras verticales y notas al pie, e incluso las funciones avanzadas — el procesado de citas con estilos CSL y los filtros Lua funcionan en la compilación de navegador a través de un sistema de archivos virtual. Arrastrar y soltar, pegar, colas por lotes y descargas ZIP cubren la parte de usabilidad.",
          "Se renuncia: a la automatización a nivel de shell (para «convertir cada archivo de esta carpeta» dentro de una pipeline de build gana siempre la CLI), a la salida PDF mediante la cadena de herramientas de LaTeX y a la larga cola de las decenas de writers adicionales de Pandoc. Si tu flujo de trabajo es un script programado o un paso de build de un sitio estático, la CLI sigue siendo la herramienta correcta — la compilación de navegador es para las personas, no para las pipelines.",
        ],
      },
      {
        h2: "Privacidad: convertidores basados en subidas frente a ejecución local",
        body: [
          "La diferencia estructural es sencilla: un convertidor online recibe tu archivo en su servidor antes de que ocurra cualquier conversión, mientras que la compilación de navegador y la CLI convierten ambas en tu propio hardware. Si eso importa depende por completo del documento — pero quien debe tomar esa decisión eres tú, no la herramienta por defecto.",
          "La ejecución local, además, es verificable de una manera en que las promesas de los servidores no lo son. Abre el panel de red del navegador durante una conversión y observa: la lista de solicitudes queda vacía porque los motores son binarios WebAssembly ya cargados. No hay ninguna petición que auditar, ninguna política de retención en la que confiar, ninguna pregunta RGPD que hacerse.",
        ],
      },
      {
        h2: "Cómo elegir según el escenario",
        body: [
          "Migrar archivos de Word a Obsidian, Logseq o un wiki en un equipo donde no puedes instalar nada: la compilación de Pandoc en el navegador es la respuesta directa — entra docx, sale un Markdown GFM limpio, y las imágenes se extraen junto al archivo .md. Conversiones puntuales de fuentes en EPUB, LaTeX, RST o MediaWiki: la misma respuesta, porque casi ninguna alternativa lee esos formatos.",
          "Convertir por lotes cientos de archivos como parte de un build: instala la CLI, escríbelo en un script, listo — ninguna herramienta de navegador compite con un bucle for. PDF escaneados o solo de imágenes: elijas lo que elijas, asegúrate de que incluya OCR, porque ningún convertidor a nivel de texto puede leer píxeles. Y los documentos confidenciales cuya subida prohíbe la política: ejecución local de cualquiera de las dos variantes, nunca un sitio basado en subidas.",
        ],
      },
    ],
    cta: "Prueba Pandoc en tu navegador",
  },

  ja: {
    linkTitle: "Pandoc の代替：ブラウザ版・Mammoth・Turndown",
    metaTitle: "Pandoc の代替を比較：ブラウザ版・Mammoth・Turndown",
    metaDescription: "DOCX・HTML・Markdown 向けの Pandoc 代替を比較。ブラウザ版 Pandoc、Mammoth、Turndown の対応形式、アップロードの要否、CLI との違いを解説します。入力形式、出力品質、プライバシー、導入コストの観点で比較し、用途別の選び方も提案します。",
    h1: "Pandoc の代替：文書に合うツールの選び方",
    intro: [
      "Pandoc はドキュメント形式変換の事実上の標準ツールです——しかしコマンドラインプログラムであり、その一点だけで多くの人は使えません。インストール権限のない社用 PC、借り物のマシン、あるいは一度きりの変換のためにツールチェーンを整えるのは割に合わない。「Pandoc の代替」を検索する人は、ほぼ例外なくこの具体的なつまずきに突き当たっており、変換品質への不満ではありません。",
      "この記事では、本物の代替手段——オンライン変換ツール、mammoth、Turndown、スクリプトラッパー——と、見落とされがちなもう一つの選択肢を順に見ていきます。それは、Pandoc エンジン全体を WebAssembly にコンパイルし、ブラウザのタブ内で動かすというもの。CLI と同じ reader と writer を使いながら、インストールもアップロードも不要です。以下では、どの選択肢も同じ 3 つの基準で評価します。形式の対応範囲、出力品質、そしてあなたのファイルがたどる道です。",
    ],
    sections: [
      {
        h2: "どの Pandoc 代替を選ぶべきか",
        body: [
          "DOCX、EPUB、LaTeX をときどき変換し、コマンドラインツールをインストールしたくない場合は、当サイトのブラウザ版 Pandoc を利用できます。WebAssembly で Pandoc を実行し、文書の内容をローカルで処理します。独立した変換エンジンではなく、Pandoc を使う別の方法です。",
          "DOCX から HTML への変換を組み込む場合は Mammoth、HTML から Markdown なら Turndown が候補です。どちらもライブラリなので、組み込み作業か、それを利用するツールが必要です。反復実行するスクリプトやビルドには Pandoc CLI が適しています。スキャン PDF は先に OCR で読み取ります。",
        ],
      },
      {
        h2: "各代替手段の正体",
        body: [
          "多くの人が最初に目にするのはオンライン文書変換ツールです。Word、PDF、一部のオフィス形式は扱えますが、形式への理解は浅く——複雑な表、脚注、スタイルに基づく見出し階層はたいてい崩れます——しかも仕組みはアップロード型で、ファイルはまずあなたのマシンを離れます。公開済みのマーケティング PDF なら構いませんが、契約書・研究原稿・社内資料では実質的なコストです。",
          "mammoth は .docx をきれいな HTML や Markdown に変換することに特化したライブラリで、Word 文書に対する出力品質は確かに良好です——ただし読み込める入力形式は 1 種類だけで、しかもライブラリなので、使うにはスクリプトを書くか、それを組み込んだツールを探す必要があります。Turndown はその鏡像です。HTML から Markdown へだけを担当し、その一点では極めて優秀、それ以外には沈黙しています。pypandoc のようなスクリプトラッパーは、厳密には代替ではありません——駆動しているのは本物の Pandoc バイナリで、インストールの問題はそのまま残ります。",
          "こうして「Pandoc の広さを保ちつつターミナルを不要にするツール」という空白が残ります。それに最も近いのが、Pandoc 本体を別のランタイムで動かすという選択肢です。",
        ],
      },
      {
        h2: "見落とされがちな選択肢：同じエンジンをブラウザで",
        body: [
          "Pandoc は WebAssembly にコンパイルできます。再実装でもサブセットでもありません——あの Haskell コードベースそのものをクロスコンパイルし、ブラウザのタブ内で動かしています。このビルドを組み込んだサイトなら、CLI と同じ docx、odt、EPUB、LaTeX、RST、MediaWiki、DocBook、Org の reader を、同じ Markdown、HTML などの writer とともに使えます。変換品質は Pandoc の品質です。それが Pandoc だからです。",
          "代償は質的なものではなく機械的なものです。50 MB 超のエンジンはサイトごとに 1 回ダウンロードすればよく（以後はキャッシュされます）、各変換は Web Worker 上で走るため、超大規模なバッチ処理はシェルのループほど快適ではありません。それでも、何もインストールせず、何もアップロードせず、モダンブラウザさえあればどんなマシンでも動きます——この検索に追い込んだ、権限のロックされたあの PC でも。",
        ],
      },
      {
        h2: "保てるものと、手放すもの",
        body: [
          "保てるもの：reader のフルセット（本サイトでは 14 種類の文書形式に加え、専用のレイアウト解析エンジンによる PDF、SheetJS による Excel）、パイプ表と脚注を含む GitHub Flavored Markdown 出力、さらには高度な機能——CSL スタイルによる引用処理と Lua フィルタは、仮想ファイルシステムを介してブラウザ版でも動作します。ドラッグ＆ドロップ、貼り付け、バッチキュー、ZIP ダウンロードが操作面を補います。",
          "手放すもの：シェルレベルの自動化（「このフォルダのファイルを全部変換する」類の作業では CLI が常に勝ちます）、LaTeX ツールチェーン経由の PDF 出力、そして Pandoc が持つ数十の追加 writer の裾野。ワークフローが定期実行スクリプトや静的サイトのビルドステップなら、CLI が依然として正しい道具です。ブラウザ版は人間のためのものであり、パイプラインのためのものではありません。",
        ],
      },
      {
        h2: "プライバシー：アップロード型とローカル実行",
        body: [
          "構造的な違いは単純です。オンライン変換ツールは、変換が始まる前にあなたのファイルをサーバー上で受け取ります。一方、ブラウザ版も CLI も、自分のハードウェア上で変換を完結させます。これが問題になるかどうかは文書しだいです——しかし、その判断をデフォルトで代行するのはツールではなく、あなたであるべきです。",
          "ローカル実行には、サーバーの約束にはない「検証できる」という利点もあります。変換中にブラウザの Network パネルを開いてみてください。リクエスト一覧は空のままです。エンジンはすでに読み込み済みの WebAssembly バイナリだからです。監査すべきリクエストも、信頼すべき保持ポリシーも、問うべき GDPR の問題もありません。",
        ],
      },
      {
        h2: "シーン別の選び方",
        body: [
          "何もインストールできない PC で、Word のアーカイブを Obsidian、Logseq、wiki へ移行する：ブラウザ版 Pandoc が直接的な答えです。docx を入れればきれいな GFM Markdown が出て、画像は .md とともに抽出されます。EPUB、LaTeX、RST、MediaWiki のソースを一度だけ変換する：これも同じ答えです。これらの形式を読める代替手段はほとんどないのです。",
          "ビルドの一環として数百のファイルを一括変換する：CLI をインストールしてスクリプトを書けば終わりです。ブラウザツールは for ループに敵いません。スキャン画像のみの PDF：どれを選ぶとしても、OCR を備えていることを確認してください。テキストレベルの変換ツールにピクセルは読めません。そしてポリシー上アップロードが禁止された機密文書：どちらの形であれローカル実行を選び、アップロード型のサイトだけは避けてください。",
        ],
      },
    ],
    cta: "ブラウザで Pandoc を試す",
  },

  fr: {
    linkTitle: "Alternatives à Pandoc : navigateur, Mammoth et Turndown",
    metaTitle: "Alternatives à Pandoc : navigateur, Mammoth et Turndown",
    metaDescription: "Comparez les alternatives à Pandoc pour DOCX, HTML et Markdown : Pandoc dans le navigateur, Mammoth et Turndown. Formats, envois et limites face à la CLI.",
    h1: "Alternatives à Pandoc : quel outil pour votre document ?",
    intro: [
      "Pandoc est l'outil de référence pour convertir entre formats de documents — mais c'est un programme en ligne de commande, et cela suffit à le disqualifier pour beaucoup d'utilisateurs : ordinateurs portables professionnels verrouillés sans droits d'installation, machine empruntée, ou conversion ponctuelle qui ne justifie pas de monter une chaîne d'outils. Ceux qui cherchent une « alternative à Pandoc » arrivent presque toujours de cette frustration précise, pas d'une plainte sur la qualité de conversion.",
      "Cet article passe en revue les vraies alternatives — convertisseurs en ligne, mammoth, Turndown, wrappers de scripts — et une option souvent négligée : le moteur complet de Pandoc compilé en WebAssembly et exécuté dans un onglet du navigateur. Vous obtenez les mêmes readers et writers que la CLI, sans installation ni envoi. Chaque option ci-dessous est jugée selon les mêmes trois critères : couverture des formats, qualité de la sortie et ce que devient votre fichier.",
    ],
    sections: [
      {
        h2: "Quelle alternative à Pandoc choisir ?",
        body: [
          "Pour convertir occasionnellement DOCX, EPUB ou LaTeX sans installer un outil en ligne de commande, essayez Pandoc dans le navigateur sur ce site. Il exécute Pandoc via WebAssembly et traite le contenu localement. Il s’agit d’une autre façon d’utiliser Pandoc, pas d’un moteur distinct.",
          "Pour intégrer DOCX vers HTML, envisagez Mammoth ; pour HTML vers Markdown, Turndown. Ces bibliothèques nécessitent une intégration ou un outil qui les utilise. Pour des scripts reproductibles et des pipelines de compilation, gardez la CLI Pandoc. Les PDF numérisés nécessitent d’abord une OCR.",
        ],
      },
      {
        h2: "Le paysage : ce que chaque alternative est réellement",
        body: [
          "Les convertisseurs de documents en ligne sont le premier résultat de recherche pour la plupart des gens. Ils gèrent Word, PDF et quelques formats bureautiques, mais leur connaissance des formats est superficielle — les tableaux complexes, les notes de bas de page et les hiérarchies de titres fondées sur les styles se dégradent généralement — et le modèle repose sur l'envoi : le fichier quitte votre machine. Pour des PDF marketing publics, cela peut convenir ; pour des contrats, des manuscrits de recherche ou des rapports internes, c'est un vrai coût.",
          "mammoth est une bibliothèque ciblée qui convertit .docx en HTML ou Markdown propre. Sa sortie est vraiment bonne pour les documents Word, mais elle ne lit qu'un seul format d'entrée, et c'est une bibliothèque — l'utiliser signifie écrire un script ou trouver un outil qui l'embarque. Turndown en est l'image miroir : HTML vers Markdown uniquement, excellent dans son unique travail, muet sur tout le reste. Les wrappers de scripts comme pypandoc ne sont pas des alternatives au sens strict — ils pilotent le vrai binaire Pandoc, le problème d'installation demeure donc.",
          "Reste un vide : des outils qui gardent l'étendue de Pandoc mais se passent du terminal. Ce qui s'en approche le plus, c'est d'exécuter Pandoc lui-même dans un autre environnement d'exécution.",
        ],
      },
      {
        h2: "L'option négligée : le même moteur dans votre navigateur",
        body: [
          "Pandoc se compile en WebAssembly. Pas une réimplémentation, pas un sous-ensemble — le vrai code Haskell, cross-compilé pour s'exécuter dans un onglet du navigateur. Un site qui embarque ce build vous donne les mêmes readers docx, odt, EPUB, LaTeX, RST, MediaWiki, DocBook et Org que la CLI, et les mêmes writers Markdown, HTML et autres. La qualité de conversion est celle de Pandoc, parce que c'est Pandoc.",
          "Les compromis sont mécaniques plutôt que qualitatifs. Un moteur de plus de 50 Mo doit être téléchargé une fois par site (puis mis en cache), et chaque conversion s'exécute dans un Web Worker, si bien que les très gros traitements par lots sont moins confortables qu'une boucle shell. Mais rien n'est installé, rien n'est envoyé, et l'outil fonctionne sur toute machine dotée d'un navigateur moderne — y compris les machines verrouillées à l'origine de cette recherche.",
        ],
      },
      {
        h2: "Ce que vous gardez, et ce que vous abandonnez",
        body: [
          "Gardé : le jeu complet de readers (14 formats de documents sur ce site, plus le PDF via un moteur dédié à l'analyse de mise en page et Excel via SheetJS), la sortie GitHub Flavored Markdown avec tableaux à barres verticales et notes de bas de page, et même les fonctions avancées — le traitement des citations avec les styles CSL et les filtres Lua fonctionnent dans le build navigateur via un système de fichiers virtuel. Glisser-déposer, collage, files d'attente par lots et téléchargements ZIP couvrent l'ergonomie.",
          "Abandonné : l'automatisation au niveau shell (pour « convertir tous les fichiers de ce dossier » dans une pipeline de build, la CLI gagne toujours), la sortie PDF via la chaîne d'outils LaTeX, et la longue traîne des dizaines de writers supplémentaires de Pandoc. Si votre flux de travail est un script planifié ou une étape de build d'un site statique, la CLI reste le bon outil — le build navigateur est fait pour les humains, pas pour les pipelines.",
        ],
      },
      {
        h2: "Confidentialité : convertisseurs fondés sur l'envoi contre exécution locale",
        body: [
          "La différence structurelle est simple : un convertisseur en ligne reçoit votre fichier sur son serveur avant toute conversion, tandis que le build navigateur et la CLI convertissent tous deux sur votre propre matériel. Que cela compte dépend entièrement du document — mais c'est à vous de prendre cette décision, pas à l'outil de la prendre par défaut.",
          "L'exécution locale est en outre vérifiable, contrairement aux promesses des serveurs. Ouvrez le panneau réseau du navigateur pendant une conversion et observez : la liste des requêtes reste vide, car les moteurs sont des binaires WebAssembly déjà chargés. Aucune requête à auditer, aucune politique de conservation à croire, aucune question RGPD à se poser.",
        ],
      },
      {
        h2: "Choisir selon le scénario",
        body: [
          "Migrer des archives Word vers Obsidian, Logseq ou un wiki sur une machine où vous ne pouvez rien installer : le build Pandoc dans le navigateur est la réponse directe — docx entre, un Markdown GFM propre sort, les images sont extraites aux côtés du fichier .md. Conversions ponctuelles de sources EPUB, LaTeX, RST ou MediaWiki : même réponse, car bien peu d'alternatives lisent ces formats.",
          "Convertir par lots des centaines de fichiers dans le cadre d'un build : installez la CLI, scriptez, c'est fini — aucun outil de navigateur ne rivalise avec une boucle for. PDF scannés ou composés uniquement d'images : quel que soit votre choix, assurez-vous qu'il inclut l'OCR, car aucun convertisseur au niveau du texte ne peut lire des pixels. Et les documents confidentiels que la politique interdit d'envoyer : exécution locale, quelle que soit la variante, jamais un site fondé sur l'envoi.",
        ],
      },
    ],
    cta: "Essayez Pandoc dans votre navigateur",
  },
};
