// 文章：Pandoc CSL 引用样式实战（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "pandoc-csl-citations-browser",
  datePublished: "2026-10-10",
  dateModified: "2027-01-01",
  en: {
    linkTitle: "Pandoc CSL Citations in the Browser",
    metaTitle: "Pandoc CSL Citations: APA, Chicago, Vancouver Setup",
    metaDescription:
      "How pandoc citeproc turns at-key citations and a .bib file into APA, Chicago, or Vancouver formatting, and how to apply a .csl style in the browser.",
    h1: "Configuring Pandoc CSL Citation Styles in the Browser: APA, Chicago, Vancouver",
    intro: [
      "Pandoc can turn a document full of bare citation keys into a finished paper with formatted in-text citations and a bibliography. The machinery is citeproc, now built into pandoc itself, and the styles it follows are written in CSL, the Citation Style Language. Both behave identically whether pandoc runs on a command line or compiled to WebAssembly inside a browser tab.",
      "This walkthrough covers what CSL is and where to get style files, how to prepare a BibTeX bibliography that citeproc can trust, what actually changes between APA, Chicago, and Vancouver output for the same input, and which mistakes leave literal citation keys in the finished text.",
    ],
    sections: [
      {
        h2: "What CSL is",
        body: [
          "CSL stands for Citation Style Language, an XML format that describes exactly how a citation and a bibliography entry should look: where the year goes, whether titles are italicized, how page ranges collapse. Every major style exists as a CSL file, and the Zotero Style Repository alone hosts thousands of them, from APA and Chicago to the house styles of individual journals.",
          "Because the style lives in a file rather than in code, switching conventions means swapping the file, not editing the document. Journals that mandate a specific format usually say so by name, and the matching CSL file can be downloaded from the repository without any configuration on your side.",
        ],
      },
      {
        h2: "How citeproc resolves a citation",
        body: [
          "In the source document, citations are written inline with the at sign. A bracketed key becomes a parenthetical citation, while a key used directly in a sentence becomes a narrative citation where the author name is part of the prose. Locators travel with the key, so page and chapter references ride along inside the brackets.",
          "At conversion time, citeproc reads each key, looks it up in the bibliography file, and hands the resolved entry to the CSL style for formatting. The same pass collects every cited entry and appends a reference list at the end of the document, or wherever a division with the id refs marks the spot. Keys are labels you choose, and they never appear in the output unless something went wrong.",
        ],
      },
      {
        h2: "Getting the style file",
        body: [
          "The Zotero Style Repository lets you search by publisher or keyword and download a .csl file in one click. Read style names carefully: Chicago ships as a note-bibliography variant that produces footnotes and as an author-date variant that produces parenthetical citations, and they are two different files.",
          "When a journal publishes formatting instructions instead of a file, search the repository for the journal name first. The repository tracks thousands of journals, and a maintained file beats a hand-edited one. If nothing matches, the closest parent style is usually acceptable for drafts.",
        ],
      },
      {
        h2: "Preparing the .bib file",
        body: [
          "The bibliography file maps keys to metadata. In BibTeX format each entry begins with a type such as article, book, or inproceedings, followed by a key you invent, then fields like author, title, year, journal, and DOI. The key is what you type in the text, so short and memorable beats long and precise, and a stable scheme such as author, year, and a word keeps drafts readable years later.",
          "Field completeness shows up directly in the output. A missing year leaves an empty slot in an APA citation, and a missing DOI drops the link readers would follow. Wrapping proper nouns in double braces inside the title field protects their capitalization, because BibTeX may otherwise downcase titles to satisfy style rules.",
        ],
      },
      {
        h2: "One input, three outputs",
        body: [
          "Take a single line with one bracketed key and one narrative key. Under APA, an author-date style, the bracketed citation becomes a parenthetical name and year, the narrative one becomes the author followed by the year in parentheses, and the bibliography is sorted alphabetically with hanging indents. Under Chicago note-bibliography, the same citations become numbered footnotes, full on first mention and shortened afterward.",
          "Under Vancouver, common in medicine, citations turn into sequential numbers in square brackets ordered by first appearance rather than alphabetically. Across all three, nothing in your text changes: the keys, the file, and the document stay identical while only the CSL file swaps, which is the whole point of the format and the reason to set it up early.",
        ],
      },
      {
        h2: "Running citations in the browser",
        body: [
          "On this site, the Pro citation options accept two uploads: a .bib file with the references and a .csl file with the chosen style. Everything runs inside the browser worker, where citeproc is part of the same Pandoc engine that performs the conversion, so keys resolve exactly as they would on a command line.",
          "The workflow is short: write the document with at-keys as usual, keep one .bib file per project, drop in the style file the target journal requires, and convert. Changing journals later then means uploading a different .csl file, not rewriting any of your citations.",
        ],
      },
      {
        h2: "Word manuscripts with citations",
        body: [
          "If the manuscript is a .docx, the citation keys are usually plain text inserted by Zotero, Mendeley or EndNote. Conversion preserves that text, but it does not reconstruct a citation manager's internal fields; the .bib file remains the source of truth. Export the bibliography from your reference manager before converting, then keep the at-keys in the document consistent with that file.",
          "In this browser converter, drop the Word file, open the Pro citation options, upload the .bib and the journal's .csl, and convert. The output Markdown carries formatted citations and a reference list rendered by the same citeproc engine as the command line, so the manuscript never has to leave your machine.",
        ],
      },
      {
        h2: "Common errors and fixes",
        body: [
          "The most frequent failure is a key mismatch: the text cites a key the .bib file does not define, and pandoc leaves the raw bracketed text in the output while logging a warning about the missing reference. Check the spelling of the key and confirm the intended file was actually uploaded.",
          "Case problems trace back to the title field, where acronyms and proper nouns arrive lowercased when the style demands it; the double-brace protection in the .bib file exists to prevent that. Missing fields surface as blanks or incomplete citations, so a spot check of one rendered bibliography entry catches most issues before submission.",
        ],
      },
      {
        h2: "Browser output versus the command line",
        body: [
          "Because the browser version runs the same citeproc implementation inside the same Pandoc engine, formatted citations and the bibliography come out identical to what the command line would produce from the same inputs and versions. There is no simplified formatter in between.",
          "That equivalence makes the browser a legitimate place to prepare a submission draft: apply the style, check the rendered references, and hand reviewers a document whose citations already match the target journal. The converter on this site keeps .bib and .csl handling inside your browser, so unpublished manuscripts stay on your machine too.",
        ],
      },
    ],
    cta: "Convert with citations",
  },
  zh: {
    linkTitle: "浏览器里配 Pandoc CSL 引用",
    metaTitle: "Pandoc CSL 引用样式实战：APA、Chicago、Vancouver",
    metaDescription:
      "pandoc citeproc 如何把 at 键引用和 .bib 文献库排成 APA、Chicago 或 Vancouver 格式，以及在浏览器里上传 .csl 样式直接生效。文中包含 .bib 文件准备、样式选择与常见引用错误的排查步骤，适合论文与研究报告写作。",
    h1: "在浏览器里配置 Pandoc CSL 引用样式：APA、Chicago、Vancouver",
    intro: [
      "Pandoc 能把满是裸引用键的文档变成带格式化引用和文献列表的成品：机制是 citeproc（新版已内置），样式用 CSL 描述，命令行与浏览器行为一致。",
      "本文讲四件事：CSL 和样式文件从哪来；如何准备 BibTeX 文献库；同一输入在 APA、Chicago、Vancouver 下差在哪；哪些错误让成品留下字面引用键。",
    ],
    sections: [
      {
        h2: "CSL 是什么",
        body: [
          "CSL 是一种 XML 格式，精确规定引用和文献条目的长相：年份放哪、题名是否斜体、页码怎么缩写。主流样式都有对应文件，Zotero 样式仓库收录数千种。",
          "样式在文件里而不在代码里，切换规范只需换文件，不必改文档。期刊指定格式时通常点名样式，对应 .csl 文件可直接从仓库下载，无需配置。",
        ],
      },
      {
        h2: "citeproc 如何解析一条引用",
        body: [
          "源文档里引用用 at 符号内联书写：方括号里的键变成括号引用，写进句子的键变成叙事引用，作者名融入正文；页码等定位信息跟键写。",
          "转换时 citeproc 按键到文献库查条目，交给 CSL 样式排版；同一遍收集所有被引条目，在文档末尾生成文献列表，或用 id 为 refs 的区块指定位置。键只是标签，出错才会进输出。",
        ],
      },
      {
        h2: "获取样式文件",
        body: [
          "样式仓库支持按出版商或关键词搜索，一键下载 .csl。注意样式名：Chicago 有生成脚注的 note-bibliography 变体，也有 author-date 变体，两者是不同文件。",
          "期刊只给格式说明时，先在 Zotero 样式仓库搜期刊名。它跟踪数千种期刊，维护中的文件好过手工改的；实在没有，选最接近的母样式，草稿够用。",
        ],
      },
      {
        h2: "准备 .bib 文献库",
        body: [
          "文献库把键映射到元数据。BibTeX 记录以类型开头，如 article 或 book，接着是你起的键，再是 author、title、year、journal、DOI 等字段。键是正文里要敲的，短而好记，命名方案保持稳定。",
          "字段完整度直接反映在输出上：缺年份，APA 引用留空位；缺 DOI，读者要点的链接就没了。专有名词用双层大括号包在 title 里可保护大小写，否则 BibTeX 可能按规则把题名转小写。",
        ],
      },
      {
        h2: "同一输入，三种输出",
        body: [
          "取一行含方括号键和叙事键的原文。APA（author-date）下，方括号引用变成括号内姓名加年份，叙事引用变成作者名加括号年份，文献按字母排序；Chicago 的 note-bibliography 变体则输出编号脚注，首引完整、后引简写。",
          "Vancouver 是医学界常用样式，引用变成按首次出现顺序编号的方括号数字。三种版本间正文一字不改：键、文献库、文档原样，只换 CSL 文件。",
        ],
      },
      {
        h2: "在浏览器里跑引用处理",
        body: [
          "本站 Pro 引用选项接受两个上传：装参考文献的 .bib 和装样式的 .csl。处理全在浏览器 worker 里完成，citeproc 就是转换引擎的一部分，解析结果与命令行一致。",
          "流程很短：照常写带 at 键的文档，每项目一个 .bib，放入目标期刊要的样式文件再转换。换期刊只需换传 .csl，不用重写引用。",
        ],
      },
      {
        h2: "带引用的 Word 手稿",
        body: [
          "如果手稿是 .docx，引用键通常是 Zotero、Mendeley 或 EndNote 插入的纯文本。转换会保留这些文本，但不会重建文献管理器的内部字段；真正的依据仍是 .bib 文件。转换前先从文献管理器导出文献库，并让正文里的 at 键与该文件保持一致。",
          "在本站转换器里，拖入 Word 文件，打开 Pro 引用选项，上传 .bib 和目标期刊的 .csl，然后转换。输出的 Markdown 会带上格式化引用和由同一套 citeproc 引擎生成的文献列表，手稿全程不必离开你的机器。",
        ],
      },
      {
        h2: "常见错误与排查",
        body: [
          "最高频的失败是键不匹配：正文引用的键在 .bib 里没定义，Pandoc 会把原始方括号文本留在输出里，并记录找不到引用的警告；检查拼写，确认上传的是想用的文件。",
          "大小写问题出在 title 字段：样式要求时缩写和专名会被转小写，双层大括号保护就是为此存在的。字段缺失表现为空白或残缺引用，投稿前抽查一条渲染后的文献条目即可。",
        ],
      },
      {
        h2: "浏览器输出与命令行对比",
        body: [
          "浏览器版跑同一个 citeproc 实现，嵌在同一个 Pandoc 引擎里。输入相同、版本相同时，排版后的引用和文献列表与命令行产出一致。",
          "这种等价性让浏览器成为准备投稿初稿的正经场所。本站的 .bib 与 .csl 处理全程留在浏览器里，未发表的手稿不离开你的机器。",
        ],
      },
    ],
    cta: "带引用转换",
  },
  de: {
    linkTitle: "Pandoc-CSL-Zitate im Browser",
    metaTitle: "Pandoc CSL-Zitate: APA-, Chicago- und Vancouver-Setup",
    metaDescription:
      "Wie pandoc citeproc At-Zeichen-Zitate und eine .bib-Datei in APA-, Chicago- oder Vancouver-Format verwandelt und wie Sie .csl-Stile im Browser anwenden.",
    h1: "Pandoc CSL-Zitierstile im Browser konfigurieren: APA, Chicago, Vancouver",
    intro: [
      "Pandoc verwandelt ein Dokument voller nackter Zitierschlüssel in eine fertige Arbeit mit formatierten Zitaten im Text und einem Literaturverzeichnis. Die Maschinerie dahinter ist citeproc, inzwischen fest in pandoc eingebaut, und die Stile, denen es folgt, sind in CSL geschrieben, der Citation Style Language. Beide verhalten sich identisch, egal ob pandoc auf der Kommandozeile läuft oder als WebAssembly kompiliert in einem Browser-Tab.",
      "Diese Anleitung behandelt, was CSL ist und wo Sie Stildateien bekommen, wie Sie ein BibTeX-Literaturverzeichnis so vorbereiten, dass citeproc zuverlässig damit arbeitet, was sich bei APA, Chicago und Vancouver für denselben Input tatsächlich ändert und welche Fehler literale Zitierschlüssel im fertigen Text hinterlassen.",
    ],
    sections: [
      {
        h2: "Was CSL ist",
        body: [
          "CSL steht für Citation Style Language, ein XML-Format, das exakt beschreibt, wie ein Zitat und ein Literaturverzeichniseintrag aussehen sollen: wo das Jahr steht, ob Titel kursiv gesetzt werden, wie Seitenbereiche zusammengezogen werden. Jeder große Stil existiert als CSL-Datei, und allein das Zotero Style Repository beherbergt Tausende davon, von APA und Chicago bis zu den Hausstilen einzelner Fachzeitschriften.",
          "Weil der Stil in einer Datei lebt und nicht im Code, bedeutet ein Wechsel der Konventionen, die Datei zu tauschen statt das Dokument zu bearbeiten. Zeitschriften, die ein bestimmtes Format vorschreiben, nennen es meist beim Namen, und die passende CSL-Datei lässt sich ohne eigene Konfiguration aus dem Repository herunterladen.",
        ],
      },
      {
        h2: "Wie citeproc ein Zitat auflöst",
        body: [
          "Im Quelldokument werden Zitate inline mit dem At-Zeichen geschrieben. Ein Schlüssel in eckigen Klammern wird zum Klammerzitat, während ein direkt im Satz verwendeter Schlüssel zu einem narrativen Zitat wird, bei dem der Autorenname Teil des Fließtexts ist. Seiten- und Kapitelangaben reisen mit dem Schlüssel, sodass sie innerhalb der Klammern mitgeführt werden.",
          "Beim Konvertieren liest citeproc jeden Schlüssel, schlägt ihn in der Bibliographiedatei nach und übergibt den aufgelösten Eintrag zur Formatierung an den CSL-Stil. Derselbe Durchlauf sammelt alle zitierten Einträge und hängt am Ende des Dokuments ein Literaturverzeichnis an – oder dort, wo ein Block mit der ID refs die Stelle markiert. Schlüssel sind von Ihnen gewählte Etiketten und erscheinen nie in der Ausgabe, es sei denn, etwas ist schiefgegangen.",
        ],
      },
      {
        h2: "Die Stildatei besorgen",
        body: [
          "Das Zotero Style Repository ermöglicht die Suche nach Verlag oder Stichwort und den Download einer .csl-Datei mit einem Klick. Lesen Sie Stilnamen genau: Chicago gibt es als note-bibliography-Variante, die Fußnoten erzeugt, und als author-date-Variante, die Klammerzitate erzeugt – und das sind zwei verschiedene Dateien.",
          "Wenn eine Zeitschrift nur Formatierungsanweisungen statt einer Datei veröffentlicht, suchen Sie zuerst im Repository nach dem Zeitschriftennamen. Es erfasst Tausende von Zeitschriften, und eine gepflegte Datei schlägt eine handbearbeitete. Findet sich nichts, ist der nächstliegende übergeordnete Stil für Entwürfe meist akzeptabel.",
        ],
      },
      {
        h2: "Die .bib-Datei vorbereiten",
        body: [
          "Die Bibliographiedatei bildet Schlüssel auf Metadaten ab. Im BibTeX-Format beginnt jeder Eintrag mit einem Typ wie article, book oder inproceedings, gefolgt von einem von Ihnen erfundenen Schlüssel, dann Felder wie author, title, year, journal und DOI. Der Schlüssel ist das, was Sie im Text tippen, also schlägt kurz und einprägsam lang und präzise, und ein stabiles Schema aus Autor, Jahr und einem Wort hält Entwürfe auch Jahre später lesbar.",
          "Die Vollständigkeit der Felder zeigt sich direkt in der Ausgabe. Ein fehlendes Jahr hinterlässt eine leere Stelle in einem APA-Zitat, und ein fehlender DOI lässt den Link verschwinden, dem Leser folgen würden. Eigennamen in doppelten geschweiften Klammern im title-Feld schützen ihre Großschreibung, weil BibTeX Titel sonst den Stilregeln zuliebe kleinschreiben kann.",
        ],
      },
      {
        h2: "Ein Input, drei Ausgaben",
        body: [
          "Nehmen Sie eine einzige Zeile mit einem Schlüssel in Klammern und einem narrativen Schlüssel. Unter APA, einem author-date-Stil, wird das Klammerzitat zu Name und Jahr in Klammern, das narrative zum Autor gefolgt vom Jahr in Klammern, und das Literaturverzeichnis wird alphabetisch sortiert mit hängendem Einzug. Unter Chicago note-bibliography werden dieselben Zitate zu nummerierten Fußnoten, bei der ersten Nennung vollständig, danach gekürzt.",
          "Unter Vancouver, in der Medizin üblich, werden Zitate zu fortlaufenden Nummern in eckigen Klammern, geordnet nach dem ersten Auftreten statt alphabetisch. In allen drei Fällen ändert sich an Ihrem Text nichts: Schlüssel, Datei und Dokument bleiben identisch, nur die CSL-Datei wird getauscht – das ist der ganze Sinn des Formats und der Grund, es früh einzurichten.",
        ],
      },
      {
        h2: "Zitate im Browser verarbeiten",
        body: [
          "Auf dieser Website akzeptieren die Pro-Zitatoptionen zwei Uploads: eine .bib-Datei mit den Referenzen und eine .csl-Datei mit dem gewählten Stil. Alles läuft im Browser-Worker, wo citeproc Teil derselben Pandoc-Engine ist, die die Konvertierung durchführt – Schlüssel werden also exakt wie auf der Kommandozeile aufgelöst.",
          "Der Arbeitsablauf ist kurz: Schreiben Sie das Dokument wie gewohnt mit At-Schlüsseln, halten Sie eine .bib-Datei pro Projekt bereit, legen Sie die Stildatei bei, die die Zielzeitschrift verlangt, und konvertieren Sie. Ein späterer Zeitschriftenwechsel bedeutet dann, eine andere .csl-Datei hochzuladen, statt irgendein Zitat neu zu schreiben.",
        ],
      },
      {
        h2: "Word-Manuskripte mit Zitaten",
        body: [
          "Wenn das Manuskript eine .docx ist, sind die Zitierschlüssel meist reiner Text, den Zotero, Mendeley oder EndNote eingefügt hat. Die Konvertierung erhält diesen Text, rekonstruiert aber keine internen Felder eines Literaturverwaltungsprogramms; die .bib-Datei bleibt die Quelle der Wahrheit. Exportieren Sie die Bibliographie vor der Konvertierung und halten Sie die At-Schlüssel im Dokument konsistent mit dieser Datei.",
          "Laden Sie in diesem Browser-Konverter die Word-Datei hoch, öffnen Sie die Pro-Zitatoptionen, laden Sie die .bib-Datei und den .csl-Stil der Zeitschrift hoch und konvertieren Sie. Das Ausgabe-Markdown enthält formatierte Zitate und ein Literaturverzeichnis, das dieselbe citeproc-Engine wie die Kommandozeile rendert – das Manuskript muss Ihren Rechner nie verlassen.",
        ],
      },
      {
        h2: "Häufige Fehler und Lösungen",
        body: [
          "Der häufigste Fehler ist ein Schlüsselmismatch: Der Text zitiert einen Schlüssel, den die .bib-Datei nicht definiert, und pandoc lässt den rohen Klammerausdruck in der Ausgabe stehen, während es eine Warnung über die fehlende Referenz protokolliert. Prüfen Sie die Schreibweise des Schlüssels und ob wirklich die gewünschte Datei hochgeladen wurde.",
          "Probleme mit der Groß- und Kleinschreibung gehen auf das title-Feld zurück, wo Akronyme und Eigennamen kleingeschrieben ankommen, wenn der Stil es verlangt; der Schutz durch doppelte geschweifte Klammern in der .bib-Datei existiert genau dafür. Fehlende Felder zeigen sich als Leerstellen oder unvollständige Zitate – eine Stichprobe bei einem gerenderten Literaturverzeichniseintrag fängt die meisten Probleme vor der Einreichung ab.",
        ],
      },
      {
        h2: "Browser-Ausgabe versus Kommandozeile",
        body: [
          "Weil die Browser-Version dieselbe citeproc-Implementierung in derselben Pandoc-Engine ausführt, kommen formatierte Zitate und Literaturverzeichnis bei gleichen Eingaben und Versionen identisch heraus wie auf der Kommandozeile. Es gibt keinen vereinfachten Formatierer dazwischen.",
          "Diese Gleichwertigkeit macht den Browser zu einem legitimen Ort, um einen Einreichungsentwurf vorzubereiten: Stil anwenden, gerenderte Referenzen prüfen und Gutachtern ein Dokument übergeben, dessen Zitate bereits zur Zielzeitschrift passen. Der Konverter auf dieser Website hält die Verarbeitung von .bib und .csl in Ihrem Browser, sodass auch unveröffentlichte Manuskripte auf Ihrem Rechner bleiben.",
        ],
      },
    ],
    cta: "Mit Zitaten konvertieren",
  },
  es: {
    linkTitle: "Citas CSL de Pandoc en el navegador",
    metaTitle: "Citas CSL con Pandoc: APA, Chicago y Vancouver",
    metaDescription:
      "Cómo pandoc citeproc convierte citas con arroba y un archivo .bib en formato APA, Chicago o Vancouver, y cómo aplicar un estilo .csl en el navegador.",
    h1: "Configurar estilos de cita CSL de Pandoc en el navegador: APA, Chicago, Vancouver",
    intro: [
      "Pandoc puede convertir un documento lleno de claves de cita sueltas en un trabajo terminado con citas en el texto formateadas y una bibliografía. La maquinaria es citeproc, ahora integrado en el propio pandoc, y los estilos que sigue están escritos en CSL, el Citation Style Language. Ambos se comportan igual tanto si pandoc se ejecuta en la línea de comandos como si se compila a WebAssembly dentro de una pestaña del navegador.",
      "Esta guía cubre qué es CSL y de dónde sacar los archivos de estilo, cómo preparar una bibliografía BibTeX en la que citeproc pueda confiar, qué cambia realmente entre la salida en APA, Chicago y Vancouver para la misma entrada, y qué errores dejan claves de cita literales en el texto final.",
    ],
    sections: [
      {
        h2: "Qué es CSL",
        body: [
          "CSL significa Citation Style Language, un formato XML que describe con exactitud cómo debe verse una cita y una entrada bibliográfica: dónde va el año, si los títulos van en cursiva, cómo se comprimen los rangos de páginas. Todos los estilos importantes existen como archivo CSL, y solo el Zotero Style Repository alberga miles de ellos, desde APA y Chicago hasta los estilos propios de revistas concretas.",
          "Como el estilo vive en un archivo y no en el código, cambiar de convención significa cambiar el archivo, no editar el documento. Las revistas que exigen un formato concreto suelen indicarlo por nombre, y el archivo CSL correspondiente se puede descargar del repositorio sin configuración alguna por tu parte.",
        ],
      },
      {
        h2: "Cómo resuelve citeproc una cita",
        body: [
          "En el documento fuente, las citas se escriben en línea con el signo de arroba. Una clave entre corchetes se convierte en una cita parentética, mientras que una clave usada directamente en la frase se convierte en una cita narrativa en la que el nombre del autor forma parte del texto. Los localizadores viajan con la clave, así que las referencias a páginas y capítulos van dentro de los corchetes.",
          "Al convertir, citeproc lee cada clave, la busca en el archivo bibliográfico y entrega la entrada resuelta al estilo CSL para darle formato. La misma pasada recoge todas las entradas citadas y añade una lista de referencias al final del documento, o donde un bloque con el id refs marque el lugar. Las claves son etiquetas que eliges tú y nunca aparecen en la salida a menos que algo haya fallado.",
        ],
      },
      {
        h2: "Conseguir el archivo de estilo",
        body: [
          "El Zotero Style Repository permite buscar por editorial o palabra clave y descargar un archivo .csl con un clic. Lee bien los nombres de los estilos: Chicago existe como variante note-bibliography, que genera notas al pie, y como variante author-date, que genera citas parentéticas, y son dos archivos distintos.",
          "Cuando una revista publica instrucciones de formato en lugar de un archivo, busca primero el nombre de la revista en el repositorio. Este sigue miles de revistas, y un archivo mantenido supera a uno editado a mano. Si no aparece nada, el estilo padre más cercano suele ser aceptable para borradores.",
        ],
      },
      {
        h2: "Preparar el archivo .bib",
        body: [
          "El archivo bibliográfico asocia claves con metadatos. En formato BibTeX cada entrada empieza con un tipo como article, book o inproceedings, seguido de una clave que inventas tú, y después campos como author, title, year, journal y DOI. La clave es lo que tecleas en el texto, así que corta y memorable gana a larga y precisa, y un esquema estable de autor, año y una palabra mantiene los borradores legibles años después.",
          "La completitud de los campos se refleja directamente en la salida. Un año ausente deja un hueco en una cita APA, y un DOI ausente elimina el enlace que los lectores seguirían. Envolver los nombres propios en dobles llaves dentro del campo title protege sus mayúsculas, porque BibTeX podría pasar los títulos a minúsculas para cumplir las reglas del estilo.",
        ],
      },
      {
        h2: "Una entrada, tres salidas",
        body: [
          "Toma una sola línea con una clave entre corchetes y una clave narrativa. Bajo APA, un estilo author-date, la cita entre corchetes se convierte en nombre y año entre paréntesis, la narrativa en el autor seguido del año entre paréntesis, y la bibliografía se ordena alfabéticamente con sangría francesa. Bajo Chicago note-bibliography, las mismas citas se convierten en notas al pie numeradas, completas en la primera mención y abreviadas después.",
          "Bajo Vancouver, habitual en medicina, las citas se convierten en números secuenciales entre corchetes ordenados por primera aparición y no alfabéticamente. En las tres variantes nada cambia en tu texto: las claves, el archivo y el documento se mantienen idénticos mientras solo se intercambia el archivo CSL, que es precisamente la idea del formato y la razón para configurarlo pronto.",
        ],
      },
      {
        h2: "Ejecutar las citas en el navegador",
        body: [
          "En este sitio, las opciones de citas Pro aceptan dos subidas: un archivo .bib con las referencias y un archivo .csl con el estilo elegido. Todo se ejecuta dentro del worker del navegador, donde citeproc forma parte del mismo motor Pandoc que realiza la conversión, así que las claves se resuelven exactamente como en la línea de comandos.",
          "El flujo es corto: escribe el documento con claves de arroba como siempre, mantén un archivo .bib por proyecto, coloca el archivo de estilo que exige la revista de destino y convierte. Cambiar de revista más adelante significa subir un archivo .csl distinto, no reescribir ninguna cita.",
        ],
      },
      {
        h2: "Manuscritos Word con citas",
        body: [
          "Si el manuscrito es un .docx, las claves de cita suelen ser texto plano insertado por Zotero, Mendeley o EndNote. La conversión conserva ese texto, pero no reconstruye los campos internos de un gestor de referencias; el archivo .bib sigue siendo la fuente de verdad. Exporta la bibliografía desde tu gestor antes de convertir y mantén las claves at del documento coherentes con ese archivo.",
          "En este conversor del navegador, arrastra el archivo Word, abre las opciones Pro de citas, sube el .bib y el .csl de la revista, y convierte. El Markdown de salida lleva citas formateadas y una lista de referencias generada por el mismo motor citeproc que la línea de comandos, así que el manuscrito nunca tiene que salir de tu máquina.",
        ],
      },
      {
        h2: "Errores frecuentes y soluciones",
        body: [
          "El fallo más frecuente es una clave que no coincide: el texto cita una clave que el archivo .bib no define, y pandoc deja el texto en crudo entre corchetes en la salida mientras registra una advertencia sobre la referencia que falta. Revisa la ortografía de la clave y confirma que realmente subiste el archivo previsto.",
          "Los problemas de mayúsculas vienen del campo title, donde los acrónimos y nombres propios llegan en minúsculas cuando el estilo lo exige; la protección con dobles llaves en el archivo .bib existe para evitarlo. Los campos que faltan aparecen como huecos o citas incompletas, así que una comprobación rápida de una entrada bibliográfica ya renderizada detecta la mayoría de los problemas antes de enviar el trabajo.",
        ],
      },
      {
        h2: "Salida del navegador frente a la línea de comandos",
        body: [
          "Como la versión de navegador ejecuta la misma implementación de citeproc dentro del mismo motor Pandoc, las citas formateadas y la bibliografía salen idénticas a lo que produciría la línea de comandos con las mismas entradas y versiones. No hay ningún formateador simplificado en medio.",
          "Esa equivalencia convierte al navegador en un lugar legítimo para preparar un borrador de envío: aplica el estilo, comprueba las referencias renderizadas y entrega a los revisores un documento cuyas citas ya coinciden con la revista de destino. El conversor de este sitio mantiene el manejo de .bib y .csl dentro de tu navegador, así que los manuscritos inéditos también se quedan en tu equipo.",
        ],
      },
    ],
    cta: "Convertir con citas",
  },
  ja: {
    linkTitle: "ブラウザで使う Pandoc CSL 引用",
    metaTitle: "Pandoc CSL引用の設定：APA・Chicago・Vancouver対応",
    metaDescription:
      "pandoc citeproc が @ キー形式の引用と .bib 文献ファイルを APA・Chicago・Vancouver 形式に整形する仕組みと、ブラウザ上で .csl スタイルファイルをアップロードして適用する方法をわかりやすく解説します。",
    h1: "ブラウザで Pandoc CSL 引用スタイルを設定する：APA・Chicago・Vancouver",
    intro: [
      "Pandoc は、引用キーだけが並んだ文書を、本文中の整形済み引用と文献リストを備えた完成形へと変換できます。その仕組みの中核は citeproc で、現在は pandoc 本体に組み込まれており、従うスタイルは CSL（Citation Style Language）で記述されています。pandoc をコマンドラインで動かしても、WebAssembly にコンパイルしてブラウザのタブ内で動かしても、挙動はまったく同じです。",
      "本記事では、CSL とは何か・スタイルファイルの入手先、citeproc が信頼できる BibTeX 文献ファイルの作り方、同じ入力が APA・Chicago・Vancouver でどう変わるのか、そして完成テキストに引用キーがそのまま残ってしまう原因となるミスについて解説します。",
    ],
    sections: [
      {
        h2: "CSL とは",
        body: [
          "CSL は Citation Style Language の略で、引用と文献エントリーの見た目を厳密に記述する XML 形式です。年をどこに置くか、タイトルをイタリックにするか、ページ範囲をどう圧縮するか、といった点まで定義します。主要なスタイルはすべて CSL ファイルとして存在し、Zotero Style Repository だけでも APA や Chicago から個別ジャーナルのハウススタイルまで数千種類が公開されています。",
          "スタイルはコードではなくファイルとして存在するため、規約を切り替えるには文書を編集するのではなくファイルを差し替えるだけで済みます。特定のフォーマットを義務付けるジャーナルはたいていスタイル名を明示しており、対応する CSL ファイルはリポジトリから設定不要でダウンロードできます。",
        ],
      },
      {
        h2: "citeproc が引用を解決する仕組み",
        body: [
          "原稿の中で、引用は @ 記号を使ってインラインで書きます。角括弧で囲んだキーは括弧付き引用になり、文中に直接書いたキーは著者名が本文の一部となる叙述引用になります。ページや章などのロケーターはキーと一緒に記述するため、角括弧の中に含められます。",
          "変換時、citeproc は各キーを読み取り、文献ファイルで照合し、解決したエントリーを CSL スタイルに渡して整形します。同じパスで引用されたすべてのエントリーが集められ、文書末尾、または id が refs のブロック要素で指定した位置に参考文献リストが追加されます。キーは自分で決めるラベルであり、何か問題が起きない限り出力に現れることはありません。",
        ],
      },
      {
        h2: "スタイルファイルの入手",
        body: [
          "Zotero Style Repository では出版社名やキーワードで検索でき、ワンクリックで .csl ファイルをダウンロードできます。スタイル名は注意深く読みましょう。Chicago には脚注を生成する note-bibliography 版と、括弧付き引用を生成する author-date 版があり、両者は別ファイルです。",
          "ジャーナルがファイルではなく書式の指示だけを公開している場合は、まずリポジトリでジャーナル名を検索してください。数千誌が収録されており、メンテナンスされているファイルは手編集のものより確実です。見つからない場合は、最も近い親スタイルを使えば草稿としては十分なことがほとんどです。",
        ],
      },
      {
        h2: ".bib ファイルの準備",
        body: [
          "文献ファイルはキーとメタデータを対応付けます。BibTeX 形式では、各エントリーが article・book・inproceedings などのタイプで始まり、続いて自分で決めるキー、さらに author、title、year、journal、DOI などのフィールドが並びます。キーは本文中で入力するものなので、長く正確なものより短く覚えやすいものが適しており、著者・年・単語のような安定した命名規則にしておくと、数年後に見返しても草稿が読みやすいままです。",
          "フィールドの充実度はそのまま出力に表れます。年が欠ければ APA の引用に空白ができ、DOI が欠ければ読者がたどるはずのリンクが消えます。title フィールド内で固有名詞を二重の波括弧で囲むと大文字表記が保護されます。BibTeX はスタイルの規則に合わせてタイトルを小文字化することがあるためです。",
        ],
      },
      {
        h2: "同じ入力、三つの出力",
        body: [
          "角括弧付きキーと叙述キーを 1 つずつ含む 1 行を例に考えます。author-date 系の APA では、角括弧の引用は括弧内の姓と年に、叙述引用は著者名の後に括弧付きの年が続く形になり、文献リストはアルファベット順に並びハンギングインデントが付きます。Chicago の note-bibliography 版では、同じ引用が番号付き脚注になり、初出は完全形式、以降は短縮形式になります。",
          "医学分野で一般的な Vancouver では、引用はアルファベット順ではなく初出順に番号付けされた角括弧内の連番になります。三つすべてで本文は一字も変わりません。キーも .bib ファイルも文書も同一のまま、差し替えるのは CSL ファイルだけです。これこそがこのフォーマットの趣旨であり、早めに設定しておくべき理由です。",
        ],
      },
      {
        h2: "ブラウザで引用処理を実行する",
        body: [
          "このサイトでは、Pro の引用オプションで 2 つのファイルをアップロードできます。参考文献を収めた .bib ファイルと、使いたいスタイルの .csl ファイルです。処理はすべてブラウザの worker 内で行われ、citeproc は変換を実行する Pandoc エンジンと同じ仕組みの一部なので、キーの解決結果はコマンドラインとまったく同じです。",
          "手順は短く、いつもどおり @ キーで文書を書き、プロジェクトごとに .bib ファイルを 1 つ用意し、投稿先ジャーナルが要求するスタイルファイルを載せて変換するだけです。後で投稿先を変える場合も、引用を書き直すのではなく、別の .csl ファイルをアップロードすれば済みます。",
        ],
      },
      {
        h2: "引用付きの Word 原稿",
        body: [
          "原稿が .docx の場合、引用キーは通常 Zotero、Mendeley、EndNote が挿入したプレーンテキストです。変換はそのテキストを保持しますが、文献管理ソフトの内部フィールドを復元するわけではありません。信頼できる情報源は .bib ファイルのままです。変換前に文献管理ソフトから文献リストを書き出し、本文中の at キーをそのファイルと一致させておきます。",
          "このブラウザコンバーターでは、Word ファイルをドロップし、Pro の引用オプションを開き、.bib とジャーナルの .csl をアップロードして変換します。出力される Markdown には、コマンドラインと同じ citeproc エンジンで整形された引用と参考文献リストが含まれ、原稿はマシンの外に出ません。",
        ],
      },
      {
        h2: "よくあるエラーと対処法",
        body: [
          "最も多い失敗はキーの不一致です。本文が引用しているキーが .bib ファイルに定義されておらず、pandoc は見つからない参照について警告を出しながら、角括弧付きの生テキストを出力に残します。キーのスペルを確認し、意図したファイルが実際にアップロードされているか確かめてください。",
          "大文字小文字の問題は title フィールドに起因します。スタイルが要求すると、頭字語や固有名詞が小文字化されてしまいますが、.bib ファイルの二重波括弧による保護はそれを防ぐためにあります。フィールド欠落は空白や不完全な引用として現れるので、提出前にレンダリング済みの文献エントリーを 1 件点検すれば、大半の問題を発見できます。",
        ],
      },
      {
        h2: "ブラウザ出力とコマンドラインの比較",
        body: [
          "ブラウザ版は同じ Pandoc エンジン内で同じ citeproc 実装を動かすため、入力とバージョンが同じなら、整形済みの引用と文献リストはコマンドラインが生成するものと同一になります。間に簡易的なフォーマッターは挟まっていません。",
          "この等価性により、ブラウザは投稿用ドラフトを用意する正当な場所になります。スタイルを適用し、レンダリングされた参考文献を確認し、引用がすでに投稿先ジャーナルに合致した文書を査読者に渡せます。このサイトのコンバーターは .bib と .csl の処理をブラウザ内に留めるため、未公開の原稿も自分のマシンから出ません。",
        ],
      },
    ],
    cta: "引用付きで変換",
  },
  fr: {
    linkTitle: "Citations CSL Pandoc dans le navigateur",
    metaTitle: "Citations CSL avec Pandoc : APA, Chicago, Vancouver",
    metaDescription:
      "Comment pandoc citeproc transforme des citations et un fichier .bib en format APA, Chicago ou Vancouver, et comment appliquer un style .csl dans le navigateur.",
    h1: "Configurer les styles de citation CSL de Pandoc dans le navigateur : APA, Chicago, Vancouver",
    intro: [
      "Pandoc peut transformer un document rempli de clés de citation nues en un texte abouti avec des citations formatées dans le corps et une bibliographie. Le mécanisme, c'est citeproc, désormais intégré à pandoc lui-même, et les styles qu'il applique sont écrits en CSL, le Citation Style Language. Les deux se comportent à l'identique, que pandoc s'exécute en ligne de commande ou compilé en WebAssembly dans un onglet du navigateur.",
      "Ce guide explique ce qu'est CSL et où trouver les fichiers de style, comment préparer une bibliographie BibTeX à laquelle citeproc peut se fier, ce qui change réellement entre les sorties APA, Chicago et Vancouver pour une même entrée, et quelles erreurs laissent des clés de citation littérales dans le texte final.",
    ],
    sections: [
      {
        h2: "Qu'est-ce que CSL",
        body: [
          "CSL signifie Citation Style Language, un format XML qui décrit exactement l'aspect d'une citation et d'une entrée bibliographique : où placer l'année, si les titres sont en italique, comment les plages de pages se contractent. Tous les grands styles existent sous forme de fichier CSL, et le Zotero Style Repository en héberge à lui seul des milliers, d'APA et Chicago aux styles maison de revues individuelles.",
          "Parce que le style vit dans un fichier et non dans le code, changer de convention revient à changer de fichier, pas à modifier le document. Les revues qui imposent un format précis le désignent généralement par son nom, et le fichier CSL correspondant se télécharge depuis le dépôt sans aucune configuration de votre côté.",
        ],
      },
      {
        h2: "Comment citeproc résout une citation",
        body: [
          "Dans le document source, les citations s'écrivent en ligne avec l'arobase. Une clé entre crochets devient une citation entre parenthèses, tandis qu'une clé employée directement dans la phrase devient une citation narrative où le nom de l'auteur fait partie du texte. Les localisateurs voyagent avec la clé : les références aux pages et chapitres se logent à l'intérieur des crochets.",
          "À la conversion, citeproc lit chaque clé, la recherche dans le fichier bibliographique et transmet l'entrée résolue au style CSL pour la mise en forme. Le même passage collecte toutes les entrées citées et ajoute une liste de références à la fin du document, ou à l'endroit marqué par un bloc portant l'id refs. Les clés sont des étiquettes que vous choisissez et n'apparaissent jamais dans la sortie, sauf si quelque chose a mal tourné.",
        ],
      },
      {
        h2: "Obtenir le fichier de style",
        body: [
          "Le Zotero Style Repository permet de rechercher par éditeur ou par mot-clé et de télécharger un fichier .csl en un clic. Lisez attentivement les noms de styles : Chicago existe en variante note-bibliography, qui produit des notes de bas de page, et en variante author-date, qui produit des citations entre parenthèses, et ce sont deux fichiers différents.",
          "Quand une revue publie des consignes de mise en forme plutôt qu'un fichier, cherchez d'abord son nom dans le dépôt. Celui-ci suit des milliers de revues, et un fichier maintenu vaut mieux qu'un fichier retouché à la main. Si rien ne correspond, le style parent le plus proche convient généralement pour les brouillons.",
        ],
      },
      {
        h2: "Préparer le fichier .bib",
        body: [
          "Le fichier bibliographique fait correspondre des clés à des métadonnées. Au format BibTeX, chaque entrée commence par un type comme article, book ou inproceedings, suivi d'une clé que vous inventez, puis de champs comme author, title, year, journal et DOI. La clé est ce que vous tapez dans le texte : court et mémorable l'emporte sur long et précis, et un schéma stable du type auteur, année et un mot garde vos brouillons lisibles des années plus tard.",
          "La complétude des champs se voit directement dans la sortie. Une année manquante laisse un emplacement vide dans une citation APA, et un DOI manquant supprime le lien que les lecteurs suivraient. Entourer les noms propres de doubles accolades dans le champ title protège leur capitalisation, car BibTeX peut sinon mettre les titres en minuscules pour satisfaire les règles du style.",
        ],
      },
      {
        h2: "Une entrée, trois sorties",
        body: [
          "Prenons une seule ligne avec une clé entre crochets et une clé narrative. Sous APA, un style author-date, la citation entre crochets devient un nom et une année entre parenthèses, la citation narrative devient l'auteur suivi de l'année entre parenthèses, et la bibliographie est triée alphabétiquement avec des retraits suspendus. Sous Chicago note-bibliography, les mêmes citations deviennent des notes de bas de page numérotées, complètes à la première mention et abrégées ensuite.",
          "Sous Vancouver, courant en médecine, les citations deviennent des numéros séquentiels entre crochets, ordonnés par première apparition plutôt qu'alphabétiquement. Dans les trois cas, rien ne change dans votre texte : les clés, le fichier et le document restent identiques tandis que seul le fichier CSL est remplacé, ce qui est toute la raison d'être du format et la raison de le mettre en place tôt.",
        ],
      },
      {
        h2: "Exécuter les citations dans le navigateur",
        body: [
          "Sur ce site, les options de citation Pro acceptent deux téléversements : un fichier .bib avec les références et un fichier .csl avec le style choisi. Tout s'exécute dans le worker du navigateur, où citeproc fait partie du même moteur Pandoc que celui qui effectue la conversion, de sorte que les clés se résolvent exactement comme en ligne de commande.",
          "Le flux de travail est court : écrivez le document avec les clés à arobase comme d'habitude, gardez un fichier .bib par projet, déposez le fichier de style exigé par la revue cible et convertissez. Changer de revue plus tard signifie alors téléverser un autre fichier .csl, et non réécrire la moindre citation.",
        ],
      },
      {
        h2: "Manuscrits Word avec citations",
        body: [
          "Si le manuscrit est un .docx, les clés de citation sont généralement du texte brut inséré par Zotero, Mendeley ou EndNote. La conversion conserve ce texte, mais ne reconstruit pas les champs internes d'un gestionnaire de références ; le fichier .bib reste la source de vérité. Exportez la bibliographie depuis votre gestionnaire avant de convertir, puis gardez les clés at du document cohérentes avec ce fichier.",
          "Dans ce convertisseur de navigateur, déposez le fichier Word, ouvrez les options Pro de citation, téléversez le .bib et le .csl de la revue, puis convertissez. Le Markdown produit contient des citations formatées et une liste de références rendue par le même moteur citeproc que la ligne de commande : le manuscrit n'a jamais besoin de quitter votre machine.",
        ],
      },
      {
        h2: "Erreurs fréquentes et solutions",
        body: [
          "L'échec le plus fréquent est une clé qui ne correspond pas : le texte cite une clé que le fichier .bib ne définit pas, et pandoc laisse le texte brut entre crochets dans la sortie tout en consignant un avertissement sur la référence manquante. Vérifiez l'orthographe de la clé et confirmez que le fichier prévu a bien été téléversé.",
          "Les problèmes de casse remontent au champ title, où les sigles et noms propres arrivent en minuscules quand le style l'exige ; la protection par doubles accolades dans le fichier .bib existe pour l'éviter. Les champs manquants apparaissent comme des vides ou des citations incomplètes, donc une vérification ponctuelle d'une entrée bibliographique rendue repère la plupart des problèmes avant la soumission.",
        ],
      },
      {
        h2: "Sortie du navigateur face à la ligne de commande",
        body: [
          "Parce que la version navigateur exécute la même implémentation de citeproc dans le même moteur Pandoc, les citations formatées et la bibliographie sont identiques à ce que la ligne de commande produirait avec les mêmes entrées et versions. Il n'y a aucun formateur simplifié entre les deux.",
          "Cette équivalence fait du navigateur un endroit légitime pour préparer un brouillon de soumission : appliquez le style, vérifiez les références rendues et remettez aux relecteurs un document dont les citations correspondent déjà à la revue cible. Le convertisseur de ce site garde le traitement des .bib et .csl dans votre navigateur, de sorte que les manuscrits inédits restent eux aussi sur votre machine.",
        ],
      },
    ],
    cta: "Convertir avec les citations",
  },
};
