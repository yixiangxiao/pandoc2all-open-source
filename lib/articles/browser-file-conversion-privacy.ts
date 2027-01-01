// 文章：浏览器端文件转换的隐私安全分析（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "browser-file-conversion-privacy",
  datePublished: "2026-10-10",
  dateModified: "2027-01-01",
  en: {
    linkTitle: "Browser conversion privacy",
    metaTitle: "Browser file conversion: a privacy analysis",
    metaDescription:
      "How client-side file conversion keeps documents on your device, how it differs from cloud pipelines, and how to verify the no-upload claim in DevTools.",
    h1: "Browser file conversion and privacy: what really happens to your documents",
    intro: [
      "Document conversion looks like a trivial chore until the document is a contract, a medical report or a draft under NDA. Then every click matters, and the question stops being whether the tool is fast and becomes where the file actually goes. Cloud converters and browser-based converters answer that question very differently — and the difference is verifiable, not something you must take on faith.",
      "This article walks through the real data flow of cloud conversion, the threat model for sensitive files, how purely client-side conversion works under the hood, and — most importantly — how you can verify the claims yourself with nothing but your browser's developer tools. It closes with the honest limits of the local approach and what data minimisation means in practice.",
    ],
    sections: [
      {
        h2: "What really happens to a file you upload",
        body: [
          "A typical cloud converter does more than its marketing page suggests. First the file is uploaded over TLS to the provider's servers. Processing then happens on machines you do not control, often on shared infrastructure. The output has to come back to you, which usually means at least one more server touch, and the working copies — original and converted — live somewhere in between.",
          "That somewhere is governed by the provider's retention policy, which may delete files in minutes or keep them far longer, and by the jurisdiction of the data centre. Many services also rely on third parties for storage, queues, logging and analytics. Each hop is one more party that briefly holds your document, one more term you did not individually negotiate.",
        ],
      },
      {
        h2: "A threat model for sensitive documents",
        body: [
          "For a recipe collection none of this matters. For an unreleased contract, a patient record, a litigation file or a manuscript under NDA, the calculus changes. The threat is rarely a malicious operator reading your PDF; it is the accumulation of copies — on disks, in backups, in logs — that you cannot enumerate, cannot delete on demand and cannot audit.",
          "Sensitive material also has a longer tail than you expect. A document that is harmless today can become commercially or legally delicate two years from now, and retention policies are written by the party holding the data, not the party that created it. The only retention policy you fully control is the one where the file never leaves your device.",
        ],
      },
      {
        h2: "How client-side conversion works",
        body: [
          "Browser-based conversion inverts the flow: the engine travels to the file, not the other way around. The site loads a conversion engine — in this case real Pandoc compiled to WebAssembly — into your browser. WebAssembly runs in the same security sandbox as ordinary JavaScript: no access to your filesystem, no network authority of its own, and no way to phone home unless the page explicitly opens a connection.",
          "The conversion itself runs inside a Web Worker, a background thread separate from the page UI. Your document is handed to the worker as bytes in memory, parsed, transformed and returned; nothing is written to disk beyond the download you trigger, and no server round trip is needed to finish. When the conversion ends, those bytes are garbage collected like any other variable.",
        ],
      },
      {
        h2: "Verify it yourself",
        body: [
          "The claims are testable in about two minutes. Open your browser's developer tools, switch to the Network panel, load a converter page and drop in a file. During a client-side conversion the panel stays empty — no POST, no upload progress, no mysterious request to an API endpoint. Everything you see is whatever the page itself loaded as assets.",
          "Two stronger checks follow. First, once the engine has been fetched and cached, load the site, go offline via DevTools or by disconnecting, and convert again — it still works, which is only possible if nothing needs the network. Second, browse the Application tab: Cache Storage shows the cached engine, and you can confirm no queue of pending uploads exists anywhere. Run this test on any tool that claims to be local; trust the panel, not the promise.",
        ],
      },
      {
        h2: "The honest limits",
        body: [
          "Local conversion is not magic, and overstating it helps nobody. The engine itself — tens of megabytes for Pandoc — has to be downloaded once, and that first fetch reveals your IP address and user agent to the host serving it, as every web request does. It also depends on TLS and on the integrity of the code that gets delivered.",
          "Other limits are environmental. Browser extensions can read page content, so a hostile extension undermines any privacy claim; compromised machines compromise everything; and a page could in principle change its behaviour after you trusted it once. The sane posture is to verify per site, keep extensions minimal for sensitive work, and re-check after major updates.",
        ],
      },
      {
        h2: "What this site stores locally",
        body: [
          "On this site the stored state is deliberately small. The Pandoc WebAssembly engine is cached in Cache Storage so that after the first use an open tab keeps converting even with the connection off, and the interface keeps a preference such as your theme choice in local storage. That is the entire inventory.",
          "Your documents exist only in memory while a conversion runs, and output reaches your disk solely because you clicked download. There is no account to delete, no server-side copy to request removal of, and no analytics trail of what you converted. Closing the tab leaves nothing behind but the cached engine and your theme.",
        ],
      },
      {
        h2: "Why regulators like data minimisation",
        body: [
          "Data protection law has a principle that maps neatly onto this architecture. GDPR's data minimisation requires that personal data be limited to what is necessary — and a converter that never receives the document satisfies that almost by construction. If no file crosses the wire, there is no processor to vet, no data processing agreement to sign and no cross-border transfer to assess for the conversion step itself.",
          "This is not legal advice, and it does not make every workflow compliant — the content still has to be handled lawfully wherever it is stored. But moving transformation to the client removes an entire category of third-party exposure from the risk assessment, which is why privacy-conscious teams, hospitals and law firms increasingly insist on tools that keep files on the device.",
        ],
      },
    ],
    cta: "Convert files locally",
  },
  zh: {
    linkTitle: "浏览器端转换的隐私",
    metaTitle: "浏览器端文件转换的隐私安全分析",
    metaDescription:
      "云转换器会把文件传到哪里？本文梳理浏览器端文件转换的数据流与威胁模型，并教你用 DevTools 网络面板、断网测试与缓存检查亲手验证零上传声明。文章给出可直接重复的测试步骤和判断标准，并说明企业环境下还需要注意哪些代理、缓存与合规细节，适合个人与企业评估工具。",
    h1: "浏览器端文件转换的隐私安全：你的文档去了哪里",
    intro: [
      "文档转换本是小事，直到你转的是合同、病历或保密协议下的草稿。此时问题不再是工具快不快，而是文件到底去了哪里。云转换器与浏览器端转换器的回答截然不同，且差异可以亲手验证，不必盲信宣传。",
      "本文梳理云转换的真实数据流、敏感文档的威胁模型、纯客户端转换的原理，以及最重要的：如何只用开发者工具验证零上传声明。最后谈谈本地方案的诚实边界与数据最小化。",
    ],
    sections: [
      {
        h2: "云转换器的真实数据流",
        body: [
          "典型云转换器做的事比宣传页更多：文件先经 TLS 上传到服务商服务器，处理发生在你无法控制的机器上；结果还要传回来，通常至少再经一次中转，期间原件与成品都留在中间环节。",
          "这些副本受服务商保留政策约束——可能几分钟删除，也可能留存很久——还受数据中心所在司法辖区约束。许多服务还依赖第三方。每多一跳，就多一个接触你文档的主体。",
        ],
      },
      {
        h2: "敏感文档的威胁模型",
        body: [
          "转换菜谱时这些都无所谓；换成未公开的合同、病历或受 NDA 约束的手稿，算式就变了。威胁通常不是有人恶意偷看你的文件，而是副本的累积——磁盘上、备份里、日志中——你数不清、删不掉、审不了。",
          "敏感内容的时效也比想象的长：今天无碍的文档，两年后可能在商业或法律上微妙，而保留政策由持有数据的一方书写，而非创建者。你唯一能完全控制的保留策略，是文件从未离开设备的那种。",
        ],
      },
      {
        h2: "客户端转换如何工作",
        body: [
          "浏览器端转换把流程反过来：让引擎走向文件。站点把编译成 WebAssembly 的 Pandoc 载入浏览器，它运行在与 JavaScript 相同的沙箱里：不能访问文件系统、没有自己的网络权限，除非页面主动连接。",
          "转换运行在 Web Worker 后台线程里，与页面 UI 隔离。文档以字节形式交给 Worker，在内存中解析、转换、返回；除了你触发的下载，不向磁盘写任何东西，无需服务器往返。结束时字节像普通变量一样被回收。",
        ],
      },
      {
        h2: "如何亲手验证",
        body: [
          "验证只需两分钟。打开开发者工具切到 Network 面板，加载转换页并拖入文件：客户端转换期间面板保持空白——没有 POST、没有指向 API 的神秘请求，你看到的只是页面自身加载的资源。",
          "还有两项更硬的检查。其一，引擎首次下载并缓存后，加载站点、断网再转一次——它照常工作，这只有在无网络依赖时才可能。其二，翻一遍 Application 标签：Cache Storage 里能看到缓存的引擎，也不存在待上传队列。任何自称本地的工具都值得一验；相信面板，别信承诺。",
        ],
      },
      {
        h2: "声明的边界",
        body: [
          "本地转换不是魔法，夸大它对谁都没好处。引擎（Pandoc 约几十 MB）总得下载一次，这次请求会像所有网络请求一样暴露 IP 与 User Agent，也依赖 TLS 与所交付代码的完整性。",
          "另一些边界来自环境：浏览器扩展能读取页面内容，恶意扩展足以击穿任何隐私声明；被入侵的机器击穿一切；页面也可能在获得信任后改变行为。稳妥姿态是逐站验证、少装扩展、大更新后复查。",
        ],
      },
      {
        h2: "本站本地存了什么",
        body: [
          "本站的本地存储刻意保持极小：Pandoc WebAssembly 引擎缓存在 Cache Storage，首次使用后已打开的页面断网也能继续转换；主题等界面偏好存在 localStorage。清单到此为止。",
          "你的文档只在转换运行时存在于内存，输出到达磁盘只因你点了下载。没有需要注销的账号、没有要申请删除的服务器副本、没有记录转换历史的分析轨迹。关掉标签页，留下的只有引擎缓存和主题偏好。",
        ],
      },
      {
        h2: "监管视角：数据最小化",
        body: [
          "数据保护法有一条原则与这种架构天然契合。GDPR 的数据最小化要求个人数据限于必要范围——一个接触不到文档的转换器几乎从构造上满足它：文件不过网线，就没有需要尽调的处理者，不必签数据处理协议，也无跨境传输评估。",
          "这不是法律意见，也不代表工作流自动合规——内容仍要在存储之处被合法处理。但把转换搬到客户端，确实从风险评估中移除了一整类第三方暴露，这正是医院、律所等坚持文件不出设备的工具的原因。",
        ],
      },
    ],
    cta: "体验本地转换",
  },
  de: {
    linkTitle: "Datenschutz bei Browser-Konvertierung",
    metaTitle: "Dateikonvertierung im Browser: Datenschutz-Analyse",
    metaDescription:
      "Wie clientseitige Konvertierung Dokumente auf Ihrem Gerät hält, wie sie sich von der Cloud unterscheidet und wie Sie das in den DevTools prüfen.",
    h1: "Dateikonvertierung im Browser und Datenschutz: Was wirklich mit Ihren Dokumenten passiert",
    intro: [
      "Dateikonvertierung wirkt wie eine triviale Pflicht – bis das Dokument ein Vertrag, ein medizinischer Bericht oder ein Entwurf unter NDA ist. Dann zählt jeder Klick, und die Frage lautet nicht mehr, ob das Tool schnell ist, sondern wohin die Datei tatsächlich geht. Cloud-Konverter und browserbasierte Konverter beantworten diese Frage sehr unterschiedlich – und der Unterschied ist überprüfbar, kein bloßes Vertrauensversprechen.",
      "Dieser Artikel geht den realen Datenfluss der Cloud-Konvertierung durch, das Bedrohungsmodell für sensible Dateien, die Funktionsweise rein clientseitiger Konvertierung und – am wichtigsten – wie Sie die Behauptungen selbst mit nichts als den Entwicklertools Ihres Browsers verifizieren. Er schließt mit den ehrlichen Grenzen des lokalen Ansatzes und dem, was Datenminimierung in der Praxis bedeutet.",
    ],
    sections: [
      {
        h2: "Was mit einer hochgeladenen Datei wirklich passiert",
        body: [
          "Ein typischer Cloud-Konverter tut mehr, als seine Marketingseite vermuten lässt. Zuerst wird die Datei über TLS auf die Server des Anbieters hochgeladen. Die Verarbeitung erfolgt dann auf Maschinen, die Sie nicht kontrollieren, oft auf gemeinsam genutzter Infrastruktur. Das Ergebnis muss zu Ihnen zurück, was in der Regel mindestens einen weiteren Serverkontakt bedeutet, und die Arbeitskopien – Original und konvertierte Datei – verbleiben irgendwo dazwischen.",
          "Dieses Irgendwo wird von der Aufbewahrungsrichtlinie des Anbieters bestimmt, die Dateien in Minuten löschen oder weit länger vorhalten kann, und von der Rechtsprechung des Rechenzentrums. Viele Dienste setzen zudem auf Dritte für Speicher, Warteschlangen, Logging und Analytik. Jede Station ist eine weitere Partei, die Ihr Dokument kurzzeitig in Händen hält – eine weitere Bedingung, die Sie nicht individuell ausgehandelt haben.",
        ],
      },
      {
        h2: "Ein Bedrohungsmodell für sensible Dokumente",
        body: [
          "Bei einer Rezeptsammlung ist all das gleichgültig. Bei einem unveröffentlichten Vertrag, einer Patientenakte, einer Prozessakte oder einem Manuskript unter NDA ändert sich die Rechnung. Die Bedrohung ist selten ein bösartiger Betreiber, der Ihr PDF liest; es ist die Ansammlung von Kopien – auf Festplatten, in Backups, in Logs –, die Sie nicht aufzählen, nicht auf Wunsch löschen und nicht prüfen können.",
          "Sensible Inhalte haben außerdem ein längeres Nachleben als erwartet. Ein heute harmloses Dokument kann in zwei Jahren kommerziell oder rechtlich heikel sein, und Aufbewahrungsrichtlinien schreibt die Partei, die die Daten hält, nicht die, die sie erstellt hat. Die einzige Aufbewahrungsrichtlinie, die Sie vollständig kontrollieren, ist die, bei der die Datei Ihr Gerät nie verlässt.",
        ],
      },
      {
        h2: "Wie clientseitige Konvertierung funktioniert",
        body: [
          "Browserbasierte Konvertierung kehrt den Fluss um: Die Engine reist zur Datei, nicht umgekehrt. Die Website lädt eine Konvertierungs-Engine – in diesem Fall echtes Pandoc, kompiliert zu WebAssembly – in Ihren Browser. WebAssembly läuft in derselben Sicherheits-Sandbox wie gewöhnliches JavaScript: kein Zugriff auf Ihr Dateisystem, keine eigene Netzwerkberechtigung und keine Möglichkeit, nach Hause zu telefonieren, es sei denn, die Seite öffnet ausdrücklich eine Verbindung.",
          "Die Konvertierung selbst läuft in einem Web Worker, einem Hintergrundthread getrennt von der Seiten-UI. Ihr Dokument wird dem Worker als Bytes im Arbeitsspeicher übergeben, geparst, umgewandelt und zurückgegeben; nichts wird auf die Festplatte geschrieben außer dem von Ihnen ausgelösten Download, und kein Server-Roundtrip ist nötig. Nach Abschluss der Konvertierung werden diese Bytes wie jede andere Variable vom Garbage Collector eingesammelt.",
        ],
      },
      {
        h2: "Prüfen Sie es selbst nach",
        body: [
          "Die Behauptungen lassen sich in etwa zwei Minuten testen. Öffnen Sie die Entwicklertools Ihres Browsers, wechseln Sie zum Netzwerk-Tab, laden Sie eine Konverter-Seite und ziehen Sie eine Datei hinein. Während einer clientseitigen Konvertierung bleibt das Panel leer – kein POST, kein Upload-Fortschritt, keine rätselhafte Anfrage an einen API-Endpunkt. Alles, was Sie sehen, sind die Assets, die die Seite selbst geladen hat.",
          "Zwei strengere Prüfungen folgen. Erstens: Sobald die Engine abgerufen und gecacht ist, laden Sie die Seite, gehen Sie über die DevTools oder durch Trennen der Verbindung offline und konvertieren erneut – es funktioniert weiterhin, was nur möglich ist, wenn nichts das Netzwerk braucht. Zweitens: Durchsehen Sie den Application-Tab – der Cache Storage zeigt die gecachte Engine, und Sie können bestätigen, dass nirgends eine Warteschlange ausstehender Uploads existiert. Führen Sie diesen Test bei jedem Tool durch, das lokal zu sein behauptet; vertrauen Sie dem Panel, nicht dem Versprechen.",
        ],
      },
      {
        h2: "Die ehrlichen Grenzen",
        body: [
          "Lokale Konvertierung ist keine Magie, und sie zu übertreiben hilft niemandem. Die Engine selbst – für Pandoc einige Dutzend Megabyte – muss einmal heruntergeladen werden, und dieser erste Abruf offenbart dem ausliefernden Host Ihre IP-Adresse und Ihren User Agent, wie jede Webanfrage. Sie hängt außerdem von TLS und von der Integrität des gelieferten Codes ab.",
          "Weitere Grenzen liegen in der Umgebung. Browser-Erweiterungen können Seiteninhalte lesen, eine bösartige Erweiterung untergräbt also jede Datenschutzzusage; kompromittierte Rechner kompromittieren alles; und eine Seite könnte grundsätzlich ihr Verhalten ändern, nachdem Sie ihr einmal vertraut haben. Die vernünftige Haltung ist, pro Website zu verifizieren, Erweiterungen für sensible Arbeit minimal zu halten und nach größeren Updates erneut zu prüfen.",
        ],
      },
      {
        h2: "Was diese Website lokal speichert",
        body: [
          "Auf dieser Website ist der gespeicherte Zustand bewusst klein. Die Pandoc-WebAssembly-Engine wird im Cache Storage abgelegt, damit ein geöffneter Tab nach der ersten Nutzung auch bei getrennter Verbindung weiter konvertieren kann, und die Oberfläche hält eine Einstellung wie Ihre Theme-Wahl im Local Storage. Das ist das gesamte Inventar.",
          "Ihre Dokumente existieren nur im Arbeitsspeicher, solange eine Konvertierung läuft, und die Ausgabe erreicht Ihre Festplatte ausschließlich, weil Sie auf Download geklickt haben. Es gibt kein Konto zu löschen, keine serverseitige Kopie, deren Entfernung Sie beantragen müssten, und keine Analyse-Spur dessen, was Sie konvertiert haben. Beim Schließen des Tabs bleibt nichts zurück außer der gecachten Engine und Ihrem Theme.",
        ],
      },
      {
        h2: "Warum Aufsichtsbehörden Datenminimierung mögen",
        body: [
          "Das Datenschutzrecht kennt ein Prinzip, das sich sauber auf diese Architektur abbilden lässt. Die Datenminimierung der GDPR verlangt, personenbezogene Daten auf das Notwendige zu beschränken – und ein Konverter, der das Dokument nie erhält, erfüllt das quasi von Natur aus. Wenn keine Datei über die Leitung geht, gibt es keinen Auftragsverarbeiter zu prüfen, keine Auftragsverarbeitungsvereinbarung zu unterzeichnen und keinen Drittlandtransfer zu bewerten – für den Konvertierungsschritt selbst.",
          "Das ist keine Rechtsberatung, und es macht nicht jeden Arbeitsablauf konform – die Inhalte müssen weiterhin überall dort rechtmäßig behandelt werden, wo sie gespeichert sind. Aber die Verlagerung der Umwandlung auf den Client entfernt eine ganze Kategorie von Drittanbieter-Risiken aus der Risikobewertung – weshalb datenschutzbewusste Teams, Krankenhäuser und Kanzleien zunehmend auf Tools bestehen, die Dateien auf dem Gerät belassen.",
        ],
      },
    ],
    cta: "Kostenlos lokal konvertieren",
  },
  es: {
    linkTitle: "Privacidad en la conversión del navegador",
    metaTitle: "Conversión de archivos en el navegador y privacidad",
    metaDescription:
      "Cómo la conversión del lado del cliente mantiene los documentos en tu dispositivo, en qué se diferencia de la nube y cómo verificarlo en DevTools.",
    h1: "Conversión de archivos en el navegador y privacidad: qué ocurre realmente con tus documentos",
    intro: [
      "Convertir documentos parece una tarea trivial hasta que el documento es un contrato, un informe médico o un borrador bajo NDA. Entonces cada clic importa, y la pregunta deja de ser si la herramienta es rápida para convertirse en adónde va realmente el archivo. Los conversores en la nube y los basados en el navegador responden a esa pregunta de forma muy distinta, y la diferencia es verificable, no algo que debas creer por fe.",
      "Este artículo recorre el flujo de datos real de la conversión en la nube, el modelo de amenazas para archivos sensibles, cómo funciona por dentro la conversión puramente del lado del cliente y, lo más importante, cómo puedes verificar las afirmaciones tú mismo solo con las herramientas de desarrollo de tu navegador. Cierra con los límites honestos del enfoque local y lo que significa la minimización de datos en la práctica.",
    ],
    sections: [
      {
        h2: "Qué ocurre realmente con un archivo que subes",
        body: [
          "Un conversor típico en la nube hace más de lo que sugiere su página de marketing. Primero el archivo se sube por TLS a los servidores del proveedor. El procesamiento ocurre después en máquinas que no controlas, a menudo en infraestructura compartida. El resultado tiene que volver a ti, lo que suele implicar al menos un contacto más con un servidor, y las copias de trabajo —original y convertida— viven en algún punto intermedio.",
          "Ese algún punto lo rige la política de retención del proveedor, que puede borrar los archivos en minutos o conservarlos mucho más tiempo, y la jurisdicción del centro de datos. Muchos servicios además dependen de terceros para almacenamiento, colas, registros y analítica. Cada salto es una parte más que retiene brevemente tu documento, una condición más que no negociaste individualmente.",
        ],
      },
      {
        h2: "Un modelo de amenazas para documentos sensibles",
        body: [
          "Para una colección de recetas nada de esto importa. Para un contrato inédito, un historial de paciente, un expediente de litigio o un manuscrito bajo NDA, el cálculo cambia. La amenaza rara vez es un operador malicioso leyendo tu PDF; es la acumulación de copias —en discos, en copias de seguridad, en registros— que no puedes enumerar, no puedes borrar a voluntad y no puedes auditar.",
          "El material sensible también tiene una vida útil más larga de lo que esperas. Un documento inofensivo hoy puede volverse comercial o legalmente delicado dentro de dos años, y las políticas de retención las escribe la parte que posee los datos, no la que los creó. La única política de retención que controlas por completo es aquella en la que el archivo nunca sale de tu dispositivo.",
        ],
      },
      {
        h2: "Cómo funciona la conversión del lado del cliente",
        body: [
          "La conversión en el navegador invierte el flujo: el motor viaja hasta el archivo, no al revés. El sitio carga un motor de conversión —en este caso Pandoc real compilado a WebAssembly— en tu navegador. WebAssembly se ejecuta en el mismo sandbox de seguridad que el JavaScript ordinario: sin acceso a tu sistema de archivos, sin autoridad de red propia y sin forma de llamar a casa salvo que la página abra explícitamente una conexión.",
          "La conversión en sí corre dentro de un Web Worker, un hilo en segundo plano separado de la interfaz de la página. Tu documento se entrega al worker como bytes en memoria, se analiza, se transforma y se devuelve; nada se escribe en disco más allá de la descarga que tú activas, y no hace falta ningún viaje de ida y vuelta al servidor. Al terminar la conversión, esos bytes son recolectados por el recolector de basura como cualquier otra variable.",
        ],
      },
      {
        h2: "Compruébalo tú mismo",
        body: [
          "Las afirmaciones son comprobables en unos dos minutos. Abre las herramientas de desarrollo de tu navegador, cambia al panel Red, carga una página de conversión y suelta un archivo. Durante una conversión del lado del cliente el panel permanece vacío: sin POST, sin progreso de subida, sin misteriosas peticiones a un endpoint de API. Todo lo que ves son los recursos que la propia página cargó.",
          "Siguen dos comprobaciones más fuertes. Primero, una vez que el motor se ha descargado y almacenado en caché, carga el sitio, desconéctate mediante DevTools o cortando la conexión y convierte de nuevo: sigue funcionando, algo solo posible si nada necesita la red. Segundo, explora la pestaña Aplicación: el Cache Storage muestra el motor en caché y puedes confirmar que no existe en ningún sitio una cola de subidas pendientes. Haz esta prueba en cualquier herramienta que afirme ser local; confía en el panel, no en la promesa.",
        ],
      },
      {
        h2: "Los límites honestos",
        body: [
          "La conversión local no es magia, y exagerarla no ayuda a nadie. El motor en sí —decenas de megabytes en el caso de Pandoc— debe descargarse una vez, y esa primera descarga revela tu dirección IP y tu user agent al host que lo sirve, como toda petición web. También depende de TLS y de la integridad del código entregado.",
          "Otros límites son del entorno. Las extensiones del navegador pueden leer el contenido de la página, así que una extensión hostil socava cualquier afirmación de privacidad; las máquinas comprometidas lo comprometen todo; y una página podría en principio cambiar su comportamiento después de que le confiaras una vez. La postura sensata es verificar sitio por sitio, mantener las extensiones al mínimo para el trabajo sensible y volver a comprobar tras actualizaciones importantes.",
        ],
      },
      {
        h2: "Qué almacena este sitio localmente",
        body: [
          "En este sitio el estado almacenado es deliberadamente pequeño. El motor Pandoc WebAssembly se guarda en Cache Storage para que, tras el primer uso, una pestaña abierta siga convirtiendo aunque se corte la conexión, y la interfaz conserva una preferencia como tu elección de tema en el almacenamiento local. Ese es todo el inventario.",
          "Tus documentos existen solo en memoria mientras dura una conversión, y la salida llega a tu disco únicamente porque pulsaste descargar. No hay cuenta que eliminar, ni copia en el servidor cuya eliminación solicitar, ni rastro analítico de lo que convertiste. Al cerrar la pestaña no queda nada salvo el motor en caché y tu tema.",
        ],
      },
      {
        h2: "Por qué a los reguladores les gusta la minimización de datos",
        body: [
          "La ley de protección de datos tiene un principio que encaja limpiamente con esta arquitectura. La minimización de datos del GDPR exige limitar los datos personales a lo necesario, y un conversor que nunca recibe el documento lo satisface casi por construcción. Si ningún archivo cruza la red, no hay encargado del tratamiento que examinar, ni acuerdo de tratamiento de datos que firmar, ni transferencia internacional que evaluar para el propio paso de conversión.",
          "Esto no es asesoramiento legal, y tampoco hace conforme a todo flujo de trabajo: el contenido debe seguir tratándose lícitamente allá donde se almacene. Pero trasladar la transformación al cliente elimina toda una categoría de exposición a terceros de la evaluación de riesgos, razón por la que equipos conscientes de la privacidad, hospitales y despachos de abogados exigen cada vez más herramientas que mantienen los archivos en el dispositivo.",
        ],
      },
    ],
    cta: "Convertir gratis en local",
  },
  ja: {
    linkTitle: "ブラウザ変換のプライバシー",
    metaTitle: "ブラウザでのファイル変換：プライバシー分析",
    metaDescription:
      "クライアント側のファイル変換がドキュメントをデバイス上に保持する仕組み、クラウド型パイプラインとの違い、そしてDevToolsで「アップロードなし」を検証する方法を解説します。DevTools での確認手順、オフライン試験、キャッシュの検査方法を順に紹介し、クラウド型との違いも整理します。",
    h1: "ブラウザでのファイル変換とプライバシー：ドキュメントに実際何が起きるのか",
    intro: [
      "ドキュメント変換は、対象が契約書・医療レポート・NDA下の草稿になるまでは些細な作業に見えます。そのとき問題はツールの速さではなく、ファイルが実際にどこへ行くのかになります。クラウド型コンバーターとブラウザベースのコンバーターではこの答えが大きく異なり、しかもその違いは盲信する必要のない、検証可能なものです。",
      "本記事では、クラウド変換の実際のデータフロー、機密ファイルの脅威モデル、完全クライアント側変換の内部動作、そして最も重要な点として、ブラウザの開発者ツールだけでその主張を自分で検証する方法を順に解説します。最後に、ローカル方式の正直な限界と、データ最小化が実務で意味することを述べます。",
    ],
    sections: [
      {
        h2: "アップロードしたファイルに実際起きること",
        body: [
          "典型的なクラウドコンバーターは、マーケティングページが示唆する以上のことを行っています。まずファイルはTLS経由でプロバイダーのサーバーにアップロードされます。処理はあなたが制御できないマシン上で、多くの場合共有インフラ上で行われます。出力はあなたに返送される必要があり、通常は少なくとももう一度サーバーを経由します。その間、原本と変換済みの作業コピーはどこか中間地点に存在します。",
          "その「どこか」は、ファイルを数分で削除することもあればはるかに長く保持することもあるプロバイダーの保持ポリシーと、データセンターの管轄区域によって支配されます。多くのサービスは保存・キュー・ログ・分析を第三者に依存してもいます。ホップが一つ増えるごとに、あなたのドキュメントを一時的に保持する主体が一つ増え、個別に交渉していない条件が一つ増えます。",
        ],
      },
      {
        h2: "機密ドキュメントの脅威モデル",
        body: [
          "レシピ集ならこれらはどうでもよいことです。しかし未公開の契約書、患者記録、訴訟ファイル、NDA下の原稿では計算が変わります。脅威は悪意ある運営者があなたのPDFを読むことではなく、ディスク・バックアップ・ログに蓄積されるコピーです。それらは数えられず、要求どおりに削除できず、監査もできません。",
          "機密情報は想像より長い尾を引きます。今日無害なドキュメントが、二年後には商業的・法的に微妙なものになり得ます。そして保持ポリシーを書くのはデータを作成した側ではなく、保持する側です。あなたが完全に制御できる唯一の保持ポリシーは、ファイルがデバイスから一度も出ないものです。",
        ],
      },
      {
        h2: "クライアント側変換の仕組み",
        body: [
          "ブラウザベースの変換は流れを逆転させます。ファイルではなくエンジンが移動するのです。サイトは変換エンジン（この場合はWebAssemblyにコンパイルされた本物のPandoc）をあなたのブラウザに読み込みます。WebAssemblyは通常のJavaScriptと同じセキュリティサンドボックス内で動作します。ファイルシステムへのアクセスはなく、独自のネットワーク権限もなく、ページが明示的に接続を開かない限り外部に通信する術もありません。",
          "変換自体はWeb Worker内、つまりページUIとは別のバックグラウンドスレッドで実行されます。ドキュメントはメモリ上のバイト列としてワーカーに渡され、解析・変換・返却されます。あなたが起動するダウンロード以外にディスクへ書き込まれるものはなく、完了にサーバーとの往復も不要です。変換が終われば、それらのバイトは他の変数と同様にガベージコレクションされます。",
        ],
      },
      {
        h2: "自分で検証する方法",
        body: [
          "これらの主張は約二分で検証できます。ブラウザの開発者ツールを開き、Networkパネルに切り替え、コンバーターのページを読み込んでファイルをドロップしてください。クライアント側変換の間、パネルは空のままです。POSTもなく、アップロードの進行もなく、APIエンドポイントへの不可解なリクエストもありません。見えるのはページ自身が読み込んだアセットだけです。",
          "さらに強い確認が二つあります。一つ目は、エンジンが取得・キャッシュされた後、サイトを読み込み、DevToolsでオフラインにするか接続を切って再度変換することです。それでも動くのは、ネットワークを必要とするものが何もない場合に限ります。二つ目はApplicationタブを見ることです。Cache Storageにキャッシュされたエンジンが表示され、保留中のアップロードのキューがどこにも存在しないことを確認できます。ローカルだと主張するあらゆるツールでこのテストを実行してください。約束ではなくパネルを信じましょう。",
        ],
      },
      {
        h2: "正直な限界",
        body: [
          "ローカル変換は魔法ではなく、誇張は誰の得にもなりません。エンジン自体（Pandocで数十メガバイト）は一度ダウンロードする必要があり、その最初の取得はあらゆるWebリクエストと同様に、あなたのIPアドレスとユーザーエージェントを配信ホストに開示します。またTLSと、配信されるコードの完全性にも依存します。",
          "他の限界は環境由来です。ブラウザ拡張機能はページ内容を読み取れるため、悪意ある拡張はいかなるプライバシー主張も無効化します。侵害されたマシンはすべてを侵害します。そしてページは原理上、一度信頼された後に動作を変えることも可能です。健全な姿勢は、サイトごとに検証し、機密作業では拡張を最小限に抑え、大きな更新の後は再確認することです。",
        ],
      },
      {
        h2: "このサイトがローカルに保存するもの",
        body: [
          "このサイトでは、保存される状態は意図的に小さく抑えられています。Pandoc WebAssemblyエンジンはCache Storageにキャッシュされ、初回使用後は開いているタブで接続が切れても変換を続けられます。インターフェースはテーマ選択などの設定をローカルストレージに保持します。保有物の目録はこれですべてです。",
          "ドキュメントは変換の実行中にのみメモリ上に存在し、出力がディスクに届くのはあなたがダウンロードをクリックしたからにほかなりません。削除すべきアカウントも、削除を要請すべきサーバー側コピーも、何を変換したかの分析記録もありません。タブを閉じれば、残るのはキャッシュされたエンジンとテーマだけです。",
        ],
      },
      {
        h2: "規制当局がデータ最小化を好む理由",
        body: [
          "データ保護法には、このアーキテクチャにきれいに対応する原則があります。GDPRのデータ最小化は、個人データを必要な範囲に限定することを求めます。ドキュメントを一切受け取らないコンバーターは、それをほぼ構造的に満たします。ファイルが回線を横切らなければ、審査すべき処理者も、締結すべきデータ処理契約も、変換ステップ自体について評価すべき越境移転も存在しません。",
          "これは法的助言ではなく、あらゆるワークフローをコンプライアンス適合にするものでもありません。コンテンツは保存される場所ごとに適法に取り扱う必要があります。しかし変換をクライアントに移すことで、リスク評価から第三者への露出というカテゴリー全体が取り除かれます。プライバシー意識の高いチーム、病院、法律事務所が、ファイルをデバイス内に留めるツールをますます要求する理由はここにあります。",
        ],
      },
    ],
    cta: "無料でローカル変換",
  },
  fr: {
    linkTitle: "Confidentialité de la conversion navigateur",
    metaTitle: "Conversion dans le navigateur et confidentialité",
    metaDescription:
      "Comment la conversion côté client garde vos documents sur votre appareil, en quoi elle diffère du cloud, et comment le vérifier dans les DevTools.",
    h1: "Conversion de fichiers dans le navigateur et confidentialité : ce qu'il advient vraiment de vos documents",
    intro: [
      "La conversion de documents semble une corvée banale jusqu'à ce que le document soit un contrat, un rapport médical ou un brouillon sous NDA. Chaque clic compte alors, et la question n'est plus de savoir si l'outil est rapide, mais où va réellement le fichier. Les convertisseurs cloud et les convertisseurs navigateur répondent très différemment à cette question — et la différence est vérifiable, pas une affaire de foi.",
      "Cet article parcourt le flux de données réel de la conversion cloud, le modèle de menace pour les fichiers sensibles, le fonctionnement interne de la conversion purement côté client et — surtout — comment vérifier vous-même les affirmations avec rien d'autre que les outils de développement de votre navigateur. Il se termine par les limites honnêtes de l'approche locale et ce que la minimisation des données signifie en pratique.",
    ],
    sections: [
      {
        h2: "Ce qui arrive vraiment à un fichier que vous téléversez",
        body: [
          "Un convertisseur cloud typique fait plus que ce que sa page marketing laisse entendre. Le fichier est d'abord téléversé via TLS vers les serveurs du fournisseur. Le traitement s'effectue ensuite sur des machines que vous ne contrôlez pas, souvent sur une infrastructure mutualisée. Le résultat doit vous revenir, ce qui implique généralement au moins un passage supplémentaire par un serveur, et les copies de travail — originale et convertie — vivent quelque part entre les deux.",
          "Ce quelque part est régi par la politique de rétention du fournisseur, qui peut supprimer les fichiers en quelques minutes ou les conserver bien plus longtemps, et par la juridiction du centre de données. De nombreux services dépendent aussi de tiers pour le stockage, les files d'attente, la journalisation et l'analytique. Chaque relais est une partie de plus qui détient brièvement votre document, une condition de plus que vous n'avez pas négociée individuellement.",
        ],
      },
      {
        h2: "Un modèle de menace pour les documents sensibles",
        body: [
          "Pour une collection de recettes, tout cela est sans importance. Pour un contrat non publié, un dossier patient, un dossier de litige ou un manuscrit sous NDA, le calcul change. La menace est rarement un opérateur malveillant lisant votre PDF ; c'est l'accumulation de copies — sur les disques, dans les sauvegardes, dans les journaux — que vous ne pouvez ni énumérer, ni supprimer à la demande, ni auditer.",
          "Le contenu sensible a aussi une durée de vie plus longue que prévu. Un document inoffensif aujourd'hui peut devenir commercialement ou juridiquement délicat dans deux ans, et les politiques de rétention sont rédigées par la partie qui détient les données, pas par celle qui les a créées. La seule politique de rétention que vous contrôliez pleinement est celle où le fichier ne quitte jamais votre appareil.",
        ],
      },
      {
        h2: "Comment fonctionne la conversion côté client",
        body: [
          "La conversion dans le navigateur inverse le flux : c'est le moteur qui voyage vers le fichier, et non l'inverse. Le site charge un moteur de conversion — ici le véritable Pandoc compilé en WebAssembly — dans votre navigateur. WebAssembly s'exécute dans le même bac à sable de sécurité que le JavaScript ordinaire : aucun accès à votre système de fichiers, aucune autorité réseau propre, et aucun moyen de communiquer vers l'extérieur sauf si la page ouvre explicitement une connexion.",
          "La conversion elle-même s'exécute dans un Web Worker, un fil d'exécution d'arrière-plan séparé de l'interface de la page. Votre document est remis au worker sous forme d'octets en mémoire, analysé, transformé puis renvoyé ; rien n'est écrit sur le disque au-delà du téléchargement que vous déclenchez, et aucun aller-retour serveur n'est nécessaire. À la fin de la conversion, ces octets sont récupérés par le ramasse-miettes comme n'importe quelle variable.",
        ],
      },
      {
        h2: "Vérifiez-le vous-même",
        body: [
          "Ces affirmations sont testables en deux minutes environ. Ouvrez les outils de développement de votre navigateur, passez au panneau Réseau, chargez une page de convertisseur et déposez un fichier. Pendant une conversion côté client, le panneau reste vide — pas de POST, pas de progression de téléversement, pas de requête mystérieuse vers un point de terminaison d'API. Tout ce que vous voyez correspond aux ressources chargées par la page elle-même.",
          "Deux vérifications plus fortes suivent. Premièrement, une fois le moteur récupéré et mis en cache, chargez le site, passez hors ligne via les DevTools ou en vous déconnectant, et convertissez à nouveau — cela fonctionne toujours, ce qui n'est possible que si rien n'a besoin du réseau. Deuxièmement, parcourez l'onglet Application : le Cache Storage montre le moteur mis en cache, et vous pouvez confirmer qu'aucune file de téléversements en attente n'existe nulle part. Faites ce test sur tout outil qui prétend être local ; faites confiance au panneau, pas à la promesse.",
        ],
      },
      {
        h2: "Les limites honnêtes",
        body: [
          "La conversion locale n'est pas magique, et l'exagérer n'aide personne. Le moteur lui-même — des dizaines de mégaoctets pour Pandoc — doit être téléchargé une fois, et cette première récupération révèle votre adresse IP et votre agent utilisateur à l'hôte qui le sert, comme toute requête web. Elle dépend aussi de TLS et de l'intégrité du code livré.",
          "D'autres limites sont environnementales. Les extensions de navigateur peuvent lire le contenu des pages, donc une extension hostile sape toute promesse de confidentialité ; des machines compromises compromettent tout ; et une page pourrait en principe changer de comportement après avoir gagné votre confiance. La posture raisonnable est de vérifier site par site, de limiter les extensions pour le travail sensible et de revérifier après les mises à jour majeures.",
        ],
      },
      {
        h2: "Ce que ce site stocke localement",
        body: [
          "Sur ce site, l'état stocké est délibérément réduit. Le moteur Pandoc WebAssembly est mis en cache dans le Cache Storage pour qu'après la première utilisation un onglet ouvert continue de convertir même connexion coupée, et l'interface conserve une préférence comme votre choix de thème dans le stockage local. C'est l'intégralité de l'inventaire.",
          "Vos documents n'existent qu'en mémoire pendant l'exécution d'une conversion, et la sortie n'atteint votre disque que parce que vous avez cliqué sur télécharger. Il n'y a aucun compte à supprimer, aucune copie côté serveur dont demander la suppression, et aucune trace analytique de ce que vous avez converti. Fermer l'onglet ne laisse rien derrière, hormis le moteur en cache et votre thème.",
        ],
      },
      {
        h2: "Pourquoi les régulateurs aiment la minimisation des données",
        body: [
          "Le droit de la protection des données contient un principe qui correspond parfaitement à cette architecture. La minimisation des données du GDPR exige que les données personnelles soient limitées au nécessaire — et un convertisseur qui ne reçoit jamais le document y satisfait presque par construction. Si aucun fichier ne traverse le réseau, il n'y a aucun sous-traitant à évaluer, aucun accord de traitement des données à signer et aucun transfert transfrontalier à analyser pour l'étape de conversion elle-même.",
          "Ceci n'est pas un avis juridique, et cela ne rend pas chaque flux de travail conforme — le contenu doit toujours être traité licitement partout où il est stocké. Mais déplacer la transformation vers le client supprime toute une catégorie d'exposition aux tiers de l'évaluation des risques, c'est pourquoi les équipes soucieuses de la confidentialité, les hôpitaux et les cabinets d'avocats exigent de plus en plus des outils qui gardent les fichiers sur l'appareil.",
        ],
      },
    ],
    cta: "Convertir gratuitement en local",
  },
};
