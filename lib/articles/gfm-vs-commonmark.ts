// Localized editorial content; keep original publication date and stable slug.
export const article = {
  "slug": "gfm-vs-commonmark",
  "datePublished": "2026-10-10",
  "en": {
    "linkTitle": "GFM vs CommonMark",
    "metaTitle": "GFM vs CommonMark: tables, task lists and conversion examples",
    "metaDescription": "What CommonMark specifies, what GitHub Flavored Markdown adds, and how the choice changes tables, strikethrough, and line breaks in converted documents.",
    "h1": "GFM vs CommonMark: tables, task lists and conversion examples",
    "intro": [
      "Pick the wrong Markdown dialect for your destination and the conversion technically succeeds while the result quietly misrenders: tables turn into literal text, strikethrough shows its tildes, checkbox lists lose their boxes. The fix costs nothing, but only if you choose before converting.",
      "This guide explains what CommonMark actually specifies, what GitHub Flavored Markdown adds on top, which platforms speak which flavor, and how the choice plays out in practice when a converter sits between your Word drafts and their final published destination."
    ],
    "sections": [
      {
        "h2": "CommonMark: one spec for core Markdown",
        "body": [
          "Classic Markdown was a Perl script with a prose description, and by the 2010s dozens of implementations disagreed about basic cases: does a list continue after an indented paragraph, what counts as emphasis across line breaks, when is a number followed by a dot a list. The same file rendered differently almost everywhere.",
          "CommonMark answered with a formal specification: an unambiguous grammar for Markdown's core syntax, hundreds of test examples with one correct rendering each, and reference implementations to check against. John MacFarlane, who also writes pandoc, was among its authors, and it took hold fast.",
          "Today CommonMark is the base layer that nearly everything builds on. It deliberately does not include tables or strikethrough; it defines only the foundation those features sit on, which is exactly why a second layer of extensions was needed at all."
        ]
      },
      {
        "h2": "What GFM adds on top",
        "body": [
          "GitHub Flavored Markdown, specified publicly in 2017, is a strict superset of CommonMark. Its additions are five: tables written with pipes, strikethrough with double tildes, task list items with checkboxes, automatic linking of bare URLs, and a filter that blocks certain raw HTML tags from executing.",
          "Each addition targets something developers were already writing. Pipe tables cover dependency matrices and test matrices; task lists turn a README into a checklist; autolinks spare people from wrapping every URL in angle brackets. The HTML filter is a security measure, stripping the tags that make embedded HTML dangerous on a site where anyone can edit.",
          "GitHub renders Markdown through cmark-gfm, a fork of the CommonMark reference implementation with these extensions wired in. GitLab and Gitea follow the same overall shape, which is why GFM behaves consistently across the major code forges rather than shifting from site to site."
        ]
      },
      {
        "h2": "Where each flavor lives",
        "body": [
          "GFM is at home on GitHub, obviously, and on the static site tools that default to it: Hugo renders through an engine configured for GFM from the start, and MkDocs enables tables out of the box. Obsidian accepts all three signature constructs, pipe tables, strikethrough, and task lists, and adds its own dialect features on top.",
          "Strict CommonMark parsers live in libraries and blog engines that deliberately favor a small, predictable core. Pandoc's own default Markdown is a third flavor altogether, a large superset with grid tables, citation syntax, and other extensions that GitHub will not render.",
          "None of this makes one flavor better than the other. The question is never which dialect wins in the abstract, but which dialect your destination actually renders, and whether the file you are about to produce stays inside that boundary."
        ]
      },
      {
        "h2": "Choose the syntax for your actual destination",
        "body": [
          "Open the same Markdown in your destination, not just our preview: |Item|Qty| followed by |---|---| and |Paper|3| is a three-line GFM table, while strict CommonMark may render it as plain text. A task item written - [ ] Review also needs a task-list extension. If you cannot control the renderer, keep the data as a simple list or export HTML. Compare the actual syntax against github.github.com/gfm and commonmark.org."
        ]
      },
      {
        "h2": "Why converters care about the difference",
        "body": [
          "A converter does not just translate syntax, it chooses a dialect to emit. Tables are where the choice is most visible. If the target is GitHub and the output dialect supports pipe tables, a simple table arrives as a table. If the dialect does not, the same table can fall back to a syntax the destination ignores, and readers see rows of plain text with vertical bars in them.",
          "Strikethrough and task list checkboxes fail the same way, only smaller: tildes left visible in the text, checkbox brackets that render literally. The document is not corrupted in any real sense, it is merely speaking a language the reader's renderer does not know.",
          "This is also why the source format matters less than people expect. Pandoc parses the input, whether docx or CSV, into an abstract document model, and the dialect decision happens when writing the output. One reader, many writers, and the writer is what you control."
        ]
      },
      {
        "h2": "Choosing by destination",
        "body": [
          "For anything that lands on a code forge or in a vault, choose GFM: GitHub pull requests, GitLab wikis, Obsidian notes, and Hugo sites all render its constructs. For a blog engine or library that advertises strict CommonMark, choose plain CommonMark and expect tables to need an HTML or extension fallback.",
          "When you do not know the destination, GFM is the safer default. Its four visible additions are the most widely supported extensions in the Markdown world, and platforms that skip one of them usually degrade gracefully rather than showing raw syntax.",
          "The one mistake worth avoiding is assuming a superset is always safe. A file written in pandoc Markdown with grid tables or citation syntax looks fine in pandoc and breaks on GitHub. Emitting the target's dialect beats emitting a richer one the target cannot parse."
        ]
      },
      {
        "h2": "What the GFM switch changes in conversion",
        "body": [
          "The converter on this site exposes the choice as a single switch. With GFM enabled, Markdown output uses pipe tables, keeps strikethrough and task list syntax intact, and avoids constructs GitHub does not render, such as raw HTML image tags or width attributes attached to links.",
          "Without it, output follows pandoc's own Markdown flavor: still perfectly valid, still readable, but complex tables can come out in dialects that GitHub ignores, and features beyond CommonMark's core are not guaranteed to land in their familiar GFM forms on the other side.",
          "The switch also has one quiet interaction worth knowing: for CSV and TSV input, the result is a table document, and GFM mode is what keeps that table in the pipe syntax GitHub actually renders rather than a variant it ignores."
        ]
      },
      {
        "h2": "The line break edge case",
        "body": [
          "Line breaks are the difference that survives every other choice. In CommonMark, a single newline inside a paragraph is a soft break, rendered as a space, and you need two trailing spaces or a backslash for a hard break. GFM keeps that rule for files.",
          "Reality is messier: GitHub comments and issue bodies treat single newlines as visible breaks, and Obsidian does the same by default unless you enable strict line breaks in settings. So a paragraph wrapped mid-sentence renders one way on GitHub and another way in the README beside it.",
          "The practical rule: write paragraphs as single long lines when the output is CommonMark or GFM, and only rely on newline-as-break where the platform has told you it works that way. Everything else about dialect choice is fixable after the fact; line breaks are the one that hides in plain sight."
        ]
      }
    ],
    "cta": "Try it in your browser"
  },
  "zh": {
    "linkTitle": "GFM 与 CommonMark 对比",
    "metaTitle": "GFM 与 CommonMark：表格、任务列表和实际转换",
    "metaDescription": "CommonMark 规范了什么、GFM 增加了什么、各自主场在哪，以及这个选择如何影响转换结果里的表格、删除线和换行。如果你要把文档发布到 GitHub、Obsidian 或静态站点，这篇对比能帮你判断该用哪种语法，以及转换后哪些元素可能失效，文中附有具体示例。",
    "h1": "GFM 与 CommonMark：表格、任务列表和实际转换",
    "intro": [
      "给目标平台选错 Markdown 方言，转换在技术上成功了，结果却悄悄渲染错位：表格变成一串竖线文本，删除线露出波浪号，任务列表丢了复选框。修复不花钱，前提是转换前就选对。",
      "本指南讲清楚 CommonMark 到底规范了什么、GFM 在它之上又加了什么、各平台各自说的是哪种方言，以及这个选择在转换器把文档写成最终文件的那一刻如何落地生效。"
    ],
    "sections": [
      {
        "h2": "CommonMark：核心语法的一份规范",
        "body": [
          "经典 Markdown 是一个 Perl 脚本加一段散文描述，到 2010 年代已有几十个实现各执一词：缩进段落之后列表要不要延续、跨行算不算强调、数字加点什么时候是列表。同一个文件处处渲染得不一样。",
          "CommonMark 用一份正式规范作答：给核心语法无歧义的文法、数百个各有一个正确结果的测试样例、可供比对的参考实现。pandoc 作者 John MacFarlane 也在其中，这套规范很快站稳了脚跟。",
          "如今 CommonMark 是几乎所有实现共同立足的基座。它刻意不包含表格和删除线语法，它定义的只是这些特性立足其上的地基，而这恰恰是第二层方言得以存在的全部理由所在。"
        ]
      },
      {
        "h2": "GFM 在上面加了什么",
        "body": [
          "GitHub Flavored Markdown 于 2017 年公开规范，是 CommonMark 的一个严格超集。新增了五件事：用竖线写的表格、双波浪号删除线、带复选框的任务列表、裸 URL 自动成链，以及拦截特定原生 HTML 标签的过滤器。",
          "每一条都瞄准开发者本来就在写的东西。管道表格覆盖依赖矩阵和测试矩阵；任务列表把 README 变成清单；自动链接让人不必给每个 URL 套尖括号。HTML 过滤是安全措施，在人人可编辑的站点上剥掉让内嵌 HTML 危险的标签。",
          "GitHub 用 cmark-gfm 渲染 Markdown，它是 CommonMark 参考实现的一个分支，把这些扩展直接接了进去。GitLab 和 Gitea 走的是同样的路线，所以 GFM 在各大代码托管平台上的表现基本一致，不会随站点漂移。"
        ]
      },
      {
        "h2": "各自的方言主场",
        "body": [
          "GFM 的主场显然在 GitHub，以及默认采用它的静态站点工具：Hugo 出厂就配置成 GFM 渲染，MkDocs 默认开启表格。Obsidian 对管道表格、删除线、任务列表照单全收，还加上自己的方言特性。",
          "严格的 CommonMark 解析器住在库和博客引擎里，偏爱的是小而可预测的核心。pandoc 自己的默认 Markdown 是第三种方言，更大的超集，带网格表格、引用语法等扩展，GitHub 不会渲染这些。",
          "这不说明哪种方言更好。问题从来不是哪种方言抽象意义上赢了，而是你的目的地实际渲染哪种方言，以及你即将产出的文件是否守在那个边界之内。"
        ]
      },
      {
        "h2": "先在目标平台预览一次",
        "body": [
          "三行 |Item|Qty|、|---|---|、|Paper|3| 在支持 GFM 的渲染器里是表格，严格 CommonMark 中可能显示为普通文字。- [ ] Review 同样需要任务列表扩展。如果无法确定目标平台支持什么，改用普通列表或导出 HTML。规范见 github.github.com/gfm 和 commonmark.org。"
        ]
      },
      {
        "h2": "转换器为什么在意这个差别",
        "body": [
          "转换器不只在翻译语法，还在选择产出哪种方言。表格是选择最可见的地方。目标是 GitHub 且输出方言支持管道表格时，简单表格落地还是表格；方言不支持时，同一张表会退回目的地不认识的语法，读者看到的是一排排带竖线的纯文本。",
          "删除线和任务列表复选框以同样方式失败，只是动静更小：波浪号原样露出，复选框括号被字面渲染。文档没有坏，只是它说的语言读者的渲染器听不懂。",
          "这也是为什么源格式没有想象中那么重要。pandoc 无论读 docx 还是 CSV，都先解析成抽象文档模型，方言决策发生在写出输出那一刻。一个 reader，多个 writer，而你真正控制的是 writer。"
        ]
      },
      {
        "h2": "按目的地来选",
        "body": [
          "凡是落在代码托管平台或笔记库里的东西，选 GFM：GitHub 的 PR、GitLab wiki、Obsidian 笔记、Hugo 站点都能渲染它的结构。当目标是严格的 CommonMark 引擎或博客库时，选纯 CommonMark，并接受表格退回 HTML 或扩展方案。",
          "不确定目的地时，GFM 是更稳妥的默认选择。它的四个可见扩展是整个 Markdown 世界里支持面最广的，跳过某项的平台通常也能优雅降级，而不会裸露原始语法。",
          "唯一值得主动避开的错误是假设超集永远安全。用 pandoc Markdown 的网格表格或引用语法写出的文件，在 pandoc 里完美无缺，到 GitHub 上就坏了。产出目标平台自己的方言，永远好过产出它解析不了的大超集。"
        ]
      },
      {
        "h2": "转换时 GFM 开关改了什么",
        "body": [
          "本站转换器把选择做成一个开关。开启 GFM 后，Markdown 输出用管道表格，删除线和任务列表语法原样保留，同时避开 GitHub 不渲染的构造，如 HTML 图片标签和链接宽度属性。",
          "不开则走 pandoc 自己的 Markdown 风味：输出依然完全有效、也依然可读，但复杂表格很可能落进 GitHub 所忽略的方言里，CommonMark 核心之外的功能也不保证以大家熟悉的 GFM 形态落地。",
          "这个开关还有一处安静的联动值得知道：CSV 和 TSV 输入的产物本身就是一张表格文档，是 GFM 模式让这张表保持 GitHub 真正渲染的管道语法，而不是它会忽略的变体。"
        ]
      },
      {
        "h2": "换行这个边缘情况",
        "body": [
          "换行是躲不开的另一个差别。CommonMark 里，段落内的单个换行是软换行，会被渲染成空格，想要硬换行需要行尾两个空格或一个反斜杠。GFM 对文件保持同样规则。",
          "现实更混乱：GitHub 的评论和 issue 正文把单个换行当可见换行渲染，Obsidian 默认也一样，除非在设置里开启严格换行。于是同一段在句中断行的文字，在 GitHub 页面和旁边的 README 里是两种样子。",
          "实用规则：输出是 CommonMark 或 GFM 时，段落写成单个长行；只在平台明确支持换行即断行时才依赖它。方言选择的其他一切事后能修，换行是唯一藏在明处的问题。"
        ]
      }
    ],
    "cta": "在浏览器里试试"
  },
  "de": {
    "linkTitle": "GFM vs CommonMark",
    "metaTitle": "GFM oder CommonMark: Tabellen, Aufgabenlisten und Beispiele",
    "metaDescription": "Was CommonMark festlegt, was GFM hinzufügt und wie die Wahl Tabellen, Durchstreichungen und Zeilenumbrüche in konvertierten Dokumenten verändert.",
    "h1": "GFM oder CommonMark: Tabellen, Aufgabenlisten und Beispiele",
    "intro": [
      "Wenn Sie den falschen Markdown-Dialekt für das Ziel wählen, ist die Konvertierung technisch erfolgreich, während das Ergebnis still falsch gerendert wird: Tabellen werden zu buchstäblichem Text, Durchstreichungen zeigen ihre Tilden, Checkbox-Listen verlieren ihre Kästchen. Die Lösung kostet nichts – aber nur, wenn Sie vor der Konvertierung die richtige Wahl treffen.",
      "Dieser Leitfaden erklärt, was CommonMark tatsächlich spezifiziert, was GitHub Flavored Markdown darüber hinaus ergänzt, welche Plattformen welche Variante sprechen und wie sich die Wahl in der Praxis auswirkt, wenn ein Konverter zwischen Ihren Word-Entwürfen und ihrem endgültigen Veröffentlichungsziel steht."
    ],
    "sections": [
      {
        "h2": "CommonMark: eine Spezifikation für den Markdown-Kern",
        "body": [
          "Das klassische Markdown war ein Perl-Skript mit einer Prosabeschreibung, und in den 2010er-Jahren waren sich Dutzende Implementierungen bei grundlegenden Fällen uneinig: Geht eine Liste nach einem eingerückten Absatz weiter, was gilt als Hervorhebung über Zeilenumbrüche hinweg, wann ist eine Zahl gefolgt von einem Punkt eine Liste. Dieselbe Datei wurde fast überall anders gerendert.",
          "CommonMark antwortete mit einer formalen Spezifikation: einer eindeutigen Grammatik für die Kernsyntax von Markdown, Hunderten von Testbeispielen mit je einer korrekten Darstellung und Referenzimplementierungen zum Abgleich. John MacFarlane, der auch pandoc entwickelt, gehörte zu den Autoren, und die Spezifikation setzte sich schnell durch.",
          "Heute ist CommonMark die Basisschicht, auf der fast alles aufbaut. Es enthält bewusst weder Tabellen noch Durchstreichungen; es definiert nur das Fundament, auf dem diese Funktionen stehen – und genau deshalb war überhaupt eine zweite Schicht von Erweiterungen nötig."
        ]
      },
      {
        "h2": "Was GFM darüber hinaus ergänzt",
        "body": [
          "GitHub Flavored Markdown, 2017 öffentlich spezifiziert, ist eine strikte Obermenge von CommonMark. Die Ergänzungen sind fünf: mit senkrechten Strichen geschriebene Tabellen, Durchstreichung mit doppelten Tilden, Aufgabenlisten mit Checkboxen, automatische Verlinkung nackter URLs und ein Filter, der bestimmte rohe HTML-Tags an der Ausführung hindert.",
          "Jede Ergänzung zielt auf etwas, das Entwickler ohnehin schon geschrieben haben. Pipe-Tabellen decken Abhängigkeits- und Testmatrizen ab; Aufgabenlisten verwandeln eine README in eine Checkliste; Autolinks ersparen das Einklammern jeder URL in spitze Klammern. Der HTML-Filter ist eine Sicherheitsmaßnahme, die die Tags entfernt, die eingebettetes HTML auf einer Website gefährlich machen, auf der jeder bearbeiten kann.",
          "GitHub rendert Markdown über cmark-gfm, einen Fork der CommonMark-Referenzimplementierung mit diesen Erweiterungen. GitLab und Gitea folgen demselben Grundmuster, weshalb sich GFM auf den großen Code-Plattformen konsistent verhält, statt von Site zu Site zu wechseln."
        ]
      },
      {
        "h2": "Wo die einzelnen Varianten zu Hause sind",
        "body": [
          "GFM ist natürlich auf GitHub zu Hause und in den statischen Site-Tools, die es standardmäßig verwenden: Hugo rendert von Anfang an über eine für GFM konfigurierte Engine, und MkDocs aktiviert Tabellen ab Werk. Obsidian akzeptiert alle drei charakteristischen Konstrukte – Pipe-Tabellen, Durchstreichung und Aufgabenlisten – und ergänzt eigene Dialektmerkmale.",
          "Strikte CommonMark-Parser leben in Bibliotheken und Blog-Engines, die bewusst einen kleinen, vorhersehbaren Kern bevorzugen. Pandocs eigenes Standard-Markdown ist ein dritter Dialekt, eine große Obermenge mit Grid-Tabellen, Zitiersyntax und anderen Erweiterungen, die GitHub nicht rendert.",
          "Das macht keine Variante besser als die andere. Die Frage ist nie, welcher Dialekt abstrakt gewinnt, sondern welchen Dialekt Ihr Ziel tatsächlich rendert – und ob die Datei, die Sie gerade erzeugen, innerhalb dieser Grenze bleibt."
        ]
      },
      {
        "h2": "Testen Sie den Ziel-Renderer",
        "body": [
          "Die drei Zeilen |Item|Qty|, |---|---| und |Paper|3| bilden in GFM eine Tabelle; striktes CommonMark kann sie als Text zeigen. Auch - [ ] Review setzt die Aufgabenlisten-Erweiterung voraus. Prüfen Sie im Zielsystem oder verwenden Sie HTML bzw. eine einfache Liste. Siehe github.github.com/gfm und commonmark.org."
        ]
      },
      {
        "h2": "Warum Konverter den Unterschied ernst nehmen",
        "body": [
          "Ein Konverter übersetzt nicht nur Syntax, er wählt einen Dialekt für die Ausgabe. Bei Tabellen wird die Wahl am sichtbarsten. Ist das Ziel GitHub und unterstützt der Ausgabedialekt Pipe-Tabellen, kommt eine einfache Tabelle als Tabelle an. Tut er das nicht, kann dieselbe Tabelle auf eine Syntax zurückfallen, die das Ziel ignoriert – und Leser sehen Zeilen aus reinem Text mit senkrechten Strichen darin.",
          "Durchstreichungen und Checkboxen von Aufgabenlisten scheitern genauso, nur leiser: sichtbar gebliebene Tilden im Text, wörtlich gerenderte Checkbox-Klammern. Das Dokument ist nicht wirklich beschädigt, es spricht lediglich eine Sprache, die der Renderer des Lesers nicht kennt.",
          "Deshalb ist das Quellformat auch weniger wichtig, als viele erwarten. Pandoc zerlegt die Eingabe, ob docx oder CSV, in ein abstraktes Dokumentmodell, und die Dialektentscheidung fällt beim Schreiben der Ausgabe. Ein Reader, viele Writer – und der Writer ist das, was Sie kontrollieren."
        ]
      },
      {
        "h2": "Die Wahl nach Ziel treffen",
        "body": [
          "Für alles, was auf einer Code-Plattform oder in einem Vault landet, wählen Sie GFM: GitHub-Pull-Requests, GitLab-Wikis, Obsidian-Notizen und Hugo-Sites rendern seine Konstrukte. Für eine Blog-Engine oder Bibliothek, die striktes CommonMark verspricht, wählen Sie reines CommonMark und rechnen Sie damit, dass Tabellen einen HTML- oder Erweiterungs-Fallback brauchen.",
          "Wenn Sie das Ziel nicht kennen, ist GFM die sicherere Vorgabe. Seine vier sichtbaren Ergänzungen sind die am breitesten unterstützten Erweiterungen in der Markdown-Welt, und Plattformen, die eine davon auslassen, degradieren meist elegant, statt rohe Syntax zu zeigen.",
          "Der einzige Fehler, den es zu vermeiden lohnt, ist die Annahme, eine Obermenge sei immer sicher. Eine Datei in pandoc-Markdown mit Grid-Tabellen oder Zitiersyntax sieht in pandoc gut aus und bricht auf GitHub. Den Dialekt des Ziels auszugeben schlägt einen reicheren, den das Ziel nicht parsen kann."
        ]
      },
      {
        "h2": "Was der GFM-Schalter bei der Konvertierung ändert",
        "body": [
          "Der Konverter auf dieser Website bietet die Wahl als einen einzigen Schalter an. Mit aktiviertem GFM verwendet die Markdown-Ausgabe Pipe-Tabellen, behält Durchstreichungs- und Aufgabenlistensyntax bei und vermeidet Konstrukte, die GitHub nicht rendert, etwa rohe HTML-Bild-Tags oder Breitenattribute an Links.",
          "Ohne diesen Schalter folgt die Ausgabe pandocs eigener Markdown-Variante: immer noch vollkommen gültig, immer noch lesbar, aber komplexe Tabellen können in Dialekten herauskommen, die GitHub ignoriert, und Funktionen jenseits des CommonMark-Kerns landen nicht garantiert in ihren vertrauten GFM-Formen auf der anderen Seite.",
          "Der Schalter hat außerdem eine stille Wechselwirkung, die man kennen sollte: Bei CSV- und TSV-Eingaben ist das Ergebnis ein Tabellendokument, und der GFM-Modus hält diese Tabelle in der Pipe-Syntax, die GitHub tatsächlich rendert, statt in einer Variante, die es ignoriert."
        ]
      },
      {
        "h2": "Der Sonderfall Zeilenumbruch",
        "body": [
          "Zeilenumbrüche sind der Unterschied, der jede andere Wahl überlebt. In CommonMark ist ein einzelner Zeilenumbruch innerhalb eines Absatzes ein weicher Umbruch, der als Leerzeichen gerendert wird; für einen harten Umbruch brauchen Sie zwei Leerzeichen am Zeilenende oder einen Backslash. GFM hält für Dateien an dieser Regel fest.",
          "Die Realität ist unübersichtlicher: GitHub-Kommentare und Issue-Texte behandeln einzelne Zeilenumbrüche als sichtbare Umbrüche, und Obsidian macht das standardmäßig genauso, es sei denn, Sie aktivieren strikte Zeilenumbrüche in den Einstellungen. Ein mitten im Satz umbrochener Absatz rendert also auf GitHub anders als in der README daneben.",
          "Die praktische Regel: Schreiben Sie Absätze als einzelne lange Zeilen, wenn die Ausgabe CommonMark oder GFM ist, und verlassen Sie sich nur dort auf Umbruch-als-Zeilenumbruch, wo die Plattform es ausdrücklich so handhabt. Alles andere an der Dialektwahl lässt sich nachträglich korrigieren; Zeilenumbrüche sind das Problem, das sich im Verborgenen zeigt."
        ]
      }
    ],
    "cta": "Kostenlos im Browser testen"
  },
  "es": {
    "linkTitle": "GFM vs CommonMark",
    "metaTitle": "GFM vs. CommonMark: tablas, tareas y ejemplos al convertir",
    "metaDescription": "Qué especifica CommonMark, qué añade GitHub Flavored Markdown y cómo la elección cambia tablas, tachados y saltos de línea en los documentos convertidos.",
    "h1": "GFM vs. CommonMark: tablas, tareas y ejemplos al convertir",
    "intro": [
      "Elige el dialecto de Markdown equivocado para tu destino y la conversión técnicamente tiene éxito mientras el resultado se renderiza mal en silencio: las tablas se convierten en texto literal, el tachado muestra sus tildes, las listas de casillas pierden sus cajas. La solución no cuesta nada, pero solo si eliges antes de convertir.",
      "Esta guía explica qué especifica realmente CommonMark, qué añade GitHub Flavored Markdown encima, qué plataformas hablan cada variante y cómo se traduce la elección en la práctica cuando un conversor se interpone entre tus borradores de Word y su destino final de publicación."
    ],
    "sections": [
      {
        "h2": "CommonMark: una especificación para el núcleo de Markdown",
        "body": [
          "El Markdown clásico era un script de Perl con una descripción en prosa, y en la década de 2010 decenas de implementaciones discrepaban en casos básicos: si una lista continúa después de un párrafo sangrado, qué cuenta como énfasis a través de saltos de línea, cuándo un número seguido de un punto es una lista. El mismo archivo se renderizaba de forma distinta en casi todas partes.",
          "CommonMark respondió con una especificación formal: una gramática sin ambigüedades para la sintaxis central de Markdown, cientos de ejemplos de prueba con una única renderización correcta cada uno e implementaciones de referencia con las que contrastar. John MacFarlane, que también desarrolla pandoc, estuvo entre sus autores, y la especificación se afianzó rápido.",
          "Hoy CommonMark es la capa base sobre la que se construye casi todo. Deliberadamente no incluye tablas ni tachado; solo define los cimientos sobre los que se asientan esas funciones, que es exactamente por lo que hizo falta una segunda capa de extensiones."
        ]
      },
      {
        "h2": "Lo que GFM añade encima",
        "body": [
          "GitHub Flavored Markdown, especificado públicamente en 2017, es un superconjunto estricto de CommonMark. Sus adiciones son cinco: tablas escritas con barras verticales, tachado con tildes dobles, elementos de lista de tareas con casillas, enlace automático de URL desnudas y un filtro que bloquea la ejecución de ciertas etiquetas HTML en bruto.",
          "Cada adición apunta a algo que los desarrolladores ya estaban escribiendo. Las tablas con barras cubren matrices de dependencias y de pruebas; las listas de tareas convierten un README en una checklist; los autoenlaces evitan envolver cada URL en corchetes angulares. El filtro de HTML es una medida de seguridad que elimina las etiquetas que hacen peligroso el HTML incrustado en un sitio donde cualquiera puede editar.",
          "GitHub renderiza Markdown a través de cmark-gfm, un fork de la implementación de referencia de CommonMark con estas extensiones integradas. GitLab y Gitea siguen la misma forma general, por lo que GFM se comporta de manera consistente en las grandes forjas de código en lugar de cambiar de un sitio a otro."
        ]
      },
      {
        "h2": "Dónde vive cada variante",
        "body": [
          "GFM está en casa en GitHub, obviamente, y en las herramientas de sitios estáticos que lo adoptan por defecto: Hugo renderiza a través de un motor configurado para GFM desde el principio, y MkDocs habilita tablas de fábrica. Obsidian acepta los tres constructos característicos —tablas con barras, tachado y listas de tareas— y añade sus propias funciones de dialecto encima.",
          "Los parsers estrictos de CommonMark viven en bibliotecas y motores de blogs que deliberadamente prefieren un núcleo pequeño y predecible. El Markdown por defecto de pandoc es un tercer dialecto, un gran superconjunto con tablas de cuadrícula, sintaxis de citas y otras extensiones que GitHub no renderiza.",
          "Nada de esto hace que una variante sea mejor que la otra. La cuestión nunca es qué dialecto gana en abstracto, sino qué dialecto renderiza realmente tu destino, y si el archivo que estás a punto de producir se mantiene dentro de ese límite."
        ]
      },
      {
        "h2": "Prueba el visor donde se publicará el documento",
        "body": [
          "Las líneas |Item|Qty|, |---|---| y |Paper|3| forman una tabla GFM. Un lector CommonMark estricto podría mostrarlas como texto. La tarea - [ ] Review también necesita una extensión; si no controlas el visor, usa una lista sencilla o exporta HTML. Consulta github.github.com/gfm y commonmark.org."
        ]
      },
      {
        "h2": "Por qué a los conversores les importa la diferencia",
        "body": [
          "Un conversor no solo traduce sintaxis, elige un dialecto que emitir. Las tablas son donde la elección se ve más. Si el destino es GitHub y el dialecto de salida admite tablas con barras, una tabla simple llega como tabla. Si no, la misma tabla puede retroceder a una sintaxis que el destino ignora, y los lectores ven filas de texto plano con barras verticales dentro.",
          "El tachado y las casillas de las listas de tareas fallan del mismo modo, solo que más discreto: tildes que quedan visibles en el texto, corchetes de casilla que se renderizan literalmente. El documento no está dañado en ningún sentido real, simplemente habla un idioma que el renderizador del lector no conoce.",
          "Por eso el formato de origen importa menos de lo que la gente cree. Pandoc analiza la entrada, ya sea docx o CSV, en un modelo de documento abstracto, y la decisión del dialecto ocurre al escribir la salida. Un reader, muchos writers, y el writer es lo que tú controlas."
        ]
      },
      {
        "h2": "Elegir según el destino",
        "body": [
          "Para cualquier cosa que aterrice en una forja de código o en una bóveda, elige GFM: los pull requests de GitHub, las wikis de GitLab, las notas de Obsidian y los sitios de Hugo renderizan sus constructos. Para un motor de blog o biblioteca que anuncia CommonMark estricto, elige CommonMark puro y espera que las tablas necesiten un respaldo de HTML o de extensión.",
          "Cuando no conoces el destino, GFM es el valor por defecto más seguro. Sus cuatro adiciones visibles son las extensiones más ampliamente soportadas del mundo Markdown, y las plataformas que omiten alguna suelen degradar con elegancia en lugar de mostrar sintaxis en bruto.",
          "El único error que vale la pena evitar es asumir que un superconjunto siempre es seguro. Un archivo escrito en Markdown de pandoc con tablas de cuadrícula o sintaxis de citas se ve bien en pandoc y se rompe en GitHub. Emitir el dialecto del destino supera a emitir uno más rico que el destino no puede analizar."
        ]
      },
      {
        "h2": "Qué cambia el interruptor GFM en la conversión",
        "body": [
          "El conversor de este sitio expone la elección como un único interruptor. Con GFM activado, la salida Markdown usa tablas con barras, mantiene intactas las sintaxis de tachado y listas de tareas, y evita constructos que GitHub no renderiza, como etiquetas HTML de imagen en bruto o atributos de ancho adjuntos a enlaces.",
          "Sin él, la salida sigue el sabor propio de Markdown de pandoc: sigue siendo perfectamente válida, sigue siendo legible, pero las tablas complejas pueden salir en dialectos que GitHub ignora, y las funciones más allá del núcleo de CommonMark no tienen garantizado aterrizar en sus formas GFM familiares al otro lado.",
          "El interruptor también tiene una interacción silenciosa que conviene conocer: para entradas CSV y TSV, el resultado es un documento de tabla, y el modo GFM es lo que mantiene esa tabla en la sintaxis de barras que GitHub realmente renderiza, en lugar de una variante que ignora."
        ]
      },
      {
        "h2": "El caso límite de los saltos de línea",
        "body": [
          "Los saltos de línea son la diferencia que sobrevive a cualquier otra elección. En CommonMark, un solo salto de línea dentro de un párrafo es un salto suave, renderizado como un espacio, y necesitas dos espacios finales o una barra invertida para un salto duro. GFM mantiene esa regla para los archivos.",
          "La realidad es más caótica: los comentarios y cuerpos de issues de GitHub tratan los saltos de línea simples como saltos visibles, y Obsidian hace lo mismo por defecto a menos que actives los saltos estrictos en los ajustes. Así, un párrafo cortado a mitad de frase se renderiza de una manera en GitHub y de otra en el README que tiene al lado.",
          "La regla práctica: escribe los párrafos como líneas largas únicas cuando la salida sea CommonMark o GFM, y apóyate en el salto-de-línea-como-corte solo donde la plataforma te ha dicho que funciona así. Todo lo demás sobre la elección de dialecto se puede arreglar después; los saltos de línea son el problema que se esconde a plena vista."
        ]
      }
    ],
    "cta": "Pruébalo gratis en tu navegador"
  },
  "ja": {
    "linkTitle": "GFM vs CommonMark",
    "metaTitle": "GFM と CommonMark の違い：表・タスクリスト・変換例",
    "metaDescription": "CommonMark が何を規定しているのか、GitHub Flavored Markdown がその上に何を追加したのか、どのプラットフォームがどの方言を話すのか、そしてこの選択が変換された文書の表・取り消し線・タスクリスト・改行をどう変えるのかを解説します。",
    "h1": "GFM と CommonMark の違い：表・タスクリスト・変換例",
    "intro": [
      "出力先に合わない Markdown 方言を選ぶと、変換自体は技術的に成功するのに、結果は静かにレンダリングを誤ります。表はただのテキストに、取り消し線はチルダが丸見えに、チェックボックスのリストは箱を失います。修正にコストはかかりませんが、それは変換する前に選んだ場合だけです。",
      "このガイドでは、CommonMark が実際に何を規定しているのか、GitHub Flavored Markdown がその上に何を追加しているのか、どのプラットフォームがどのフレーバーを話すのか、そして Word の下書きと最終的な公開先の間にコンバーターが挟まるとき、この選択が実際にどう影響するのかを説明します。"
    ],
    "sections": [
      {
        "h2": "CommonMark：Markdown のコアを定める一つの仕様",
        "body": [
          "古典的な Markdown は Perl スクリプトに散文の説明が付いたもので、2010年代には数十の実装が基本的なケースで意見が分かれていました。インデントされた段落の後にリストは続くのか、改行をまたぐ強調は何とみなすのか、数字にドットが続く場合はいつリストになるのか。同じファイルがほぼどこでも違う見た目でレンダリングされていました。",
          "CommonMark は正式な仕様でこれに答えました。Markdown のコア構文に対する曖昧さのない文法、それぞれ正解が一つに定まった数百のテスト例、照合に使えるリファレンス実装です。pandoc の作者でもある John MacFarlane も執筆者の一人で、この仕様はすぐに定着しました。",
          "今日、CommonMark はほぼすべてがその上に構築される基盤レイヤーです。表や取り消し線を意図的に含んでいません。定義しているのは、それらの機能が乗る土台だけであり、だからこそ拡張という第二のレイヤーが必要とされたのです。"
        ]
      },
      {
        "h2": "GFM がその上に追加したもの",
        "body": [
          "2017年に公開仕様として策定された GitHub Flavored Markdown は、CommonMark の厳密な上位集合です。追加されたのは五つ。パイプで書く表、二重チルダの取り消し線、チェックボックス付きのタスクリスト項目、裸の URL の自動リンク、そして特定の生 HTML タグの実行を防ぐフィルターです。",
          "どの追加も、開発者がすでに書いていたものを狙ったものです。パイプの表は依存関係マトリクスやテストマトリクスをカバーし、タスクリストは README をチェックリストに変え、自動リンクは URL をいちいち山括弧で囲む手間を省きます。HTML フィルターはセキュリティ対策で、誰でも編集できるサイトで埋め込み HTML を危険にするタグを取り除きます。",
          "GitHub は cmark-gfm を通じて Markdown をレンダリングしています。これは CommonMark のリファレンス実装のフォークに、これらの拡張を組み込んだものです。GitLab と Gitea も同じ全体構成に従っているため、GFM は主要なコードフォージ間で一貫して動作し、サイトごとに挙動が変わることはありません。"
        ]
      },
      {
        "h2": "それぞれのフレーバーの本拠地",
        "body": [
          "GFM の本拠地は言うまでもなく GitHub、そしてデフォルトで GFM を採用する静的サイトツールです。Hugo は最初から GFM 用に設定されたエンジンでレンダリングし、MkDocs は表を標準で有効にします。Obsidian はパイプの表、取り消し線、タスクリストという三つの代表的な構文をすべて受け入れ、その上に独自の方言機能を追加しています。",
          "厳密な CommonMark パーサーは、小さく予測可能なコアをあえて好むライブラリやブログエンジンに存在します。pandoc 自身のデフォルトの Markdown は第三のフレーバーで、グリッド表や引用構文など、GitHub がレンダリングしない拡張を含む大きな上位集合です。",
          "だからといって、どちらのフレーバーが優れているという話にはなりません。問うべきは抽象的にどちらの方言が勝つかではなく、出力先が実際にどの方言をレンダリングするのか、そしてこれから作るファイルがその境界内に収まっているかどうかです。"
        ]
      },
      {
        "h2": "公開先で同じソースを確認する",
        "body": [
          "|Item|Qty|、|---|---|、|Paper|3| の三行は GFM の表ですが、厳密な CommonMark の表示では文字列のままになる場合があります。- [ ] Review も拡張機能が必要です。不明なら箇条書きや HTML 出力も検討しましょう。仕様は github.github.com/gfm と commonmark.org を参照。"
        ]
      },
      {
        "h2": "コンバーターがこの違いを気にする理由",
        "body": [
          "コンバーターは構文を翻訳するだけでなく、出力する方言を選んでいます。選択が最も目に見えるのは表です。出力先が GitHub で、出力方言がパイプの表をサポートしていれば、単純な表は表のまま届きます。サポートしていなければ、同じ表は出力先が無視する構文にフォールバックし、読者には縦棒の入ったプレーンテキストの行が見えることになります。",
          "取り消し線やタスクリストのチェックボックスも同じように、ただ目立たない形で失敗します。テキストにチルダが残り、チェックボックスの括弧がそのままレンダリングされます。文書が実際に壊れているわけではなく、読者のレンダラーが知らない言語を話しているだけです。",
          "これは、ソース形式が思っているほど重要ではない理由でもあります。pandoc は docx であれ CSV であれ、入力を抽象ドキュメントモデルに解析し、方言の決定は出力を書き出すときに行われます。reader は一つ、writer は多数。そしてあなたが制御できるのは writer のほうです。"
        ]
      },
      {
        "h2": "出力先で選ぶ",
        "body": [
          "コードフォージや保管庫（vault）に置くものには GFM を選びましょう。GitHub のプルリクエスト、GitLab の wiki、Obsidian のノート、Hugo のサイトはいずれもその構文をレンダリングします。厳密な CommonMark をうたうブログエンジンやライブラリには、プレーンな CommonMark を選び、表には HTML や拡張によるフォールバックが必要になると想定してください。",
          "出力先がわからない場合、GFM がより安全なデフォルトです。目に見える四つの追加機能は Markdown の世界で最も広くサポートされている拡張であり、その一つを省略しているプラットフォームでも、生の構文を見せるのではなく、たいていは自然に機能を落とす形で済みます。",
          "避ける価値のある唯一の間違いは、上位集合なら常に安全だと思い込むことです。pandoc Markdown のグリッド表や引用構文で書かれたファイルは pandoc では問題なく見えても、GitHub では壊れます。出力先が解析できないリッチな方言を出力するより、出力先の方言を出力するほうが常に勝ります。"
        ]
      },
      {
        "h2": "変換で GFM スイッチが変えるもの",
        "body": [
          "このサイトのコンバーターは、この選択を一つのスイッチとして提供しています。GFM を有効にすると、Markdown 出力はパイプの表を使い、取り消し線とタスクリストの構文をそのまま保ち、生の HTML 画像タグやリンクに付く幅属性のような、GitHub がレンダリングしない構文を避けます。",
          "有効にしない場合、出力は pandoc 独自の Markdown フレーバーに従います。完全に有効で読みやすいままですが、複雑な表は GitHub が無視する方言で出力されることがあり、CommonMark のコアを超える機能は、向こう側でおなじみの GFM の形になる保証はありません。",
          "このスイッチには、知っておく価値のある静かな相互作用がもう一つあります。CSV や TSV の入力では結果が表のドキュメントになりますが、GFM モードこそが、その表を GitHub が無視する亜種ではなく、実際にレンダリングするパイプ構文のまま保つ役割を果たします。"
        ]
      },
      {
        "h2": "改行というエッジケース",
        "body": [
          "改行は、ほかのどんな選択をしても残る違いです。CommonMark では、段落内の単一の改行はソフトブレークで、スペースとしてレンダリングされます。ハードブレークにするには行末にスペースを二つ入れるか、バックスラッシュが必要です。GFM もファイルについてはこのルールを守ります。",
          "現実はもっと複雑です。GitHub のコメントや issue の本文は単一の改行を目に見える改行として扱い、Obsidian も設定で厳密な改行を有効にしない限り、デフォルトで同じ動作をします。そのため、文の途中で折り返した段落は、GitHub では一つの見え方になり、隣の README では別の見え方になります。",
          "実践ルールはこうです。出力が CommonMark や GFM のときは段落を一つの長い行として書き、改行がそのまま改行になるとプラットフォームが明示している場所でのみそれに頼ること。方言選択に関するほかのことはすべて後から直せますが、改行だけは見えているのに隠れている問題です。"
        ]
      }
    ],
    "cta": "ブラウザで無料で試す"
  },
  "fr": {
    "linkTitle": "GFM vs CommonMark",
    "metaTitle": "GFM et CommonMark : tableaux, tâches et exemples",
    "metaDescription": "Ce que CommonMark spécifie, ce que GitHub Flavored Markdown ajoute, et comment ce choix modifie tableaux, barré et sauts de ligne dans les documents convertis.",
    "h1": "GFM et CommonMark : tableaux, tâches et exemples",
    "intro": [
      "Choisissez le mauvais dialecte Markdown pour votre destination et la conversion réussit techniquement pendant que le résultat se rend silencieusement de travers : les tableaux deviennent du texte littéral, le barré affiche ses tildes, les listes à cocher perdent leurs cases. La correction ne coûte rien, mais seulement si vous choisissez avant de convertir.",
      "Ce guide explique ce que CommonMark spécifie réellement, ce que GitHub Flavored Markdown ajoute par-dessus, quelles plateformes parlent quelle saveur, et comment ce choix se concrétise en pratique lorsqu'un convertisseur se place entre vos brouillons Word et leur destination de publication finale."
    ],
    "sections": [
      {
        "h2": "CommonMark : une spécification pour le cœur de Markdown",
        "body": [
          "Le Markdown classique était un script Perl accompagné d'une description en prose, et dans les années 2010, des dizaines d'implémentations n'étaient pas d'accord sur des cas de base : une liste continue-t-elle après un paragraphe indenté, qu'est-ce qui compte comme emphase à travers les sauts de ligne, quand un nombre suivi d'un point est-il une liste. Le même fichier se rendait différemment presque partout.",
          "CommonMark a répondu par une spécification formelle : une grammaire sans ambiguïté pour la syntaxe centrale de Markdown, des centaines d'exemples de test avec un seul rendu correct chacun, et des implémentations de référence pour vérifier. John MacFarlane, qui écrit aussi pandoc, comptait parmi ses auteurs, et la spécification s'est imposée rapidement.",
          "Aujourd'hui, CommonMark est la couche de base sur laquelle presque tout se construit. Il n'inclut délibérément ni tableaux ni barré ; il ne définit que les fondations sur lesquelles reposent ces fonctionnalités, ce qui est exactement la raison pour laquelle une deuxième couche d'extensions a été nécessaire."
        ]
      },
      {
        "h2": "Ce que GFM ajoute par-dessus",
        "body": [
          "GitHub Flavored Markdown, spécifié publiquement en 2017, est un sur-ensemble strict de CommonMark. Ses ajouts sont au nombre de cinq : les tableaux écrits avec des barres verticales, le barré avec des doubles tildes, les éléments de liste de tâches avec cases à cocher, la liaison automatique des URL nues, et un filtre qui empêche l'exécution de certaines balises HTML brutes.",
          "Chaque ajout cible quelque chose que les développeurs écrivaient déjà. Les tableaux à barres couvrent les matrices de dépendances et de tests ; les listes de tâches transforment un README en checklist ; les liens automatiques évitent d'entourer chaque URL de chevrons. Le filtre HTML est une mesure de sécurité, qui retire les balises rendant le HTML embarqué dangereux sur un site où tout le monde peut éditer.",
          "GitHub rend le Markdown via cmark-gfm, un fork de l'implémentation de référence CommonMark avec ces extensions intégrées. GitLab et Gitea suivent la même forme générale, ce qui explique pourquoi GFM se comporte de manière cohérente sur les grandes forges de code au lieu de varier d'un site à l'autre."
        ]
      },
      {
        "h2": "Où vit chaque saveur",
        "body": [
          "GFM est chez lui sur GitHub, évidemment, et dans les outils de sites statiques qui l'adoptent par défaut : Hugo rend via un moteur configuré pour GFM dès le départ, et MkDocs active les tableaux d'emblée. Obsidian accepte les trois constructions emblématiques — tableaux à barres, barré et listes de tâches — et ajoute ses propres fonctionnalités de dialecte par-dessus.",
          "Les parseurs CommonMark stricts vivent dans des bibliothèques et des moteurs de blogs qui privilégient délibérément un noyau petit et prévisible. Le Markdown par défaut de pandoc est une troisième saveur à part entière, un vaste sur-ensemble avec tableaux en grille, syntaxe de citations et autres extensions que GitHub ne rend pas.",
          "Rien de tout cela ne rend une saveur meilleure que l'autre. La question n'est jamais de savoir quel dialecte gagne dans l'abstrait, mais quel dialecte votre destination rend réellement, et si le fichier que vous allez produire reste dans cette limite."
        ]
      },
      {
        "h2": "Vérifiez le rendu dans votre destination",
        "body": [
          "Les trois lignes |Item|Qty|, |---|---| et |Paper|3| constituent un tableau GFM ; CommonMark strict peut les afficher sous forme de texte. L’élément - [ ] Review nécessite aussi une extension de liste de tâches. En cas de doute, utilisez une liste simple ou exportez du HTML. Consultez github.github.com/gfm et commonmark.org."
        ]
      },
      {
        "h2": "Pourquoi les convertisseurs se soucient de la différence",
        "body": [
          "Un convertisseur ne traduit pas seulement la syntaxe, il choisit un dialecte à émettre. C'est avec les tableaux que le choix est le plus visible. Si la cible est GitHub et que le dialecte de sortie prend en charge les tableaux à barres, un tableau simple arrive comme un tableau. Sinon, le même tableau peut retomber sur une syntaxe que la destination ignore, et les lecteurs voient des lignes de texte brut avec des barres verticales dedans.",
          "Le barré et les cases des listes de tâches échouent de la même manière, en plus discret : des tildes restées visibles dans le texte, des crochets de case rendus littéralement. Le document n'est pas corrompu au sens propre, il parle simplement une langue que le moteur de rendu du lecteur ne connaît pas.",
          "C'est aussi pourquoi le format source compte moins qu'on ne le pense. Pandoc analyse l'entrée, qu'il s'agisse de docx ou de CSV, en un modèle de document abstrait, et la décision de dialecte intervient à l'écriture de la sortie. Un reader, de nombreux writers, et le writer est ce que vous contrôlez."
        ]
      },
      {
        "h2": "Choisir selon la destination",
        "body": [
          "Pour tout ce qui atterrit sur une forge de code ou dans un coffre, choisissez GFM : les pull requests GitHub, les wikis GitLab, les notes Obsidian et les sites Hugo rendent tous ses constructions. Pour un moteur de blog ou une bibliothèque qui annonce du CommonMark strict, choisissez le CommonMark pur et attendez-vous à ce que les tableaux aient besoin d'un repli HTML ou d'extension.",
          "Quand vous ne connaissez pas la destination, GFM est le défaut le plus sûr. Ses quatre ajouts visibles sont les extensions les plus largement prises en charge du monde Markdown, et les plateformes qui en sautent un dégradent généralement avec grâce plutôt que d'afficher la syntaxe brute.",
          "La seule erreur qui vaille la peine d'être évitée est de supposer qu'un sur-ensemble est toujours sûr. Un fichier écrit en Markdown pandoc avec des tableaux en grille ou une syntaxe de citation semble parfait dans pandoc et casse sur GitHub. Émettre le dialecte de la cible l'emporte toujours sur l'émission d'un dialecte plus riche que la cible ne peut pas analyser."
        ]
      },
      {
        "h2": "Ce que l'interrupteur GFM change dans la conversion",
        "body": [
          "Le convertisseur de ce site expose le choix sous la forme d'un unique interrupteur. Avec GFM activé, la sortie Markdown utilise des tableaux à barres, conserve intactes les syntaxes de barré et de listes de tâches, et évite les constructions que GitHub ne rend pas, comme les balises HTML d'image brutes ou les attributs de largeur attachés aux liens.",
          "Sans lui, la sortie suit la saveur Markdown propre à pandoc : toujours parfaitement valide, toujours lisible, mais les tableaux complexes peuvent sortir dans des dialectes que GitHub ignore, et les fonctionnalités au-delà du cœur de CommonMark ne sont pas garanties d'arriver sous leurs formes GFM familières de l'autre côté.",
          "L'interrupteur a aussi une interaction discrète qu'il vaut la peine de connaître : pour les entrées CSV et TSV, le résultat est un document tabulaire, et c'est le mode GFM qui garde ce tableau dans la syntaxe à barres que GitHub rend réellement, plutôt que dans une variante qu'il ignore."
        ]
      },
      {
        "h2": "Le cas limite des sauts de ligne",
        "body": [
          "Les sauts de ligne sont la différence qui survit à tous les autres choix. Dans CommonMark, un simple saut de ligne à l'intérieur d'un paragraphe est un saut souple, rendu comme une espace, et il faut deux espaces finales ou une barre oblique inversée pour un saut dur. GFM garde cette règle pour les fichiers.",
          "La réalité est plus désordonnée : les commentaires et corps d'issues GitHub traitent les sauts de ligne simples comme des sauts visibles, et Obsidian fait de même par défaut, sauf si vous activez les sauts de ligne stricts dans les réglages. Un paragraphe coupé au milieu d'une phrase se rend donc d'une façon sur GitHub et d'une autre dans le README à côté.",
          "La règle pratique : écrivez les paragraphes en une seule longue ligne quand la sortie est CommonMark ou GFM, et ne comptez sur le saut-de-ligne-comme-coupure que là où la plateforme vous a dit qu'elle fonctionne ainsi. Tout le reste du choix de dialecte se corrige après coup ; les sauts de ligne sont le seul problème qui se cache en pleine lumière."
        ]
      }
    ],
    "cta": "Convertir gratuitement dans le navigateur"
  },
  "dateModified": "2026-12-26"
};
