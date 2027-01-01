// 文章：为 LLM 准备 PDF 文档（ChatGPT/Claude/RAG）——为什么先转成 Markdown（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "pdf-markdown-for-llm",
  datePublished: "2026-10-12",
  dateModified: "2027-01-01",
  ctaPath: "/pdf-to-markdown/",
  en: {
    linkTitle: "PDFs for LLMs",
    metaTitle: "PDF to Markdown for LLMs: ChatGPT, Claude and RAG Pipelines",
    metaDescription:
      "Why converting PDFs to Markdown before feeding an LLM saves tokens, survives chunking and keeps contracts private — plus what the LLM output mode changes.",
    h1: "PDF to Markdown for LLMs: preparing documents for ChatGPT, Claude and RAG",
    intro: [
      "Paste a PDF into a chat model and it usually works, in the sense that the model answers. Underneath, the PDF's layout noise — wrapped lines, repeated headers and footers, reading-order quirks — becomes tokens the model has to see through before it reaches the content.",
      "Converting to Markdown first removes most of that noise at the source. This article explains where PDF noise comes from, what it costs in tokens, why single-line paragraphs matter for chunking and diffs, and how this site's LLM-optimized output mode is built for exactly this workflow.",
    ],
    sections: [
      {
        h2: "Why LLMs choke on raw PDFs",
        body: [
          "When a chat tool accepts a PDF directly, something has to turn it into text first, and that something is usually a quick-and-generic extractor. What comes out preserves the PDF's storage artifacts: line breaks mid-sentence, hyphenation from the original justification, headers and footers repeated on every page, and column text interleaved in storage order.",
          "Models are good at looking past this, which is why direct upload appears to work. But the model spends attention reassembling paragraphs that a converter could have delivered intact, and on long documents the waste compounds: repeated footers alone can be thousands of tokens of pure repetition.",
          "Structured text also anchors the model's citations. When you ask a model to quote the clause it based an answer on, clause numbering and heading levels from a Markdown conversion give it stable landmarks; a wall of reflowed PDF text gives it nothing to point at.",
        ],
      },
      {
        h2: "The hidden token cost of PDF noise",
        body: [
          "Tokenizers charge by pieces of text, and PDF noise is made of pieces. A hard-wrapped paragraph costs the same characters but extra newlines; a two-page footer repeated forty times is a fixed cost per page whether or not it matters; hyphenated line breaks like \"conver- sion\" can split into pieces that neither match the word nor carry meaning.",
          "The waste is not just volume, it is position. Context windows are finite, and noise at the front pushes content toward the truncation point. Documents that would fit comfortably as clean Markdown sometimes overflow as raw PDF dumps, and the model's answer quality degrades long before anything is cut off.",
          "None of this shows up in the answer's tone, which is why it goes unnoticed. It shows up in how much of the document the model actually engaged with, and in the invoice if you are paying per token through an API.",
        ],
      },
      {
        h2: "One paragraph, one line: why wrapping matters",
        body: [
          "Traditional text tools hard-wrap output at 72 or 80 columns because that is how terminals and printed pages worked. In a Markdown file destined for a model, every one of those wraps is a potential chunk boundary in a retrieval pipeline that splits on newlines or paragraph lengths.",
          "Single-line paragraphs make chunking trivial: a paragraph is a line, a splitter can cut on blank lines, and every chunk contains whole sentences. With hard-wrapped text, the same pipeline must first undo the wrapping, and if it does not, chunks break mid-sentence and retrieval quality drops in ways that are hard to debug.",
          "Line-based diffs get the same benefit. When a contract revision changes one clause, a single-line-paragraph file shows exactly one changed line; a wrapped file can reflow the rest of the paragraph and bury the real change in a dozen diff hunks.",
        ],
      },
      {
        h2: "The compact profile in practice",
        body: [
          "This site's converter has an explicit LLM-optimized toggle. Enabled, it does two things: the PDF engine runs in its compact extraction profile, which prefers plain, tight text over layout-faithful verbosity, and the Markdown writer disables hard wrapping so every paragraph is one line.",
          "The compact profile is a different trade-off, not a strictly better one. Layout faithful modes reproduce more of the page's visual structure, which is what a human reader converting for editing wants. Compact mode strips that decoration down to content and structure, which is what a token stream wants.",
          "The toggle only affects Markdown output, and that is deliberate: HTML, RST, and LaTeX destinations are consumed by renderers that re-wrap anyway. If your destination is a model, stay in Markdown with the toggle on; if it is a human, the default is the better read.",
        ],
      },
      {
        h2: "Feeding Markdown into a RAG pipeline",
        body: [
          "Retrieval-augmented generation lives or dies on chunk quality. Markdown gives the pipeline something PDF never can: structural boundaries that are also semantic boundaries. Headings mark topics, so a splitter can chunk per section and attach the heading trail as metadata; tables arrive as intact pipe-table blocks that survive embedding as units.",
          "The practical recipe is boring on purpose: convert each PDF to single-line-paragraph Markdown, split on headings with a size ceiling, keep the heading path with each chunk, and embed. Every step is a one-liner against a well-formed Markdown file and a fragile heuristic against a raw PDF.",
          "Batch conversion matters here more than in interactive use. A knowledge base is dozens or hundreds of documents, and this tool converts them serially in the browser and packages results for download, with no upload step in the middle — which matters more when the documents are the kind you cannot upload.",
        ],
      },
      {
        h2: "Why conversion should happen on your machine",
        body: [
          "The documents people feed to LLMs are disproportionately sensitive: contracts, board minutes, unpublished research, client files. Handing those to a cloud converter adds a party to the data flow whose retention policy you did not write, and the convenience of drag-and-drop hides that this is an upload.",
          "This converter runs the PDF parsing engine as WebAssembly in your browser tab. The file is read with the browser's file API, processed in memory, and written back out locally; there is no server component in the conversion path at all. You can load the page, disconnect from the network, and conversion keeps working.",
          "That design choice is the same one that makes the tool suitable for the LLM workflow specifically: the whole point of preparing a document for a model is often to keep control of who sees it. A converter that uploads would undermine the goal one step earlier.",
        ],
      },
      {
        h2: "Limits to keep in mind",
        body: [
          "Scanned PDFs have no text layer, and no conversion profile changes that. If the source is a scan, run it through OCR software first and convert the OCR output; the converter flags pages with no extractable text instead of silently returning a stub.",
          "Complex tables arrive simplified. GFM pipe tables cannot express merged cells or multi-level headers, so models see a flattened version. For table-heavy sources where the table is the point, verify a few rows against the original before trusting downstream answers.",
          "And the toggle is not a quality dial for the extraction itself: compact mode changes how faithfully layout is rendered, not how correctly text is recognized. If a conversion produces garbled characters, the problem is in the source encoding, not the profile.",
        ],
      },
    ],
    cta: "Convert a PDF for your LLM",
  },
  zh: {
    linkTitle: "给 LLM 喂 PDF",
    metaTitle: "PDF 转 Markdown 喂给大模型：ChatGPT、Claude 与 RAG 管线",
    metaDescription:
      "为什么喂给 LLM 之前先把 PDF 转成 Markdown 能省 token、切块更干净、合同更私密——以及 LLM 优化输出模式到底改了什么。文中对比转换前后的 token 消耗与切块效果，并说明哪些文档适合先转 Markdown 再交给模型处理，附实操建议。",
    h1: "PDF 转 Markdown 给大模型用：喂给 ChatGPT、Claude 和 RAG 前的准备",
    intro: [
      "把 PDF 直接贴给对话模型通常“能用”，模型会回答。但在这层之下，PDF 的排版噪音——折行、每页重复的页眉页脚、阅读顺序问题——都变成了模型必须穿透的 token，然后才轮到正文。",
      "先转成 Markdown 就在源头去掉了大部分噪音。这篇文章讲清楚 PDF 噪音从哪来、token 上代价多大、为什么单行段落对切块和 diff 如此重要，以及本站的 LLM 优化输出模式正是为这条工作流设计的。",
    ],
    sections: [
      {
        h2: "大模型为什么消化不了原生 PDF",
        body: [
          "聊天工具接受 PDF 时，中间必须有个东西先把它变成文本，而那个东西通常是个大路货提取器。产出的文本保留着 PDF 的存储痕迹：句中折行、两端对齐留下的连字符、每页重复的页眉页脚、按存储顺序交错的双栏文本。",
          "模型很擅长无视这些，所以直接上传看起来能用。但模型要花注意力去重组本可以完整送达的段落，长文档上这种浪费还会累积：光是重复四十次的页脚就是数千个纯重复 token。",
          "结构化文本还有一个好处：锚定引用。当你让模型引用它作答依据的条款时，Markdown 转换带来的条款编号和标题层级给了它稳定的坐标；一大坨重排的 PDF 文本什么坐标都没有。",
        ],
      },
      {
        h2: "PDF 噪音的隐性 token 成本",
        body: [
          "分词器按文本片段计费，而 PDF 噪音全是片段。硬折行的段落字符数一样但换行符更多；一页重复四十次的页脚是每页一笔的固定开销，无论有没有用；像“conver- sion”这样被断字拆开的词，分出来的片段既不匹配原词也不携带语义。",
          "浪费不只是量，还有位置。上下文窗口有限，噪音排在前面就把正文往截断点上推。干净 Markdown 下装得下的文档，换成原生 PDF 倾倒就会溢出，而且早在任何内容被切掉之前，回答质量就已经在劣化。",
          "这些都不会体现在回答的语气里，所以一直没人注意。它体现在模型实际“读到”了多少文档，以及——如果你走 API 按 token 付费——账单上。",
        ],
      },
      {
        h2: "一段一行：为什么换行这件事重要",
        body: [
          "传统文本工具把输出硬折在 72 或 80 列，因为终端和打印纸就是这么工作的。但在一份最终要喂给模型的 Markdown 文件里，每一处折行都是检索管线按换行或段落长度切块时的潜在切点。",
          "单行段落让切块变得轻而易举：段落就是行，切分器在空行处下刀，每块都是完整句子。硬折行的文本则要求管线先撤销折行，一旦没做，块就在句中断裂，检索质量以很难排查的方式下滑。",
          "按行 diff 得到同样的好处。合同修订改了一处条款，单行段落的文件只显示一行变更；折行的文件会把整段重排，真正的变更被埋进十几个 diff 块里。",
        ],
      },
      {
        h2: "紧凑模式实际改变了什么",
        body: [
          "本站转换器有一个显式的 LLM 优化开关。开启后做两件事：PDF 引擎以紧凑提取 profile 运行，偏向精炼的纯文本而不是忠实排版的冗长输出；Markdown writer 关闭硬折行，让每个段落独占一行。",
          "紧凑 profile 是一种取舍，不是全面更优。忠实排版模式保留更多页面视觉结构，那是给人看的、为编辑而转换的人想要的。紧凑模式把装饰剥掉只剩内容和结构，那是 token 流想要的。",
          "这个开关只影响 Markdown 输出，这是刻意为之：HTML、RST、LaTeX 的消费者是渲染器，反正会重新折行。目的地是模型就保持 Markdown + 开关；是人就用默认值，可读性更好。",
        ],
      },
      {
        h2: "把 Markdown 接进 RAG 管线",
        body: [
          "检索增强生成的成败系于切块质量。Markdown 给了管线 PDF 永远给不了的东西：结构边界同时是语义边界。标题标记主题，切分器可以按节切块并把标题路径挂成元数据；表格以完整的管道表块到达，作为整体被嵌入。",
          "实用配方刻意无聊：每份 PDF 转成单行段落的 Markdown，按标题切块并设大小上限，每块保留标题路径，然后嵌入。对格式良好的 Markdown 文件，每一步都是一行代码；对原生 PDF，每一步都是脆弱的启发式。",
          "批量转换在这里比交互式使用更重要。知识库是几十上百份文档，本工具在浏览器里串行转换并打包下载，中间没有上传步骤——当文档是你不能上传的那类时，这一点分量更重。",
        ],
      },
      {
        h2: "为什么转换必须发生在你自己的机器上",
        body: [
          "人们喂给 LLM 的文档格外敏感：合同、董事会纪要、未发表的研究、客户文件。把这些交给云转换器，等于在数据流里增加了一个保留策略不由你写的第三方，而拖拽的便利恰恰掩盖了这就是一次上传。",
          "本转换器的 PDF 解析引擎以 WebAssembly 形式跑在浏览器标签页里。文件用浏览器文件 API 读入、在内存里处理、在本地写回，转换路径上根本没有服务器组件。你可以打开页面后断网，转换照常工作。",
          "这个设计选择正是它适合 LLM 工作流的原因：为模型准备文档的初衷往往就是控制谁能看到它。一个会上传的转换器在第一步就背叛了这个目标。",
        ],
      },
      {
        h2: "要记住的边界",
        body: [
          "扫描版 PDF 没有文本层，任何转换 profile 都改变不了这一点。源文件是扫描件就先用 OCR 软件处理，再转换 OCR 的输出；转换器会标记没有文本层的页面，而不是悄悄返回一个空壳。",
          "复杂表格会被简化。GFM 管道表格表达不了合并单元格和多级表头，模型看到的是拍平的版本。表格就是重点的表格型源文件，先抽查几行再信任下游回答。",
          "还有，开关不是提取质量的旋钮：紧凑模式改变的是排版还原度，不是文字识别正确率。如果转换出现乱码，问题在源文件编码，不在 profile。",
        ],
      },
    ],
    cta: "为你的模型转换 PDF",
  },
  de: {
    linkTitle: "PDFs für LLMs",
    metaTitle: "PDF zu Markdown für LLMs: ChatGPT, Claude & RAG",
    metaDescription:
      "Warum es Tokens spart, Chunking verbessert und Verträge privat hält, PDFs vor dem LLM in Markdown umzuwandeln – und was der LLM-Modus ändert.",
    h1: "PDF zu Markdown für LLMs: Dokumente für ChatGPT, Claude und RAG vorbereiten",
    intro: [
      "Fügen Sie ein PDF in ein Chat-Modell ein, und es funktioniert meist – in dem Sinne, dass das Modell antwortet. Darunter wird das Layout-Rauschen des PDFs – Zeilenumbrüche, wiederholte Kopf- und Fußzeilen, Eigenheiten der Lesereihenfolge – zu Tokens, die das Modell durchschauen muss, bevor es den Inhalt erreicht.",
      "Die vorherige Umwandlung in Markdown entfernt den Großteil dieses Rauschens an der Quelle. Dieser Artikel erklärt, woher das PDF-Rauschen kommt, was es an Tokens kostet, warum einzeilige Absätze für Chunking und Diffs wichtig sind und wie der LLM-optimierte Ausgabemodus dieser Website genau für diesen Workflow gebaut ist.",
    ],
    sections: [
      {
        h2: "Warum LLMs mit rohen PDFs kämpfen",
        body: [
          "Wenn ein Chat-Tool ein PDF direkt akzeptiert, muss es zunächst in Text umgewandelt werden – meist von einem schnellen, generischen Extraktor. Das Ergebnis bewahrt die Speicherartefakte des PDFs: Zeilenumbrüche mitten im Satz, Silbentrennung aus dem ursprünglichen Blocksatz, Kopf- und Fußzeilen auf jeder Seite und Spaltentext in Speicherreihenfolge verschachtelt.",
          "Modelle sind gut darin, darüber hinwegzusehen – deshalb scheint der direkte Upload zu funktionieren. Doch das Modell verbringt Aufmerksamkeit damit, Absätze wieder zusammenzusetzen, die ein Konverter intakt geliefert hätte, und bei langen Dokumenten summiert sich die Verschwendung: Allein wiederholte Fußzeilen können Tausende Tokens reiner Wiederholung sein.",
          "Strukturierter Text verankert außerdem die Zitate des Modells. Wenn Sie das Modell bitten, die Klausel zu zitieren, auf die es eine Antwort stützt, geben Klauselnummerierung und Überschriftenebenen aus einer Markdown-Umwandlung stabile Anhaltspunkte; eine Wand aus neu umbrochenem PDF-Text bietet nichts, worauf man zeigen könnte.",
        ],
      },
      {
        h2: "Die versteckten Token-Kosten des PDF-Rauschens",
        body: [
          "Tokenizer rechnen nach Textstücken ab, und PDF-Rauschen besteht aus Stücken. Ein hart umbrochener Absatz kostet dieselben Zeichen, aber zusätzliche Zeilenumbrüche; eine vierzigmal wiederholte Fußzeile ist ein fester Kostenpunkt pro Seite, ob sie nun wichtig ist oder nicht; getrennte Zeilenumbrüche wie „conver- sion“ können in Stücke zerfallen, die weder dem Wort entsprechen noch Bedeutung tragen.",
          "Die Verschwendung ist nicht nur Volumen, sondern auch Position. Kontextfenster sind endlich, und Rauschen am Anfang schiebt Inhalt in Richtung des Kürzungspunkts. Dokumente, die als sauberes Markdown bequem passen würden, laufen als roher PDF-Dump manchmal über, und die Antwortqualität des Modells verschlechtert sich lange bevor etwas abgeschnitten wird.",
          "Nichts davon zeigt sich im Ton der Antwort – deshalb bleibt es unbemerkt. Es zeigt sich darin, wie viel des Dokuments das Modell tatsächlich verarbeitet hat, und auf der Rechnung, wenn Sie per API pro Token bezahlen.",
        ],
      },
      {
        h2: "Ein Absatz, eine Zeile: Warum Umbrüche wichtig sind",
        body: [
          "Traditionelle Textwerkzeuge brechen Ausgaben hart bei 72 oder 80 Spalten um, weil Terminals und Druckseiten so funktionierten. In einer Markdown-Datei, die für ein Modell bestimmt ist, ist jeder dieser Umbrüche eine potenzielle Chunk-Grenze in einer Retrieval-Pipeline, die an Zeilenumbrüchen oder Absatzlängen schneidet.",
          "Einzeilige Absätze machen das Chunking trivial: Ein Absatz ist eine Zeile, ein Splitter kann an Leerzeilen schneiden, und jeder Chunk enthält ganze Sätze. Bei hart umbrochenem Text muss dieselbe Pipeline zuerst den Umbruch rückgängig machen; tut sie es nicht, brechen Chunks mitten im Satz, und die Retrieval-Qualität sinkt auf schwer debuggbare Weise.",
          "Zeilenbasierte Diffs profitieren genauso. Wenn eine Vertragsrevision eine Klausel ändert, zeigt eine Datei mit einzeiligen Absätzen genau eine geänderte Zeile; eine umbrochene Datei kann den Rest des Absatzes neu umbrechen und die eigentliche Änderung in einem Dutzend Diff-Hunks vergraben.",
        ],
      },
      {
        h2: "Das kompakte Profil in der Praxis",
        body: [
          "Der Konverter dieser Website hat einen expliziten LLM-optimierten Schalter. Aktiviert bewirkt er zwei Dinge: Die PDF-Engine läuft in ihrem kompakten Extraktionsprofil, das schlichten, knappen Text gegenüber layouttreuer Ausführlichkeit bevorzugt, und der Markdown-Writer deaktiviert den harten Zeilenumbruch, sodass jeder Absatz eine Zeile ist.",
          "Das kompakte Profil ist ein anderer Kompromiss, kein strikt besserer. Layouttreue Modi reproduzieren mehr von der visuellen Struktur der Seite – das ist es, was ein menschlicher Leser will, der zum Bearbeiten konvertiert. Der kompakte Modus entfernt diese Dekoration bis auf Inhalt und Struktur – das ist es, was ein Token-Stream will.",
          "Der Schalter wirkt nur auf die Markdown-Ausgabe, und das ist Absicht: HTML-, RST- und LaTeX-Ziele werden von Renderern konsumiert, die ohnehin neu umbrechen. Ist Ihr Ziel ein Modell, bleiben Sie bei Markdown mit aktiviertem Schalter; ist es ein Mensch, ist die Standardeinstellung die bessere Lektüre.",
        ],
      },
      {
        h2: "Markdown in eine RAG-Pipeline einspeisen",
        body: [
          "Retrieval-Augmented Generation steht und fällt mit der Chunk-Qualität. Markdown gibt der Pipeline etwas, das PDF nie kann: strukturelle Grenzen, die zugleich semantische Grenzen sind. Überschriften markieren Themen, sodass ein Splitter pro Abschnitt chunken und den Überschriftenpfad als Metadaten anhängen kann; Tabellen kommen als intakte Pipe-Table-Blöcke an, die das Embedding als Einheiten überstehen.",
          "Das praktische Rezept ist absichtlich unspektakulär: Jedes PDF in Markdown mit einzeiligen Absätzen umwandeln, an Überschriften mit einer Größenobergrenze schneiden, den Überschriftenpfad bei jedem Chunk behalten und einbetten. Jeder Schritt ist ein Einzeiler gegen eine wohlgeformte Markdown-Datei – und eine fragile Heuristik gegen ein rohes PDF.",
          "Stapelkonvertierung ist hier wichtiger als im interaktiven Einsatz. Eine Wissensdatenbank umfasst Dutzende oder Hunderte Dokumente, und dieses Tool konvertiert sie seriell im Browser und paketiert die Ergebnisse zum Download – ohne Upload-Schritt dazwischen, was umso mehr zählt, wenn die Dokumente zu der Sorte gehören, die man nicht hochladen kann.",
        ],
      },
      {
        h2: "Warum die Umwandlung auf Ihrem Rechner stattfinden sollte",
        body: [
          "Die Dokumente, die Menschen an LLMs füttern, sind überproportional sensibel: Verträge, Vorstandsprotokolle, unveröffentlichte Forschung, Kundendateien. Wer sie einem Cloud-Konverter anvertraut, fügt dem Datenfluss eine Partei hinzu, deren Aufbewahrungsrichtlinie Sie nicht geschrieben haben – und die Bequemlichkeit von Drag-and-Drop verdeckt, dass dies ein Upload ist.",
          "Dieser Konverter führt die PDF-Parsing-Engine als WebAssembly in Ihrem Browser-Tab aus. Die Datei wird mit der Datei-API des Browsers gelesen, im Arbeitsspeicher verarbeitet und lokal wieder ausgeschrieben; es gibt überhaupt keine Serverkomponente im Umwandlungspfad. Sie können die Seite laden, die Netzwerkverbindung trennen – die Umwandlung funktioniert weiter.",
          "Diese Designentscheidung ist dieselbe, die das Tool speziell für den LLM-Workflow geeignet macht: Der ganze Sinn, ein Dokument für ein Modell vorzubereiten, ist oft, die Kontrolle darüber zu behalten, wer es sieht. Ein Konverter, der hochlädt, würde dieses Ziel einen Schritt früher untergraben.",
        ],
      },
      {
        h2: "Grenzen, die Sie kennen sollten",
        body: [
          "Gescannte PDFs haben keine Textebene, und kein Umwandlungsprofil ändert das. Ist die Quelle ein Scan, lassen Sie ihn zuerst durch OCR-Software laufen und konvertieren die OCR-Ausgabe; der Konverter kennzeichnet Seiten ohne extrahierbaren Text, statt still eine Hülle zurückzugeben.",
          "Komplexe Tabellen kommen vereinfacht an. GFM-Pipe-Tables können verbundene Zellen oder mehrstufige Kopfzeilen nicht ausdrücken, also sehen Modelle eine abgeflachte Version. Bei tabellenlastigen Quellen, in denen die Tabelle der Kern ist, prüfen Sie ein paar Zeilen gegen das Original, bevor Sie nachgelagerten Antworten vertrauen.",
          "Und der Schalter ist kein Qualitätsregler für die Extraktion selbst: Der kompakte Modus ändert, wie originalgetreu das Layout wiedergegeben wird, nicht, wie korrekt Text erkannt wird. Produziert eine Umwandlung verstümmelte Zeichen, liegt das Problem an der Kodierung der Quelle, nicht am Profil.",
        ],
      },
    ],
    cta: "PDF kostenlos konvertieren",
  },
  es: {
    linkTitle: "PDF para LLMs",
    metaTitle: "PDF a Markdown para LLMs: ChatGPT, Claude y pipelines RAG",
    metaDescription:
      "Por qué convertir PDFs a Markdown antes de dárselos a un LLM ahorra tokens, mejora el chunking y mantiene los contratos privados; y qué cambia el modo LLM.",
    h1: "PDF a Markdown para LLMs: preparar documentos para ChatGPT, Claude y RAG",
    intro: [
      "Pega un PDF en un modelo de chat y normalmente funciona, en el sentido de que el modelo responde. Por debajo, el ruido de maquetación del PDF —líneas partidas, encabezados y pies repetidos, rarezas en el orden de lectura— se convierte en tokens que el modelo tiene que atravesar antes de llegar al contenido.",
      "Convertir primero a Markdown elimina la mayor parte de ese ruido en el origen. Este artículo explica de dónde viene el ruido del PDF, cuánto cuesta en tokens, por qué los párrafos de una sola línea importan para el chunking y los diffs, y cómo el modo de salida optimizado para LLM de este sitio está hecho exactamente para este flujo de trabajo.",
    ],
    sections: [
      {
        h2: "Por qué los LLM se atragantan con los PDF en bruto",
        body: [
          "Cuando una herramienta de chat acepta un PDF directamente, algo tiene que convertirlo primero en texto, y ese algo suele ser un extractor rápido y genérico. Lo que sale conserva los artefactos de almacenamiento del PDF: saltos de línea a media frase, guiones de la justificación original, encabezados y pies de página repetidos en cada página y texto de columnas entrelazado en orden de almacenamiento.",
          "Los modelos son buenos mirando más allá de esto, y por eso la subida directa parece funcionar. Pero el modelo gasta atención reensamblando párrafos que un conversor habría entregado intactos, y en documentos largos el desperdicio se acumula: solo los pies de página repetidos pueden ser miles de tokens de pura repetición.",
          "El texto estructurado también ancla las citas del modelo. Cuando le pides al modelo que cite la cláusula en la que basó una respuesta, la numeración de cláusulas y los niveles de encabezado de una conversión a Markdown le dan puntos de referencia estables; un muro de texto PDF refluido no le da nada a lo que apuntar.",
        ],
      },
      {
        h2: "El coste oculto en tokens del ruido PDF",
        body: [
          "Los tokenizadores cobran por fragmentos de texto, y el ruido PDF está hecho de fragmentos. Un párrafo con salto duro cuesta los mismos caracteres pero más saltos de línea; un pie de página repetido cuarenta veces es un coste fijo por página, importe o no; los cortes con guion como «conver- sion» pueden dividirse en fragmentos que ni coinciden con la palabra ni aportan significado.",
          "El desperdicio no es solo volumen, es posición. Las ventanas de contexto son finitas, y el ruido al principio empuja el contenido hacia el punto de truncado. Documentos que cabrían cómodamente como Markdown limpio a veces se desbordan como volcados PDF en bruto, y la calidad de la respuesta del modelo se degrada mucho antes de que se corte nada.",
          "Nada de esto se nota en el tono de la respuesta, por eso pasa desapercibido. Se nota en cuánto del documento procesó realmente el modelo, y en la factura si pagas por token a través de una API.",
        ],
      },
      {
        h2: "Un párrafo, una línea: por qué importan los saltos",
        body: [
          "Las herramientas de texto tradicionales parten la salida a 72 u 80 columnas porque así funcionaban los terminales y las páginas impresas. En un archivo Markdown destinado a un modelo, cada uno de esos cortes es un posible límite de chunk en una pipeline de recuperación que divide por saltos de línea o longitudes de párrafo.",
          "Los párrafos de una sola línea hacen el chunking trivial: un párrafo es una línea, un divisor puede cortar en las líneas en blanco y cada chunk contiene frases completas. Con texto partido, la misma pipeline debe primero deshacer los saltos, y si no lo hace, los chunks se rompen a media frase y la calidad de la recuperación cae de formas difíciles de depurar.",
          "Los diffs por líneas obtienen el mismo beneficio. Cuando una revisión de contrato cambia una cláusula, un archivo de párrafos de una línea muestra exactamente una línea modificada; un archivo partido puede refluir el resto del párrafo y enterrar el cambio real en una docena de bloques de diff.",
        ],
      },
      {
        h2: "El perfil compacto en la práctica",
        body: [
          "El conversor de este sitio tiene un interruptor explícito de optimización para LLM. Activado, hace dos cosas: el motor PDF se ejecuta en su perfil de extracción compacto, que prefiere texto plano y ajustado a la verbosidad fiel al diseño, y el escritor de Markdown desactiva el salto de línea duro para que cada párrafo sea una línea.",
          "El perfil compacto es un equilibrio distinto, no estrictamente mejor. Los modos fieles al diseño reproducen más de la estructura visual de la página, que es lo que quiere un lector humano que convierte para editar. El modo compacto elimina esa decoración hasta dejar contenido y estructura, que es lo que quiere un flujo de tokens.",
          "El interruptor solo afecta a la salida Markdown, y es deliberado: los destinos HTML, RST y LaTeX los consumen renderizadores que de todos modos vuelven a partir las líneas. Si tu destino es un modelo, quédate en Markdown con el interruptor activado; si es un humano, el valor por defecto se lee mejor.",
        ],
      },
      {
        h2: "Alimentar Markdown a una pipeline RAG",
        body: [
          "La generación aumentada por recuperación vive o muere según la calidad de los chunks. Markdown da a la pipeline algo que el PDF nunca podrá: límites estructurales que también son límites semánticos. Los encabezados marcan temas, así que un divisor puede crear chunks por sección y adjuntar el rastro de encabezados como metadatos; las tablas llegan como bloques de tabla de tuberías intactos que sobreviven al embedding como unidades.",
          "La receta práctica es aburrida a propósito: convierte cada PDF a Markdown de párrafos de una línea, divide por encabezados con un techo de tamaño, conserva la ruta de encabezados con cada chunk y genera los embeddings. Cada paso es una línea contra un archivo Markdown bien formado, y una heurística frágil contra un PDF en bruto.",
          "La conversión por lotes importa aquí más que en el uso interactivo. Una base de conocimiento son decenas o cientos de documentos, y esta herramienta los convierte en serie en el navegador y empaqueta los resultados para descargar, sin paso de subida en medio —lo que importa más cuando los documentos son de los que no puedes subir.",
        ],
      },
      {
        h2: "Por qué la conversión debe ocurrir en tu máquina",
        body: [
          "Los documentos que la gente alimenta a los LLM son desproporcionadamente sensibles: contratos, actas de consejo, investigación inédita, archivos de clientes. Entregarlos a un conversor en la nube añade al flujo de datos un tercero cuya política de retención no escribiste tú, y la comodidad de arrastrar y soltar oculta que esto es una subida.",
          "Este conversor ejecuta el motor de análisis de PDF como WebAssembly en la pestaña de tu navegador. El archivo se lee con la API de archivos del navegador, se procesa en memoria y se escribe de nuevo localmente; no hay ningún componente de servidor en la ruta de conversión. Puedes cargar la página, desconectarte de la red y la conversión sigue funcionando.",
          "Esa decisión de diseño es la misma que hace que la herramienta sea adecuada específicamente para el flujo de trabajo LLM: el propósito de preparar un documento para un modelo suele ser mantener el control de quién lo ve. Un conversor que sube archivos socavaría ese objetivo un paso antes.",
        ],
      },
      {
        h2: "Límites a tener en cuenta",
        body: [
          "Los PDF escaneados no tienen capa de texto, y ningún perfil de conversión cambia eso. Si la fuente es un escaneo, pásalo primero por un software OCR y convierte la salida del OCR; el conversor marca las páginas sin texto extraíble en lugar de devolver silenciosamente una carcasa.",
          "Las tablas complejas llegan simplificadas. Las tablas de tuberías GFM no pueden expresar celdas combinadas ni encabezados de varios niveles, así que los modelos ven una versión aplanada. En fuentes cargadas de tablas donde la tabla es lo importante, verifica algunas filas contra el original antes de fiarte de las respuestas posteriores.",
          "Y el interruptor no es un dial de calidad para la extracción en sí: el modo compacto cambia la fidelidad con la que se reproduce el diseño, no la corrección con la que se reconoce el texto. Si una conversión produce caracteres ilegibles, el problema está en la codificación de la fuente, no en el perfil.",
        ],
      },
    ],
    cta: "Convertir PDF gratis",
  },
  ja: {
    linkTitle: "LLM に PDF を渡す",
    metaTitle: "PDF を Markdown に変換して LLM に渡す: ChatGPT・Claude・RAG",
    metaDescription:
      "この記事では、なぜ LLM に PDF を渡す前に Markdown に変換しておくと token を節約でき、チャンク分割もきれいになり、契約書などの文書を非公開に保てるのか、そして LLM 最適化出力モードが実際に何を変えるのかを解説します。",
    h1: "LLM 向け PDF to Markdown: ChatGPT・Claude・RAG に文書を渡す前の準備",
    intro: [
      "PDF をチャットモデルに貼り付けると、モデルが回答するという意味ではたいてい「動きます」。しかしその裏では、PDF のレイアウトノイズ——折り返された行、繰り返されるヘッダーとフッター、読み順の癖——が token となり、モデルは本文にたどり着く前にそれを見通さなければなりません。",
      "先に Markdown に変換すれば、そのノイズの大半を発生源で取り除けます。この記事では、PDF のノイズがどこから来るのか、token でどれほどのコストになるのか、なぜ 1 行 1 段落がチャンク分割と diff に重要なのか、そしてこのサイトの LLM 最適化出力モードがまさにこのワークフローのために作られていることを説明します。",
    ],
    sections: [
      {
        h2: "なぜ LLM は生の PDF に弱いのか",
        body: [
          "チャットツールが PDF を直接受け付ける場合、まず何かがそれをテキストに変換する必要があり、その「何か」はたいてい手早い汎用の抽出器です。出力には PDF の保存上の痕跡が残ります: 文の途中での改行、両端揃え由来のハイフネーション、毎ページ繰り返されるヘッダーとフッター、保存順に入り交じる段組みテキスト。",
          "モデルはこれを見逃すのが得意なので、直接アップロードは一見うまくいきます。しかしモデルは、コンバーターがそのまま届けられたはずの段落を注意を割いて組み立て直しており、長い文書ではこの無駄が積み重なります。繰り返されるフッターだけでも、純粋な重複として数千 token になることがあります。",
          "構造化テキストは、モデルの引用の拠り所にもなります。回答の根拠となった条項を引用するようモデルに求めるとき、Markdown 変換による条項番号と見出しレベルは安定した目印を与えてくれます。リフローされた PDF テキストの壁には、指し示すものが何もありません。",
        ],
      },
      {
        h2: "PDF ノイズの隠れた token コスト",
        body: [
          "トークナイザーはテキストの断片ごとに課金し、PDF ノイズは断片の塊です。ハードラップされた段落は文字数は同じでも改行が余計にかかり、40 回繰り返されるフッターは重要かどうかにかかわらず 1 ページごとの固定費です。「conver- sion」のようなハイフンで切れた行は、単語にも一致せず意味も持たない断片に分割されることがあります。",
          "無駄は量だけではなく、位置でもあります。コンテキストウィンドウは有限で、先頭のノイズは本文を打ち切り点へと押しやります。きれいな Markdown なら十分に収まる文書が、生の PDF ダンプでは溢れてしまうことがあり、実際に何かが切り捨てられるずっと前から回答品質は低下し始めています。",
          "こうしたことは回答の口調には表れないため、誰も気づきません。表れるのは、モデルが実際に文書のどれだけに向き合ったかという部分と、API で token 課金しているなら請求書の中です。",
        ],
      },
      {
        h2: "1 段落 1 行: なぜ折り返しが問題になるのか",
        body: [
          "従来のテキストツールは、端末や印刷ページがそう動いていたため、72 桁や 80 桁で出力をハードラップします。モデルに渡す Markdown ファイルでは、そうした折り返しの一つひとつが、改行や段落長で分割する検索パイプラインの潜在的なチャンク境界になります。",
          "1 行の段落はチャンク分割を自明にします。段落がそのまま 1 行であり、スプリッターは空行で切れ、すべてのチャンクに完全な文が入ります。ハードラップされたテキストでは、同じパイプラインがまず折り返しを元に戻す必要があり、それをしなければチャンクは文の途中で切れ、検索品質はデバッグしにくい形で低下します。",
          "行ベースの diff も同じ恩恵を受けます。契約書の改訂で 1 つの条項が変わったとき、1 行 1 段落のファイルは変更行をちょうど 1 行だけ示します。折り返されたファイルでは段落の残りがリフローし、本当の変更が十数個の diff ハンクに埋もれてしまいます。",
        ],
      },
      {
        h2: "コンパクトプロファイルの実際",
        body: [
          "このサイトのコンバーターには、明示的な LLM 最適化トグルがあります。有効にすると 2 つのことが起きます。PDF エンジンがコンパクト抽出プロファイルで動作し、レイアウト忠実な冗長さよりも素直で引き締まったテキストを優先すること。そして Markdown ライターがハードラップを無効にし、すべての段落を 1 行にすることです。",
          "コンパクトプロファイルは別のトレードオフであり、全面的に優れているわけではありません。レイアウト忠実モードはページの視覚構造をより多く再現します。これは編集のために変換する人間の読者が望むものです。コンパクトモードはその装飾を削ぎ落として内容と構造だけにします。これは token ストリームが望むものです。",
          "このトグルが影響するのは Markdown 出力だけで、それは意図的です。HTML・RST・LaTeX の出力先は、どのみち再折り返しを行うレンダラーが消費します。出力先がモデルならトグルをオンにした Markdown のままに、人間ならデフォルトのほうが読みやすいでしょう。",
        ],
      },
      {
        h2: "Markdown を RAG パイプラインに流し込む",
        body: [
          "検索拡張生成(RAG)はチャンク品質で成否が決まります。Markdown はパイプラインに、PDF には決してできないものを与えます。構造的な境界がそのまま意味的な境界であることです。見出しはトピックを示すので、スプリッターはセクションごとにチャンクを切り、見出しの経路をメタデータとして付けられます。表は完全なパイプテーブルブロックとして到着し、一つの単位として embedding を通り抜けます。",
          "実用的なレシピはあえて退屈なものです。各 PDF を 1 行 1 段落の Markdown に変換し、サイズ上限を設けて見出しで分割し、各チャンクに見出しパスを保持させて、embedding する。整形された Markdown ファイルに対しては、どのステップも一行で書けます。生の PDF に対しては、どれも脆弱なヒューリスティックになります。",
          "バッチ変換は、対話的な利用よりもここでこそ重要です。ナレッジベースは数十から数百の文書であり、このツールはブラウザ内で直列に変換して結果をダウンロード用にまとめます。途中にアップロードの段階がありません。文書がアップロードできない種類のものであるほど、この点の重みが増します。",
        ],
      },
      {
        h2: "なぜ変換は自分のマシンで行うべきか",
        body: [
          "人々が LLM に渡す文書は、契約書、取締役会の議事録、未公開の研究、顧客ファイルと、不釣り合いなほど機密性が高いものです。それらをクラウドコンバーターに渡すことは、保持ポリシーを自分で書いていない第三者をデータフローに加えることであり、ドラッグ&ドロップの手軽さは、これがアップロードである事実を覆い隠します。",
          "このコンバーターは、PDF 解析エンジンを WebAssembly としてブラウザのタブ内で実行します。ファイルはブラウザのファイル API で読み込まれ、メモリ内で処理され、ローカルに書き出されます。変換経路にサーバーコンポーネントは一切ありません。ページを読み込んでからネットワークを切断しても、変換は動き続けます。",
          "この設計上の選択は、このツールが LLM ワークフローに特に適している理由と同じものです。モデルのために文書を準備する目的は、往々にして誰がそれを見るかを自分で管理することだからです。アップロードするコンバーターは、その一歩手前で目的を裏切ることになります。",
        ],
      },
      {
        h2: "留意すべき限界",
        body: [
          "スキャン PDF にはテキストレイヤーがなく、どんな変換プロファイルもそれを変えられません。元がスキャンなら、まず OCR ソフトウェアに通し、その OCR 出力を変換してください。このコンバーターは、抽出可能なテキストのないページを、黙って空っぽの結果を返すのではなく、明示的にフラグを立てます。",
          "複雑な表は簡略化されて到着します。GFM のパイプテーブルはセルの結合や多段ヘッダーを表現できないため、モデルが見るのは平坦化された版です。表こそが本体という表中心の資料では、下流の回答を信用する前に、何行かを原本と照合してください。",
          "そして、このトグルは抽出そのものの品質ダイヤルではありません。コンパクトモードが変えるのはレイアウトの再現度であり、文字認識の正しさではありません。変換結果が文字化けした場合、問題はプロファイルではなく元ファイルのエンコーディングにあります。",
        ],
      },
    ],
    cta: "PDF を無料で変換",
  },
  fr: {
    linkTitle: "PDF pour les LLM",
    metaTitle: "PDF en Markdown pour LLM : ChatGPT, Claude et RAG",
    metaDescription:
      "Pourquoi convertir vos PDF en Markdown avant de les envoyer à un LLM économise des tokens et protège vos contrats, et ce que change le mode optimisé LLM.",
    h1: "PDF en Markdown pour les LLM : préparer des documents pour ChatGPT, Claude et RAG",
    intro: [
      "Collez un PDF dans un modèle de chat et, en général, ça marche, au sens où le modèle répond. En dessous, le bruit de mise en page du PDF — lignes coupées, en-têtes et pieds de page répétés, caprices d'ordre de lecture — devient des tokens que le modèle doit traverser avant d'atteindre le contenu.",
      "Convertir d'abord en Markdown supprime la majeure partie de ce bruit à la source. Cet article explique d'où vient le bruit des PDF, ce qu'il coûte en tokens, pourquoi les paragraphes sur une seule ligne comptent pour le découpage et les diffs, et comment le mode de sortie optimisé pour les LLM de ce site est conçu exactement pour ce flux de travail.",
    ],
    sections: [
      {
        h2: "Pourquoi les LLM s'étouffent sur les PDF bruts",
        body: [
          "Quand un outil de chat accepte directement un PDF, quelque chose doit d'abord le transformer en texte, et ce quelque chose est généralement un extracteur rapide et générique. Ce qui en sort conserve les artefacts de stockage du PDF : sauts de ligne au milieu des phrases, césures issues de la justification d'origine, en-têtes et pieds de page répétés sur chaque page, et texte en colonnes entrelacé dans l'ordre de stockage.",
          "Les modèles savent voir au-delà, c'est pourquoi l'envoi direct semble fonctionner. Mais le modèle dépense de l'attention à reconstituer des paragraphes qu'un convertisseur aurait livrés intacts, et sur les longs documents le gaspillage s'accumule : les seuls pieds de page répétés peuvent représenter des milliers de tokens de pure répétition.",
          "Le texte structuré ancre aussi les citations du modèle. Quand vous demandez au modèle de citer la clause sur laquelle il a fondé une réponse, la numérotation des clauses et les niveaux de titres issus d'une conversion Markdown lui donnent des repères stables ; un mur de texte PDF reformaté ne lui donne rien à pointer.",
        ],
      },
      {
        h2: "Le coût caché en tokens du bruit PDF",
        body: [
          "Les tokeniseurs facturent par morceaux de texte, et le bruit PDF est fait de morceaux. Un paragraphe à retour forcé coûte les mêmes caractères mais des sauts de ligne en plus ; un pied de page répété quarante fois est un coût fixe par page, qu'il soit utile ou non ; les césures comme « conver- sion » peuvent se scinder en morceaux qui ne correspondent ni au mot ni à un sens.",
          "Le gaspillage n'est pas qu'une question de volume, c'est aussi une question de position. Les fenêtres de contexte sont finies, et le bruit placé au début pousse le contenu vers le point de troncature. Des documents qui tiendraient largement en Markdown propre débordent parfois en dump PDF brut, et la qualité des réponses du modèle se dégrade bien avant que quoi que ce soit soit coupé.",
          "Rien de tout cela ne transparaît dans le ton de la réponse, c'est pourquoi cela passe inaperçu. Cela se voit dans la part du document que le modèle a réellement exploitée, et sur la facture si vous payez par token via une API.",
        ],
      },
      {
        h2: "Un paragraphe, une ligne : pourquoi les retours comptent",
        body: [
          "Les outils de texte traditionnels coupent la sortie à 72 ou 80 colonnes parce que les terminaux et les pages imprimées fonctionnaient ainsi. Dans un fichier Markdown destiné à un modèle, chacune de ces coupures est une frontière de chunk potentielle dans un pipeline de récupération qui découpe sur les sauts de ligne ou la longueur des paragraphes.",
          "Les paragraphes d'une seule ligne rendent le découpage trivial : un paragraphe est une ligne, un découpeur peut trancher sur les lignes vides, et chaque chunk contient des phrases entières. Avec du texte à retour forcé, le même pipeline doit d'abord défaire les coupures ; s'il ne le fait pas, les chunks cassent au milieu des phrases et la qualité de la récupération chute de façons difficiles à déboguer.",
          "Les diffs ligne par ligne en tirent le même bénéfice. Quand une révision de contrat modifie une clause, un fichier à paragraphes d'une ligne montre exactement une ligne changée ; un fichier coupé peut reformater le reste du paragraphe et noyer le vrai changement dans une douzaine de blocs de diff.",
        ],
      },
      {
        h2: "Le profil compact en pratique",
        body: [
          "Le convertisseur de ce site possède un interrupteur explicite d'optimisation pour les LLM. Activé, il fait deux choses : le moteur PDF tourne dans son profil d'extraction compact, qui préfère un texte simple et resserré à une verbosité fidèle à la mise en page, et le rédacteur Markdown désactive le retour forcé pour que chaque paragraphe tienne sur une ligne.",
          "Le profil compact est un compromis différent, pas strictement meilleur. Les modes fidèles à la mise en page reproduisent davantage la structure visuelle de la page, ce que veut un lecteur humain qui convertit pour éditer. Le mode compact enlève cette décoration pour ne garder que contenu et structure, ce que veut un flux de tokens.",
          "L'interrupteur n'affecte que la sortie Markdown, et c'est délibéré : les destinations HTML, RST et LaTeX sont consommées par des moteurs de rendu qui recoupent de toute façon. Si votre destination est un modèle, restez en Markdown avec l'interrupteur activé ; si c'est un humain, le réglage par défaut est la meilleure lecture.",
        ],
      },
      {
        h2: "Injecter du Markdown dans un pipeline RAG",
        body: [
          "La génération augmentée par récupération vit ou meurt de la qualité des chunks. Markdown donne au pipeline ce que le PDF ne pourra jamais : des frontières structurelles qui sont aussi des frontières sémantiques. Les titres marquent les sujets, donc un découpeur peut chunker par section et attacher le fil des titres comme métadonnées ; les tableaux arrivent en blocs de tableaux à barres verticales intacts qui traversent l'embedding comme des unités.",
          "La recette pratique est volontairement ennuyeuse : convertissez chaque PDF en Markdown à paragraphes d'une ligne, découpez sur les titres avec un plafond de taille, gardez le chemin des titres avec chaque chunk, puis lancez l'embedding. Chaque étape tient en une ligne contre un fichier Markdown bien formé, et relève de l'heuristique fragile contre un PDF brut.",
          "La conversion par lots compte ici plus qu'en usage interactif. Une base de connaissances, ce sont des dizaines ou des centaines de documents, et cet outil les convertit en série dans le navigateur puis empaquette les résultats à télécharger, sans étape d'envoi au milieu — ce qui compte d'autant plus quand les documents sont du genre que vous ne pouvez pas envoyer.",
        ],
      },
      {
        h2: "Pourquoi la conversion doit se faire sur votre machine",
        body: [
          "Les documents que les gens donnent aux LLM sont disproportionnellement sensibles : contrats, comptes rendus de conseil, recherches inédites, dossiers clients. Les confier à un convertisseur cloud ajoute au flux de données un tiers dont vous n'avez pas écrit la politique de conservation, et la commodité du glisser-déposer masque qu'il s'agit d'un envoi.",
          "Ce convertisseur exécute le moteur d'analyse PDF en WebAssembly dans l'onglet de votre navigateur. Le fichier est lu avec l'API de fichiers du navigateur, traité en mémoire et réécrit localement ; il n'y a aucun composant serveur dans le chemin de conversion. Vous pouvez charger la page, couper le réseau, et la conversion continue de fonctionner.",
          "Ce choix de conception est le même qui rend l'outil adapté spécifiquement au flux de travail LLM : le but même de préparer un document pour un modèle est souvent de garder la maîtrise de qui le voit. Un convertisseur qui enverrait les fichiers saperait cet objectif un pas plus tôt.",
        ],
      },
      {
        h2: "Les limites à garder en tête",
        body: [
          "Les PDF scannés n'ont pas de couche texte, et aucun profil de conversion n'y changera rien. Si la source est un scan, passez-la d'abord dans un logiciel OCR et convertissez la sortie de l'OCR ; le convertisseur signale les pages sans texte extractible au lieu de renvoyer silencieusement une coquille vide.",
          "Les tableaux complexes arrivent simplifiés. Les tableaux à barres verticales GFM ne savent pas exprimer les cellules fusionnées ni les en-têtes multiniveaux, donc les modèles voient une version aplatie. Pour les sources très tabulaires où le tableau est l'essentiel, vérifiez quelques lignes contre l'original avant de faire confiance aux réponses en aval.",
          "Et l'interrupteur n'est pas un curseur de qualité pour l'extraction elle-même : le mode compact change la fidélité de restitution de la mise en page, pas l'exactitude de la reconnaissance du texte. Si une conversion produit des caractères illisibles, le problème vient de l'encodage de la source, pas du profil.",
        ],
      },
    ],
    cta: "Convertir un PDF gratuitement",
  },
};
