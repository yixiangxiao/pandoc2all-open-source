// 文章：免费、本地、无付费墙的 OCR——浏览器内图片转 Markdown（6 语言）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "free-local-ocr-image-to-markdown",
  datePublished: "2026-10-16",
  dateModified: "2027-01-01",
  ctaPath: "/image-to-markdown/",
  en: {
    linkTitle: "Free Local OCR",
    metaTitle: "OCR Without the Paywall: Free Local Image-to-Markdown",
    metaDescription:
      "Most online OCR hides behind uploads, page caps and Pro tiers. Running OCR inside your browser costs nothing, queues behind no one and never sees your document.",
    h1: "OCR without the paywall: free, local image-to-Markdown in your browser",
    intro: [
      "OCR is the feature online converters are most reluctant to give away. Drop a scanned document on the popular tools and you will meet the same pattern: a page limit on the free tier, an upload requirement, and a subscription form between you and the recognized text.",
      "This site takes the opposite approach. The OCR engine runs entirely inside your browser, the document never leaves your machine, and there is no account to create because there is nothing to meter. This article explains how in-browser OCR works, what its honest quality envelope is, and when a desktop tool is still the better answer.",
    ],
    sections: [
      {
        h2: "Why OCR ended up behind paywalls",
        body: [
          "Recognition is computationally expensive in a way that plain format conversion is not. Reading a DOCX and writing Markdown is string manipulation; recognizing a page image means running a trained model over every glyph. On a server, that cost multiplies by every user, every page, every day — so vendors meter it with page caps, daily limits, and Pro tiers.",
          "The upload requirement follows from the same architecture. If the model lives on the vendor's server, your document must travel to it, which is how OCR became the poster child of the upload-and-paywall model: your scanned contract sits in someone's queue, and the meter runs while you wait.",
        ],
      },
      {
        h2: "How OCR runs inside a browser tab",
        body: [
          "The engine here is Tesseract — the same open-source recognizer that powers desktop tools like ocrmypdf — compiled to WebAssembly so it runs at near-native speed in any modern browser. The language data it needs downloads on demand, per language, and is cached locally so repeat visits skip the fetch.",
          "Scanned PDFs take one extra step. A PDF page is not an image yet, so the pipeline renders each page to a bitmap first — at double resolution for sharper glyphs — using the same PDF.js renderer browsers use to display PDFs. The bitmap goes to Tesseract, the recognized text comes back, and the Markdown writer assembles the result. Every stage executes on your machine.",
        ],
      },
      {
        h2: "What 'local' buys you",
        body: [
          "Privacy is the headline. Medical records, signed contracts, identity documents, board minutes: the categories of paper most often scanned are exactly the categories that should not be uploaded to a stranger's server. When recognition happens in your browser tab, the question of what the vendor does with your document simply never arises.",
          "The secondary benefits are practical. No page caps, because your CPU is the only meter. No queue, because you are the only job. No account, because there is nothing to bill. And once the engine and its language data are cached, the tool works offline — on a plane, in a basement archive, on an air-gapped machine.",
        ],
      },
      {
        h2: "Eight languages, on demand",
        body: [
          "Recognition models are script-specific: a model tuned for English guesses badly at Chinese. The tool ships language data for eight languages — English, German, French, Spanish, Italian, Portuguese, Simplified Chinese, and Japanese — and downloads only the one you select, keeping the first-load cost proportional to what you actually use.",
          "Picking the right language matters more than any other setting. A German document recognized with the English model loses its umlauts to guesswork; a Chinese page under a Latin model produces noise. Mixed-language documents are the known hard case: choose the dominant language and expect to proofread the minority passages.",
        ],
      },
      {
        h2: "Honest quality expectations",
        body: [
          "Clean printed text is the happy path: a crisp 300-dpi scan of a laser-printed page recognizes at near-perfect accuracy, and the Markdown you get back is genuinely usable. Degradation follows predictable lines — low-resolution captures, skewed pages, faint photocopies, and decorative fonts each cost accuracy, and handwriting remains beyond any mainstream engine's reliable reach.",
          "Two failure modes deserve special vigilance. Visually confusable characters — capital I, lowercase l, digit 1, digit 0 and capital O — misread silently, so numbers and names deserve a manual pass. And tables are the structural weak point: OCR reads cell text in reading order but reconstructs no grid, so a recognized table arrives as lines of text that you re-table yourself. OCR output is a draft, and treating it as one is the difference between a workflow and a mess.",
        ],
      },
      {
        h2: "Getting the best result from local OCR",
        body: [
          "Input quality is the largest lever you control. Scan at 300 dpi or better, keep the page flat and upright, and prefer the scanner's grayscale or black-and-white mode over a phone photo when you can. Photographing a document instead? Even light, no shadows across the text, and the camera square to the page recover most of the difference.",
          "In the tool itself: select the document's actual language, run a page or two first to sanity-check accuracy on a representative sample, and proofread the numbers before the text goes anywhere downstream. Five minutes of spot-checking is cheap insurance against the one misread digit that matters.",
        ],
      },
      {
        h2: "When a desktop OCR tool is still the right choice",
        body: [
          "Local browser OCR is the right answer for the documents people actually have: a contract, a chapter, a stack of meeting notes, a scanned letter. It is not the right answer for every job. Digitizing an archive of ten thousand pages belongs on a machine you can leave running overnight, with a pipeline like ocrmypdf batch-processing folders unattended.",
          "Layout-heavy documents argue for desktop tools too. If your pages are dense multi-column newsletters or forms where the spatial arrangement is the content, commercial engines with dedicated layout analysis — and the manual zoning tools that come with them — will outperform any in-browser pipeline. The honest summary: for everyday scans, local OCR in the browser is free, private, and good; for industrial volume or pathological layouts, bring heavier machinery.",
        ],
      },
    ],
    cta: "Try free local OCR",
  },
  zh: {
    linkTitle: "免费本地 OCR",
    metaTitle: "没有付费墙的 OCR：免费、本地的图片转 Markdown",
    metaDescription:
      "大多数在线 OCR 藏在上传、页数上限和 Pro 订阅后面。把识别引擎放进浏览器里跑，不花一分钱、不排任何人的队，也永远看不到你的文档。文中对比了常见在线 OCR 的限制，并说明如何在本机完成识别、校对与导出，适合处理收据、截图和扫描合同，无需注册，也不受页数配额限制。",
    h1: "没有付费墙的 OCR：在浏览器里免费、本地地把图片转成 Markdown",
    intro: [
      "OCR 是在线转换器最舍不得白送的功能。把扫描文档丢进那些热门工具，你会遇到同一套组合拳：免费档的页数上限、强制上传，以及横在你和识别结果之间的订阅表单。",
      "本站走了相反的路：识别引擎完全在你的浏览器里运行，文档从不离开你的机器，也没有账号可注册——因为没有什么可计量的。这篇文章讲清楚浏览器内 OCR 怎么工作、它诚实的质量边界在哪里，以及什么时候桌面工具仍是更好的答案。",
    ],
    sections: [
      {
        h2: "OCR 是怎么被关进付费墙的",
        body: [
          "识别的计算成本与普通格式转换不在一个量级。读 DOCX 写 Markdown 是字符串操作；识别一页图像则要让训练好的模型跑过每一个字形。在服务器上，这份成本乘以每个用户、每一页、每一天——于是厂商用页数上限、每日额度和 Pro 档位来计量。",
          "上传要求是同一架构的必然结果。模型住在厂商的服务器上，你的文档就必须送过去——OCR 就这样成了“上传加付费墙”模式的代言：你的扫描合同躺在别人的队列里，计价器在你等待时一直走。",
        ],
      },
      {
        h2: "OCR 怎么在浏览器标签页里跑",
        body: [
          "这里的引擎是 Tesseract——驱动 ocrmypdf 等桌面工具的同一个开源识别器——编译成 WebAssembly，在任何现代浏览器里以接近原生的速度运行。它需要的语言数据按需下载、按语言分开，并在本地缓存，再次访问就跳过抓取。",
          "扫描版 PDF 多一步。PDF 页面还不是图像，所以管线先用 PDF.js——浏览器显示 PDF 用的同一个渲染器——把每一页按双倍分辨率渲染成位图，让字形更锐利。位图交给 Tesseract，识别出的文本回来，Markdown writer 把结果组装起来。每个阶段都在你的机器上执行。",
        ],
      },
      {
        h2: "“本地”给你带来了什么",
        body: [
          "隐私是头条。病历、签过的合同、身份证件、董事会纪要：最常扫描的那几类纸，恰恰是最不该上传到陌生人服务器的那几类。当识别发生在你的浏览器标签页里，“厂商拿我的文档做了什么”这个问题根本不会成立。",
          "次要好处都很实在。没有页数上限，因为你的 CPU 是唯一的计价器。没有排队，因为你是唯一的任务。没有账号，因为没有东西可开账单。而且引擎和语言数据缓存好之后，工具离线也能工作——在飞机上、在地下档案室、在与网络隔离的机器上。",
        ],
      },
      {
        h2: "八种语言，按需加载",
        body: [
          "识别模型按文种各司其职：为英语调校的模型猜中文会很糟。工具提供八种语言的语言数据——英语、德语、法语、西班牙语、意大利语、葡萄牙语、简体中文和日语——只下载你选中的那一种，让首次加载的成本与你实际用量成正比。",
          "选对语言比任何其他设置都重要。用英语模型识别德语文档，变音符号会在猜测中丢失；用拉丁模型识别中文页面，产出的是噪声。混语文档是公认的难题：选占主导的语言，并对少数语种的段落做好校对的心理准备。",
        ],
      },
      {
        h2: "诚实的质量预期",
        body: [
          "干净的印刷文本是顺风局：300dpi 的激光打印页面清晰扫描，识别准确率接近完美，拿回来的 Markdown 真正可用。劣化遵循可预测的路线——低分辨率、页面歪斜、复印件发淡、花体字体，每一样都在消耗准确率；手写体则仍然超出任何主流引擎的可靠范围。",
          "两种失败模式值得特别警惕。视觉易混字符——大写 I、小写 l、数字 1、数字 0 和大写 O——会静默误读，所以数字和姓名值得人工过一遍。表格是结构上的软肋：OCR 按阅读顺序读出单元格文本，却重建不出网格，识别出来的表格会以一行行文本的形式到达，网格由你自己重建。OCR 的产出是草稿——把它当草稿对待，是工作流和灾难之间的分界线。",
        ],
      },
      {
        h2: "从本地 OCR 拿到最好结果",
        body: [
          "输入质量是你手里最大的杠杆。以 300dpi 或更高扫描，保持页面平整端正，能用扫描仪就不用手机拍照，并优先选灰度或黑白模式。只能拍文档？光线均匀、文字上没有阴影、镜头正对页面，能追回大部分差距。",
          "在工具里：选中文档真实的语言；先跑一两页，在有代表性的样本上核对准确率；文本进入任何下游之前，把数字校对一遍。花五分钟抽查，是给那个“可能认错的关键数字”买的便宜保险。",
        ],
      },
      {
        h2: "什么时候桌面 OCR 仍是正确选择",
        body: [
          "浏览器本地 OCR 适合人们真正拥有的那些文档：一份合同、一个章节、一摞会议纪要、一封扫描的信。它不是所有活儿的答案。给上万页的档案做数字化，应该交给一台可以彻夜运行的机器，用 ocrmypdf 这类管线无人值守地批处理文件夹。",
          "版面复杂的文档也站在桌面工具一边。如果你的页面是密集的多栏简报，或者空间排布本身就是内容的表单，带专门版面分析的商业引擎——连同它们的人工分区工具——会胜过任何浏览器内管线。诚实的总结：日常扫描，浏览器里的本地 OCR 免费、私密、够用；工业级体量或病态版面，请上更重的机器。",
        ],
      },
    ],
    cta: "试试免费本地 OCR",
  },
  de: {
    linkTitle: "Kostenlose lokale OCR",
    metaTitle: "OCR ohne Paywall: lokale Bild-zu-Markdown-Erkennung",
    metaDescription:
      "Online-OCR versteckt sich oft hinter Uploads, Seitenlimits und Pro-Tarifen. Die Erkennungs-Engine im Browser kostet nichts und sieht Ihr Dokument nie.",
    h1: "OCR ohne Paywall: kostenlos und lokal von Bild zu Markdown im Browser",
    intro: [
      "OCR ist die Funktion, die Online-Konverter am ungern verschenken. Legen Sie ein gescanntes Dokument auf den populären Werkzeugen ab, und Sie treffen dasselbe Muster: ein Seitenlimit im Gratistarif, eine Upload-Pflicht und ein Abo-Formular zwischen Ihnen und dem erkannten Text.",
      "Diese Website geht den umgekehrten Weg. Die OCR-Engine läuft vollständig in Ihrem Browser, das Dokument verlässt Ihren Rechner nie, und es gibt kein Konto, weil es nichts zu verrechnen gibt. Dieser Artikel erklärt, wie OCR im Browser funktioniert, wo ihr ehrlicher Qualitätsrahmen liegt und wann ein Desktop-Werkzeug die bessere Antwort bleibt.",
    ],
    sections: [
      {
        h2: "Warum OCR hinter Paywalls gelandet ist",
        body: [
          "Erkennung ist rechenintensiv in einer Weise, wie es reine Formatkonvertierung nicht ist. Ein DOCX zu lesen und Markdown zu schreiben ist Zeichenkettenverarbeitung; ein Seitenbild zu erkennen bedeutet, ein trainiertes Modell über jede Glyphe laufen zu lassen. Auf einem Server multipliziert sich dieser Aufwand mit jedem Nutzer, jeder Seite, jedem Tag — also verrechnen Anbieter ihn über Seitenlimits, Tageskontingente und Pro-Tarife.",
          "Die Upload-Pflicht folgt aus derselben Architektur. Lebt das Modell auf dem Server des Anbieters, muss Ihr Dokument dorthin reisen. So wurde OCR zum Aushängeschild des Upload-plus-Paywall-Modells: Ihr gescannter Vertrag liegt in fremder Warteschlange, und der Zähler läuft, während Sie warten.",
        ],
      },
      {
        h2: "Wie OCR in einem Browser-Tab läuft",
        body: [
          "Die Engine hier ist Tesseract — derselbe quelloffene Erkenner, der Desktop-Werkzeuge wie ocrmypdf antreibt —, kompiliert zu WebAssembly, sodass er in jedem modernen Browser mit nahezu nativer Geschwindigkeit läuft. Die benötigten Sprachdaten werden bei Bedarf geladen, pro Sprache, und lokal zwischengespeichert, sodass wiederholte Besuche den Abruf überspringen.",
          "Gescannte PDFs brauchen einen Zusatzschritt. Eine PDF-Seite ist noch kein Bild, also rendert die Pipeline jede Seite zuerst zu einer Bitmap — in doppelter Auflösung für schärfere Glyphen — mit demselben PDF.js-Renderer, mit dem Browser PDFs anzeigen. Die Bitmap geht an Tesseract, der erkannte Text kommt zurück, und der Markdown-Writer setzt das Ergebnis zusammen. Jede Stufe läuft auf Ihrem Rechner.",
        ],
      },
      {
        h2: "Was „lokal“ Ihnen bringt",
        body: [
          "Datenschutz ist die Schlagzeile. Krankenakten, unterschriebene Verträge, Ausweisdokumente, Vorstandsprotokolle: Die Papiere, die am häufigsten gescannt werden, sind genau die, die nicht auf fremde Server hochgeladen werden sollten. Findet die Erkennung in Ihrem Browser-Tab statt, stellt sich die Frage, was der Anbieter mit Ihrem Dokument tut, schlicht nie.",
          "Die Nebenvorteile sind praktisch. Keine Seitenlimits, weil Ihre CPU der einzige Zähler ist. Keine Warteschlange, weil Sie der einzige Auftrag sind. Kein Konto, weil es nichts abzurechnen gibt. Und sobald Engine und Sprachdaten zwischengespeichert sind, funktioniert das Werkzeug offline — im Flugzeug, im Kellerarchiv, auf einem abgeschotteten Rechner.",
        ],
      },
      {
        h2: "Acht Sprachen, auf Abruf",
        body: [
          "Erkennungsmodelle sind schriftspezifisch: Ein für Englisch abgestimmtes Modell rät bei Chinesisch schlecht. Das Werkzeug stellt Sprachdaten für acht Sprachen bereit — Englisch, Deutsch, Französisch, Spanisch, Italienisch, Portugiesisch, vereinfachtes Chinesisch und Japanisch — und lädt nur die, die Sie auswählen, sodass die Kosten des ersten Ladens proportional zu Ihrer tatsächlichen Nutzung bleiben.",
          "Die richtige Sprache zu wählen zählt mehr als jede andere Einstellung. Ein deutsches Dokument mit dem englischen Modell erkannt verliert seine Umlaute an Mutmaßungen; eine chinesische Seite unter einem lateinischen Modell ergibt Rauschen. Mehrsprachige Dokumente sind der bekannte harte Fall: Wählen Sie die dominante Sprache und rechnen Sie damit, die Passagen der Minderheitensprache Korrektur zu lesen.",
        ],
      },
      {
        h2: "Ehrliche Qualitätserwartungen",
        body: [
          "Sauberer Drucktext ist der Idealfall: Ein gestochen scharfer 300-dpi-Scan einer lasergedruckten Seite wird mit nahezu perfekter Genauigkeit erkannt, und das zurückgegebene Markdown ist wirklich brauchbar. Der Qualitätsverlust folgt vorhersehbaren Linien — niedrige Auflösung, schiefe Seiten, blasse Kopien und Zierschriften kosten je Genauigkeit, und Handschrift liegt weiterhin außerhalb der zuverlässigen Reichweite jeder gängigen Engine.",
          "Zwei Fehlermuster verdienen besondere Wachsamkeit. Visuell verwechselbare Zeichen — großes I, kleines l, Ziffer 1, Ziffer 0 und großes O — werden still falsch gelesen, also verdienen Zahlen und Namen einen manuellen Durchgang. Und Tabellen sind die strukturelle Schwachstelle: OCR liest Zellentext in Lesereihenfolge, rekonstruiert aber kein Raster; eine erkannte Tabelle kommt als Textzeilen an, die Sie selbst wieder in eine Tabelle überführen. OCR-Ausgabe ist ein Entwurf — und sie als solchen zu behandeln ist der Unterschied zwischen einem Workflow und einem Chaos.",
        ],
      },
      {
        h2: "Das beste Ergebnis aus lokaler OCR holen",
        body: [
          "Die Eingabequalität ist der größte Hebel in Ihrer Hand. Scannen Sie mit 300 dpi oder besser, halten Sie die Seite flach und gerade, und bevorzugen Sie Graustufen- oder Schwarzweißmodus des Scanners gegenüber dem Handyfoto, wann immer möglich. Fotografieren Sie stattdessen? Gleichmäßiges Licht, keine Schatten auf dem Text und die Kamera rechtwinklig zur Seite holen den Großteil des Unterschieds zurück.",
          "Im Werkzeug selbst: Wählen Sie die tatsächliche Sprache des Dokuments, erkennen Sie zunächst ein oder zwei Seiten, um die Genauigkeit an einer repräsentativen Stichprobe zu prüfen, und lesen Sie die Zahlen Korrektur, bevor der Text irgendetwas Nachgelagertes erreicht. Fünf Minuten Stichprobe sind billige Versicherung gegen die eine falsch gelesene Ziffer, auf die es ankommt.",
        ],
      },
      {
        h2: "Wann ein Desktop-OCR-Werkzeug die richtige Wahl bleibt",
        body: [
          "Lokale Browser-OCR ist die richtige Antwort für die Dokumente, die Menschen tatsächlich haben: ein Vertrag, ein Kapitel, ein Stapel Sitzungsnotizen, ein gescannter Brief. Sie ist nicht die Antwort auf jede Aufgabe. Die Digitalisierung eines Archivs von zehntausend Seiten gehört auf einen Rechner, der über Nacht laufen kann, mit einer Pipeline wie ocrmypdf, die Ordner unbeaufsichtigt im Stapel verarbeitet.",
          "Auch layoutschwere Dokumente sprechen für Desktop-Werkzeuge. Sind Ihre Seiten dichte mehrspaltige Newsletter oder Formulare, bei denen die räumliche Anordnung der Inhalt ist, werden kommerzielle Engines mit eigener Layoutanalyse — samt ihrer manuellen Zonenwerkzeuge — jede Browser-Pipeline schlagen. Die ehrliche Zusammenfassung: Für Alltagsscans ist lokale OCR im Browser kostenlos, privat und gut; für industrielles Volumen oder pathologische Layouts holen Sie schwereres Gerät.",
        ],
      },
    ],
    cta: "Kostenlose lokale OCR testen",
  },
  es: {
    linkTitle: "OCR local gratuito",
    metaTitle: "OCR sin muro de pago: imagen a Markdown, gratis y local",
    metaDescription:
      "El OCR en línea suele esconderse tras subidas, límites de páginas y planes Pro. El motor local en tu navegador no cuesta nada y nunca ve tu documento.",
    h1: "OCR sin muro de pago: de imagen a Markdown, gratis y en local, en tu navegador",
    intro: [
      "El OCR es la función que los conversores en línea se resisten más a regalar. Suelta un documento escaneado en las herramientas populares y encontrarás el mismo patrón: un límite de páginas en el plan gratuito, una subida obligatoria y un formulario de suscripción entre tú y el texto reconocido.",
      "Este sitio toma el camino contrario. El motor de OCR se ejecuta por completo dentro de tu navegador, el documento nunca abandona tu máquina y no hay cuenta que crear porque no hay nada que medir. Este artículo explica cómo funciona el OCR en el navegador, cuál es su marco de calidad honesto y cuándo una herramienta de escritorio sigue siendo la mejor respuesta.",
    ],
    sections: [
      {
        h2: "Por qué el OCR acabó tras muros de pago",
        body: [
          "El reconocimiento es computacionalmente caro de un modo que la conversión de formatos simple no es. Leer un DOCX y escribir Markdown es manipulación de cadenas; reconocer la imagen de una página significa ejecutar un modelo entrenado sobre cada glifo. En un servidor, ese coste se multiplica por cada usuario, cada página, cada día — así que los proveedores lo miden con topes de páginas, límites diarios y planes Pro.",
          "La subida obligatoria se sigue de la misma arquitectura. Si el modelo vive en el servidor del proveedor, tu documento debe viajar hasta él. Así es como el OCR se convirtió en el niño poster del modelo de subir-y-pagar: tu contrato escaneado espera en la cola de un desconocido mientras el contador corre.",
        ],
      },
      {
        h2: "Cómo funciona el OCR dentro de una pestaña del navegador",
        body: [
          "El motor aquí es Tesseract — el mismo reconocedor de código abierto que impulsa herramientas de escritorio como ocrmypdf — compilado a WebAssembly para ejecutarse a velocidad casi nativa en cualquier navegador moderno. Los datos de idioma que necesita se descargan bajo demanda, por idioma, y se guardan en caché local, de modo que las visitas repetidas se saltan la descarga.",
          "Los PDF escaneados añaden un paso. Una página de PDF aún no es una imagen, así que la canalización renderiza primero cada página a un mapa de bits — al doble de resolución para glifos más nítidos — usando el mismo renderizador PDF.js con el que los navegadores muestran los PDF. El mapa de bits va a Tesseract, el texto reconocido vuelve, y el escritor de Markdown ensambla el resultado. Cada etapa se ejecuta en tu máquina.",
        ],
      },
      {
        h2: "Qué te compra lo «local»",
        body: [
          "La privacidad es el titular. Historiales médicos, contratos firmados, documentos de identidad, actas de junta: las categorías de papel que más se escanean son exactamente las que no deberían subirse al servidor de un desconocido. Cuando el reconocimiento ocurre en tu pestaña, la pregunta de qué hace el proveedor con tu documento simplemente nunca se plantea.",
          "Los beneficios secundarios son prácticos. Sin topes de páginas, porque tu CPU es el único contador. Sin cola, porque eres el único trabajo. Sin cuenta, porque no hay nada que facturar. Y una vez que el motor y sus datos de idioma están en caché, la herramienta funciona sin conexión — en un avión, en un archivo en el sótano, en una máquina aislada de la red.",
        ],
      },
      {
        h2: "Ocho idiomas, bajo demanda",
        body: [
          "Los modelos de reconocimiento son específicos de cada escritura: un modelo ajustado para inglés adivina mal el chino. La herramienta ofrece datos para ocho idiomas — inglés, alemán, francés, español, italiano, portugués, chino simplificado y japonés — y descarga solo el que seleccionas, manteniendo el coste de la primera carga proporcional a lo que realmente usas.",
          "Elegir el idioma correcto importa más que cualquier otro ajuste. Un documento alemán reconocido con el modelo inglés pierde sus diéresis en adivinanzas; una página china bajo un modelo latino produce ruido. Los documentos multilingües son el caso difícil conocido: elige el idioma dominante y espera corregir los pasajes del idioma minoritario.",
        ],
      },
      {
        h2: "Expectativas de calidad honestas",
        body: [
          "El texto impreso limpio es el camino feliz: un escaneado nítido a 300 ppp de una página impresa con láser se reconoce con precisión casi perfecta, y el Markdown que recuperas es genuinamente usable. La degradación sigue líneas predecibles — capturas de baja resolución, páginas torcidas, fotocopias tenues y fuentes decorativas restan precisión, y la escritura a mano sigue fuera del alcance fiable de cualquier motor convencional.",
          "Dos modos de fallo merecen vigilancia especial. Los caracteres visualmente confundibles — la I mayúscula, la l minúscula, el dígito 1, el 0 y la O mayúscula — se leen mal en silencio, así que los números y los nombres merecen una pasada manual. Y las tablas son el punto débil estructural: el OCR lee el texto de las celdas en orden de lectura pero no reconstruye la cuadrícula; una tabla reconocida llega como líneas de texto que tú vuelves a convertir en tabla. La salida del OCR es un borrador, y tratarla como tal es la diferencia entre un flujo de trabajo y un desastre.",
        ],
      },
      {
        h2: "Cómo obtener el mejor resultado del OCR local",
        body: [
          "La calidad de entrada es la mayor palanca que controlas. Escanea a 300 ppp o más, mantén la página plana y derecha, y prefiere el modo de escala de grises o blanco y negro del escáner frente a una foto con el teléfono siempre que puedas. ¿Fotografías el documento? Luz uniforme, sin sombras sobre el texto y la cámara perpendicular a la página recuperan la mayor parte de la diferencia.",
          "En la propia herramienta: selecciona el idioma real del documento, procesa primero una o dos páginas para comprobar la precisión con una muestra representativa y corrige los números antes de que el texto llegue a cualquier proceso posterior. Cinco minutos de revisión puntual son un seguro barato contra ese único dígito mal leído que importa.",
        ],
      },
      {
        h2: "Cuándo una herramienta de escritorio sigue siendo la elección correcta",
        body: [
          "El OCR local en el navegador es la respuesta correcta para los documentos que la gente realmente tiene: un contrato, un capítulo, una pila de notas de reuniones, una carta escaneada. No es la respuesta para todo. Digitalizar un archivo de diez mil páginas corresponde a una máquina que puedas dejar funcionando toda la noche, con una canalización como ocrmypdf procesando carpetas por lotes sin supervisión.",
          "Los documentos de diseño complejo también abogan por herramientas de escritorio. Si tus páginas son boletines densos a varias columnas o formularios donde la disposición espacial es el contenido, los motores comerciales con análisis de diseño dedicado — y sus herramientas manuales de zonas — superarán cualquier canalización de navegador. El resumen honesto: para escaneados cotidianos, el OCR local en el navegador es gratis, privado y bueno; para volumen industrial o diseños patológicos, trae maquinaria más pesada.",
        ],
      },
    ],
    cta: "Probar el OCR local gratuito",
  },
  ja: {
    linkTitle: "無料ローカル OCR",
    metaTitle: "ペイウォールなしの OCR：無料・ローカルの画像→Markdown 変換",
    metaDescription:
      "オンライン OCR の多くは、アップロード、ページ上限、Pro プランの後ろに隠れています。ブラウザー内で動く OCR エンジンなら、無料で、待たされず、あなたの文書が見られることもありません。一般的なオンライン OCR の制限と比べながら、端末内で完結する認識・校正・書き出しの流れを解説します。",
    h1: "ペイウォールなしの OCR：ブラウザーで完結する無料・ローカルの画像→Markdown 変換",
    intro: [
      "OCR は、オンラインコンバーターが最も無料で提供したがらない機能です。スキャン文書を人気のツールに放り込むと、同じパターンに出くわします。無料枠のページ上限、アップロード必須、そして認識結果のテキストとの間に立ちはだかるサブスクリプションのフォームです。",
      "当サイトは逆のアプローチを取ります。OCR エンジンは完全にブラウザー内で動作し、文書がマシンから出ることはなく、作成すべきアカウントもありません。計量するものがないからです。この記事では、ブラウザー内 OCR の仕組み、率直な品質の限界、そしてデスクトップツールが依然として適切な場面を説明します。",
    ],
    sections: [
      {
        h2: "OCR がペイウォールの内側に追いやられた理由",
        body: [
          "認識処理は、単純なフォーマット変換とは比べものにならないほど計算コストがかかります。DOCX を読んで Markdown を書くのは文字列操作ですが、ページ画像の認識は、学習済みモデルをすべてのグリフに対して実行することを意味します。サーバー上では、このコストがすべてのユーザー、すべてのページ、毎日分だけ乗算されます。だからベンダーはページ上限、1 日の制限、Pro プランで計量するのです。",
          "アップロード必須も同じアーキテクチャから帰結します。モデルがベンダーのサーバーにある以上、文書はそこへ送らなければなりません。こうして OCR は「アップロード＋ペイウォール」モデルの象徴になりました。スキャンした契約書は他人のキューに置かれ、あなたが待つ間もメーターは回り続けます。",
        ],
      },
      {
        h2: "ブラウザーのタブの中で OCR はどう動くのか",
        body: [
          "ここでのエンジンは Tesseract です。ocrmypdf などのデスクトップツールを駆動しているのと同じオープンソースの認識エンジンで、WebAssembly にコンパイルされ、あらゆるモダンブラウザーでネイティブに近い速度で動作します。必要な言語データは言語ごとにオンデマンドでダウンロードされ、ローカルにキャッシュされるため、2 回目以降の訪問では取得をスキップします。",
          "スキャン PDF にはもう 1 ステップあります。PDF のページはまだ画像ではないため、パイプラインはまず各ページをビットマップにレンダリングします。グリフを鮮明にするため 2 倍の解像度で、ブラウザーが PDF を表示するのと同じ PDF.js レンダラーを使います。ビットマップは Tesseract に渡され、認識されたテキストが戻り、Markdown ライターが結果を組み立てます。すべての段階があなたのマシン上で実行されます。",
        ],
      },
      {
        h2: "「ローカル」がもたらすもの",
        body: [
          "プライバシーが最大の見出しです。医療記録、署名済みの契約書、身分証明書、取締役会の議事録。最もよくスキャンされる紙のカテゴリーは、見知らぬ他人のサーバーにアップロードすべきでないカテゴリーそのものです。認識がブラウザーのタブ内で起これば、「ベンダーが文書をどうするのか」という問い自体が生まれません。",
          "副次的な利点も実用的です。ページ上限がないのは、あなたの CPU が唯一のメーターだから。キューがないのは、あなたが唯一のジョブだから。アカウントがないのは、請求するものがないからです。そしてエンジンと言語データがキャッシュされれば、ツールはオフラインでも動きます。飛行機の中、地下の書庫、ネットワークから隔離されたマシンの上でも。",
        ],
      },
      {
        h2: "8 つの言語をオンデマンドで",
        body: [
          "認識モデルは文字体系ごとに特化しています。英語向けに調整されたモデルは中国語をうまく推測できません。このツールは 8 言語——英語、ドイツ語、フランス語、スペイン語、イタリア語、ポルトガル語、簡体字中国語、日本語——の言語データを提供し、選択した 1 つだけをダウンロードします。初回ロードのコストを、実際に使う量に比例させるためです。",
          "正しい言語を選ぶことは、ほかのどの設定よりも重要です。ドイツ語の文書を英語モデルで認識すれば、ウムラウトは推測の中で失われます。中国語のページをラテン文字モデルにかければ、出力はノイズです。複数言語の文書は周知の難題です。支配的な言語を選び、少数言語の箇所は校正する覚悟を持ってください。",
        ],
      },
      {
        h2: "率直な品質の期待値",
        body: [
          "きれいな印刷テキストは追い風です。レーザープリントされたページを 300 dpi でくっきりスキャンしたものは、ほぼ完璧な精度で認識され、戻ってくる Markdown は本当に使えます。劣化は予測可能な筋道をたどります。低解像度の取り込み、傾いたページ、薄いコピー、装飾的なフォントはそれぞれ精度を削り、手書きは依然としてあらゆる主流エンジンの信頼できる範囲の外にあります。",
          "2 つの失敗パターンには特別な注意が必要です。視覚的に紛らわしい文字——大文字の I、小文字の l、数字の 1、数字の 0 と大文字の O——は音もなく誤読されるため、数字と名前は手動で確認する価値があります。そして表は構造上の弱点です。OCR はセルのテキストを読み取り順に読みますが、グリッドは再構成しません。認識された表はテキスト行として届き、表への再構成はあなた自身が行います。OCR の出力は下書きです。それを下書きとして扱うことが、ワークフローと混乱の分かれ目です。",
        ],
      },
      {
        h2: "ローカル OCR で最高の結果を得るには",
        body: [
          "入力品質は、あなたが握る最大のレバーです。300 dpi 以上でスキャンし、ページを平らにまっすぐ保ち、可能ならスマホの写真よりスキャナーのグレースケールまたは白黒モードを優先しましょう。文書を撮影する場合は？ 均一な照明、テキストに影を落とさないこと、カメラをページに正対させることで、差の大半を取り戻せます。",
          "ツール内では、文書の実際の言語を選択し、まず 1〜2 ページを処理して代表的なサンプルで精度を確認し、テキストが下流に渡る前に数字を校正しましょう。5 分間のスポットチェックは、「誤読されると困る 1 つの数字」に対する安い保険です。",
        ],
      },
      {
        h2: "デスクトップ OCR ツールが依然として正しい選択である場面",
        body: [
          "ブラウザーのローカル OCR は、人々が実際に持っている文書——契約書、1 つの章、会議メモの束、スキャンした手紙——には正しい答えです。しかし、すべての仕事への答えではありません。1 万ページのアーカイブをデジタル化するなら、一晩中動かせるマシンで、ocrmypdf のようなパイプラインが無人でフォルダーをバッチ処理するのが適しています。",
          "レイアウトの複雑な文書もデスクトップツール側に分があります。ページが密な多段組のニュースレターや、空間配置そのものが内容であるフォームなら、専用のレイアウト解析を持つ商用エンジン——その手動ゾーニングツールとともに——が、あらゆるブラウザー内パイプラインを上回ります。率直なまとめ：日常のスキャンには、ブラウザーのローカル OCR は無料で、プライベートで、十分に良い。産業規模の量や病的なレイアウトには、より重い機械を持ち込んでください。",
        ],
      },
    ],
    cta: "無料のローカル OCR を試す",
  },
  fr: {
    linkTitle: "OCR local gratuit",
    metaTitle: "OCR sans paywall : image vers Markdown, gratuit et en local",
    metaDescription:
      "Les OCR en ligne se cachent derrière téléversements, plafonds de pages et offres Pro. Le moteur local dans votre navigateur ne coûte rien et ne voit rien.",
    h1: "OCR sans paywall : image vers Markdown, gratuit et en local, dans votre navigateur",
    intro: [
      "L'OCR est la fonction que les convertisseurs en ligne donnent le plus à contrecœur. Déposez un document scanné sur les outils populaires et vous rencontrerez le même schéma : un plafond de pages à l'offre gratuite, un téléversement obligatoire, et un formulaire d'abonnement entre vous et le texte reconnu.",
      "Ce site prend le chemin inverse. Le moteur d'OCR s'exécute entièrement dans votre navigateur, le document ne quitte jamais votre machine, et il n'y a pas de compte à créer parce qu'il n'y a rien à facturer. Cet article explique comment fonctionne l'OCR dans le navigateur, quel est son cadre de qualité honnête, et quand un outil de bureau reste la meilleure réponse.",
    ],
    sections: [
      {
        h2: "Pourquoi l'OCR a fini derrière des paywalls",
        body: [
          "La reconnaissance est coûteuse en calcul d'une manière que la simple conversion de format n'est pas. Lire un DOCX et écrire du Markdown relève de la manipulation de chaînes ; reconnaître l'image d'une page signifie faire tourner un modèle entraîné sur chaque glyphe. Sur un serveur, ce coût se multiplie par chaque utilisateur, chaque page, chaque jour — les éditeurs le facturent donc par plafonds de pages, limites quotidiennes et offres Pro.",
          "L'obligation de téléversement découle de la même architecture. Si le modèle vit sur le serveur de l'éditeur, votre document doit y voyager. C'est ainsi que l'OCR est devenue l'enfant vedette du modèle « téléversez et payez » : votre contrat scanné attend dans la file d'un inconnu pendant que le compteur tourne.",
        ],
      },
      {
        h2: "Comment l'OCR tourne dans un onglet de navigateur",
        body: [
          "Le moteur ici est Tesseract — le même reconnaisseur open source qui alimente des outils de bureau comme ocrmypdf — compilé en WebAssembly pour tourner à une vitesse proche du natif dans tout navigateur moderne. Les données linguistiques nécessaires se téléchargent à la demande, par langue, et sont mises en cache localement, de sorte que les visites suivantes sautent le téléchargement.",
          "Les PDF scannés ajoutent une étape. Une page PDF n'est pas encore une image : le pipeline rend donc d'abord chaque page en bitmap — en double résolution pour des glyphes plus nets — avec le même moteur PDF.js que celui des navigateurs pour afficher les PDF. Le bitmap part vers Tesseract, le texte reconnu revient, et le rédacteur Markdown assemble le résultat. Chaque étape s'exécute sur votre machine.",
        ],
      },
      {
        h2: "Ce que le « local » vous apporte",
        body: [
          "La confidentialité est le titre. Dossiers médicaux, contrats signés, pièces d'identité, procès-verbaux de conseil : les catégories de papier les plus souvent scannées sont exactement celles qui ne devraient pas être téléversées sur le serveur d'un inconnu. Quand la reconnaissance a lieu dans votre onglet, la question de ce que l'éditeur fait de votre document ne se pose tout simplement jamais.",
          "Les bénéfices secondaires sont pratiques. Pas de plafond de pages, car votre CPU est le seul compteur. Pas de file, car vous êtes le seul travail. Pas de compte, car il n'y a rien à facturer. Et une fois le moteur et ses données linguistiques en cache, l'outil fonctionne hors ligne — dans un avion, dans une archive en sous-sol, sur une machine isolée du réseau.",
        ],
      },
      {
        h2: "Huit langues, à la demande",
        body: [
          "Les modèles de reconnaissance sont propres à chaque écriture : un modèle réglé pour l'anglais devine mal le chinois. L'outil fournit les données de huit langues — anglais, allemand, français, espagnol, italien, portugais, chinois simplifié et japonais — et ne télécharge que celle que vous sélectionnez, gardant le coût du premier chargement proportionnel à votre usage réel.",
          "Choisir la bonne langue compte plus que tout autre réglage. Un document allemand reconnu avec le modèle anglais perd ses trémas dans les conjectures ; une page chinoise sous un modèle latin produit du bruit. Les documents multilingues sont le cas difficile connu : choisissez la langue dominante et attendez-vous à relire les passages de la langue minoritaire.",
        ],
      },
      {
        h2: "Des attentes de qualité honnêtes",
        body: [
          "Le texte imprimé propre est le chemin heureux : un scan net à 300 ppp d'une page laser se reconnaît avec une précision quasi parfaite, et le Markdown récupéré est réellement utilisable. La dégradation suit des lignes prévisibles — captures basse résolution, pages de travers, photocopies pâles et polices décoratives coûtent chacune en précision, et l'écriture manuscrite reste hors de portée fiable de tout moteur courant.",
          "Deux modes d'échec méritent une vigilance particulière. Les caractères visuellement confondables — I majuscule, l minuscule, chiffre 1, chiffre 0 et O majuscule — sont mal lus silencieusement : les chiffres et les noms méritent donc un passage manuel. Et les tableaux sont le point faible structurel : l'OCR lit le texte des cellules dans l'ordre de lecture mais ne reconstruit aucune grille ; un tableau reconnu arrive comme des lignes de texte que vous re-tabulez vous-même. La sortie d'un OCR est un brouillon, et la traiter comme tel fait la différence entre un flux de travail et un désastre.",
        ],
      },
      {
        h2: "Tirer le meilleur de l'OCR local",
        body: [
          "La qualité d'entrée est le plus grand levier entre vos mains. Scannez à 300 ppp ou plus, gardez la page plate et droite, et préférez le mode niveaux de gris ou noir et blanc du scanner à une photo de téléphone dès que possible. Vous photographiez le document ? Une lumière uniforme, aucune ombre sur le texte et l'appareil bien face à la page récupèrent l'essentiel de l'écart.",
          "Dans l'outil lui-même : sélectionnez la langue réelle du document, traitez d'abord une page ou deux pour vérifier la précision sur un échantillon représentatif, et relisez les chiffres avant que le texte n'aille où que ce soit en aval. Cinq minutes de contrôle par sondage sont une assurance bon marché contre le seul chiffre mal lu qui compte.",
        ],
      },
      {
        h2: "Quand un outil d'OCR de bureau reste le bon choix",
        body: [
          "L'OCR local dans le navigateur est la bonne réponse pour les documents que les gens ont réellement : un contrat, un chapitre, une pile de notes de réunion, une lettre scannée. Ce n'est pas la réponse à tout. Numériser une archive de dix mille pages appartient à une machine qui peut tourner toute la nuit, avec un pipeline comme ocrmypdf traitant des dossiers par lots sans surveillance.",
          "Les documents à mise en page dense plaident aussi pour les outils de bureau. Si vos pages sont des bulletins multi-colonnes denses ou des formulaires où la disposition spatiale est le contenu, les moteurs commerciaux avec analyse de mise en page dédiée — et leurs outils de zonage manuel — surpasseront tout pipeline de navigateur. Le résumé honnête : pour les scans du quotidien, l'OCR local dans le navigateur est gratuit, privé et bon ; pour le volume industriel ou les mises en page pathologiques, sortez la machinerie lourde.",
        ],
      },
    ],
    cta: "Essayer l'OCR local gratuit",
  },
};
