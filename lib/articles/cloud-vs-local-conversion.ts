// 文章：云转换服务 vs 本地转换（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "cloud-vs-local-conversion",
  datePublished: "2026-10-10",
  dateModified: "2027-01-01",
  en: {
    linkTitle: "Cloud vs Local Conversion",
    metaTitle: "Cloud vs Local Document Conversion: Which to Use",
    metaDescription:
      "Cloud converters upload files to a server. Local tools convert on your machine. How to pick the right approach for privacy, batch size, and offline work.",
    h1: "Cloud Conversion vs Local Conversion: When to Choose Which",
    intro: [
      "Document conversion happens in one of two places: on a server owned by the service you are visiting, or on the machine in front of you. Cloud converters upload your file, process it remotely, and send back the result. Local converters do all the work in your browser or desktop app, and the file never leaves the device.",
      "Neither approach is universally better. The right choice depends on how sensitive the file is, how many files you have, how large they are, and whether you need to work offline. Here are the factors that matter, the situations that favor each side, and a checklist you can run in half a minute.",
    ],
    sections: [
      {
        h2: "The factors that actually matter",
        body: [
          "The deepest difference is where your bytes go. A cloud service receives the complete contents of your document, holds it on infrastructure you do not control, and deletes it according to a policy you cannot verify. A local converter keeps every byte on your device; the only network traffic is a one-time download of the conversion engine itself, after which conversions run happily with the connection off.",
          "Scale and cost behave differently, too. Cloud platforms meter every conversion because each one consumes their compute, so free plans typically cap file size, daily counts, or batch features. Local tools invert the economics: your own processor does the work, so converting five hundred files costs the same as converting five, in both money and waiting time.",
          "Fidelity is not automatically better on either side. Output quality depends on the conversion engine, not on where the engine runs. A fair comparison looks at which tool does the parsing and which version of it, not at the logo on the upload page.",
        ],
      },
      {
        h2: "When a cloud service is the right call",
        body: [
          "For genuinely public material, the cloud is hard to beat on convenience. A marketing PDF destined for publication anyway, a government form full of boilerplate, or a slide deck you need as Markdown exactly once: upload, download, done, with nothing installed and no settings to learn. When exposure carries no downside, hosted speed wins.",
          "Heavy server-side processing is the second legitimate case. Optical character recognition on a scanned document needs serious compute, and many hosted services bundle OCR with conversion. If the scanned content is not confidential and you need the result once, delegating the job to a server is a reasonable trade.",
          "Locked-down machines create a third case. On a corporate laptop without install rights, a browser-based service may be the only option on offer. That is precisely the moment to read the privacy policy rather than skip it, because choosing convenience and giving consent are two separate decisions.",
        ],
      },
      {
        h2: "When local conversion wins",
        body: [
          "Anything you would not hand to a stranger belongs on the local side: contracts, medical records, financial statements, HR files, unreleased product plans, client work under NDA. Once a file leaves your device you cannot recall it, and a deletion promise is policy, not proof. Converting locally means the document exists only on your disk, before and after.",
          "Volume is the second trigger. Archiving a decade of Word documents into Markdown, converting a folder of weekly reports, or bulk-processing exports from another system are jobs where per-file uploads and free-tier caps become miserable fast. A local pipeline chews through a whole folder in one pass and never asks for an upgrade.",
          "Formal rules decide it outright in some workplaces: data-handling policies may simply prohibit sending certain documents to third parties. Offline availability matters too: once a browser tool's engine is cached, an open tab keeps converting even when the connection drops. And if you resent creating accounts for one-off tasks, local conversion asks for none.",
        ],
      },
      {
        h2: "Hybrid workflows that work in practice",
        body: [
          "Most people should not pick a side permanently. A practical split sends public, disposable material through whichever hosted tool is fastest, and keeps anything confidential, oversized, or repetitive on a local converter. The sorting rule fits in one sentence: if a leak would embarrass you or breach an agreement, it goes local.",
          "Teams benefit from writing the rule down. A one-line policy such as published content may use cloud tools, while anything containing customer data, unreleased financials, or licensed material converts locally prevents both paralysis and accidents. Put it in the onboarding document and stop relitigating the question per file.",
        ],
      },
      {
        h2: "What each option really costs",
        body: [
          "Cloud pricing looks free until you read the limits. Typical tiers restrict file size, daily conversions, output formats, or batch features, then steer you toward a subscription once usage becomes routine. The bill is real but metered: you only pay as volume grows.",
          "Local conversion front-loads a different cost. The engine needs downloading once, on the order of tens of megabytes for a full Pandoc build compiled to WebAssembly, and it stays cached. After that, conversions are free indefinitely, they keep running in an open tab even with the connection off, and they scale with your hardware. Past a handful of files a month, the math tilts local quickly.",
        ],
      },
      {
        h2: "A 30-second decision checklist",
        body: [
          "Ask the questions in order. Does the file contain personal, financial, medical, client, or unreleased information? Then convert locally. Is the file larger than the service's free limit, or are there more than a handful of files? Then convert locally. Those two questions settle most real cases on their own.",
          "Only when both answers are no does the cloud become attractive: non-sensitive content, small batches, maybe an OCR job, maybe a machine where nothing can be installed. If you would rather not think about it at all, the converter on this site runs a real Pandoc engine compiled to WebAssembly inside your browser, so files stay on your machine while the experience feels hosted, and once the engine is cached an open tab keeps converting even if the connection drops.",
        ],
      },
    ],
    cta: "Try the free converter",
  },
  zh: {
    linkTitle: "云转换还是本地转换",
    metaTitle: "云转换服务与本地转换怎么选：实用决策指南",
    metaDescription:
      "云转换会把文件上传到服务器，本地转换全程不离开设备。本文从隐私、批量、离线、成本四个维度给出 30 秒决策方法。文中还说明了文件大小、批量数量与离线场景下的取舍，并给出一份可直接照着执行的检查清单，帮助你在隐私、速度与成本之间做出选择，适合个人与企业用户参考。",
    h1: "云转换服务 vs 本地转换：什么时候选哪个",
    intro: [
      "文档转换只发生在两个地方之一：你访问的服务的服务器上，或你面前的这台机器上。云服务把文件上传、远程处理、再把结果传回来；本地转换在浏览器或桌面应用里完成全部工作，文件从不离开设备。",
      "两种方式没有绝对优劣，关键看文件有多敏感、数量有多大、体积有多高，以及是否需要离线工作。下文把这些考量拆成几个决策因素，并附一份半分钟清单。",
    ],
    sections: [
      {
        h2: "真正有差别的几个因素",
        body: [
          "最核心的差别是数据流向。云服务接收文档的完整内容，放在你无法控制的基础设施上，按你无法验证的策略删除；本地转换让每个字节都留在设备里，唯一流量是首次下载引擎本身，之后断网也能照常转换。",
          "规模和成本的表现也不同。云平台按次计量，每次转换都消耗它们的算力，免费额度通常限制文件大小、每日次数或批量功能。本地工具把账反过来：用自己的处理器干活，转换五百个文件和五个的成本一样。",
          "保真度并不天然偏向哪一边。输出质量取决于转换引擎，而不是引擎运行在哪里。公平的比较应该看解析用的工具及其版本，而不是上传页面上印着谁的标志。",
        ],
      },
      {
        h2: "适合用云服务的场景",
        body: [
          "对真正公开的材料，云服务的便捷性很难被超越。反正要发布的营销 PDF、全是套话的政府表格、只需转一次 Markdown 的幻灯片：上传、下载、结束，不用安装任何东西。当泄露没有代价时，托管工具的速度就是优势。",
          "重计算任务是第二个合理场景。对扫描件做光学字符识别需要大量算力，很多云服务把 OCR 和转换打包在一起。如果扫描内容不涉密、结果只需要一次，交给服务器是划算的。",
          "被锁死的电脑是第三种情况。在没有安装权限的公司笔记本上，浏览器里的在线服务可能是唯一选项。这恰恰是应该认真读隐私政策而不是跳过的时刻，因为图方便和给授权是两个决定。",
        ],
      },
      {
        h2: "本地转换更合适的场景",
        body: [
          "任何你不愿意递交给陌生人的文件都该走本地：合同、病历、财务报表、人事档案、未发布方案、保密协议下的客户材料。文件一旦离开设备就收不回来，删除承诺只是政策而非证据。",
          "批量是第二个触发条件。十年 Word 归档成 Markdown、每周转换整个文件夹的报告、成批处理另一系统的导出，这类任务里逐个上传和免费额度上限让人崩溃。本地管道一次跑完整个文件夹，永不弹升级提示。",
          "在有些行业，合规规则直接替你做决定：数据处理规范可能禁止把特定文档交给第三方。离线可用同样重要：引擎缓存后，已打开的页面断网也能照常转换。讨厌为一次性任务注册账号的话，本地转换一个也不要。",
        ],
      },
      {
        h2: "实践中可行的混合工作流",
        body: [
          "多数人不需要永远站队。务实的分法是：公开、用完即弃的材料走最快的云工具；机密、超大、重复性的任务留给本地转换器。分类规则一句话说清：一旦泄露会让你难堪或违反协议，就走本地。",
          "团队场景建议把规则写下来。一条足够短的规范，比如已发布内容可用云工具，含客户数据、未发布财务或受许可素材必须本地转换，就能同时避免选择困难和意外泄露。",
        ],
      },
      {
        h2: "两种方式的真实成本",
        body: [
          "云服务的价格看起来免费，直到你读完限制条款。典型的免费档会限制文件大小、每日次数、输出格式或批量功能，用量常态化后就把你引向订阅。账单真实但按量计费：用量涨了才开始付钱。",
          "本地转换把成本前置。引擎只需下载一次，编译成 WebAssembly 的完整 Pandoc 构建约几十 MB，之后一直缓存。再往后，转换永久免费、已打开的页面断网也能继续、算力随硬件走。每月文件数超过个位数，账就算到本地这边。",
        ],
      },
      {
        h2: "30 秒决策清单",
        body: [
          "按顺序问自己：文件里有没有个人、财务、医疗、客户或未发布的信息？有就走本地。文件是否超过服务的免费大小限制，或者数量不止几个？是就走本地。这两个问题就能解决大多数实际情况。",
          "只有两个答案都是否，云服务才有吸引力：内容不敏感、批量小、也许要做 OCR，或在一台装不了软件的机器上。不想操心这些的话，本站转换器在浏览器里运行编译成 WebAssembly 的真正 Pandoc 引擎，文件不离开你的电脑，缓存后已打开的页面断网也能继续用。",
        ],
      },
    ],
    cta: "免费试用转换器",
  },
  de: {
    linkTitle: "Cloud vs. lokale Konvertierung",
    metaTitle: "Cloud vs. lokale Konvertierung: Welche wählen?",
    metaDescription:
      "Cloud-Konverter laden Dateien auf einen Server hoch, lokale Tools arbeiten auf Ihrem Gerät. So wählen Sie richtig – für Datenschutz, Stapel und Offline-Arbeit.",
    h1: "Cloud-Konvertierung vs. lokale Konvertierung: Wann welche wählen",
    intro: [
      "Die Konvertierung von Dokumenten findet an einem von zwei Orten statt: auf einem Server des Dienstes, den Sie besuchen, oder auf dem Rechner vor Ihnen. Cloud-Konverter laden Ihre Datei hoch, verarbeiten sie aus der Ferne und schicken das Ergebnis zurück. Lokale Konverter erledigen die gesamte Arbeit in Ihrem Browser oder Ihrer Desktop-App, und die Datei verlässt das Gerät nie.",
      "Keiner der beiden Ansätze ist grundsätzlich besser. Die richtige Wahl hängt davon ab, wie sensibel die Datei ist, wie viele Dateien Sie haben, wie groß sie sind und ob Sie offline arbeiten müssen. Hier sind die Faktoren, die wirklich zählen, die Situationen, die für jede Seite sprechen, und eine Checkliste, die Sie in einer halben Minute durchgehen können.",
    ],
    sections: [
      {
        h2: "Die Faktoren, die wirklich zählen",
        body: [
          "Der tiefste Unterschied ist, wohin Ihre Daten fließen. Ein Cloud-Dienst empfängt den vollständigen Inhalt Ihres Dokuments, speichert ihn auf einer Infrastruktur, die Sie nicht kontrollieren, und löscht ihn nach einer Richtlinie, die Sie nicht überprüfen können. Ein lokaler Konverter lässt jedes Byte auf Ihrem Gerät; der einzige Netzwerkverkehr ist der einmalige Download der Konvertierungs-Engine selbst – danach laufen die Konvertierungen auch bei getrennter Verbindung problemlos weiter.",
          "Auch Umfang und Kosten verhalten sich unterschiedlich. Cloud-Plattformen rechnen jede Konvertierung einzeln ab, weil jede ihre Rechenleistung verbraucht; kostenlose Tarife begrenzen daher meist Dateigröße, tägliche Anzahl oder Stapelverarbeitung. Lokale Tools kehren die Rechnung um: Ihr eigener Prozessor erledigt die Arbeit, sodass die Konvertierung von fünfhundert Dateien genauso viel kostet wie die von fünf – in Geld wie in Wartezeit.",
          "Die Ergebnisqualität ist auf keiner Seite automatisch besser. Sie hängt von der Konvertierungs-Engine ab, nicht davon, wo die Engine läuft. Ein fairer Vergleich schaut darauf, welches Tool das Parsing übernimmt und in welcher Version – nicht auf das Logo auf der Upload-Seite.",
        ],
      },
      {
        h2: "Wann ein Cloud-Dienst die richtige Wahl ist",
        body: [
          "Bei wirklich öffentlichem Material ist die Cloud in Sachen Komfort kaum zu schlagen. Ein Marketing-PDF, das ohnehin veröffentlicht wird, ein Behördenformular voller Floskeln oder ein Foliensatz, den Sie genau einmal als Markdown brauchen: hochladen, herunterladen, fertig – ohne Installation und ohne Einstellungen zu lernen. Wenn eine Offenlegung keinen Nachteil birgt, gewinnt die Geschwindigkeit des gehosteten Dienstes.",
          "Aufwendige serverseitige Verarbeitung ist der zweite legitime Fall. Die optische Zeichenerkennung (OCR) für ein gescanntes Dokument braucht erhebliche Rechenleistung, und viele gehostete Dienste bündeln OCR mit der Konvertierung. Wenn der gescannte Inhalt nicht vertraulich ist und Sie das Ergebnis nur einmal brauchen, ist es ein vernünftiger Tausch, die Aufgabe an einen Server abzugeben.",
          "Abgesicherte Rechner bilden den dritten Fall. Auf einem Firmen-Laptop ohne Installationsrechte ist ein browserbasierter Dienst oft die einzige verfügbare Option. Genau dann sollten Sie die Datenschutzerklärung lesen, statt sie zu überspringen – denn Bequemlichkeit zu wählen und eine Einwilligung zu erteilen sind zwei getrennte Entscheidungen.",
        ],
      },
      {
        h2: "Wann die lokale Konvertierung gewinnt",
        body: [
          "Alles, was Sie keinem Fremden in die Hand geben würden, gehört auf die lokale Seite: Verträge, Patientenakten, Finanzberichte, Personalunterlagen, unveröffentlichte Produktpläne, Kundenarbeit unter NDA. Sobald eine Datei Ihr Gerät verlässt, können Sie sie nicht zurückholen, und ein Löschversprechen ist Richtlinie, kein Beweis. Lokale Konvertierung bedeutet: Das Dokument existiert nur auf Ihrer Festplatte, vorher und nachher.",
          "Das Volumen ist der zweite Auslöser. Ein Jahrzehnt an Word-Dokumenten als Markdown archivieren, einen Ordner mit Wochenberichten konvertieren oder Exporte aus einem anderen System stapelweise verarbeiten – bei solchen Aufgaben werden Uploads pro Datei und die Grenzen kostenloser Tarife schnell zur Qual. Eine lokale Pipeline verarbeitet einen ganzen Ordner in einem Durchgang und fragt nie nach einem Upgrade.",
          "An manchen Arbeitsplätzen entscheiden formale Regeln direkt: Richtlinien zur Datenverarbeitung können schlicht verbieten, bestimmte Dokumente an Dritte zu senden. Auch die Offline-Verfügbarkeit zählt: Ist die Engine einmal zwischengespeichert, konvertiert ein geöffneter Tab auch bei getrennter Verbindung weiter. Und wenn Sie es ablehnen, für einmalige Aufgaben Konten anzulegen: Die lokale Konvertierung verlangt nach keinem.",
        ],
      },
      {
        h2: "Hybride Workflows, die in der Praxis funktionieren",
        body: [
          "Die meisten Menschen sollten sich nicht dauerhaft auf eine Seite festlegen. Eine praktikable Aufteilung schickt öffentliches, beliebiges Material durch das jeweils schnellste gehostete Tool und behält alles Vertrauliche, Übergroße oder Wiederkehrende auf einem lokalen Konverter. Die Sortierregel passt in einen Satz: Wenn ein Leck Sie in Verlegenheit bringen oder eine Vereinbarung verletzen würde, bleibt es lokal.",
          "Teams profitieren davon, die Regel schriftlich festzuhalten. Eine Ein-Zeilen-Richtlinie wie „Veröffentlichte Inhalte dürfen Cloud-Tools nutzen, alles mit Kundendaten, unveröffentlichten Finanzzahlen oder lizenziertem Material wird lokal konvertiert“ verhindert sowohl Lähmung als auch Pannen. Schreiben Sie sie ins Onboarding-Dokument und hören Sie auf, die Frage pro Datei neu zu verhandeln.",
        ],
      },
      {
        h2: "Was jede Option wirklich kostet",
        body: [
          "Cloud-Preise wirken kostenlos, bis Sie die Grenzen lesen. Typische Tarife begrenzen Dateigröße, tägliche Konvertierungen, Ausgabeformate oder Stapelverarbeitung und lenken Sie dann zu einem Abo, sobald die Nutzung zur Routine wird. Die Rechnung ist real, aber gestaffelt: Sie zahlen erst, wenn das Volumen wächst.",
          "Die lokale Konvertierung verlagert die Kosten nach vorn. Die Engine muss einmal heruntergeladen werden – bei einem vollständigen, zu WebAssembly kompilierten Pandoc-Build im Bereich einiger zig Megabyte – und bleibt dann im Cache. Danach sind Konvertierungen dauerhaft kostenlos, laufen im geöffneten Tab auch ohne Verbindung weiter und skalieren mit Ihrer Hardware. Ab mehr als einer Handvoll Dateien im Monat kippt die Rechnung schnell Richtung lokal.",
        ],
      },
      {
        h2: "Eine 30-Sekunden-Checkliste für die Entscheidung",
        body: [
          "Fragen Sie der Reihe nach. Enthält die Datei persönliche, finanzielle, medizinische, Kunden- oder unveröffentlichte Informationen? Dann konvertieren Sie lokal. Ist die Datei größer als das kostenlose Limit des Dienstes, oder gibt es mehr als eine Handvoll Dateien? Dann konvertieren Sie lokal. Diese beiden Fragen klären die meisten realen Fälle von allein.",
          "Nur wenn beide Antworten Nein lauten, wird die Cloud attraktiv: nicht sensible Inhalte, kleine Stapel, vielleicht ein OCR-Auftrag, vielleicht ein Rechner, auf dem nichts installiert werden kann. Wenn Sie lieber gar nicht darüber nachdenken möchten: Der Konverter auf dieser Website führt eine echte, zu WebAssembly kompilierte Pandoc-Engine direkt in Ihrem Browser aus. Dateien bleiben auf Ihrem Rechner, während sich die Nutzung wie ein gehosteter Dienst anfühlt – und sobald die Engine im Cache liegt, konvertiert der geöffnete Tab auch bei getrennter Verbindung weiter.",
        ],
      },
    ],
    cta: "Kostenlos konvertieren",
  },
  es: {
    linkTitle: "Conversión en la nube vs. local",
    metaTitle: "Conversión en la nube vs. local: cuál elegir",
    metaDescription:
      "Los conversores en la nube suben archivos a un servidor; los locales convierten en tu equipo. Aprende a elegir según privacidad, volumen y trabajo sin conexión.",
    h1: "Conversión en la nube vs. conversión local: cuándo elegir cada una",
    intro: [
      "La conversión de documentos ocurre en uno de estos dos lugares: en un servidor del servicio que estás visitando o en la máquina que tienes delante. Los conversores en la nube suben tu archivo, lo procesan de forma remota y te devuelven el resultado. Los conversores locales hacen todo el trabajo en tu navegador o aplicación de escritorio, y el archivo nunca sale del dispositivo.",
      "Ninguno de los dos enfoques es mejor en todos los casos. La elección correcta depende de lo sensible que sea el archivo, de cuántos archivos tengas, de su tamaño y de si necesitas trabajar sin conexión. Aquí van los factores que importan, las situaciones que favorecen a cada opción y una lista de comprobación que puedes repasar en medio minuto.",
    ],
    sections: [
      {
        h2: "Los factores que realmente importan",
        body: [
          "La diferencia más profunda es adónde van tus datos. Un servicio en la nube recibe el contenido completo de tu documento, lo guarda en una infraestructura que no controlas y lo elimina según una política que no puedes verificar. Un conversor local mantiene cada byte en tu dispositivo; el único tráfico de red es la descarga única del propio motor de conversión, tras la cual las conversiones funcionan sin problema con la conexión apagada.",
          "La escala y el coste también se comportan de forma distinta. Las plataformas en la nube miden cada conversión porque cada una consume su capacidad de cómputo, así que los planes gratuitos suelen limitar el tamaño de archivo, la cantidad diaria o las funciones por lotes. Las herramientas locales invierten la ecuación: tu propio procesador hace el trabajo, de modo que convertir quinientos archivos cuesta lo mismo que convertir cinco, tanto en dinero como en tiempo de espera.",
          "La fidelidad no es automáticamente mejor en ninguno de los dos lados. La calidad del resultado depende del motor de conversión, no de dónde se ejecute. Una comparación justa se fija en qué herramienta hace el análisis y en qué versión, no en el logotipo de la página de subida.",
        ],
      },
      {
        h2: "Cuándo un servicio en la nube es la decisión correcta",
        body: [
          "Para material genuinamente público, la nube es difícil de superar en comodidad. Un PDF de marketing destinado a publicarse de todos modos, un formulario oficial lleno de texto repetitivo o una presentación que necesitas en Markdown exactamente una vez: subir, descargar, listo, sin instalar nada ni aprender ajustes. Cuando la exposición no tiene ningún inconveniente, gana la velocidad del servicio alojado.",
          "El procesamiento pesado en el servidor es el segundo caso legítimo. El reconocimiento óptico de caracteres (OCR) sobre un documento escaneado necesita mucha potencia de cálculo, y muchos servicios alojados combinan OCR con la conversión. Si el contenido escaneado no es confidencial y solo necesitas el resultado una vez, delegar el trabajo en un servidor es un trato razonable.",
          "Los equipos bloqueados crean un tercer caso. En un portátil de empresa sin permisos de instalación, un servicio basado en navegador puede ser la única opción disponible. Ese es justo el momento de leer la política de privacidad en lugar de saltártela, porque elegir comodidad y dar consentimiento son dos decisiones distintas.",
        ],
      },
      {
        h2: "Cuándo gana la conversión local",
        body: [
          "Todo lo que no le entregarías a un desconocido pertenece al lado local: contratos, historiales médicos, estados financieros, archivos de recursos humanos, planes de producto sin publicar, trabajo para clientes bajo NDA. Una vez que un archivo sale de tu dispositivo no puedes recuperarlo, y una promesa de eliminación es política, no prueba. Convertir en local significa que el documento solo existe en tu disco, antes y después.",
          "El volumen es el segundo detonante. Archivar una década de documentos de Word en Markdown, convertir una carpeta de informes semanales o procesar en bloque exportaciones de otro sistema son trabajos en los que las subidas archivo a archivo y los topes de los planes gratuitos se vuelven insufribles enseguida. Una canalización local procesa una carpeta entera de una pasada y nunca te pide una mejora de plan.",
          "En algunos lugares de trabajo, las normas formales deciden por ti: las políticas de tratamiento de datos pueden sencillamente prohibir enviar ciertos documentos a terceros. La disponibilidad sin conexión también importa: con el motor en caché, una pestaña abierta sigue convirtiendo aunque la conexión se caiga. Y si te molesta crear cuentas para tareas de una sola vez, la conversión local no pide ninguna.",
        ],
      },
      {
        h2: "Flujos de trabajo híbridos que funcionan en la práctica",
        body: [
          "La mayoría de la gente no debería elegir un bando para siempre. Una división práctica envía el material público y desechable por la herramienta alojada que sea más rápida y deja todo lo confidencial, sobredimensionado o repetitivo en un conversor local. La regla de clasificación cabe en una frase: si una fuga te avergonzaría o incumpliría un acuerdo, va en local.",
          "Los equipos se benefician de dejar la regla por escrito. Una política de una línea como «el contenido publicado puede usar herramientas en la nube, mientras que todo lo que contenga datos de clientes, finanzas sin publicar o material con licencia se convierte en local» evita tanto la parálisis como los accidentes. Ponla en el documento de incorporación y deja de rediscutir la cuestión con cada archivo.",
        ],
      },
      {
        h2: "Lo que realmente cuesta cada opción",
        body: [
          "El precio de la nube parece gratis hasta que lees los límites. Los planes típicos restringen el tamaño de archivo, las conversiones diarias, los formatos de salida o las funciones por lotes, y luego te empujan hacia una suscripción cuando el uso se vuelve rutinario. La factura es real pero medida: solo pagas a medida que crece el volumen.",
          "La conversión local adelanta un coste distinto. El motor hay que descargarlo una vez —del orden de decenas de megabytes para una compilación completa de Pandoc a WebAssembly— y se queda en caché. A partir de ahí, las conversiones son gratis indefinidamente, siguen funcionando en la pestaña abierta aunque se corte la conexión y escalan con tu hardware. A partir de un puñado de archivos al mes, las cuentas se inclinan rápido hacia lo local.",
        ],
      },
      {
        h2: "Una lista de decisión de 30 segundos",
        body: [
          "Hazte las preguntas en orden. ¿El archivo contiene información personal, financiera, médica, de clientes o sin publicar? Entonces convierte en local. ¿El archivo supera el límite gratuito del servicio, o hay más de un puñado de archivos? Entonces convierte en local. Esas dos preguntas resuelven por sí solas la mayoría de los casos reales.",
          "Solo cuando ambas respuestas son no, la nube se vuelve atractiva: contenido no sensible, lotes pequeños, quizá un trabajo de OCR, quizá una máquina donde no se puede instalar nada. Si prefieres no pensarlo en absoluto, el conversor de este sitio ejecuta un motor Pandoc real compilado a WebAssembly dentro de tu navegador, así que los archivos se quedan en tu máquina mientras la experiencia se siente alojada en la nube, y una vez que el motor está en caché, la pestaña abierta sigue convirtiendo aunque se pierda la conexión.",
        ],
      },
    ],
    cta: "Probar el conversor gratis",
  },
  ja: {
    linkTitle: "クラウド変換 vs ローカル変換",
    metaTitle: "クラウド変換 vs ローカル変換：どちらを選ぶべきか",
    metaDescription:
      "クラウド型コンバーターはファイルをサーバーにアップロードして処理し、ローカル型は自分のマシン上で変換を完結します。プライバシー、ファイル数とサイズ、オフライン作業の要否から、どちらを選ぶべきかを30秒のチェックリスト付きで解説します。用途別の判断基準と、乗り換え時に確認したいポイントもまとめています。",
    h1: "クラウド変換 vs ローカル変換：どちらをいつ選ぶか",
    intro: [
      "ドキュメント変換が行われる場所は2つに1つです。アクセスしているサービスのサーバー上か、目の前にあるマシンの上かです。クラウド型コンバーターはファイルをアップロードしてリモートで処理し、結果を送り返します。ローカル型コンバーターはブラウザーやデスクトップアプリ内ですべての処理を行い、ファイルがデバイスから出ることはありません。",
      "どちらの方式も万能に優れているわけではありません。正しい選択は、ファイルの機密度、ファイル数、サイズ、オフライン作業の要不要によって変わります。ここでは、本当に重要な要素、それぞれの方式が有利になる状況、そして30秒で確認できるチェックリストを紹介します。",
    ],
    sections: [
      {
        h2: "本当に重要な要素",
        body: [
          "最も根本的な違いは、データがどこへ行くかです。クラウドサービスはドキュメントの全内容を受け取り、あなたが管理できないインフラ上に保管し、検証できないポリシーに従って削除します。ローカルコンバーターはすべてのバイトをデバイス内に保持します。ネットワーク通信は変換エンジン本体の一度きりのダウンロードだけで、その後は接続を切っても問題なく変換できます。",
          "規模とコストの振る舞いも異なります。クラウドプラットフォームは変換のたびに自社の計算資源を消費するため従量制になり、無料プランでは通常、ファイルサイズや1日の回数、バッチ機能に上限が設けられます。ローカルツールはこの構図が逆です。自分のプロセッサーが処理するので、500ファイルの変換も5ファイルの変換も、金銭的にも待ち時間的にも同じコストです。",
          "変換精度はどちらの側でも自動的に上になるわけではありません。出力品質は変換エンジンに依存し、エンジンがどこで動くかには依存しません。公平な比較は、解析を行うツールとそのバージョンを見るべきであって、アップロードページのロゴを見るべきではありません。",
        ],
      },
      {
        h2: "クラウドサービスが正解になる場面",
        body: [
          "本当に公開される素材なら、利便性でクラウドに勝るものはほとんどありません。どうせ公開するマーケティング用PDF、定型文だらけの行政フォーム、一度だけMarkdownにしたいスライド資料なら、アップロード、ダウンロード、完了。インストールも設定の学習も不要です。漏えいしても何の不利益もない場合、ホスト型サービスの速さが勝ります。",
          "サーバー側の重い処理が2つ目の正当なケースです。スキャン文書への光学文字認識（OCR）は本格的な計算能力を必要とし、多くのホスト型サービスはOCRと変換をセットで提供しています。スキャン内容が機密でなく、結果も一度だけ必要なら、処理をサーバーに任せるのは合理的な取引です。",
          "ロックされたマシンが3つ目のケースです。インストール権限のない会社のノートPCでは、ブラウザーベースのサービスが唯一の選択肢ということがあります。だからこそ、そのときこそプライバシーポリシーを読み飛ばさずに読むべきです。利便性を選ぶことと同意を与えることは、別の2つの決断だからです。",
        ],
      },
      {
        h2: "ローカル変換が勝る場面",
        body: [
          "見知らぬ人に渡したくないものはすべてローカル側に置くべきです。契約書、医療記録、財務諸表、人事書類、未公開の製品計画、NDA下にあるクライアントワークなどです。ファイルがデバイスから出てしまったら取り戻せず、削除の約束はポリシーであって証拠ではありません。ローカルで変換すれば、ドキュメントは変換前も後もあなたのディスクにだけ存在します。",
          "2つ目のきっかけは量です。10年分のWord文書をMarkdownにアーカイブする、週次レポートのフォルダーを変換する、別システムからのエクスポートを一括処理する。こうした作業では、1ファイルずつのアップロードや無料枠の上限がすぐに苦痛になります。ローカルパイプラインならフォルダー全体を一気に処理し、アップグレードを迫られることもありません。",
          "職場によっては正式なルールが即断を下します。データ取り扱いポリシーが、特定の文書を第三者に送ることを単純に禁止している場合があるからです。オフラインでの可用性も重要です。エンジンがキャッシュされれば、開いているタブは接続が切れても変換を続けられます。一度きりの作業のためにアカウントを作るのが嫌なら、ローカル変換はアカウントを一切求めません。",
        ],
      },
      {
        h2: "実際に機能するハイブリッドなワークフロー",
        body: [
          "ほとんどの人は、どちらか一方に永久に固定すべきではありません。実践的な使い分けは、公開済みで使い捨ての素材は最速のホスト型ツールへ、機密・特大・反復的なものはローカルコンバーターへ、というものです。仕分けルールは一文で済みます。漏えいしたら困る、あるいは契約違反になるものは、ローカルで処理する。",
          "チームではルールを書面にすると効果的です。「公開済みコンテンツはクラウドツールを使ってよいが、顧客データ、未公開の財務情報、ライセンス素材を含むものはローカルで変換する」という一行のポリシーがあれば、判断の停滞と事故の両方を防げます。オンボーディング文書に書き加えて、ファイルごとの議論の蒸し返しをやめましょう。",
        ],
      },
      {
        h2: "それぞれの選択肢の本当のコスト",
        body: [
          "クラウドの料金は、制限を読むまでは無料に見えます。典型的なプランはファイルサイズ、1日の変換回数、出力形式、バッチ機能を制限し、利用が日常化したころにサブスクリプションへ誘導します。請求は現実ですが従量制で、量が増えて初めて支払いが発生します。",
          "ローカル変換では別の種類のコストが先に発生します。エンジンのダウンロードが一度だけ必要で、WebAssemblyにコンパイルされた完全なPandocビルドで数十MB程度ですが、その後はキャッシュに残ります。以降の変換は無期限で無料で、開いているタブなら接続が切れても動作し続け、ハードウェアに応じてスケールします。月に一握り以上のファイルを処理するなら、計算はすぐにローカル有利に傾きます。",
        ],
      },
      {
        h2: "30秒で決断するためのチェックリスト",
        body: [
          "順番に質問してください。そのファイルに個人情報、財務情報、医療情報、顧客情報、未公開情報は含まれていますか。含まれるならローカルで変換しましょう。ファイルはサービスの無料上限を超えていますか、あるいはファイル数は一握り以上ありますか。そうならローカルで変換しましょう。この2問だけで、実際のケースの大半は決着がつきます。",
          "両方の答えが「いいえ」の場合にだけ、クラウドに魅力が出てきます。機密でない内容、小さなバッチ、OCRが必要な場合や、何もインストールできないマシンなどです。そもそも考えたくないという場合、このサイトのコンバーターはWebAssemblyにコンパイルされた本物のPandocエンジンをブラウザー内で実行します。ファイルはマシンに残ったままで、使い勝手はホスト型サービスのよう。エンジンがキャッシュされれば、開いているタブは接続が切れても動き続けます。",
        ],
      },
    ],
    cta: "無料コンバーターを試す",
  },
  fr: {
    linkTitle: "Conversion cloud ou locale",
    metaTitle: "Conversion cloud vs locale : laquelle choisir ?",
    metaDescription:
      "Les services cloud envoient les fichiers sur un serveur, les outils locaux convertissent tout en local. Le bon choix dépend de la confidentialité et du volume.",
    h1: "Conversion cloud ou conversion locale : quand choisir laquelle",
    intro: [
      "La conversion de documents a lieu dans l’un de ces deux endroits : sur un serveur appartenant au service que vous visitez, ou sur la machine devant vous. Les convertisseurs en ligne envoient votre fichier, le traitent à distance et vous renvoient le résultat. Les convertisseurs locaux font tout le travail dans votre navigateur ou votre application de bureau, et le fichier ne quitte jamais l’appareil.",
      "Aucune des deux approches n’est meilleure en absolu. Le bon choix dépend de la sensibilité du fichier, du nombre de fichiers, de leur taille et de votre besoin de travailler hors ligne. Voici les facteurs qui comptent, les situations qui favorisent chaque camp et une liste de contrôle que vous pouvez parcourir en une demi-minute.",
    ],
    sections: [
      {
        h2: "Les facteurs qui comptent vraiment",
        body: [
          "La différence la plus profonde tient à la destination de vos octets. Un service en ligne reçoit l’intégralité du contenu de votre document, le conserve sur une infrastructure que vous ne contrôlez pas et le supprime selon une politique que vous ne pouvez pas vérifier. Un convertisseur local garde chaque octet sur votre appareil ; le seul trafic réseau est le téléchargement unique du moteur de conversion lui-même, après quoi les conversions fonctionnent sans problème même connexion coupée.",
          "L’échelle et le coût se comportent aussi différemment. Les plateformes cloud facturent chaque conversion au compteur, car chacune consomme leur puissance de calcul ; les offres gratuites plafonnent donc généralement la taille des fichiers, le nombre de conversions quotidiennes ou les fonctions de traitement par lots. Les outils locaux inversent l’équation : c’est votre propre processeur qui travaille, donc convertir cinq cents fichiers coûte autant que d’en convertir cinq, en argent comme en temps d’attente.",
          "La fidélité n’est pas automatiquement meilleure d’un côté ou de l’autre. La qualité du résultat dépend du moteur de conversion, pas de l’endroit où il s’exécute. Une comparaison honnête regarde quel outil effectue l’analyse et dans quelle version, pas le logo affiché sur la page d’envoi.",
        ],
      },
      {
        h2: "Quand un service cloud est le bon choix",
        body: [
          "Pour du contenu réellement public, le cloud est difficile à battre en praticité. Un PDF marketing destiné de toute façon à être publié, un formulaire administratif plein de formules toutes faites ou un diaporama dont vous n’avez besoin en Markdown qu’une seule fois : envoi, téléchargement, terminé, sans rien installer ni aucun réglage à apprendre. Quand la divulgation n’a aucun inconvénient, la rapidité du service hébergé l’emporte.",
          "Le traitement lourd côté serveur est le deuxième cas légitime. La reconnaissance optique de caractères (OCR) d’un document numérisé exige une vraie puissance de calcul, et beaucoup de services hébergés combinent OCR et conversion. Si le contenu numérisé n’est pas confidentiel et que vous n’avez besoin du résultat qu’une fois, déléguer la tâche à un serveur est un compromis raisonnable.",
          "Les machines verrouillées créent un troisième cas. Sur un portable professionnel sans droits d’installation, un service dans le navigateur peut être la seule option disponible. C’est précisément le moment de lire la politique de confidentialité au lieu de la sauter, car choisir la facilité et donner son consentement sont deux décisions distinctes.",
        ],
      },
      {
        h2: "Quand la conversion locale l’emporte",
        body: [
          "Tout ce que vous ne remettriez pas à un inconnu relève du local : contrats, dossiers médicaux, états financiers, fichiers RH, plans de produits non publiés, travaux clients sous NDA. Une fois qu’un fichier quitte votre appareil, vous ne pouvez plus le rappeler, et une promesse de suppression est une politique, pas une preuve. Convertir localement signifie que le document n’existe que sur votre disque, avant comme après.",
          "Le volume est le deuxième déclencheur. Archiver dix ans de documents Word en Markdown, convertir un dossier de rapports hebdomadaires ou traiter en masse des exports d’un autre système : dans ces tâches, les envois fichier par fichier et les plafonds des offres gratuites deviennent vite pénibles. Un pipeline local avale un dossier entier en une seule passe et ne demande jamais de passer à l’offre supérieure.",
          "Dans certains environnements, des règles formelles tranchent d’emblée : les politiques de traitement des données peuvent tout simplement interdire d’envoyer certains documents à des tiers. La disponibilité hors ligne compte aussi : une fois le moteur en cache, un onglet ouvert continue de convertir même quand la connexion tombe. Et si créer des comptes pour des tâches ponctuelles vous agace, la conversion locale n’en demande aucun.",
        ],
      },
      {
        h2: "Des flux de travail hybrides qui fonctionnent en pratique",
        body: [
          "La plupart des gens ne devraient pas choisir un camp définitivement. Une répartition pragmatique envoie les contenus publics et jetables vers l’outil hébergé le plus rapide, et garde tout ce qui est confidentiel, volumineux ou répétitif sur un convertisseur local. La règle de tri tient en une phrase : si une fuite vous mettrait dans l’embarras ou violerait un accord, cela reste en local.",
          "Les équipes gagnent à mettre la règle par écrit. Une politique d’une ligne, par exemple « le contenu publié peut utiliser des outils cloud, tandis que tout ce qui contient des données clients, des finances non publiées ou du matériel sous licence est converti localement », prévient à la fois la paralysie et les accidents. Inscrivez-la dans le document d’accueil et cessez de redébattre de la question à chaque fichier.",
        ],
      },
      {
        h2: "Ce que coûte vraiment chaque option",
        body: [
          "Les tarifs du cloud semblent gratuits jusqu’à ce que vous lisiez les limites. Les offres classiques restreignent la taille des fichiers, les conversions quotidiennes, les formats de sortie ou les fonctions par lots, puis vous orientent vers un abonnement dès que l’usage devient routinier. La facture est réelle mais mesurée : vous ne payez qu’à mesure que le volume augmente.",
          "La conversion locale concentre un coût différent au départ. Le moteur doit être téléchargé une fois — de l’ordre de quelques dizaines de mégaoctets pour une compilation complète de Pandoc vers WebAssembly — puis il reste en cache. Ensuite, les conversions sont gratuites indéfiniment, continuent dans l'onglet ouvert même connexion coupée et s'adaptent à votre matériel. Au-delà d’une poignée de fichiers par mois, le calcul penche vite en faveur du local.",
        ],
      },
      {
        h2: "Une liste de décision en 30 secondes",
        body: [
          "Posez-vous les questions dans l’ordre. Le fichier contient-il des informations personnelles, financières, médicales, des données clients ou des informations non publiées ? Alors convertissez localement. Le fichier dépasse-t-il la limite gratuite du service, ou y a-t-il plus d’une poignée de fichiers ? Alors convertissez localement. Ces deux questions règlent à elles seules la plupart des cas réels.",
          "Ce n’est que lorsque les deux réponses sont négatives que le cloud devient séduisant : contenu non sensible, petits lots, peut-être un travail d’OCR, peut-être une machine sur laquelle rien ne peut être installé. Si vous préférez ne pas y penser du tout, le convertisseur de ce site exécute un vrai moteur Pandoc compilé en WebAssembly dans votre navigateur : les fichiers restent sur votre machine pendant que l’expérience ressemble à un service hébergé, et une fois le moteur en cache, l'onglet ouvert continue de convertir même si la connexion tombe.",
        ],
      },
    ],
    cta: "Essayer le convertisseur gratuit",
  },
};
