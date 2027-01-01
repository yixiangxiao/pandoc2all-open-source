// 文章：不装 LaTeX 把 Markdown 变成 PDF——浏览器打印管线（6 语言）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "markdown-to-pdf-without-latex",
  datePublished: "2026-10-16",
  dateModified: "2027-01-01",
  ctaPath: "/markdown-to-pdf/",
  en: {
    linkTitle: "Markdown to PDF, No LaTeX",
    metaTitle: "Markdown to PDF Without LaTeX: The Browser Print Pipeline",
    metaDescription:
      "Pandoc's PDF output needs a TeX install; cloud converters need your file. A browser print pipeline needs neither — and still produces real, selectable PDF text.",
    h1: "Markdown to PDF without LaTeX: how the browser print pipeline works",
    intro: [
      "Ask how to turn Markdown into a PDF and the canonical answer is Pandoc plus a LaTeX engine — a toolchain that begins with a multi-gigabyte TeX download and often ends with font errors and template debugging. For a resume, a report, or a set of meeting notes, that is a remarkable amount of machinery to stand up.",
      "There is a second route that needs none of it: render the Markdown to HTML, style it with paged CSS, and let the browser's own print engine emit the PDF. This article explains how that pipeline works, why its output is a real document rather than a screenshot, where it beats LaTeX, and where it honestly does not.",
    ],
    sections: [
      {
        h2: "The LaTeX tax on a simple job",
        body: [
          "Pandoc is the right answer for most document conversions, but its PDF writer is an exception: Pandoc does not render PDF itself. It typesets your document as LaTeX source and shells out to an external engine — pdflatex, xelatex, or lualatex — which means a working TeX distribution on your machine. A full TeX Live install runs to several gigabytes; the minimal variants save space until the first missing package error sends you back to the installer.",
          "Cloud converters dodge the install by moving the problem: your file goes to someone's server, waits in a queue, and comes back — if it is under the size limit and you have not hit the daily cap. For confidential drafts, contracts, and unpublished manuscripts, the upload itself is the dealbreaker. The job — turning structured text into a printable page — is not inherently hard. The traditional tooling just makes it look that way.",
        ],
      },
      {
        h2: "What the browser print pipeline actually does",
        body: [
          "The pipeline has three stages, all local. First, the Markdown is converted to HTML — on this site, by the same Pandoc WASM engine that powers every other conversion. Second, that HTML is wrapped in a complete document with a print stylesheet: a fixed page size, real margins, and a typographic hierarchy for headings, lists, code, and tables. Third, the browser's print engine lays out the pages and writes the PDF.",
          "That third stage is doing more than it appears to. Chrome, Edge, Firefox, and Safari all embed a mature pagination engine — the same one that prints receipts and boarding passes — and their \"Save as PDF\" output is a true PDF: vector glyphs with a text layer. You can select sentences in the result, search it, copy from it, and feed it to a screen reader. It is not a picture of your document; it is your document, paginated.",
        ],
      },
      {
        h2: "Paged CSS: the part that makes it look like a document",
        body: [
          "The difference between a printed web page and a document lives in a handful of CSS rules. The @page rule fixes the sheet — A4 with 16-millimeter margins here — so the layout stops depending on window size. Font sizes step down from the title through the heading levels, and spacing follows print conventions rather than screen conventions.",
          "The subtler rules govern page breaks. Headings carry break-after: avoid, so a section title never sits alone at the bottom of a page while its paragraph starts the next. Tables, code blocks, blockquotes, and images carry break-inside: avoid, so the renderer moves them whole to the next page instead of slicing them in half. These are exactly the rules a word processor applies silently — applying them explicitly is what turns a browser tab into a typesetter.",
        ],
      },
      {
        h2: "Where LaTeX still wins",
        body: [
          "Honesty about the boundary matters. If your document is a thesis with two hundred cross-references, a paper for a journal that demands its exact template, or heavy mathematics, install TeX: nothing else typesets equations the way LaTeX does, and no journal accepts \"close enough\" on their house style. Bibliography tooling — BibTeX, CSL with precise institutional variants — is also deeper in the TeX world.",
          "That boundary leaves most real documents on the other side. Reports, resumes, documentation, invoices, meeting notes, chapters for review: these need clean typography, sane page breaks, and a table that does not split across pages. For that work the print pipeline is not a compromise — it is the shorter path to the same destination, and the iteration loop is faster because there is nothing to install, compile, or debug.",
        ],
      },
      {
        h2: "The privacy and speed dividend",
        body: [
          "Because every stage runs on your machine, the document never leaves it. There is no upload progress bar because there is no upload; no queue position because there is no queue; no account because there is nothing to meter. The pipeline works on a plane, in a field office, on a machine that has never touched the internet after the page loaded.",
          "Speed follows from the same fact. Conversion and pagination take seconds, and the feedback loop is tight: edit the Markdown, convert again, glance at the preview, print. For anyone iterating on a document — and a PDF is usually the last step of an iteration, not the first — removing the install and the upload removes the friction that makes people avoid producing the PDF at all.",
        ],
      },
      {
        h2: "Getting the best result from the print pipeline",
        body: [
          "A few habits pay off. Start the document with a single level-one heading as its title, and keep the heading hierarchy honest — the page-break rules keep headings attached to their text, but only if the structure is real. Keep tables narrow; a table that fits the printed column survives whole, while an over-wide one wraps its cells. Give images sensible widths, and remember that browsers do not print background colors by default — the stylesheet here deliberately relies on borders and whitespace instead.",
          "Finally, use the print dialog as the last checkpoint. The preview shows the real pagination before anything is saved; it is the moment to switch between A4 and Letter for your audience, and to confirm that no table landed awkwardly. Thirty seconds of preview review is cheaper than a PDF you have to redo after it has been sent.",
        ],
      },
    ],
    cta: "Convert Markdown to PDF",
  },
  zh: {
    linkTitle: "免 LaTeX 的 MD 转 PDF",
    metaTitle: "不装 LaTeX 把 Markdown 转成 PDF：浏览器打印管线解析",
    metaDescription:
      "Pandoc 出 PDF 要装几个 GB 的 TeX，云端转换要上传文件。浏览器打印管线两样都不要——产出的仍然是可选中、可搜索的真 PDF。文章解释打印管线的原理、分页与字体设置，以及如何在不上传文件的前提下得到稳定的排版结果，并附有常见问题排查。",
    h1: "不装 LaTeX 把 Markdown 转成 PDF：浏览器打印管线是怎么工作的",
    intro: [
      "问怎么把 Markdown 变成 PDF，标准答案是 Pandoc 加一套 LaTeX 引擎——这条工具链从几个 GB 的 TeX 下载开始，常常以字体报错和模板调试收尾。为了一份简历、一份报告、一份会议纪要，要立起来的机器实在太多了。",
      "还有第二条路，上面这些一样都不需要：把 Markdown 渲染成 HTML，用分页 CSS 排版，交给浏览器自带的打印引擎输出 PDF。这篇文章讲清楚这条管线怎么工作、为什么它产出的是真正的文档而不是截图、它在哪里赢过 LaTeX，又在哪里诚实地认输。",
    ],
    sections: [
      {
        h2: "简单任务上的 LaTeX 税",
        body: [
          "Pandoc 是大多数文档转换的正确答案，但它的 PDF 输出是个例外：Pandoc 自己并不渲染 PDF。它把文档排成 LaTeX 源码，再调用外部引擎——pdflatex、xelatex 或 lualatex——这意味着你机器上要有一套能用的 TeX 发行版。完整版 TeX Live 要占几个 GB；精简版省了空间，却在第一个缺包报错时把你送回安装器。",
          "云端转换器绕过安装，代价是转移了问题：文件上传到别人的服务器、排队、再回来——如果没超大小限制、没撞上每日额度的话。对机密草稿、合同、未发表的书稿，上传这一步本身就是否决项。而这件事本身——把结构化文本变成可打印的页面——并没有那么难，只是传统工具链让它显得难。",
        ],
      },
      {
        h2: "浏览器打印管线到底在做什么",
        body: [
          "管线分三段，全部在本地。第一，Markdown 转成 HTML——本站用的就是驱动其他所有转换的同一个 Pandoc WASM 引擎。第二，把这段 HTML 包进一份完整文档，挂上打印样式表：固定页面尺寸、真实的页边距，以及标题、列表、代码、表格的字体层级。第三，浏览器的打印引擎完成分页，写出 PDF。",
          "第三阶段做的事情比看起来多。Chrome、Edge、Firefox、Safari 都内置了成熟的分页引擎——就是打印收据和登机牌的那一个——它们“另存为 PDF”的输出是真正的 PDF：带文本层的矢量字形。你可以在结果里选中句子、搜索、复制、交给屏幕阅读器。它不是文档的照片，它是排好页的文档本身。",
        ],
      },
      {
        h2: "分页 CSS：让它像一份文档的关键",
        body: [
          "打印出来的网页和一份文档之间的差距，就在寥寥几条 CSS 规则里。@page 规则固定纸张——这里是 A4 加 16 毫米页边距——版式从此不再依赖窗口大小。字号从标题到各级标题逐级递减，间距遵循印刷惯例而不是屏幕惯例。",
          "更微妙的是分页规则。标题带 break-after: avoid，于是章节标题永远不会孤零零地蹲在页底、正文却翻去下一页。表格、代码块、引用块、图片带 break-inside: avoid，渲染器会把它们整体挪到下一页，而不是拦腰切断。这正是文字处理软件默默执行的那些规则——把它们显式写出来，浏览器标签页就变成了排版机。",
        ],
      },
      {
        h2: "LaTeX 仍然赢在哪里",
        body: [
          "对边界诚实很重要。如果你的文档是带两百个交叉引用的学位论文、要投给强制模板的期刊、或者满是数学公式，那就装 TeX：没有其他东西能把公式排成 LaTeX 那样，也没有期刊接受“差不多”的版式。文献工具链——BibTeX、各种机构定制变体的 CSL——也是 TeX 世界更深。",
          "这条边界之外，是绝大多数真实文档。报告、简历、文档、发票、会议纪要、送审的章节：它们要的是干净的字体排印、合理的分页、不跨页撕裂的表格。对这类活，打印管线不是妥协——它是到达同一终点的更短路径，而且迭代循环更快，因为没有什么要装、要编译、要调试。",
        ],
      },
      {
        h2: "隐私与速度红利",
        body: [
          "因为每个阶段都在你的机器上跑，文档从不离开它。没有上传进度条，因为没有上传；没有排队位置，因为没有队列；没有账号，因为没有东西要计量。这条管线在飞机上、在野外办公室、在页面加载后再没碰过网络的机器上都能工作。",
          "速度来自同一个事实。转换加分页只要几秒，反馈循环很紧：改 Markdown、再转一次、扫一眼预览、打印。对任何在迭代文档的人——PDF 通常是迭代的最后一步而不是第一步——去掉安装和上传，就是去掉那个让人干脆不出 PDF 的摩擦力。",
        ],
      },
      {
        h2: "从打印管线拿到最好结果",
        body: [
          "几个习惯很值。文档开头用一个一级标题作为题目，并保持标题层级诚实——分页规则能把标题和正文拴在一起，但前提是结构是真的。表格保持窄；放得进版心的表格能完整存活，过宽的会把单元格挤得换行。图片给合理的宽度，并记住浏览器默认不打印背景色——这里的样式表刻意只依赖边框和留白。",
          "最后，把打印对话框当作最后一道检查。预览在任何保存动作之前就展示真实分页；这是为受众在 A4 和 Letter 之间切换、确认没有表格落得太尴尬的时刻。花三十秒看预览，比 PDF 发出去之后再返工便宜得多。",
        ],
      },
    ],
    cta: "把 Markdown 转成 PDF",
  },
  de: {
    linkTitle: "Markdown zu PDF ohne LaTeX",
    metaTitle: "Markdown zu PDF ohne LaTeX: Die Browser-Druckpipeline",
    metaDescription:
      "Pandocs PDF-Ausgabe verlangt eine große TeX-Installation, Cloud-Konverter Ihre Datei. Die Browser-Druckpipeline braucht weder noch und liefert echten PDF-Text.",
    h1: "Markdown zu PDF ohne LaTeX: So funktioniert die Druckpipeline im Browser",
    intro: [
      "Fragt man, wie man Markdown in ein PDF verwandelt, lautet die kanonische Antwort: Pandoc plus eine LaTeX-Engine — eine Werkzeugkette, die mit einem gigabytegroßen TeX-Download beginnt und oft mit Schriftfehlern und Template-Debugging endet. Für einen Lebenslauf, einen Bericht oder Sitzungsnotizen ist das eine bemerkenswerte Menge Maschinerie.",
      "Es gibt einen zweiten Weg, der nichts davon braucht: Markdown als HTML rendern, mit Paged-CSS gestalten und die Druck-Engine des Browsers das PDF schreiben lassen. Dieser Artikel erklärt, wie diese Pipeline funktioniert, warum ihre Ausgabe ein echtes Dokument und kein Screenshot ist, wo sie LaTeX schlägt — und wo ehrlicherweise nicht.",
    ],
    sections: [
      {
        h2: "Die LaTeX-Steuer auf eine einfache Aufgabe",
        body: [
          "Pandoc ist für die meisten Dokumentkonvertierungen die richtige Antwort, aber sein PDF-Writer ist eine Ausnahme: Pandoc rendert PDF nicht selbst. Es setzt Ihr Dokument als LaTeX-Quelltext und ruft eine externe Engine auf — pdflatex, xelatex oder lualatex —, was eine funktionierende TeX-Distribution auf Ihrem Rechner voraussetzt. Eine volle TeX-Live-Installation belegt mehrere Gigabyte; die Minimalvarianten sparen Platz, bis der erste Fehler wegen eines fehlenden Pakets Sie zum Installer zurückschickt.",
          "Cloud-Konverter umgehen die Installation, indem sie das Problem verlagern: Ihre Datei wandert auf fremde Server, wartet in einer Warteschlange und kommt zurück — falls sie unter der Größengrenze liegt und Sie das Tageslimit nicht erreicht haben. Bei vertraulichen Entwürfen, Verträgen und unveröffentlichten Manuskripten ist der Upload selbst das Ausschlusskriterium. Die Aufgabe — strukturierten Text in eine druckbare Seite zu verwandeln — ist an sich nicht schwer. Das traditionelle Werkzeug lässt sie nur so aussehen.",
        ],
      },
      {
        h2: "Was die Browser-Druckpipeline tatsächlich tut",
        body: [
          "Die Pipeline hat drei Stufen, alle lokal. Zuerst wird das Markdown in HTML konvertiert — auf dieser Website von derselben Pandoc-WASM-Engine, die auch alle anderen Konvertierungen antreibt. Dann wird dieses HTML in ein vollständiges Dokument mit einem Druck-Stylesheet verpackt: feste Seitengröße, echte Ränder und eine typografische Hierarchie für Überschriften, Listen, Code und Tabellen. Schließlich legt die Druck-Engine des Browsers die Seiten an und schreibt das PDF.",
          "Diese dritte Stufe leistet mehr, als es scheint. Chrome, Edge, Firefox und Safari besitzen alle eine ausgereifte Paginierungs-Engine — dieselbe, die Quittungen und Bordkarten druckt — und ihre Ausgabe „Als PDF speichern“ ist ein echtes PDF: Vektorglyphen mit Textebene. Sie können Sätze im Ergebnis markieren, darin suchen, daraus kopieren und es einem Screenreader geben. Es ist kein Bild Ihres Dokuments; es ist Ihr Dokument, paginiert.",
        ],
      },
      {
        h2: "Paged-CSS: der Teil, der es wie ein Dokument aussehen lässt",
        body: [
          "Der Unterschied zwischen einer gedruckten Webseite und einem Dokument liegt in einer Handvoll CSS-Regeln. Die @page-Regel fixiert das Blatt — hier A4 mit 16 Millimetern Rand —, sodass das Layout nicht mehr von der Fenstergröße abhängt. Die Schriftgrößen staffeln sich vom Titel über die Überschriftenebenen ab, und die Abstände folgen Druck- statt Bildschirmkonventionen.",
          "Die subtileren Regeln steuern Seitenumbrüche. Überschriften tragen break-after: avoid, sodass ein Abschnittstitel nie allein am Seitenfuß steht, während sein Absatz auf der nächsten Seite beginnt. Tabellen, Codeblöcke, Zitate und Bilder tragen break-inside: avoid, sodass der Renderer sie als Ganzes auf die nächste Seite verschiebt, statt sie zu zerteilen. Genau diese Regeln wendet eine Textverarbeitung stillschweigend an — sie explizit anzuwenden verwandelt einen Browser-Tab in eine Setzmaschine.",
        ],
      },
      {
        h2: "Wo LaTeX weiterhin gewinnt",
        body: [
          "Ehrlichkeit an der Grenze ist wichtig. Wenn Ihr Dokument eine Dissertation mit zweihundert Querverweisen ist, ein Paper für eine Zeitschrift mit zwingendem Template oder schwere Mathematik, installieren Sie TeX: Nichts setzt Formeln wie LaTeX, und keine Zeitschrift akzeptiert „gut genug“ bei ihrem Hausstil. Auch das Literaturwerkzeug — BibTeX, CSL mit präzisen institutionellen Varianten — ist in der TeX-Welt tiefer.",
          "Diese Grenze lässt die meisten realen Dokumente auf der anderen Seite. Berichte, Lebensläufe, Dokumentation, Rechnungen, Sitzungsnotizen, Kapitel zur Begutachtung: Sie brauchen saubere Typografie, vernünftige Umbrüche und eine Tabelle, die nicht über Seiten zerrissen wird. Für diese Arbeit ist die Druckpipeline kein Kompromiss — sie ist der kürzere Weg zum selben Ziel, und die Iterationsschleife ist schneller, weil nichts installiert, kompiliert oder debuggt werden muss.",
        ],
      },
      {
        h2: "Die Datenschutz- und Geschwindigkeitsdividende",
        body: [
          "Weil jede Stufe auf Ihrem Rechner läuft, verlässt das Dokument ihn nie. Es gibt keinen Upload-Fortschrittsbalken, weil es keinen Upload gibt; keine Warteschlangenposition, weil es keine Warteschlange gibt; kein Konto, weil es nichts zu verrechnen gibt. Die Pipeline funktioniert im Flugzeug, im Außendienstbüro, auf einem Rechner, der nach dem Laden der Seite nie wieder das Internet berührt hat.",
          "Die Geschwindigkeit folgt aus derselben Tatsache. Konvertierung und Paginierung dauern Sekunden, und die Rückkopplungsschleife ist kurz: Markdown bearbeiten, erneut konvertieren, Vorschau prüfen, drucken. Für alle, die an einem Dokument iterieren — und ein PDF ist meist der letzte Schritt einer Iteration, nicht der erste — beseitigt das Wegfallen von Installation und Upload genau die Reibung, die Menschen davon abhält, das PDF überhaupt zu erzeugen.",
        ],
      },
      {
        h2: "Das beste Ergebnis aus der Druckpipeline holen",
        body: [
          "Ein paar Gewohnheiten zahlen sich aus. Beginnen Sie das Dokument mit einer einzigen Überschrift erster Ebene als Titel und halten Sie die Hierarchie ehrlich — die Umbruchregeln halten Überschriften mit ihrem Text zusammen, aber nur, wenn die Struktur stimmt. Halten Sie Tabellen schmal; eine Tabelle, die in die Druckspalte passt, übersteht ganz, eine zu breite bricht ihre Zellen um. Geben Sie Bildern vernünftige Breiten und denken Sie daran, dass Browser Hintergrundfarben standardmäßig nicht drucken — das Stylesheet hier setzt bewusst auf Rahmen und Weißraum.",
          "Nutzen Sie schließlich den Druckdialog als letzte Kontrolle. Die Vorschau zeigt die echte Paginierung, bevor irgendetwas gespeichert wird; das ist der Moment, für Ihr Publikum zwischen A4 und Letter zu wechseln und zu prüfen, ob keine Tabelle unglücklich gelandet ist. Dreißig Sekunden Vorschauprüfung sind billiger als ein PDF, das Sie nach dem Versand neu machen müssen.",
        ],
      },
    ],
    cta: "Markdown in PDF umwandeln",
  },
  es: {
    linkTitle: "Markdown a PDF sin LaTeX",
    metaTitle: "Markdown a PDF sin LaTeX: impresión desde el navegador",
    metaDescription:
      "La salida PDF de Pandoc exige instalar TeX; los conversores en la nube tu archivo. La impresión del navegador no exige nada y produce texto seleccionable.",
    h1: "Markdown a PDF sin LaTeX: cómo funciona la canalización de impresión del navegador",
    intro: [
      "Pregunta cómo convertir Markdown en un PDF y la respuesta canónica es Pandoc más un motor LaTeX: una cadena de herramientas que empieza con una descarga de TeX de varios gigabytes y a menudo termina con errores de fuentes y depuración de plantillas. Para un currículum, un informe o unas notas de reunión, es una cantidad notable de maquinaria.",
      "Existe una segunda ruta que no necesita nada de eso: renderizar el Markdown a HTML, darle estilo con CSS paginado y dejar que el motor de impresión del propio navegador emita el PDF. Este artículo explica cómo funciona esa canalización, por qué su salida es un documento real y no una captura, dónde supera a LaTeX y dónde, honestamente, no.",
    ],
    sections: [
      {
        h2: "El impuesto LaTeX sobre un trabajo sencillo",
        body: [
          "Pandoc es la respuesta correcta para la mayoría de las conversiones de documentos, pero su escritor de PDF es una excepción: Pandoc no renderiza PDF por sí mismo. Compone tu documento como fuente LaTeX y llama a un motor externo — pdflatex, xelatex o lualatex —, lo que significa una distribución TeX funcionando en tu máquina. Una instalación completa de TeX Live ocupa varios gigabytes; las variantes mínimas ahorran espacio hasta que el primer error de paquete faltante te devuelve al instalador.",
          "Los conversores en la nube esquivan la instalación trasladando el problema: tu archivo va al servidor de alguien, espera en una cola y vuelve — si está por debajo del límite de tamaño y no has alcanzado el tope diario. Para borradores confidenciales, contratos y manuscritos inéditos, la propia subida es el factor decisivo. El trabajo — convertir texto estructurado en una página imprimible — no es intrínsecamente difícil. Las herramientas tradicionales solo hacen que lo parezca.",
        ],
      },
      {
        h2: "Qué hace realmente la canalización de impresión",
        body: [
          "La canalización tiene tres etapas, todas locales. Primero, el Markdown se convierte a HTML — en este sitio, con el mismo motor Pandoc WASM que impulsa el resto de las conversiones. Segundo, ese HTML se envuelve en un documento completo con una hoja de estilos de impresión: tamaño de página fijo, márgenes reales y una jerarquía tipográfica para encabezados, listas, código y tablas. Tercero, el motor de impresión del navegador pagina y escribe el PDF.",
          "Esa tercera etapa hace más de lo que parece. Chrome, Edge, Firefox y Safari incorporan un motor de paginación maduro — el mismo que imprime recibos y tarjetas de embarque — y su salida «Guardar como PDF» es un PDF auténtico: glifos vectoriales con capa de texto. Puedes seleccionar oraciones en el resultado, buscar, copiar y pasárselo a un lector de pantalla. No es una imagen de tu documento; es tu documento, paginado.",
        ],
      },
      {
        h2: "CSS paginado: la parte que lo hace parecer un documento",
        body: [
          "La diferencia entre una página web impresa y un documento vive en un puñado de reglas CSS. La regla @page fija la hoja — aquí A4 con márgenes de 16 milímetros —, de modo que el diseño deja de depender del tamaño de la ventana. Los tamaños de fuente descienden del título por los niveles de encabezado, y el espaciado sigue convenciones de imprenta y no de pantalla.",
          "Las reglas más sutiles gobiernan los saltos de página. Los encabezados llevan break-after: avoid, así que un título de sección nunca queda solo al pie de página mientras su párrafo empieza en la siguiente. Las tablas, los bloques de código, las citas y las imágenes llevan break-inside: avoid, así que el renderizador los mueve enteros a la página siguiente en lugar de partirlas por la mitad. Son exactamente las reglas que un procesador de textos aplica en silencio: aplicarlas explícitamente es lo que convierte una pestaña del navegador en una máquina de componer.",
        ],
      },
      {
        h2: "Dónde LaTeX sigue ganando",
        body: [
          "La honestidad sobre el límite importa. Si tu documento es una tesis con doscientas referencias cruzadas, un artículo para una revista que exige su plantilla exacta o matemáticas densas, instala TeX: nada compone ecuaciones como LaTeX, y ninguna revista acepta un «casi» en su estilo de casa. Las herramientas bibliográficas — BibTeX, CSL con variantes institucionales precisas — también son más profundas en el mundo TeX.",
          "Ese límite deja la mayoría de los documentos reales al otro lado. Informes, currículums, documentación, facturas, notas de reunión, capítulos para revisión: necesitan tipografía limpia, saltos de página sensatos y una tabla que no se parta entre páginas. Para ese trabajo, la canalización de impresión no es un compromiso: es el camino más corto al mismo destino, y el bucle de iteración es más rápido porque no hay nada que instalar, compilar o depurar.",
        ],
      },
      {
        h2: "El dividendo de privacidad y velocidad",
        body: [
          "Como cada etapa se ejecuta en tu máquina, el documento nunca la abandona. No hay barra de progreso de subida porque no hay subida; no hay posición en la cola porque no hay cola; no hay cuenta porque no hay nada que medir. La canalización funciona en un avión, en una oficina de campo, en una máquina que no ha tocado internet desde que cargó la página.",
          "La velocidad se sigue del mismo hecho. La conversión y la paginación tardan segundos, y el bucle de retroalimentación es corto: edita el Markdown, convierte de nuevo, mira la vista previa, imprime. Para quien itera sobre un documento — y un PDF suele ser el último paso de una iteración, no el primero —, quitar la instalación y la subida elimina la fricción que hace que la gente evite producir el PDF en absoluto.",
        ],
      },
      {
        h2: "Cómo obtener el mejor resultado",
        body: [
          "Algunos hábitos valen la pena. Empieza el documento con un único encabezado de primer nivel como título y mantén la jerarquía honesta: las reglas de salto mantienen los encabezados unidos a su texto, pero solo si la estructura es real. Mantén las tablas estrechas; una tabla que cabe en la columna impresa sobrevive entera, mientras que una demasiado ancha envuelve sus celdas. Da a las imágenes anchos sensatos y recuerda que los navegadores no imprimen colores de fondo por defecto: la hoja de estilos de aquí depende deliberadamente de bordes y espacios en blanco.",
          "Por último, usa el diálogo de impresión como último control. La vista previa muestra la paginación real antes de guardar nada; es el momento de cambiar entre A4 y Carta según tu audiencia y de confirmar que ninguna tabla quedó mal colocada. Treinta segundos de revisión de la vista previa cuestan menos que un PDF que hay que rehacer después de enviarlo.",
        ],
      },
    ],
    cta: "Convertir Markdown a PDF",
  },
  ja: {
    linkTitle: "LaTeX 不要の MD→PDF",
    metaTitle: "LaTeX なしで Markdown を PDF に：ブラウザー印刷パイプラインの仕組み",
    metaDescription:
      "Pandoc の PDF 出力には数 GB の TeX 環境が必要で、クラウド変換にはファイルのアップロードが必要です。ブラウザーの印刷パイプラインはそのどちらも不要で、選択・検索可能なテキストの PDF を生成します。印刷パイプラインの仕組み、改ページやフォント設定、アップロードなしで安定したレイアウトを得るコツも説明します。",
    h1: "LaTeX なしで Markdown を PDF に変換する：ブラウザー印刷パイプラインの仕組み",
    intro: [
      "Markdown を PDF に変換する方法を尋ねると、定番の答えは Pandoc に LaTeX エンジンを組み合わせる方法です。数ギガバイトの TeX のダウンロードから始まり、フォントエラーやテンプレートのデバッグで終わることも少なくありません。履歴書、レポート、会議のメモのために立ち上げるには、あまりに大掛かりな仕組みです。",
      "そのどれも必要としない 2 つ目のルートがあります。Markdown を HTML にレンダリングし、ページ CSS でスタイルを整え、ブラウザー自身の印刷エンジンに PDF を出力させる方法です。この記事では、そのパイプラインの仕組み、出力がスクリーンショットではなく本物の文書である理由、LaTeX に勝る点、そして正直に及ばない点を説明します。",
    ],
    sections: [
      {
        h2: "単純な仕事にかかる LaTeX 税",
        body: [
          "Pandoc はほとんどの文書変換で正しい答えですが、その PDF ライターは例外です。Pandoc 自身は PDF をレンダリングしません。文書を LaTeX ソースとして組版し、外部エンジン——pdflatex、xelatex、lualatex——を呼び出します。つまり、マシン上に動作する TeX ディストリビューションが必要です。フルインストールの TeX Live は数ギガバイトに上り、最小構成のものは容量を節約できますが、最初のパッケージ不足エラーでインストーラーに逆戻りします。",
          "クラウドコンバーターはインストールを回避する代わりに、問題を移し替えます。ファイルは誰かのサーバーに送られ、キューで待ち、戻ってきます——サイズ制限を超えておらず、1 日の上限に達していなければ。機密の下書き、契約書、未発表の原稿では、アップロード自体が決定的な問題です。構造化テキストを印刷可能なページに変換するという仕事自体は、本質的には難しくありません。従来のツールが難しく見せているだけです。",
        ],
      },
      {
        h2: "ブラウザー印刷パイプラインが実際に行うこと",
        body: [
          "パイプラインは 3 つの段階からなり、すべてローカルで動きます。まず Markdown が HTML に変換されます。当サイトでは、ほかのすべての変換を駆動しているのと同じ Pandoc WASM エンジンが使われます。次に、その HTML を印刷スタイルシート付きの完全な文書に包みます。固定のページサイズ、実際の余白、見出し・リスト・コード・表のためのタイポグラフィ階層です。最後に、ブラウザーの印刷エンジンがページをレイアウトして PDF を書き出します。",
          "3 つ目の段階は、見た目以上のことをしています。Chrome、Edge、Firefox、Safari はすべて成熟したページネーションエンジン——レシートや搭乗券を印刷するのと同じもの——を内蔵しており、「PDF として保存」の出力は本物の PDF です。テキストレイヤーを持つベクターグリフです。結果の文書では文を選択でき、検索でき、コピーでき、スクリーンリーダーに渡せます。文書の画像ではなく、ページ割りされた文書そのものです。",
        ],
      },
      {
        h2: "ページ CSS：文書らしく見せる部分",
        body: [
          "印刷したウェブページと文書の違いは、ほんの一握りの CSS ルールに宿ります。@page ルールが用紙を固定します——ここでは A4、余白 16 ミリ——ので、レイアウトがウィンドウサイズに依存しなくなります。フォントサイズはタイトルから見出しレベルへと段階的に下がり、余白は画面ではなく印刷の慣例に従います。",
          "より繊細なルールが改ページを制御します。見出しには break-after: avoid が付くため、セクションタイトルがページの下端に孤立し、本文が次のページに始まることがありません。表、コードブロック、引用、画像には break-inside: avoid が付くため、レンダラーはそれらを真っ二つにする代わりに、まるごと次のページへ移します。これらはワープロソフトが黙って適用しているルールそのものです。それを明示的に適用することが、ブラウザーのタブを組版機に変えます。",
        ],
      },
      {
        h2: "LaTeX が依然として勝る領域",
        body: [
          "境界について正直であることは重要です。文書が 200 の相互参照を持つ学位論文、厳密なテンプレートを強制する学術誌への投稿論文、あるいは高度な数式だらけなら、TeX をインストールしてください。LaTeX ほど数式を美しく組版するものはなく、どの学術誌も体裁の「だいたい合っている」を受け入れません。文献ツール——BibTeX や機関別の厳密な CSL バリアント——も TeX の世界のほうが深いものがあります。",
          "その境界の外側には、現実の文書の大半があります。レポート、履歴書、ドキュメント、請求書、会議のメモ、レビュー用の章。求められるのは、クリーンなタイポグラフィ、妥当な改ページ、ページをまたいで裂けない表です。この種の仕事において、印刷パイプラインは妥協ではありません。同じ目的地への短い道のりであり、インストールもコンパイルもデバッグもない分、反復ループは速くなります。",
        ],
      },
      {
        h2: "プライバシーとスピードという配当",
        body: [
          "すべての段階が自分のマシン上で動くため、文書はマシンから出ていきません。アップロードのプログレスバーがないのは、アップロードがないからです。キューの順番がないのは、キューがないからです。アカウントがないのは、計量するものがないからです。このパイプラインは、飛行機の中でも、現地のオフィスでも、ページを読み込んだ後は一度もネットに触れていないマシンでも動作します。",
          "速さも同じ事実から生まれます。変換とページ割りは数秒で、フィードバックループは短いものです。Markdown を編集し、もう一度変換し、プレビューを眺め、印刷する。文書を反復する人にとって——そして PDF は通常、反復の最初ではなく最後のステップです——インストールとアップロードを取り除くことは、人々が PDF の作成自体を避ける原因になる摩擦を取り除きます。",
        ],
      },
      {
        h2: "印刷パイプラインで最高の結果を得るには",
        body: [
          "いくつかの習慣が効果を発揮します。文書の冒頭にはタイトルとして 1 つのレベル 1 見出しを置き、見出し階層は正直に保ちましょう。改ページルールは見出しを本文と一緒に保ちますが、それは構造が正しい場合に限ります。表は狭く保ちましょう。印刷段に収まる表は丸ごと生き残り、幅の広すぎる表はセルが折り返されます。画像には妥当な幅を指定し、ブラウザーはデフォルトで背景色を印刷しないことを覚えておきましょう。ここのスタイルシートは、あえて罫線と余白に依存する設計です。",
          "最後に、印刷ダイアログを最後のチェックポイントとして使いましょう。プレビューは、何かを保存する前に実際のページ割りを見せてくれます。読者に合わせて A4 と Letter を切り替え、どの表も不恰好に配置されていないことを確認する瞬間です。30 秒のプレビュー確認は、送信後に作り直す PDF よりはるかに安くつきます。",
        ],
      },
    ],
    cta: "Markdown を PDF に変換",
  },
  fr: {
    linkTitle: "Markdown en PDF sans LaTeX",
    metaTitle: "Markdown en PDF sans LaTeX : impression dans le navigateur",
    metaDescription:
      "La sortie PDF de Pandoc exige une installation TeX ; les convertisseurs en ligne exigent votre fichier. L'impression du navigateur n'exige ni l'un ni l'autre.",
    h1: "Markdown en PDF sans LaTeX : comment fonctionne le pipeline d'impression du navigateur",
    intro: [
      "Demandez comment transformer du Markdown en PDF et la réponse canonique est Pandoc plus un moteur LaTeX — une chaîne d'outils qui commence par un téléchargement TeX de plusieurs gigaoctets et finit souvent par des erreurs de polices et du débogage de modèles. Pour un CV, un rapport ou des notes de réunion, c'est une quantité remarquable de machinerie à mettre en place.",
      "Il existe une seconde voie qui n'a besoin de rien de tout cela : rendre le Markdown en HTML, le mettre en forme avec du CSS paginé, et laisser le moteur d'impression du navigateur émettre le PDF. Cet article explique comment ce pipeline fonctionne, pourquoi sa sortie est un vrai document plutôt qu'une capture d'écran, où il bat LaTeX — et où, honnêtement, il ne le bat pas.",
    ],
    sections: [
      {
        h2: "La taxe LaTeX sur une tâche simple",
        body: [
          "Pandoc est la bonne réponse pour la plupart des conversions de documents, mais son rédacteur PDF est une exception : Pandoc ne rend pas le PDF lui-même. Il compose votre document en source LaTeX et appelle un moteur externe — pdflatex, xelatex ou lualatex —, ce qui suppose une distribution TeX fonctionnelle sur votre machine. Une installation complète de TeX Live atteint plusieurs gigaoctets ; les variantes minimales économisent de l'espace jusqu'à ce que la première erreur de paquet manquant vous renvoie à l'installateur.",
          "Les convertisseurs en ligne esquivent l'installation en déplaçant le problème : votre fichier part sur le serveur de quelqu'un, attend dans une file et revient — s'il est sous la limite de taille et que vous n'avez pas atteint le plafond quotidien. Pour les brouillons confidentiels, les contrats et les manuscrits inédits, le téléversement lui-même est rédhibitoire. La tâche — transformer du texte structuré en page imprimable — n'est pas intrinsèquement difficile. L'outillage traditionnel la fait juste paraître telle.",
        ],
      },
      {
        h2: "Ce que le pipeline d'impression fait réellement",
        body: [
          "Le pipeline comporte trois étapes, toutes locales. D'abord, le Markdown est converti en HTML — sur ce site, par le même moteur Pandoc WASM qui alimente toutes les autres conversions. Ensuite, ce HTML est enveloppé dans un document complet avec une feuille de style d'impression : taille de page fixe, marges réelles et hiérarchie typographique pour titres, listes, code et tableaux. Enfin, le moteur d'impression du navigateur met en page et écrit le PDF.",
          "Cette troisième étape fait plus qu'il n'y paraît. Chrome, Edge, Firefox et Safari embarquent tous un moteur de pagination mature — le même qui imprime les reçus et les cartes d'embarquement — et leur sortie « Enregistrer au format PDF » est un vrai PDF : des glyphes vectoriels avec une couche texte. Vous pouvez sélectionner des phrases dans le résultat, y chercher, en copier et le confier à un lecteur d'écran. Ce n'est pas une image de votre document ; c'est votre document, paginé.",
        ],
      },
      {
        h2: "Le CSS paginé : ce qui lui donne l'allure d'un document",
        body: [
          "La différence entre une page web imprimée et un document tient à une poignée de règles CSS. La règle @page fixe la feuille — ici A4 avec des marges de 16 millimètres —, de sorte que la mise en page cesse de dépendre de la taille de la fenêtre. Les tailles de police descendent du titre vers les niveaux de titre, et l'espacement suit les conventions de l'imprimerie plutôt que celles de l'écran.",
          "Les règles les plus subtiles gouvernent les sauts de page. Les titres portent break-after: avoid, si bien qu'un titre de section ne reste jamais seul en bas de page pendant que son paragraphe commence la suivante. Les tableaux, blocs de code, citations et images portent break-inside: avoid, si bien que le moteur les déplace entiers à la page suivante au lieu de les trancher en deux. Ce sont exactement les règles qu'un traitement de texte applique en silence — les appliquer explicitement transforme un onglet de navigateur en machine à composer.",
        ],
      },
      {
        h2: "Là où LaTeX gagne encore",
        body: [
          "L'honnêteté sur la frontière compte. Si votre document est une thèse avec deux cents renvois, un article pour une revue qui impose son modèle exact, ou de lourdes mathématiques, installez TeX : rien ne compose les équations comme LaTeX, et aucune revue n'accepte le « à peu près » sur sa charte. L'outillage bibliographique — BibTeX, CSL avec ses variantes institutionnelles précises — est aussi plus profond dans le monde TeX.",
          "Cette frontière laisse la plupart des documents réels de l'autre côté. Rapports, CV, documentation, factures, notes de réunion, chapitres pour relecture : ils ont besoin d'une typographie propre, de sauts de page sensés et d'un tableau qui ne se déchire pas entre deux pages. Pour ce travail, le pipeline d'impression n'est pas un compromis — c'est le chemin le plus court vers la même destination, et la boucle d'itération est plus rapide parce qu'il n'y a rien à installer, compiler ou déboguer.",
        ],
      },
      {
        h2: "Le dividende de confidentialité et de vitesse",
        body: [
          "Comme chaque étape s'exécute sur votre machine, le document ne la quitte jamais. Pas de barre de progression de téléversement, car il n'y a pas de téléversement ; pas de position dans la file, car il n'y a pas de file ; pas de compte, car il n'y a rien à facturer. Le pipeline fonctionne dans un avion, dans un bureau de terrain, sur une machine qui n'a pas touché internet depuis le chargement de la page.",
          "La vitesse découle du même fait. Conversion et pagination prennent des secondes, et la boucle de retour est courte : modifiez le Markdown, convertissez à nouveau, jetez un œil à l'aperçu, imprimez. Pour quiconque itère sur un document — et un PDF est généralement la dernière étape d'une itération, pas la première —, supprimer l'installation et le téléversement enlève la friction qui pousse à ne pas produire le PDF du tout.",
        ],
      },
      {
        h2: "Tirer le meilleur du pipeline d'impression",
        body: [
          "Quelques habitudes paient. Commencez le document par un unique titre de premier niveau comme titre, et gardez une hiérarchie honnête — les règles de saut gardent les titres attachés à leur texte, mais seulement si la structure est réelle. Gardez les tableaux étroits : un tableau qui tient dans la colonne imprimée survit entier, tandis qu'un trop large fait passer ses cellules à la ligne. Donnez aux images des largeurs raisonnables, et rappelez-vous que les navigateurs n'impriment pas les couleurs de fond par défaut — la feuille de style ici s'appuie délibérément sur des bordures et des blancs.",
          "Enfin, utilisez la boîte de dialogue d'impression comme dernier point de contrôle. L'aperçu montre la pagination réelle avant toute sauvegarde ; c'est le moment de basculer entre A4 et Letter selon votre public, et de vérifier qu'aucun tableau n'a atterri malencontreusement. Trente secondes de relecture de l'aperçu coûtent moins cher qu'un PDF à refaire après envoi.",
        ],
      },
    ],
    cta: "Convertir Markdown en PDF",
  },
};
