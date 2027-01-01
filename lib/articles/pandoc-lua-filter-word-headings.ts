// 文章：给 Pandoc 写一个 Lua Filter（en+zh 双语）。由 lib/articles/index.ts 聚合。
export const article = {
  slug: "pandoc-lua-filter-word-headings",
  datePublished: "2026-10-10",
  dateModified: "2027-01-01",
  en: {
    linkTitle: "Write a Pandoc Lua Filter",
    metaTitle: "Pandoc Lua Filter: Add Custom Classes to Word Headings",
    metaDescription:
      "Learn how pandoc Lua filters transform the document AST, then build one that tags Word headings with custom classes, and run it in the browser.",
    h1: "Writing a Pandoc Lua Filter: Adding Custom Marks to Headings Converted from Word",
    intro: [
      "When a Word document becomes Markdown, styles carry over as structure: Heading 1 paragraphs turn into top-level headers, Heading 2 into second-level, and so on. Sometimes that is not enough. You may want every heading from the Word import to carry a marker your site template or build pipeline can recognize, and hand-editing hundreds of headings is not a plan.",
      "Pandoc has a built-in answer: Lua filters, small scripts that transform the document as it flows through the converter. This guide explains how they work, builds one step by step for exactly this tagging job, and covers how to run and debug it.",
    ],
    sections: [
      {
        h2: "What a Lua filter is, and why pandoc chose Lua",
        body: [
          "Pandoc parses every input into a common abstract syntax tree, an internal representation of elements such as headers, paragraphs, and tables, before writing any output. A filter is code that walks that tree and rewrites it. Because the filter operates on the normalized tree, it works the same regardless of whether the input came from docx, HTML, or Markdown.",
          "Pandoc embeds a Lua interpreter, currently Lua 5.4, so filters run inside the pandoc process with no separate runtime and no compiled extension to build. You write a text file, hand it to pandoc with a command-line flag, and the transformation happens mid-conversion. Filters written this way also avoid the JSON round-trip that external filters pay, which keeps the overhead small.",
        ],
      },
      {
        h2: "The anatomy of a filter",
        body: [
          "A filter file defines plain functions named after AST element types. A function named for the Header type runs once per header in the document, one named for the Para type runs per paragraph. If the file does not return an explicit filter table, pandoc collects those top-level functions by name and uses them automatically.",
          "The return value decides what replaces the element in the tree. Returning nil, which includes forgetting to return anything, leaves the element unchanged, so a forgetful function is harmless. Returning the element, modified or not, replaces it with the new version. Returning a list splices those elements in place of the original, and returning an empty list is how you delete an element from the document.",
        ],
      },
      {
        h2: "The Header element and its attributes",
        body: [
          "Every Header in pandoc's AST carries three things: a level as a number, a list of inline content, and an attribute set. The attribute set has three parts, an identifier used for anchors, a list of class names, and arbitrary key-value attributes. This is the same triple that surfaces in output as the id and class on an HTML heading tag.",
          "Where those attributes end up depends on the output format. Pandoc Markdown can render them as curly-brace annotations after the heading text, and HTML output puts them on the tag itself. A plain GFM export has no syntax for attributes, so classes would be dropped there, which is worth knowing before choosing a target format.",
        ],
      },
      {
        h2: "The task: tag every Word heading",
        body: [
          "The goal is a filter that inspects each Header and appends a custom class when it matches the criteria, for example every header, or only second-level ones. The logic reads the level field, decides, and appends a string to the classes list, either with the list's insert method or a plain table insert. Nothing else changes.",
          "Conditionals make it useful in practice. You can give top-level headers one class and deeper ones another, restrict tagging to headers whose text starts with a given word, or skip headers that already carry the class so the filter stays idempotent and can run twice without duplicating marks.",
        ],
      },
      {
        h2: "Walking through the code logic",
        body: [
          "Written out, the filter is four short moves. Define one function named after the Header type so pandoc routes every heading to it. Inside, test the level field against the threshold you care about. If it matches, append the class name to the classes list and, optionally, set a key-value attribute. Return the element at the end.",
          "That final return deserves attention: mutating the element in place and returning it is the documented pattern, but a missing return means pandoc keeps the unmodified original, so the change is computed and then silently discarded. With the return in place, headings come out carrying the new class, visible on HTML tags or in pandoc Markdown brace attributes.",
        ],
      },
      {
        h2: "Running the filter",
        body: [
          "On the command line, pandoc accepts a --lua-filter flag pointing at your file, and the flag can be repeated to chain several filters in order. Filters run between reading and writing, so the transformation applies no matter which output format you choose.",
          "On this site, the Pro options include a Lua filter upload: hand over the same .lua file next to your Word document, and the browser worker passes it to the same pandoc engine. The classes land in the output exactly as they would locally, with nothing sent to a server.",
        ],
      },
      {
        h2: "Debugging techniques",
        body: [
          "The quickest tool is the print function: output printed from a filter goes to stderr, so it never contaminates the converted document, and you can dump a header's level, classes, or text to see what the filter actually received. Pandoc also ships a logging module, pandoc.log, whose info and warning functions tag messages with severity.",
          "A good habit is to develop against a tiny file. Build a docx with one heading at each level, run the filter on it, and inspect the output before pointing the filter at real archives. Most failures are typos in field names, and the error channel reveals them immediately.",
        ],
      },
      {
        h2: "Extensions and performance",
        body: [
          "The same pattern extends far beyond headings: drop paragraphs that contain no text, generate identifiers from heading text for stable anchors, or wrap tables in a Div so a site template can style them as a group. All of these are one function per element type in the same file.",
          "Performance is rarely a concern. Filters run per element inside the conversion process, and the walk is fast even on very large documents. The one thing to avoid is heavy work repeated per element, such as reading a file inside the function, which belongs at the top of the script where it runs once.",
        ],
      },
    ],
    cta: "Try it on your docx",
  },
  zh: {
    linkTitle: "写一个 Pandoc Lua Filter",
    metaTitle: "Pandoc Lua Filter 实战：给 Word 转出的标题加自定义标记",
    metaDescription:
      "pandoc Lua filter 如何变换文档 AST，从零写一个给 Word 导入标题追加自定义 class 的过滤器，并在浏览器里直接运行。文中给出完整代码、运行方法与调试技巧，即使没有 Lua 经验也能照着实现并验证效果，适合需要批量规范 Word 导入标题的团队。",
    h1: "给 Pandoc 写一个 Lua Filter：自动给 Word 转出的标题加自定义标记",
    intro: [
      "Word 转 Markdown 时，样式会变成结构：一级标题变顶层 Header，二级变二级。有时这还不够：你可能希望 Word 导入的标题带上模板或管道能识别的标记，手工改几百个不现实。",
      "Pandoc 内置了答案：Lua filter，在转换过程中对文档做变换的小脚本。本文解释其原理，针对加标记任务一步步搭一个过滤器，并讲清如何运行调试。",
    ],
    sections: [
      {
        h2: "Lua filter 是什么，pandoc 为什么选 Lua",
        body: [
          "Pandoc 先把输入解析成统一的抽象语法树（AST），即标题、段落、表格等元素组成的内部表示，再写输出。filter 遍历并改写这棵树，docx 和 Markdown 输入下行为一致。",
          "Pandoc 内嵌 Lua 解释器（目前是 Lua 5.4），filter 直接在进程内跑，无需额外运行时和编译扩展。写个文本文件交给 pandoc，还省掉外部 filter 的 JSON 往返开销。",
        ],
      },
      {
        h2: "filter 的解剖",
        body: [
          "filter 文件里定义以元素类型命名的普通函数：名为 Header 的函数对每个标题各跑一次，Para 对每段各跑一次。若没有显式返回 filter 表，pandoc 会按名字收集它们。",
          "返回值决定元素被什么替换：返回 nil（包括忘了写 return）则元素原样保留；返回元素本身则以新版本替换；返回列表把元素组接在原位；返回空列表则删除元素。",
        ],
      },
      {
        h2: "Header 元素与它的属性",
        body: [
          "AST 里每个 Header 带三样东西：作为数字的 level、一组行内内容、一个属性集。属性集分 identifier（锚点）、类名列表 classes、键值对 attributes；HTML 输出里就是 id 和 class。",
          "属性去哪取决于输出格式。pandoc Markdown 在标题后用花括号注记渲染，HTML 写在标签上。纯 GFM 没有属性语法，类名会被丢弃，选格式前值得知道。",
        ],
      },
      {
        h2: "任务：给 Word 转出的标题打标记",
        body: [
          "目标是写一个检查每个 Header、符合条件就追加自定义 class 的 filter，比如全部标题或只处理二级。逻辑是读 level 字段判断，再把类名追加进 classes 列表。",
          "条件判断让它真正可用：给顶层标题一个类、更深的另一个类；只处理以特定词开头的标题；跳过已带该类的标题，让 filter 幂等，跑两遍也不重复打标。",
        ],
      },
      {
        h2: "逐步过一遍代码逻辑",
        body: [
          "写出来只有四步：定义一个以 Header 命名的函数，让 pandoc 把每个标题路由进来；函数内用 level 和阈值比较；匹配就把类名追加进 classes，需要时设个键值属性；最后返回该元素。",
          "最后的 return 值得强调：就地修改再返回是文档推荐的模式，忘了 return 时 pandoc 保留未修改的原件，改动白算。有了 return，标题才带着新 class 输出。",
        ],
      },
      {
        h2: "如何运行",
        body: [
          "命令行里 pandoc 用 --lua-filter 参数指向你的文件，参数可重复以按顺序串联多个 filter。filter 在读取和写出之间运行，输出格式不限。",
          "本站 Pro 选项支持上传 Lua filter：把同一个 .lua 文件和 Word 文档一起交上去，浏览器 worker 交给同一个 pandoc 引擎，效果与本地一致，不向服务器发任何东西。",
        ],
      },
      {
        h2: "调试手段",
        body: [
          "最快的工具是 print：filter 打印的内容走 stderr，不混进转换结果，可随手打印标题的 level、classes。Pandoc 还内置日志模块 pandoc.log，info 和 warning 带级别。",
          "好习惯是拿小文件开发：做一个每个层级各有一个标题的 docx，对它跑 filter 并检查输出，再指向真实文档库。多数失败是字段名拼错，错误通道会立刻暴露。",
        ],
      },
      {
        h2: "延伸玩法与性能",
        body: [
          "同一模式不止用于标题：删除没文字的空段落、从标题文字生成 id 获得稳定锚点、把表格包进 Div 让模板按组加样式，都是在同一文件里为各元素类型各写一个函数。",
          "性能很少成为问题：filter 在转换进程内逐元素运行，很大的文档遍历也快。要避免的只是在函数里做重复重活，比如读文件，那应放到脚本顶部只跑一次。",
        ],
      },
    ],
    cta: "用你的 docx 试试",
  },
  de: {
    linkTitle: "Einen Pandoc-Lua-Filter schreiben",
    metaTitle: "Pandoc Lua Filter: Word-Überschriften eigene Klassen geben",
    metaDescription:
      "Wie Pandoc-Lua-Filter den Dokument-AST verändern, und wie Sie einen Filter bauen, der Word-Überschriften eigene Klassen gibt – direkt im Browser.",
    h1: "Einen Pandoc-Lua-Filter schreiben: Überschriften aus Word eigene Markierungen hinzufügen",
    intro: [
      "Wenn ein Word-Dokument zu Markdown wird, übertragen sich die Formatvorlagen als Struktur: Absätze mit der Formatvorlage „Überschrift 1“ werden zu Headern der obersten Ebene, „Überschrift 2“ zu Headern der zweiten Ebene und so weiter. Manchmal reicht das nicht. Vielleicht möchten Sie, dass jede Überschrift aus dem Word-Import eine Markierung trägt, die Ihr Website-Template oder Ihre Build-Pipeline erkennt – und Hunderte Überschriften von Hand zu bearbeiten ist kein Plan.",
      "Pandoc hat eine eingebaute Antwort: Lua-Filter, kleine Skripte, die das Dokument während der Konvertierung verändern. Diese Anleitung erklärt, wie sie funktionieren, baut Schritt für Schritt einen Filter genau für diese Markierungsaufgabe und zeigt, wie Sie ihn ausführen und debuggen.",
    ],
    sections: [
      {
        h2: "Was ein Lua-Filter ist und warum sich Pandoc für Lua entschieden hat",
        body: [
          "Pandoc parst jede Eingabe in einen gemeinsamen abstrakten Syntaxbaum, eine interne Darstellung von Elementen wie Headern, Absätzen und Tabellen, bevor es irgendeine Ausgabe schreibt. Ein Filter ist Code, der diesen Baum durchläuft und umschreibt. Da der Filter auf dem normalisierten Baum arbeitet, verhält er sich gleich, egal ob die Eingabe aus docx, HTML oder Markdown stammt.",
          "Pandoc bindet einen Lua-Interpreter ein, aktuell Lua 5.4, sodass Filter direkt im Pandoc-Prozess laufen – ohne separate Laufzeitumgebung und ohne zu kompilierende Erweiterung. Sie schreiben eine Textdatei, übergeben sie Pandoc per Kommandozeilenflag, und die Umwandlung geschieht mitten in der Konvertierung. Filter dieser Art vermeiden außerdem den JSON-Umweg, den externe Filter in Kauf nehmen müssen, was den Overhead klein hält.",
        ],
      },
      {
        h2: "Der Aufbau eines Filters",
        body: [
          "Eine Filterdatei definiert einfache Funktionen, die nach AST-Elementtypen benannt sind. Eine Funktion namens Header läuft einmal pro Überschrift im Dokument, eine namens Para einmal pro Absatz. Gibt die Datei keine explizite Filtertabelle zurück, sammelt Pandoc diese Funktionen auf oberster Ebene automatisch nach Namen ein.",
          "Der Rückgabewert entscheidet, was das Element im Baum ersetzt. nil zurückzugeben – dazu gehört auch, schlicht nichts zurückzugeben – lässt das Element unverändert, eine vergessliche Funktion ist also harmlos. Das Element selbst zurückzugeben, ob verändert oder nicht, ersetzt es durch die neue Version. Eine Liste zurückzugeben fügt deren Elemente an Stelle des Originals ein, und eine leere Liste ist die Art, wie Sie ein Element aus dem Dokument löschen.",
        ],
      },
      {
        h2: "Das Header-Element und seine Attribute",
        body: [
          "Jeder Header im AST von Pandoc trägt drei Dinge: eine Ebene als Zahl, eine Liste von Inline-Inhalten und einen Attributsatz. Der Attributsatz besteht aus drei Teilen: einem Bezeichner für Anker, einer Liste von Klassennamen und beliebigen Schlüssel-Wert-Attributen. Es ist dasselbe Trio, das in der Ausgabe als id und class auf einem HTML-Überschrift-Tag auftaucht.",
          "Wo diese Attribute landen, hängt vom Ausgabeformat ab. Pandoc-Markdown kann sie als Annotationen in geschweiften Klammern hinter dem Überschriftentext darstellen, und die HTML-Ausgabe schreibt sie direkt auf das Tag. Ein reiner GFM-Export hat keine Syntax für Attribute, Klassen würden dort also verworfen – gut zu wissen, bevor Sie ein Zielformat wählen.",
        ],
      },
      {
        h2: "Die Aufgabe: Jede Word-Überschrift markieren",
        body: [
          "Das Ziel ist ein Filter, der jeden Header prüft und bei passenden Kriterien eine eigene Klasse anhängt – zum Beispiel bei jeder Überschrift oder nur bei solchen der zweiten Ebene. Die Logik liest das level-Feld, entscheidet und hängt einen String an die classes-Liste an, entweder mit der insert-Methode der Liste oder mit einem einfachen table.insert. Alles andere bleibt unverändert.",
          "Bedingungen machen ihn praxistauglich. Sie können Überschriften der obersten Ebene eine Klasse geben und tieferen eine andere, das Markieren auf Überschriften beschränken, deren Text mit einem bestimmten Wort beginnt, oder Überschriften überspringen, die die Klasse bereits tragen – so bleibt der Filter idempotent und kann zweimal laufen, ohne Markierungen zu doppeln.",
        ],
      },
      {
        h2: "Die Codelogik Schritt für Schritt",
        body: [
          "Ausgeschrieben ist der Filter vier kurze Schritte: Definieren Sie eine Funktion namens Header, damit Pandoc jede Überschrift an sie weiterleitet. Prüfen Sie darin das level-Feld gegen den Schwellenwert, der Sie interessiert. Bei Übereinstimmung hängen Sie den Klassennamen an die classes-Liste an und setzen optional ein Schlüssel-Wert-Attribut. Geben Sie am Ende das Element zurück.",
          "Dieses letzte return verdient Aufmerksamkeit: Das Element an Ort und Stelle zu verändern und zurückzugeben ist das dokumentierte Muster, aber ein fehlendes return bedeutet, dass Pandoc das unveränderte Original behält – die Änderung wird berechnet und dann still verworfen. Mit dem return kommen die Überschriften mit der neuen Klasse heraus, sichtbar auf HTML-Tags oder in den geschweiften Klammern von Pandoc-Markdown.",
        ],
      },
      {
        h2: "Den Filter ausführen",
        body: [
          "Auf der Kommandozeile akzeptiert Pandoc ein --lua-filter-Flag, das auf Ihre Datei zeigt; das Flag lässt sich wiederholen, um mehrere Filter der Reihe nach zu verketten. Filter laufen zwischen dem Lesen und dem Schreiben, die Umwandlung gilt also unabhängig vom gewählten Ausgabeformat.",
          "Auf dieser Website bieten die Pro-Optionen einen Lua-Filter-Upload: Geben Sie dieselbe .lua-Datei zusammen mit Ihrem Word-Dokument ab, und der Browser-Worker reicht sie an dieselbe Pandoc-Engine weiter. Die Klassen landen genau so in der Ausgabe wie lokal – ohne dass irgendetwas an einen Server gesendet wird.",
        ],
      },
      {
        h2: "Debugging-Techniken",
        body: [
          "Das schnellste Werkzeug ist die print-Funktion: Ausgaben aus einem Filter gehen nach stderr, verunreinigen also nie das konvertierte Dokument, und Sie können Ebene, Klassen oder Text einer Überschrift ausgeben, um zu sehen, was der Filter tatsächlich erhalten hat. Pandoc bringt außerdem ein Logging-Modul mit, pandoc.log, dessen info- und warning-Funktionen Meldungen mit einem Schweregrad versehen.",
          "Eine gute Gewohnheit ist es, an einer winzigen Datei zu entwickeln. Bauen Sie ein docx mit je einer Überschrift pro Ebene, lassen Sie den Filter darauf laufen und prüfen Sie die Ausgabe, bevor Sie ihn auf echte Archive loslassen. Die meisten Fehler sind Tippfehler in Feldnamen, und der Fehlerkanal deckt sie sofort auf.",
        ],
      },
      {
        h2: "Erweiterungen und Performance",
        body: [
          "Dasselbe Muster reicht weit über Überschriften hinaus: Absätze ohne Text entfernen, aus Überschriftentext Bezeichner für stabile Anker erzeugen oder Tabellen in ein Div hüllen, damit ein Website-Template sie als Gruppe stylen kann. All das ist jeweils eine Funktion pro Elementtyp in derselben Datei.",
          "Performance ist selten ein Problem. Filter laufen pro Element innerhalb des Konvertierungsprozesses, und der Durchlauf ist selbst bei sehr großen Dokumenten schnell. Das Einzige, was Sie vermeiden sollten, ist schwere, pro Element wiederholte Arbeit – etwa das Lesen einer Datei innerhalb der Funktion; das gehört an den Anfang des Skripts, wo es nur einmal läuft.",
        ],
      },
    ],
    cta: "Testen Sie es mit Ihrem docx",
  },
  es: {
    linkTitle: "Escribe un filtro Lua para Pandoc",
    metaTitle: "Filtro Lua de Pandoc: añade clases a títulos de Word",
    metaDescription:
      "Aprende cómo los filtros Lua de Pandoc transforman el AST del documento, crea uno que añada clases a los títulos de Word y ejecútalo en el navegador.",
    h1: "Escribir un filtro Lua para Pandoc: añadir marcas personalizadas a los títulos convertidos desde Word",
    intro: [
      "Cuando un documento de Word se convierte en Markdown, los estilos se trasladan como estructura: los párrafos con Título 1 se convierten en encabezados de primer nivel, los de Título 2 en segundo nivel, y así sucesivamente. A veces eso no basta. Quizá quieras que cada título importado de Word lleve una marca que tu plantilla de sitio o tu pipeline de compilación pueda reconocer, y editar a mano cientos de títulos no es un plan.",
      "Pandoc tiene una respuesta integrada: los filtros Lua, pequeños scripts que transforman el documento mientras pasa por el conversor. Esta guía explica cómo funcionan, construye uno paso a paso exactamente para esta tarea de marcado y cubre cómo ejecutarlo y depurarlo.",
    ],
    sections: [
      {
        h2: "Qué es un filtro Lua y por qué Pandoc eligió Lua",
        body: [
          "Pandoc analiza cada entrada en un árbol de sintaxis abstracta común, una representación interna de elementos como encabezados, párrafos y tablas, antes de escribir cualquier salida. Un filtro es código que recorre ese árbol y lo reescribe. Como el filtro opera sobre el árbol normalizado, funciona igual tanto si la entrada viene de docx, HTML o Markdown.",
          "Pandoc incorpora un intérprete de Lua, actualmente Lua 5.4, así que los filtros se ejecutan dentro del proceso de Pandoc sin un runtime aparte ni extensiones compiladas. Escribes un archivo de texto, se lo pasas a Pandoc con una opción de línea de comandos y la transformación ocurre a mitad de la conversión. Los filtros escritos así también evitan el viaje de ida y vuelta por JSON que pagan los filtros externos, lo que mantiene la sobrecarga pequeña.",
        ],
      },
      {
        h2: "La anatomía de un filtro",
        body: [
          "Un archivo de filtro define funciones simples con el nombre de los tipos de elemento del AST. Una función llamada Header se ejecuta una vez por encabezado del documento; una llamada Para, una vez por párrafo. Si el archivo no devuelve una tabla de filtro explícita, Pandoc recoge esas funciones de nivel superior por su nombre y las usa automáticamente.",
          "El valor de retorno decide qué reemplaza al elemento en el árbol. Devolver nil, lo que incluye olvidarse de devolver cualquier cosa, deja el elemento sin cambios, así que una función olvidadiza es inofensiva. Devolver el elemento, modificado o no, lo reemplaza por la nueva versión. Devolver una lista inserta esos elementos en lugar del original, y devolver una lista vacía es la forma de eliminar un elemento del documento.",
        ],
      },
      {
        h2: "El elemento Header y sus atributos",
        body: [
          "Cada Header en el AST de Pandoc lleva tres cosas: un nivel como número, una lista de contenido en línea y un conjunto de atributos. El conjunto de atributos tiene tres partes: un identificador usado para anclas, una lista de nombres de clase y atributos arbitrarios de clave-valor. Es el mismo trío que aparece en la salida como id y class en la etiqueta HTML de un encabezado.",
          "Dónde acaban esos atributos depende del formato de salida. El Markdown de Pandoc puede representarlos como anotaciones entre llaves tras el texto del título, y la salida HTML los coloca en la propia etiqueta. Una exportación GFM pura no tiene sintaxis para atributos, así que las clases se perderían ahí; conviene saberlo antes de elegir un formato de destino.",
        ],
      },
      {
        h2: "La tarea: marcar cada título de Word",
        body: [
          "El objetivo es un filtro que inspecciona cada Header y añade una clase personalizada cuando cumple los criterios, por ejemplo en todos los encabezados o solo en los de segundo nivel. La lógica lee el campo level, decide y añade una cadena a la lista classes, ya sea con el método insert de la lista o con un simple table.insert. Nada más cambia.",
          "Los condicionales lo hacen útil en la práctica. Puedes dar a los encabezados de primer nivel una clase y a los más profundos otra, limitar el marcado a encabezados cuyo texto empiece por una palabra dada, o saltarte los que ya llevan la clase para que el filtro siga siendo idempotente y pueda ejecutarse dos veces sin duplicar marcas.",
        ],
      },
      {
        h2: "Recorriendo la lógica del código",
        body: [
          "Escrito, el filtro son cuatro pasos cortos. Define una función con el nombre del tipo Header para que Pandoc le envíe cada encabezado. Dentro, compara el campo level con el umbral que te interesa. Si coincide, añade el nombre de la clase a la lista classes y, opcionalmente, establece un atributo clave-valor. Devuelve el elemento al final.",
          "Ese return final merece atención: modificar el elemento in situ y devolverlo es el patrón documentado, pero un return ausente significa que Pandoc conserva el original sin modificar, así que el cambio se calcula y luego se descarta en silencio. Con el return en su sitio, los títulos salen con la nueva clase, visible en las etiquetas HTML o en los atributos entre llaves del Markdown de Pandoc.",
        ],
      },
      {
        h2: "Ejecutar el filtro",
        body: [
          "En la línea de comandos, Pandoc acepta una opción --lua-filter que apunta a tu archivo, y la opción puede repetirse para encadenar varios filtros en orden. Los filtros se ejecutan entre la lectura y la escritura, así que la transformación se aplica elijas el formato de salida que elijas.",
          "En este sitio, las opciones Pro incluyen la subida de un filtro Lua: entrega el mismo archivo .lua junto a tu documento de Word y el worker del navegador lo pasa al mismo motor de Pandoc. Las clases llegan a la salida exactamente como lo harían en local, sin que nada se envíe a un servidor.",
        ],
      },
      {
        h2: "Técnicas de depuración",
        body: [
          "La herramienta más rápida es la función print: lo que imprime un filtro va a stderr, así que nunca contamina el documento convertido, y puedes volcar el nivel, las clases o el texto de un encabezado para ver qué recibió realmente el filtro. Pandoc también incluye un módulo de registro, pandoc.log, cuyas funciones info y warning etiquetan los mensajes con su gravedad.",
          "Un buen hábito es desarrollar con un archivo diminuto. Crea un docx con un encabezado de cada nivel, ejecuta el filtro sobre él e inspecciona la salida antes de apuntarlo a archivos reales. La mayoría de los fallos son erratas en los nombres de campo, y el canal de errores los revela al instante.",
        ],
      },
      {
        h2: "Extensiones y rendimiento",
        body: [
          "El mismo patrón va mucho más allá de los encabezados: eliminar párrafos que no contienen texto, generar identificadores a partir del texto del título para tener anclas estables, o envolver tablas en un Div para que una plantilla del sitio las estilice como grupo. Todo eso es una función por tipo de elemento en el mismo archivo.",
          "El rendimiento rara vez es un problema. Los filtros se ejecutan por elemento dentro del proceso de conversión, y el recorrido es rápido incluso en documentos muy grandes. Lo único que hay que evitar es el trabajo pesado repetido por elemento, como leer un archivo dentro de la función, que pertenece a la parte superior del script, donde se ejecuta una sola vez.",
        ],
      },
    ],
    cta: "Pruébalo con tu docx",
  },
  ja: {
    linkTitle: "Pandoc Lua フィルターを書く",
    metaTitle: "Pandoc Lua フィルター：Word の見出しにカスタムクラスを付ける",
    metaDescription:
      "Lua フィルターは pandoc がドキュメントを変換する途中で AST を書き換える小さなスクリプトです。このガイドでは、Word から取り込んだ見出しにカスタムクラスを付けるフィルターを一から作り、ブラウザで実行・デバッグする方法を解説します。",
    h1: "Pandoc の Lua フィルターを書く：Word から変換した見出しにカスタムマークを付ける",
    intro: [
      "Word 文書が Markdown になるとき、スタイルは構造として引き継がれます。「見出し 1」の段落は最上位のヘッダーに、「見出し 2」は第 2 レベルのヘッダーになります。しかし、それだけでは足りない場合もあります。Word から取り込んだ見出しに、サイトのテンプレートやビルドパイプラインが認識できる目印を付けたいことがあり、何百もの見出しを手作業で直すのは現実的ではありません。",
      "Pandoc には組み込みの答えがあります。それが Lua フィルター、ドキュメントがコンバーターを通過する間に変換を加える小さなスクリプトです。このガイドでは、その仕組みを説明し、このマーク付けの課題にぴったりのフィルターを一歩ずつ作り、実行とデバッグの方法までカバーします。",
    ],
    sections: [
      {
        h2: "Lua フィルターとは何か、pandoc が Lua を選んだ理由",
        body: [
          "Pandoc は、出力を書き出す前に、あらゆる入力を共通の抽象構文木（AST）、つまりヘッダー、段落、表などの要素の内部表現に解析します。フィルターとは、その木をたどって書き換えるコードです。フィルターは正規化された木に対して動作するため、入力が docx、HTML、Markdown のどれであっても同じように機能します。",
          "Pandoc には Lua インタープリター（現在は Lua 5.4）が組み込まれているため、フィルターは別のランタイムやコンパイル済み拡張なしに pandoc のプロセス内で実行されます。テキストファイルを書き、コマンドラインフラグで pandoc に渡せば、変換の途中で変換処理が行われます。この方式のフィルターは、外部フィルターが必要とする JSON の往復も不要で、オーバーヘッドを小さく保てます。",
        ],
      },
      {
        h2: "フィルターの構造",
        body: [
          "フィルターファイルには、AST の要素型にちなんで名付けた普通の関数を定義します。Header 型にちなんだ関数はドキュメント内の各見出しごとに一度実行され、Para 型にちなんだ関数は各段落ごとに実行されます。ファイルが明示的なフィルターテーブルを返さない場合、pandoc はこれらのトップレベル関数を名前で集めて自動的に使用します。",
          "戻り値が、木の中で要素を何に置き換えるかを決めます。nil を返す場合（何も返し忘れた場合も含む）、要素は変更されないままなので、忘れっぽい関数でも害はありません。要素を返す場合（変更の有無にかかわらず）、新しいバージョンで置き換えられます。リストを返すと元の要素の位置にその要素群が挿入され、空のリストを返すのがドキュメントから要素を削除する方法です。",
        ],
      },
      {
        h2: "Header 要素とその属性",
        body: [
          "pandoc の AST のすべての Header は 3 つのものを持ちます。数値としてのレベル、インラインコンテンツのリスト、そして属性セットです。属性セットは、アンカーに使われる識別子、クラス名のリスト、任意のキーと値の属性の 3 つの部分で構成されます。これは、出力で HTML の見出しタグの id と class として現れるのと同じ 3 つ組です。",
          "これらの属性がどこに出力されるかは、出力フォーマットによって異なります。pandoc の Markdown では見出しテキストの後に波括弧の注釈として表現でき、HTML 出力ではタグ自体に付きます。プレーンな GFM のエクスポートには属性の構文がないため、クラスは失われてしまいます。出力フォーマットを選ぶ前に知っておく価値のある点です。",
        ],
      },
      {
        h2: "課題：Word のすべての見出しにタグを付ける",
        body: [
          "目標は、各 Header を検査し、条件に合致したときにカスタムクラスを追加するフィルターです。たとえばすべての見出し、あるいは第 2 レベルのものだけが対象です。ロジックは level フィールドを読んで判定し、リストの insert メソッドか素朴な table.insert で classes リストに文字列を追加します。それ以外は何も変わりません。",
          "条件分岐があると実用的です。最上位の見出しには 1 つのクラスを、より深い見出しには別のクラスを与えたり、テキストが特定の単語で始まる見出しだけに絞ったり、すでにそのクラスを持つ見出しをスキップしたりできます。こうすればフィルターは冪等性を保ち、2 回実行してもマークが重複しません。",
        ],
      },
      {
        h2: "コードのロジックをたどる",
        body: [
          "書き出すと、フィルターは 4 つの短いステップです。pandoc がすべての見出しをそこに渡すよう、Header 型にちなんだ関数を 1 つ定義します。その中で、level フィールドを気になるしきい値と比較します。一致したら、クラス名を classes リストに追加し、必要に応じてキーと値の属性も設定します。最後に要素を返します。",
          "最後の return は注目に値します。要素をその場で変更して返すのがドキュメントに記載されたパターンですが、return がないと pandoc は変更されていない元の要素を保持するため、変更は計算されてから静かに捨てられます。return があれば、見出しは新しいクラスを伴って出力され、HTML タグや pandoc の Markdown の波括弧属性で確認できます。",
        ],
      },
      {
        h2: "フィルターの実行",
        body: [
          "コマンドラインでは、pandoc はファイルを指す --lua-filter フラグを受け付けます。このフラグは繰り返し指定でき、複数のフィルターを順番に連結できます。フィルターは読み込みと書き出しの間に実行されるため、どの出力フォーマットを選んでも変換が適用されます。",
          "このサイトでは、Pro オプションに Lua フィルターのアップロードがあります。Word 文書と一緒に同じ .lua ファイルを渡すと、ブラウザーのワーカーが同じ pandoc エンジンに渡します。クラスはローカルとまったく同じように出力に反映され、サーバーには何も送信されません。",
        ],
      },
      {
        h2: "デバッグのテクニック",
        body: [
          "最も手軽なツールは print 関数です。フィルターからの出力は stderr に送られるため、変換後のドキュメントを汚すことはなく、見出しのレベル、クラス、テキストをダンプして、フィルターが実際に何を受け取ったかを確認できます。Pandoc にはロギングモジュール pandoc.log も同梱されており、info 関数と warning 関数はメッセージに重要度を付けます。",
          "良い習慣は、ごく小さなファイルで開発することです。各レベルに 1 つずつ見出しを持つ docx を作り、それに対してフィルターを実行し、本物のアーカイブに向ける前に出力を検査します。失敗のほとんどはフィールド名のタイプミスで、エラーチャンネルがすぐにそれを明らかにします。",
        ],
      },
      {
        h2: "拡張とパフォーマンス",
        body: [
          "同じパターンは見出しをはるかに超えて応用できます。テキストを含まない段落を削除したり、見出しテキストから識別子を生成して安定したアンカーにしたり、表を Div で囲んでサイトのテンプレートがグループとしてスタイルを当てられるようにしたりできます。これらはすべて、同じファイル内で要素型ごとに 1 つの関数を書くだけです。",
          "パフォーマンスが問題になることはめったにありません。フィルターは変換プロセス内で要素ごとに実行され、非常に大きなドキュメントでも走査は高速です。避けるべきことは 1 つだけ、関数内でファイルを読むような要素ごとに繰り返される重い処理です。それはスクリプトの先頭で 1 回だけ実行すべきものです。",
        ],
      },
    ],
    cta: "あなたの docx で試す",
  },
  fr: {
    linkTitle: "Écrire un filtre Lua pour Pandoc",
    metaTitle: "Filtre Lua Pandoc : ajouter des classes aux titres Word",
    metaDescription:
      "Comment les filtres Lua de Pandoc transforment l'AST du document : créez un filtre qui ajoute des classes aux titres Word, exécutable dans le navigateur.",
    h1: "Écrire un filtre Lua pour Pandoc : ajouter des marques personnalisées aux titres convertis depuis Word",
    intro: [
      "Lorsqu'un document Word devient du Markdown, les styles se transforment en structure : les paragraphes de style Titre 1 deviennent des en-têtes de premier niveau, Titre 2 de deuxième niveau, et ainsi de suite. Parfois, cela ne suffit pas. Vous voudrez peut-être que chaque titre issu de l'import Word porte un marqueur que votre modèle de site ou votre pipeline de build puisse reconnaître, et modifier à la main des centaines de titres n'est pas une option.",
      "Pandoc a une réponse intégrée : les filtres Lua, de petits scripts qui transforment le document pendant qu'il traverse le convertisseur. Ce guide explique leur fonctionnement, en construit un étape par étape précisément pour cette tâche de marquage, et couvre son exécution et son débogage.",
    ],
    sections: [
      {
        h2: "Qu'est-ce qu'un filtre Lua, et pourquoi Pandoc a choisi Lua",
        body: [
          "Pandoc analyse chaque entrée en un arbre de syntaxe abstrait commun, une représentation interne d'éléments tels que les en-têtes, les paragraphes et les tableaux, avant d'écrire la moindre sortie. Un filtre est du code qui parcourt cet arbre et le réécrit. Comme le filtre opère sur l'arbre normalisé, il fonctionne de la même façon, que l'entrée provienne de docx, HTML ou Markdown.",
          "Pandoc embarque un interpréteur Lua, actuellement Lua 5.4, si bien que les filtres s'exécutent dans le processus Pandoc, sans runtime séparé ni extension compilée à construire. Vous écrivez un fichier texte, vous le remettez à Pandoc avec une option de ligne de commande, et la transformation a lieu en pleine conversion. Les filtres écrits ainsi évitent aussi l'allers-retour JSON que paient les filtres externes, ce qui garde le surcoût minime.",
        ],
      },
      {
        h2: "L'anatomie d'un filtre",
        body: [
          "Un fichier de filtre définit de simples fonctions nommées d'après les types d'éléments de l'AST. Une fonction nommée d'après le type Header s'exécute une fois par en-tête du document, une nommée d'après le type Para une fois par paragraphe. Si le fichier ne renvoie pas de table de filtre explicite, Pandoc collecte ces fonctions de premier niveau par leur nom et les utilise automatiquement.",
          "La valeur de retour décide de ce qui remplace l'élément dans l'arbre. Renvoyer nil, ce qui inclut le fait d'oublier de renvoyer quoi que ce soit, laisse l'élément inchangé : une fonction étourdie est donc inoffensive. Renvoyer l'élément, modifié ou non, le remplace par la nouvelle version. Renvoyer une liste insère ces éléments à la place de l'original, et renvoyer une liste vide est la manière de supprimer un élément du document.",
        ],
      },
      {
        h2: "L'élément Header et ses attributs",
        body: [
          "Chaque Header dans l'AST de Pandoc porte trois choses : un niveau sous forme de nombre, une liste de contenu en ligne et un ensemble d'attributs. L'ensemble d'attributs compte trois parties : un identifiant utilisé pour les ancres, une liste de noms de classes et des attributs clé-valeur arbitraires. C'est le même trio qui apparaît en sortie sous forme d'id et de class sur la balise HTML d'un titre.",
          "Où ces attributs aboutissent dépend du format de sortie. Le Markdown de Pandoc peut les rendre sous forme d'annotations entre accolades après le texte du titre, et la sortie HTML les place sur la balise elle-même. Un export GFM pur n'a pas de syntaxe pour les attributs, les classes y seraient donc perdues, ce qu'il vaut mieux savoir avant de choisir un format cible.",
        ],
      },
      {
        h2: "La tâche : marquer chaque titre Word",
        body: [
          "L'objectif est un filtre qui inspecte chaque Header et ajoute une classe personnalisée quand il correspond aux critères, par exemple tous les en-têtes, ou seulement ceux de deuxième niveau. La logique lit le champ level, décide, et ajoute une chaîne à la liste classes, soit avec la méthode insert de la liste, soit avec un simple table.insert. Rien d'autre ne change.",
          "Les conditions le rendent utile en pratique. Vous pouvez donner une classe aux en-têtes de premier niveau et une autre aux plus profonds, limiter le marquage aux en-têtes dont le texte commence par un mot donné, ou sauter ceux qui portent déjà la classe afin que le filtre reste idempotent et puisse tourner deux fois sans dupliquer les marques.",
        ],
      },
      {
        h2: "Parcourir la logique du code",
        body: [
          "Écrit noir sur blanc, le filtre tient en quatre étapes courtes. Définissez une fonction nommée d'après le type Header pour que Pandoc lui achemine chaque titre. À l'intérieur, testez le champ level par rapport au seuil qui vous intéresse. S'il correspond, ajoutez le nom de la classe à la liste classes et, éventuellement, définissez un attribut clé-valeur. Renvoyez l'élément à la fin.",
          "Ce return final mérite votre attention : modifier l'élément sur place et le renvoyer est le motif documenté, mais un return manquant signifie que Pandoc conserve l'original non modifié, le changement est donc calculé puis silencieusement ignoré. Avec le return en place, les titres ressortent avec la nouvelle classe, visible sur les balises HTML ou dans les attributs entre accolades du Markdown de Pandoc.",
        ],
      },
      {
        h2: "Exécuter le filtre",
        body: [
          "En ligne de commande, Pandoc accepte une option --lua-filter pointant vers votre fichier, et l'option peut être répétée pour chaîner plusieurs filtres dans l'ordre. Les filtres s'exécutent entre la lecture et l'écriture, la transformation s'applique donc quel que soit le format de sortie choisi.",
          "Sur ce site, les options Pro incluent l'envoi d'un filtre Lua : remettez le même fichier .lua à côté de votre document Word, et le worker du navigateur le transmet au même moteur Pandoc. Les classes aboutissent dans la sortie exactement comme en local, sans que rien ne soit envoyé à un serveur.",
        ],
      },
      {
        h2: "Techniques de débogage",
        body: [
          "L'outil le plus rapide est la fonction print : la sortie imprimée depuis un filtre va vers stderr, elle ne contamine donc jamais le document converti, et vous pouvez afficher le niveau, les classes ou le texte d'un en-tête pour voir ce que le filtre a réellement reçu. Pandoc fournit aussi un module de journalisation, pandoc.log, dont les fonctions info et warning étiquettent les messages avec une sévérité.",
          "Une bonne habitude consiste à développer sur un tout petit fichier. Construisez un docx avec un titre à chaque niveau, exécutez le filtre dessus et inspectez la sortie avant de le pointer vers de vraies archives. La plupart des échecs sont des fautes de frappe dans les noms de champs, et le canal d'erreur les révèle immédiatement.",
        ],
      },
      {
        h2: "Extensions et performances",
        body: [
          "Le même motif s'étend bien au-delà des titres : supprimer les paragraphes qui ne contiennent aucun texte, générer des identifiants à partir du texte des titres pour des ancres stables, ou envelopper les tableaux dans un Div pour qu'un modèle de site puisse les styliser en groupe. Tout cela tient en une fonction par type d'élément dans le même fichier.",
          "Les performances sont rarement un problème. Les filtres s'exécutent par élément au sein du processus de conversion, et le parcours reste rapide même sur de très gros documents. La seule chose à éviter est le travail lourd répété par élément, comme lire un fichier à l'intérieur de la fonction, qui a sa place en tête du script, où il ne s'exécute qu'une fois.",
        ],
      },
    ],
    cta: "Essayez-le avec votre docx",
  },
};
