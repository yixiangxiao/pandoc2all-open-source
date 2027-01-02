// 文章：Docx 转 Markdown 后如何处理图片路径适配 Obsidian Vault（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "docx-to-markdown-obsidian-images",
  ctaPath: "/word-to-obsidian/",
  datePublished: "2026-10-10",
  dateModified: "2027-01-01",
  en: {
    linkTitle: "Docx to Obsidian: fix image paths",
    metaTitle: "Docx to Markdown for Obsidian: Getting Image Paths Right",
    metaDescription:
      "How pandoc extracts media from Word documents, why base64 inline images backfire in a vault, and a workflow that puts every screenshot in the right folder.",
    h1: "From docx to Obsidian: getting image paths right",
    intro: [
      "Text converts cleanly between Word and Markdown. Images are where migrations break: the moment a converted file moves into a vault, every screenshot needs to be a real file on disk at a path Obsidian can resolve from that note's location. Settle the image pipeline first and everything else is routine.",
      "This guide covers how pandoc pulls media out of a docx file, what lands on disk, and a repeatable workflow that ends with a working Obsidian note, plus the two classic traps: colliding image names across documents, and Windows vector formats that Obsidian cannot display.",
    ],
    sections: [
      {
        h2: "Why images are the hard part",
        body: [
          "A docx file is a zip archive. The paragraphs live in XML, but every screenshot, chart, and diagram sits in a media folder inside that archive, referenced through internal relationships rather than filesystem paths. Nothing you see in Word corresponds to what a Markdown file needs afterward, so a converter has to rewrite text and unpack binaries at the same time.",
          "Skip the unpacking half and you get a note full of links that point nowhere. Obsidian renders the broken placeholders without complaint, and the damage usually surfaces weeks later, when you open the note on a different device or share the vault with a colleague. Planning the image pipeline before converting is what separates a clean migration from a repair job.",
        ],
      },
      {
        h2: "How pandoc extracts media",
        body: [
          "Pandoc, the engine behind the converter on this site, handles extraction inside its docx reader. With media extraction enabled, every embedded image is written out under the name it carried in the package: image1.png, image2.jpeg, and so on, collected into a media folder that sits next to the converted document.",
          "The Markdown output references exactly those paths, so the note and its media folder travel as a set. Download the result as a ZIP and you receive both at once: the .md file plus every image it mentions. Unpack the archive anywhere and the links are already correct, because the references are relative to the note.",
          "Two details are worth knowing. Names come from the docx package, not from your captions, so a photo labeled Survey Site B may land as image7.png. And numbering restarts per document: every Word file begins at image1 again, which turns into a collision problem the moment several converted documents share one folder.",
        ],
      },
      {
        h2: "Base64 inline or a separate folder",
        body: [
          "Base64 mode takes the opposite approach: images are embedded directly in the Markdown as data URIs instead of being written to disk. The result is one self-contained file with no media folder to lose, which is convenient when a note has to travel as a single attachment or survive being pasted between tools.",
          "For a vault, real files usually win. Data URIs inflate size by about a third, and a few screenshots can push a note into multi-megabyte base64 text that makes the editor feel slow and renders diffs and version control useless. Real files can also be compressed or renamed once, fixing every note that references them; image data frozen inside a note can never be updated in one place.",
        ],
      },
      {
        h2: "Obsidian's attachment conventions",
        body: [
          "Obsidian lets you choose a layout, and two settings matter here. Under Files and links, Default location for new attachments decides where dropped images go: the vault root, the current folder, or a folder you name. Most vaults converge on one dedicated attachments folder for the whole vault.",
          "Converted Markdown arrives with relative references like media/image1.png, which Obsidian resolves against the note's own location, so placement is simple at first: keep the media folder beside the note. New link format controls what Obsidian writes going forward, and relative paths are the safest choice because notes keep working when the vault moves between machines or sync tools.",
        ],
      },
      {
        h2: "A workflow that works the first time",
        body: [
          "First, drop the docx into the converter on this site and keep the image mode on ZIP. The conversion runs entirely in your browser, so unpublished drafts never leave the machine, and the download contains the .md file plus its media folder, already wired together with relative paths.",
          "Second, unpack the ZIP into the vault folder where the note should live, keeping the .md and the media folder side by side. Open the vault and the images render on the first try, because every reference points at a file that actually exists one level away.",
          "Third, tidy up from inside Obsidian, not the file manager. Select an image, drag it into your attachments folder, and Obsidian moves the file and rewrites the reference in the same action. Moving files outside the app leaves stale links behind, because nothing rescans paths that changed behind its back.",
        ],
      },
      {
        h2: "When documents collide",
        body: [
          "Every Word document numbers its images from one, so ten converted papers contain ten different image1.png files. Copy them all into a shared attachments folder and you have silently overwritten nine of them. This is the most common way a migration looks finished and then loses figures weeks later, long after anyone remembers which file came from where.",
          "Batch conversion sidesteps this by giving each source document its own subdirectory inside the ZIP: one note with its media folder, then the next, with no shared namespace between them. If you do want a single vault-wide attachments folder, merge deliberately: rename each document's images with a meaningful prefix, then find and replace the old paths in the Markdown.",
        ],
      },
      {
        h2: "Formats Obsidian cannot render",
        body: [
          "Not everything in a docx is a PNG or JPEG. Office diagrams, Visio pastes, and some copy operations produce EMF and WMF, Windows vector formats that browsers cannot decode. Since Obsidian is built on browser technology, those images stay invisible no matter how correct the paths are, often leaving a figure-shaped hole in the note.",
          "After unpacking, sort the media folder by file type and pull out anything ending in .emf or .wmf. The cheapest fix is to go back to the source document, right-click the figure, and choose save as picture to export a PNG before converting. Then rename the export to match the reference, or edit the reference to match the file.",
        ],
      },
    ],
    cta: "Try the free converter",
  },
  zh: {
    linkTitle: "Docx 转 Obsidian：图片路径",
    metaTitle: "Docx 转 Markdown 适配 Obsidian：图片路径完全指南",
    metaDescription:
      "Pandoc 如何从 Word 文档抽取图片、base64 内嵌为什么不适合 vault，以及一套让每张截图各就各位的完整工作流。文中包含路径规则、附件目录设置和批量整理的实操步骤，适合把旧 Word 笔记迁移到 Obsidian 的读者，并附常见错误示例。",
    h1: "Docx 转 Markdown 之后：让图片路径适配 Obsidian Vault",
    intro: [
      "文字从 Word 转 Markdown 通常很顺利，图片才是迁移里最容易崩的一环：文件一进 vault，每张截图都得是磁盘上真实存在的文件，而且路径要能被 Obsidian 从笔记所在位置解析出来。先把图片链路定好，其余都是例行操作。",
      "这篇指南讲清楚 Pandoc 如何从 docx 里抽取媒体、结果在磁盘上长什么样，以及一套可重复的完整工作流，顺带覆盖两个经典坑：多文档图片重名，和 Obsidian 显示不了的 Windows 矢量格式。",
    ],
    sections: [
      {
        h2: "图片为什么最难搞",
        body: [
          "docx 本质是个 zip 压缩包：正文在 XML 里，而每张截图、图表、示意图都存在包内的 media 目录中，靠内部关系引用，不是文件系统路径。你在 Word 里看到的东西和 Markdown 之后需要的链接完全对不上，转换器必须同时改写文字和解包二进制。",
          "少了解包这一半，得到的就是满是死链的笔记。Obsidian 不会报错，只安静地渲染占位符，等你在另一台设备打开或把 vault 发给同事时才发现图片全没了。转换前定好图片策略，是干净迁移和事后抢修的分界线。",
        ],
      },
      {
        h2: "Pandoc 怎么抽取媒体",
        body: [
          "本站转换器背后的 Pandoc 在 docx reader 阶段就完成了媒体抽取：开启媒体提取后，每张内嵌图片按它在包内的原始文件名落盘，比如 image1.png、image2.jpeg，统一收进转换后文档旁边的 media 文件夹。",
          "Markdown 输出里的引用与这些路径一一对应，笔记和 media 文件夹是成套的。用 ZIP 方式下载，一次拿到 .md 加上它引用的全部图片；解压到任何位置链接都已是正确的，因为引用是相对笔记而言的。",
          "两个细节值得记住：文件名来自 docx 包内部而不是你的图注，一张标注 Survey Site B 的照片可能落盘成 image7.png；编号按文档独立，每个 Word 文件都从 image1 重新数起，多个文档共享目录时就会撞名。",
        ],
      },
      {
        h2: "base64 内嵌还是独立文件夹",
        body: [
          "base64 模式走另一条路：图片不落盘，以 data URI 形式直接写进 Markdown。产物是单个自包含的文件，没有 media 文件夹可丢，笔记要作为单个附件发送或者跨工具粘贴时非常方便。",
          "但对 vault 来说，真实文件通常是更好的选择。data URI 让体积膨胀约三分之一，几张截图就能把笔记撑成几 MB 的 base64 文本，编辑器变卡，diff 和版本控制也基本失效。真实文件还能统一压缩、重命名，一次修正所有引用它的笔记；冻结在笔记里的数据永远做不到。",
        ],
      },
      {
        h2: "Obsidian 的附件约定",
        body: [
          "Obsidian 不强制目录结构，但设置里有两项直接相关。Files and links 下的 Default location for new attachments 决定拖入图片的去向：vault 根目录、当前文件夹，或你指定的文件夹。多数 vault 最终会收敛到一个统一附件目录。",
          "转换出来的 Markdown 带着 media/image1.png 这样的相对引用，Obsidian 按笔记自身位置解析，所以摆放规则很简单：media 文件夹先和笔记并排放。New link format 决定之后 Obsidian 怎么写链接，选相对路径最稳，vault 换机器、换同步工具都不受影响。",
        ],
      },
      {
        h2: "一次就能跑通的工作流",
        body: [
          "第一步，先把 docx 拖进本站转换器，图片模式保持 ZIP。转换完全在浏览器里完成，未发表的草稿不会离开设备，下载包里是 .md 加上 media 图片文件夹，相对路径已经接好。",
          "第二步，把 ZIP 解压到 vault 里笔记应该待的位置，保持 .md 和 media 文件夹并排放在一起。打开 Obsidian 之后，图片第一次就能正常显示，因为每个引用都指向真实存在的相邻文件。",
          "第三步，在 Obsidian 内部而不是文件管理器里整理。选中图片拖进附件文件夹，Obsidian 会移动文件并同步改写引用。绕过它直接动文件会留下失效链接，因为它不会重扫你在外部做的改动。",
        ],
      },
      {
        h2: "文档之间撞名怎么办",
        body: [
          "每个 Word 文档的图片都从 image1 开始编号，十篇论文转出来就是十个不同的 image1.png。全部拷进同一个附件目录，等于悄悄覆盖掉九张图。这是迁移看起来已经完成、几周后才发现丢图的最常见原因。",
          "批量转换用目录隔离绕开了这个问题：ZIP 里每个源文档一个子目录，各自的笔记配各自的 media，彼此不共享命名空间。如果你确实想合并成全 vault 统一的附件目录，就要有意识地做：先给每个文档的图片加有含义的前缀重命名，再到 Markdown 里查找替换。",
        ],
      },
      {
        h2: "Obsidian 渲染不了的格式",
        body: [
          "docx 里的图片不全是 PNG 或 JPEG。Office 图表、Visio 粘贴和某些复制操作会产生 EMF、WMF 这类 Windows 矢量格式，浏览器无法解码，而 Obsidian 正是用浏览器技术构建起来的，路径再对，图也一直是隐形的。",
          "解压后把 media 文件夹按类型排序，挑出 .emf 和 .wmf 结尾的文件。最省事的办法是回到源文档，右键图片选 Save as picture 先导出 PNG 再转换；然后要么把 PNG 重命名成引用里的名字，要么把引用改成文件名。",
        ],
      },
    ],
    cta: "免费开始转换",
  },
  de: {
    linkTitle: "Docx zu Obsidian: Bildpfade korrigieren",
    metaTitle: "Docx in Markdown für Obsidian: Bildpfade richtig einrichten",
    metaDescription:
      "Wie Pandoc Medien aus Word-Dokumenten extrahiert, warum base64-Bilder im Vault scheitern und ein Workflow, der jeden Screenshot richtig ablegt.",
    h1: "Von docx zu Obsidian: Bildpfade richtig einrichten",
    intro: [
      "Text lässt sich sauber zwischen Word und Markdown konvertieren. Bei Bildern scheitern Migrationen: Sobald eine konvertierte Datei in einem Vault landet, muss jeder Screenshot eine echte Datei auf der Festplatte sein, deren Pfad Obsidian vom Speicherort der Notiz aus auflösen kann. Klären Sie zuerst die Bild-Pipeline, und alles Weitere ist Routine.",
      "Diese Anleitung erklärt, wie Pandoc Medien aus einer docx-Datei extrahiert, was auf der Festplatte landet, und beschreibt einen wiederholbaren Workflow, der mit einer funktionierenden Obsidian-Notiz endet – plus die zwei klassischen Fallen: kollidierende Bildnamen über Dokumente hinweg und Windows-Vektorformate, die Obsidian nicht anzeigen kann.",
    ],
    sections: [
      {
        h2: "Warum Bilder der schwierige Teil sind",
        body: [
          "Eine docx-Datei ist ein ZIP-Archiv. Die Absätze stehen im XML, aber jeder Screenshot, jedes Diagramm und jede Grafik liegt in einem Medienordner innerhalb dieses Archivs, referenziert über interne Beziehungen statt über Dateisystempfade. Nichts von dem, was Sie in Word sehen, entspricht dem, was eine Markdown-Datei danach braucht – ein Konverter muss also gleichzeitig Text umschreiben und Binärdaten entpacken.",
          "Lassen Sie das Entpacken weg, erhalten Sie eine Notiz voller Links, die ins Leere zeigen. Obsidian rendert die defekten Platzhalter ohne Warnung, und der Schaden fällt meist Wochen später auf, wenn Sie die Notiz auf einem anderen Gerät öffnen oder den Vault mit einem Kollegen teilen. Die Bild-Pipeline vor der Konvertierung zu planen, ist der Unterschied zwischen einer sauberen Migration und einer Reparaturaktion.",
        ],
      },
      {
        h2: "Wie Pandoc Medien extrahiert",
        body: [
          "Pandoc, die Engine hinter dem Konverter auf dieser Seite, erledigt die Extraktion in seinem docx-Reader. Bei aktivierter Medienextraktion wird jedes eingebettete Bild unter dem Namen aus dem Paket auf die Festplatte geschrieben: image1.png, image2.jpeg und so weiter – gesammelt in einem media-Ordner neben dem konvertierten Dokument.",
          "Die Markdown-Ausgabe referenziert genau diese Pfade, sodass Notiz und Medienordner als Einheit zusammenbleiben. Laden Sie das Ergebnis als ZIP herunter, erhalten Sie beides auf einmal: die .md-Datei plus jedes Bild, das sie erwähnt. Entpacken Sie das Archiv an einem beliebigen Ort, und die Links stimmen bereits, weil die Referenzen relativ zur Notiz sind.",
          "Zwei Details sind wissenswert. Die Namen stammen aus dem docx-Paket, nicht aus Ihren Bildunterschriften – ein Foto mit der Beschriftung Survey Site B kann als image7.png landen. Und die Nummerierung beginnt pro Dokument von vorn: Jede Word-Datei startet wieder bei image1, was zum Kollisionsproblem wird, sobald mehrere konvertierte Dokumente einen Ordner teilen.",
        ],
      },
      {
        h2: "Base64 inline oder ein separater Ordner",
        body: [
          "Der Base64-Modus geht den umgekehrten Weg: Bilder werden direkt als data URIs in das Markdown eingebettet, statt auf die Festplatte geschrieben zu werden. Das Ergebnis ist eine einzige in sich geschlossene Datei ohne Medienordner, der verloren gehen könnte – praktisch, wenn eine Notiz als einzelner Anhang reisen oder das Einfügen zwischen Werkzeugen überstehen muss.",
          "Für einen Vault gewinnen meist echte Dateien. Data URIs vergrößern das Volumen um etwa ein Drittel, und ein paar Screenshots können eine Notiz in mehrere Megabyte Base64-Text verwandeln, der den Editor träge macht und Diffs sowie Versionskontrolle nutzlos werden lässt. Echte Dateien lassen sich außerdem einmal komprimieren oder umbenennen und korrigieren damit jede Notiz, die sie referenziert; Bilddaten, die in einer Notiz eingefroren sind, können nie zentral aktualisiert werden.",
        ],
      },
      {
        h2: "Obsidians Konventionen für Anhänge",
        body: [
          "Obsidian lässt Ihnen die Wahl des Layouts, und zwei Einstellungen sind hier wichtig. Unter Files and links (Dateien und Links) entscheidet Default location for new attachments (Standardort für neue Anhänge), wohin abgelegte Bilder wandern: in das Vault-Stammverzeichnis, in den aktuellen Ordner oder in einen Ordner Ihrer Wahl. Die meisten Vaults einigen sich am Ende auf einen zentralen Anhangsordner für den gesamten Vault.",
          "Konvertiertes Markdown kommt mit relativen Referenzen wie media/image1.png, die Obsidian gegen den Speicherort der Notiz auflöst – die Platzierung ist also zunächst einfach: Behalten Sie den media-Ordner neben der Notiz. New link format (Neues Linkformat) steuert, was Obsidian künftig schreibt, und relative Pfade sind die sicherste Wahl, weil Notizen weiterhin funktionieren, wenn der Vault zwischen Rechnern oder Synchronisierungstools wechselt.",
        ],
      },
      {
        h2: "Ein Workflow, der beim ersten Mal funktioniert",
        body: [
          "Ziehen Sie zuerst die docx-Datei in den Konverter auf dieser Seite und lassen Sie den Bildmodus auf ZIP. Die Konvertierung läuft vollständig in Ihrem Browser, unveröffentlichte Entwürfe verlassen also nie das Gerät, und der Download enthält die .md-Datei plus ihren Medienordner – bereits mit relativen Pfaden verdrahtet.",
          "Entpacken Sie das ZIP zweitens in den Vault-Ordner, in dem die Notiz liegen soll, und halten Sie .md-Datei und media-Ordner nebeneinander. Öffnen Sie den Vault, und die Bilder werden beim ersten Versuch gerendert, weil jede Referenz auf eine Datei zeigt, die tatsächlich eine Ebene weiter existiert.",
          "Räumen Sie drittens aus Obsidian heraus auf, nicht im Dateimanager. Wählen Sie ein Bild aus, ziehen Sie es in Ihren Anhangsordner, und Obsidian verschiebt die Datei und schreibt die Referenz in derselben Aktion um. Dateien außerhalb der App zu verschieben hinterlässt verwaiste Links, weil nichts die Pfade erneut scannt, die sich hinter seinem Rücken geändert haben.",
        ],
      },
      {
        h2: "Wenn Dokumente kollidieren",
        body: [
          "Jedes Word-Dokument nummeriert seine Bilder ab eins, sodass zehn konvertierte Arbeiten zehn verschiedene image1.png-Dateien enthalten. Kopieren Sie alle in einen gemeinsamen Anhangsordner, und Sie haben stillschweigend neun davon überschrieben. So sieht eine Migration am häufigsten fertig aus und verliert dann Wochen später Abbildungen – lange nachdem niemand mehr weiß, welche Datei woher kam.",
          "Die Stapelkonvertierung umgeht das Problem, indem jedes Quelldokument ein eigenes Unterverzeichnis im ZIP erhält: eine Notiz mit ihrem Medienordner, dann die nächste, ohne gemeinsamen Namensraum dazwischen. Wenn Sie wirklich einen einzigen vault-weiten Anhangsordner wollen, führen Sie bewusst zusammen: Benennen Sie die Bilder jedes Dokuments mit einem sprechenden Präfix um und ersetzen Sie dann die alten Pfade im Markdown per Suchen und Ersetzen.",
        ],
      },
      {
        h2: "Formate, die Obsidian nicht rendern kann",
        body: [
          "Nicht alles in einer docx-Datei ist PNG oder JPEG. Office-Diagramme, Visio-Einfügungen und manche Kopiervorgänge erzeugen EMF und WMF – Windows-Vektorformate, die Browser nicht dekodieren können. Da Obsidian auf Browsertechnologie aufbaut, bleiben diese Bilder unsichtbar, egal wie korrekt die Pfade sind, und hinterlassen oft ein abbildungsförmiges Loch in der Notiz.",
          "Sortieren Sie den media-Ordner nach dem Entpacken nach Dateityp und ziehen Sie alles heraus, was auf .emf oder .wmf endet. Die günstigste Lösung: Gehen Sie zurück zum Quelldokument, klicken Sie die Abbildung mit der rechten Maustaste an und wählen Sie Save as picture (Als Bild speichern), um vor der Konvertierung ein PNG zu exportieren. Benennen Sie den Export dann passend zur Referenz um – oder passen Sie die Referenz an die Datei an.",
        ],
      },
    ],
    cta: "Kostenlos konvertieren",
  },
  es: {
    linkTitle: "Docx a Obsidian: rutas de imágenes",
    metaTitle: "Docx a Markdown para Obsidian: rutas de imágenes correctas",
    metaDescription:
      "Cómo Pandoc extrae los medios de un documento de Word, por qué base64 fracasa en un vault y un flujo de trabajo que coloca cada captura en su carpeta.",
    h1: "De docx a Obsidian: las rutas de imágenes bien resueltas",
    intro: [
      "El texto se convierte sin problemas entre Word y Markdown. Las imágenes son donde las migraciones se rompen: en cuanto un archivo convertido entra en un vault, cada captura de pantalla tiene que ser un archivo real en el disco, con una ruta que Obsidian pueda resolver desde la ubicación de esa nota. Resuelve primero la canalización de imágenes y todo lo demás es rutina.",
      "Esta guía explica cómo Pandoc extrae los medios de un archivo docx, qué acaba en el disco y un flujo de trabajo repetible que termina con una nota de Obsidian funcional, además de las dos trampas clásicas: nombres de imagen que colisionan entre documentos y formatos vectoriales de Windows que Obsidian no puede mostrar.",
    ],
    sections: [
      {
        h2: "Por qué las imágenes son la parte difícil",
        body: [
          "Un archivo docx es un archivo comprimido ZIP. Los párrafos viven en XML, pero cada captura, gráfico y diagrama se guarda en una carpeta de medios dentro de ese archivo, referenciada mediante relaciones internas y no mediante rutas del sistema de archivos. Nada de lo que ves en Word se corresponde con lo que un archivo Markdown necesita después, así que un conversor tiene que reescribir el texto y desempaquetar los binarios al mismo tiempo.",
          "Omite la mitad del desempaquetado y obtendrás una nota llena de enlaces que no apuntan a ninguna parte. Obsidian renderiza los marcadores rotos sin quejarse, y el daño suele aparecer semanas después, cuando abres la nota en otro dispositivo o compartes el vault con un colega. Planificar la canalización de imágenes antes de convertir es lo que separa una migración limpia de un trabajo de reparación.",
        ],
      },
      {
        h2: "Cómo extrae Pandoc los medios",
        body: [
          "Pandoc, el motor detrás del conversor de este sitio, gestiona la extracción dentro de su lector de docx. Con la extracción de medios activada, cada imagen incrustada se escribe en el disco con el nombre que llevaba en el paquete: image1.png, image2.jpeg, y así sucesivamente, reunidas en una carpeta media junto al documento convertido.",
          "La salida Markdown referencia exactamente esas rutas, de modo que la nota y su carpeta de medios viajan como un conjunto. Descarga el resultado como ZIP y recibirás ambas cosas a la vez: el archivo .md más cada imagen que menciona. Descomprime el archivo en cualquier lugar y los enlaces ya son correctos, porque las referencias son relativas a la nota.",
          "Hay dos detalles que conviene saber. Los nombres provienen del paquete docx, no de tus leyendas, así que una foto etiquetada como Survey Site B puede acabar como image7.png. Y la numeración se reinicia por documento: cada archivo de Word vuelve a empezar en image1, lo que se convierte en un problema de colisiones en cuanto varios documentos convertidos comparten una carpeta.",
        ],
      },
      {
        h2: "Base64 en línea o una carpeta separada",
        body: [
          "El modo Base64 adopta el enfoque contrario: las imágenes se incrustan directamente en el Markdown como data URIs en lugar de escribirse en el disco. El resultado es un único archivo autocontenido sin carpeta de medios que perder, lo que resulta cómodo cuando una nota tiene que viajar como un único adjunto o sobrevivir a copias entre herramientas.",
          "Para un vault, los archivos reales suelen ganar. Los data URIs inflan el tamaño alrededor de un tercio, y unas pocas capturas pueden convertir una nota en varios megabytes de texto base64 que ralentizan el editor y vuelven inútiles los diffs y el control de versiones. Los archivos reales además pueden comprimirse o renombrarse una sola vez, corrigiendo todas las notas que los referencian; los datos de imagen congelados dentro de una nota nunca pueden actualizarse en un solo lugar.",
        ],
      },
      {
        h2: "Las convenciones de adjuntos de Obsidian",
        body: [
          "Obsidian te permite elegir la estructura, y hay dos ajustes que importan aquí. En Files and links (Archivos y enlaces), Default location for new attachments (Ubicación predeterminada de los nuevos adjuntos) decide adónde van las imágenes que sueltas: la raíz del vault, la carpeta actual o una carpeta que tú indiques. La mayoría de los vaults acaban convergiendo en una única carpeta de adjuntos para todo el vault.",
          "El Markdown convertido llega con referencias relativas como media/image1.png, que Obsidian resuelve respecto a la ubicación de la propia nota, así que la colocación es sencilla al principio: mantén la carpeta media junto a la nota. New link format (Formato de enlace nuevo) controla lo que Obsidian escribirá en adelante, y las rutas relativas son la opción más segura porque las notas siguen funcionando cuando el vault se mueve entre equipos o herramientas de sincronización.",
        ],
      },
      {
        h2: "Un flujo de trabajo que funciona a la primera",
        body: [
          "Primero, suelta el docx en el conversor de este sitio y mantén el modo de imágenes en ZIP. La conversión se ejecuta por completo en tu navegador, así que los borradores sin publicar nunca salen del equipo, y la descarga contiene el archivo .md más su carpeta de medios, ya conectados con rutas relativas.",
          "Segundo, descomprime el ZIP en la carpeta del vault donde debe vivir la nota, manteniendo el .md y la carpeta media uno al lado del otro. Abre el vault y las imágenes se renderizarán al primer intento, porque cada referencia apunta a un archivo que realmente existe a un nivel de distancia.",
          "Tercero, ordena desde dentro de Obsidian, no desde el gestor de archivos. Selecciona una imagen, arrástrala a tu carpeta de adjuntos y Obsidian mueve el archivo y reescribe la referencia en la misma acción. Mover archivos fuera de la aplicación deja enlaces obsoletos, porque nada vuelve a escanear las rutas que cambiaron a sus espaldas.",
        ],
      },
      {
        h2: "Cuando los documentos colisionan",
        body: [
          "Cada documento de Word numera sus imágenes desde uno, así que diez trabajos convertidos contienen diez archivos image1.png distintos. Cópialos todos en una carpeta de adjuntos compartida y habrás sobrescrito nueve de ellos sin darte cuenta. Esta es la forma más común de que una migración parezca terminada y luego pierda figuras semanas después, mucho después de que alguien recuerde qué archivo venía de dónde.",
          "La conversión por lotes evita esto dando a cada documento de origen su propio subdirectorio dentro del ZIP: una nota con su carpeta de medios, luego la siguiente, sin espacio de nombres compartido entre ellas. Si de verdad quieres una única carpeta de adjuntos para todo el vault, fusiona de forma deliberada: renombra las imágenes de cada documento con un prefijo significativo y luego busca y reemplaza las rutas antiguas en el Markdown.",
        ],
      },
      {
        h2: "Formatos que Obsidian no puede renderizar",
        body: [
          "No todo lo que hay en un docx es un PNG o un JPEG. Los diagramas de Office, los pegados de Visio y algunas operaciones de copiado producen EMF y WMF, formatos vectoriales de Windows que los navegadores no pueden decodificar. Como Obsidian está construido sobre tecnología de navegador, esas imágenes permanecen invisibles por muy correctas que sean las rutas, dejando a menudo un hueco con forma de figura en la nota.",
          "Tras descomprimir, ordena la carpeta de medios por tipo de archivo y aparta todo lo que termine en .emf o .wmf. La solución más barata es volver al documento de origen, hacer clic con el botón derecho en la figura y elegir Save as picture (Guardar como imagen) para exportar un PNG antes de convertir. Después, renombra la exportación para que coincida con la referencia, o edita la referencia para que coincida con el archivo.",
        ],
      },
    ],
    cta: "Convertir gratis",
  },
  ja: {
    linkTitle: "docx から Obsidian へ：画像パスを修正",
    metaTitle: "docx から Markdown へ：Obsidian で画像パスを正しく扱う方法",
    metaDescription:
      "Pandoc が Word 文書からメディアを抽出する仕組み、base64 のインライン画像が Obsidian vault で裏目に出る理由、そしてすべてのスクリーンショットを必ず正しいフォルダに収める再現性のあるワークフローを解説します。",
    h1: "docx から Obsidian へ：画像パスを正しく設定する",
    intro: [
      "テキストは Word と Markdown の間でクリーンに変換できます。移行が崩れるのは画像です。変換したファイルを vault に入れた瞬間、すべてのスクリーンショットは、Obsidian がそのノートの場所から解決できるパスにある、ディスク上の実ファイルでなければなりません。まず画像パイプラインを固めてしまえば、あとはすべて定型作業です。",
      "このガイドでは、Pandoc が docx ファイルからメディアを取り出す仕組み、ディスク上に何が出力されるか、そして動作する Obsidian ノートで終わる再現性のあるワークフローを説明します。あわせて、文書間で画像名が衝突する問題と、Obsidian が表示できない Windows ベクター形式という 2 つの典型的な落とし穴も取り上げます。",
    ],
    sections: [
      {
        h2: "画像が難しい理由",
        body: [
          "docx ファイルは ZIP アーカイブです。段落は XML に格納されていますが、スクリーンショット、グラフ、図はすべてアーカイブ内のメディアフォルダにあり、ファイルシステムのパスではなく内部リレーションシップで参照されています。Word で見えているものは、変換後に Markdown ファイルが必要とするものとは一致しないため、コンバーターはテキストの書き換えとバイナリの解凍を同時に行う必要があります。",
          "解凍の半分を省くと、どこにもつながらないリンクだらけのノートができあがります。Obsidian は壊れたプレースホルダーを文句も言わずにレンダリングし、被害はたいてい数週間後、別のデバイスでノートを開いたり、同僚と vault を共有したりしたときに表面化します。変換前に画像パイプラインを計画することが、クリーンな移行と修復作業を分ける境界線です。",
        ],
      },
      {
        h2: "Pandoc がメディアを抽出する仕組み",
        body: [
          "このサイトのコンバーターの背後にあるエンジン Pandoc は、docx リーダーの内部で抽出を処理します。メディア抽出を有効にすると、埋め込まれた画像はすべてパッケージ内で持っていた名前、image1.png、image2.jpeg などで書き出され、変換されたドキュメントの隣にある media フォルダにまとめられます。",
          "Markdown の出力はまさにそれらのパスを参照するため、ノートとメディアフォルダはセットで持ち運べます。結果を ZIP としてダウンロードすれば、.md ファイルとそこで言及されているすべての画像を一度に受け取れます。アーカイブをどこに解凍してもリンクはすでに正しい状態です。参照がノートからの相対パスだからです。",
          "知っておくべき詳細が 2 つあります。名前はキャプションではなく docx パッケージから来るため、Survey Site B とラベル付けされた写真が image7.png として保存されることがあります。そして番号付けは文書ごとにやり直されます。すべての Word ファイルが再び image1 から始まるため、複数の変換済み文書が 1 つのフォルダを共有した瞬間に衝突問題になります。",
        ],
      },
      {
        h2: "base64 インラインか、独立したフォルダか",
        body: [
          "base64 モードは逆のアプローチを取ります。画像はディスクに書き出されるのではなく、data URI として Markdown に直接埋め込まれます。結果は、失くすメディアフォルダのない自己完結型の 1 ファイルになり、ノートを単一の添付ファイルとして送ったり、ツール間で貼り付けたりする必要がある場合に便利です。",
          "vault にとっては、通常は実ファイルのほうが勝ります。data URI はサイズを約 3 分の 1 膨らませ、数枚のスクリーンショットでノートが数メガバイトの base64 テキストになり、エディターの動作が重くなり、diff やバージョン管理が役に立たなくなります。実ファイルなら一度圧縮・リネームするだけで、それを参照するすべてのノートを修正できますが、ノート内に凍結された画像データを一箇所で更新することはできません。",
        ],
      },
      {
        h2: "Obsidian の添付ファイルの規約",
        body: [
          "Obsidian ではレイアウトを選べますが、ここで重要な設定が 2 つあります。Files and links（ファイルとリンク）にある Default location for new attachments（新しい添付ファイルの既定の保存場所）が、ドラッグした画像の行き先を決めます。vault のルート、現在のフォルダ、または指定したフォルダです。ほとんどの vault は最終的に vault 全体で 1 つの専用添付フォルダに落ち着きます。",
          "変換された Markdown には media/image1.png のような相対参照が付いており、Obsidian はノート自身の場所を基準にこれを解決するため、最初の配置は簡単です。media フォルダをノートの隣に置いておけばよいのです。New link format（新しいリンク形式）は今後 Obsidian が書き込む内容を制御し、相対パスが最も安全な選択です。vault がマシン間や同期ツール間を移動してもノートが動き続けるからです。",
        ],
      },
      {
        h2: "初回からうまくいくワークフロー",
        body: [
          "まず、docx をこのサイトのコンバーターにドロップし、画像モードを ZIP のままにします。変換はすべてブラウザー内で実行されるため、未公開の下書きがマシンから出ることはなく、ダウンロードには .md ファイルとそのメディアフォルダが含まれ、すでに相対パスで結ばれています。",
          "次に、ZIP をノートを置くべき vault のフォルダに解凍し、.md と media フォルダを並べて配置します。vault を開けば、最初の試行で画像がレンダリングされます。すべての参照が、実際に 1 つ隣に存在するファイルを指しているからです。",
          "3 つ目に、ファイルマネージャーではなく Obsidian の中から整理します。画像を選択して添付フォルダにドラッグすると、Obsidian は同じ操作でファイルを移動し、参照を書き換えます。アプリの外でファイルを移動すると古いリンクが残ります。背後で変更されたパスを再スキャンするものが何もないからです。",
        ],
      },
      {
        h2: "文書同士が衝突するとき",
        body: [
          "すべての Word 文書は画像を 1 から採番するため、10 本の論文を変換すれば 10 個の異なる image1.png ファイルができます。それらをすべて共有の添付フォルダにコピーすれば、気づかないうちに 9 枚を上書きしたことになります。これは、移行が完了したように見えて数週間後に図が失われる、最もありがちなパターンです。どのファイルがどこから来たか、誰も覚えていない頃に。",
          "一括変換は、ZIP 内でソース文書ごとに専用のサブディレクトリを与えることでこれを回避します。あるノートとそのメディアフォルダ、次のノートとそのメディアフォルダ、という具合に、間に共有の名前空間がありません。vault 全体で 1 つの添付フォルダにしたい場合は、意図的に統合してください。各文書の画像に意味のあるプレフィックスを付けてリネームし、Markdown 内の古いパスを検索・置換します。",
        ],
      },
      {
        h2: "Obsidian がレンダリングできない形式",
        body: [
          "docx の中身がすべて PNG や JPEG とは限りません。Office の図表、Visio からの貼り付け、一部のコピー操作は EMF や WMF を生成します。これらはブラウザーがデコードできない Windows ベクター形式です。Obsidian はブラウザー技術の上に構築されているため、パスがどれほど正しくてもこれらの画像は見えないままで、ノートに図形の穴が残ることがよくあります。",
          "解凍後、media フォルダをファイルタイプで並べ替え、.emf や .wmf で終わるものを取り出します。最も手軽な修正は、ソース文書に戻り、図を右クリックして Save as picture（画像として保存）を選び、変換前に PNG をエクスポートすることです。その後、エクスポートしたファイルを参照に合わせてリネームするか、参照をファイルに合わせて編集します。",
        ],
      },
    ],
    cta: "無料で変換",
  },
  fr: {
    linkTitle: "Docx vers Obsidian : chemins d'images",
    metaTitle: "Docx en Markdown pour Obsidian : les chemins d'images",
    metaDescription:
      "Comment Pandoc extrait les médias d'un document Word, pourquoi base64 échoue dans un vault, et un flux qui place chaque capture dans le bon dossier.",
    h1: "De docx à Obsidian : bien gérer les chemins d'images",
    intro: [
      "Le texte se convertit proprement entre Word et Markdown. Ce sont les images qui font échouer les migrations : dès qu'un fichier converti entre dans un vault, chaque capture d'écran doit être un vrai fichier sur le disque, à un chemin qu'Obsidian peut résoudre depuis l'emplacement de cette note. Réglez d'abord la chaîne de traitement des images, et tout le reste devient une routine.",
      "Ce guide explique comment Pandoc extrait les médias d'un fichier docx, ce qui atterrit sur le disque, et propose un flux de travail reproductible qui se termine par une note Obsidian fonctionnelle, ainsi que les deux pièges classiques : les noms d'images qui entrent en collision entre documents et les formats vectoriels Windows qu'Obsidian ne peut pas afficher.",
    ],
    sections: [
      {
        h2: "Pourquoi les images sont la partie difficile",
        body: [
          "Un fichier docx est une archive ZIP. Les paragraphes vivent dans le XML, mais chaque capture, graphique et diagramme se trouve dans un dossier médias à l'intérieur de cette archive, référencé par des relations internes plutôt que par des chemins du système de fichiers. Rien de ce que vous voyez dans Word ne correspond à ce dont un fichier Markdown a besoin ensuite : un convertisseur doit donc réécrire le texte et décompresser les binaires en même temps.",
          "Sautez la moitié du dépaquetage et vous obtenez une note pleine de liens qui ne mènent nulle part. Obsidian affiche les espaces réservés cassés sans se plaindre, et les dégâts apparaissent généralement des semaines plus tard, quand vous ouvrez la note sur un autre appareil ou partagez le vault avec un collègue. Planifier la chaîne de traitement des images avant de convertir est ce qui sépare une migration propre d'une opération de réparation.",
        ],
      },
      {
        h2: "Comment Pandoc extrait les médias",
        body: [
          "Pandoc, le moteur derrière le convertisseur de ce site, gère l'extraction dans son lecteur docx. Avec l'extraction des médias activée, chaque image incorporée est écrite sur le disque sous le nom qu'elle portait dans le paquet : image1.png, image2.jpeg, et ainsi de suite, rassemblées dans un dossier media situé à côté du document converti.",
          "La sortie Markdown référence exactement ces chemins, de sorte que la note et son dossier médias voyagent ensemble. Téléchargez le résultat en ZIP et vous recevez les deux en même temps : le fichier .md plus chaque image qu'il mentionne. Décompressez l'archive n'importe où et les liens sont déjà corrects, car les références sont relatives à la note.",
          "Deux détails méritent d'être connus. Les noms viennent du paquet docx, pas de vos légendes, donc une photo étiquetée Survey Site B peut atterrir sous le nom image7.png. Et la numérotation repart à zéro pour chaque document : chaque fichier Word recommence à image1, ce qui devient un problème de collision dès que plusieurs documents convertis partagent un même dossier.",
        ],
      },
      {
        h2: "Base64 en ligne ou dossier séparé",
        body: [
          "Le mode Base64 adopte l'approche inverse : les images sont incorporées directement dans le Markdown sous forme de data URIs au lieu d'être écrites sur le disque. Le résultat est un fichier unique et autonome, sans dossier médias à perdre, ce qui est pratique quand une note doit voyager comme une seule pièce jointe ou survivre à un collage entre outils.",
          "Pour un vault, les vrais fichiers l'emportent généralement. Les data URIs gonflent la taille d'environ un tiers, et quelques captures peuvent transformer une note en plusieurs mégaoctets de texte base64 qui ralentissent l'éditeur et rendent les diffs et le contrôle de version inutilisables. Les vrais fichiers peuvent aussi être compressés ou renommés une seule fois, ce qui corrige toutes les notes qui les référencent ; des données d'image figées dans une note ne peuvent jamais être mises à jour en un seul endroit.",
        ],
      },
      {
        h2: "Les conventions de pièces jointes d'Obsidian",
        body: [
          "Obsidian vous laisse choisir une organisation, et deux réglages comptent ici. Sous Files and links (Fichiers et liens), Default location for new attachments (Emplacement par défaut des nouvelles pièces jointes) décide où vont les images déposées : la racine du vault, le dossier courant ou un dossier que vous nommez. La plupart des vaults convergent vers un dossier de pièces jointes unique pour l'ensemble du vault.",
          "Le Markdown converti arrive avec des références relatives comme media/image1.png, qu'Obsidian résout par rapport à l'emplacement de la note elle-même, donc le placement est simple au départ : gardez le dossier media à côté de la note. New link format (Format des nouveaux liens) contrôle ce qu'Obsidian écrira désormais, et les chemins relatifs sont le choix le plus sûr, car les notes continuent de fonctionner quand le vault change de machine ou d'outil de synchronisation.",
        ],
      },
      {
        h2: "Un flux de travail qui réussit du premier coup",
        body: [
          "D'abord, déposez le docx dans le convertisseur de ce site et gardez le mode image sur ZIP. La conversion s'exécute entièrement dans votre navigateur, donc les brouillons non publiés ne quittent jamais la machine, et le téléchargement contient le fichier .md plus son dossier médias, déjà reliés par des chemins relatifs.",
          "Ensuite, décompressez le ZIP dans le dossier du vault où la note doit vivre, en gardant le .md et le dossier media côte à côte. Ouvrez le vault et les images s'affichent du premier coup, car chaque référence pointe vers un fichier qui existe réellement à un niveau de distance.",
          "Enfin, rangez depuis Obsidian, pas depuis le gestionnaire de fichiers. Sélectionnez une image, faites-la glisser dans votre dossier de pièces jointes, et Obsidian déplace le fichier et réécrit la référence dans la même action. Déplacer des fichiers en dehors de l'application laisse des liens obsolètes derrière soi, car rien ne rescanne les chemins modifiés dans son dos.",
        ],
      },
      {
        h2: "Quand les documents entrent en collision",
        body: [
          "Chaque document Word numérote ses images à partir de un, donc dix articles convertis contiennent dix fichiers image1.png différents. Copiez-les tous dans un dossier de pièces jointes partagé et vous en avez écrasé neuf sans bruit. C'est la façon la plus courante pour une migration de paraître terminée puis de perdre des figures des semaines plus tard, bien après que quiconque se souvient de la provenance de chaque fichier.",
          "La conversion par lots contourne ce problème en donnant à chaque document source son propre sous-répertoire dans le ZIP : une note avec son dossier médias, puis la suivante, sans espace de noms partagé entre elles. Si vous voulez vraiment un dossier de pièces jointes unique pour tout le vault, fusionnez délibérément : renommez les images de chaque document avec un préfixe parlant, puis recherchez et remplacez les anciens chemins dans le Markdown.",
        ],
      },
      {
        h2: "Les formats qu'Obsidian ne peut pas afficher",
        body: [
          "Tout dans un docx n'est pas un PNG ou un JPEG. Les diagrammes Office, les collages Visio et certaines opérations de copie produisent des EMF et des WMF, des formats vectoriels Windows que les navigateurs ne peuvent pas décoder. Comme Obsidian repose sur la technologie des navigateurs, ces images restent invisibles, aussi corrects que soient les chemins, laissant souvent un trou en forme de figure dans la note.",
          "Après décompression, triez le dossier médias par type de fichier et mettez de côté tout ce qui se termine par .emf ou .wmf. La solution la moins chère consiste à retourner au document source, à cliquer avec le bouton droit sur la figure et à choisir Save as picture (Enregistrer comme image) pour exporter un PNG avant la conversion. Renommez ensuite l'export pour qu'il corresponde à la référence, ou modifiez la référence pour qu'elle corresponde au fichier.",
        ],
      },
    ],
    cta: "Convertir gratuitement",
  },
};
