export type WordToolLocale = "en" | "zh" | "de" | "es" | "ja" | "fr";
export interface WordToolCopy {
  style: string; styleHint: string; defaultStyle: string; reportStyle: string; academicStyle: string;
  reference: string; referenceHint: string; remove: string; assets: string; assetsHint: string;
  assetCount: string; preview: string; sourcePreview: string; previewNote: string; previewLarge: string;
  editDoc: string; editFailed: string; warnings: string; exportFailure: string; invalidReference: string;
  invalidAsset: string; assetLimit: string; assetConflict: string; previewFailed: string;
  latexDrop: string; latexHint: string; latexPaste: string; latexPlaceholder: string;
  mathNotice: string; missingHandoff: string;
}
const copy: Record<WordToolLocale, WordToolCopy> = {
  en: {
    style:"Word document styles", styleHint:"Choose a starting style for the DOCX output.", defaultStyle:"Pandoc default", reportStyle:"Business report", academicStyle:"Academic manuscript",
    reference:"Use your own reference DOCX", referenceHint:"The reference document supplies styles, margins, headers and footers, not its body text. A custom file takes precedence over the preset.", remove:"Remove", assets:"Local images and related files", assetsHint:"Add image files, related .tex and .bib files, or a ZIP of resources. Use their relative paths in the source; remote images are not fetched.",
    assetCount:"{n} local files ready", preview:"Preview exported Word content", sourcePreview:"Live source preview", previewNote:"This is a structural preview, not Word’s exact fonts, page breaks or layout.", previewLarge:"For a long source, convert it first to view the result.",
    editDoc:"Open in Word editor", editFailed:"Could not open the local editor. Download the DOCX instead.", warnings:"Conversion notes", exportFailure:"The document could not be exported. Your draft is unchanged.", invalidReference:"Choose a valid, non-macro DOCX reference file (up to 20 MB).", invalidAsset:"A resource path or file type is not supported.", assetLimit:"Use at most 100 nonempty resources, 48 MB in total.", assetConflict:"Two resource names conflict. Rename one or remove the duplicate.", previewFailed:"The Word document was generated, but its preview is unavailable.",
    latexDrop:"Drop LaTeX files here", latexHint:"Select .tex or .latex files. Add referenced local resources below.", latexPaste:"Paste LaTeX source", latexPlaceholder:"\\section{Example}\nInline math: $x^2$. ",
    mathNotice:"{n} equations have a linear-text preview. Unchanged equations are retained as native Word math on export; replacing their text exports text, not a new equation.", missingHandoff:"The converted file is no longer available. Open the downloaded DOCX instead.",
  },
  zh: {
    style:"Word 文档样式", styleHint:"为导出的 DOCX 选择基础样式。", defaultStyle:"Pandoc 默认", reportStyle:"商务报告", academicStyle:"学术论文",
    reference:"使用自己的 Word 参考模板", referenceHint:"参考文档提供样式、页边距、页眉和页脚，不复制正文。上传的模板优先于预设。", remove:"移除", assets:"本地图片及相关文件", assetsHint:"可添加图片、引用的 .tex、.bib 文件或资源 ZIP。正文使用对应的相对路径；不会抓取远程图片。",
    assetCount:"已添加 {n} 个本地文件", preview:"预览导出的 Word 内容", sourcePreview:"实时内容预览", previewNote:"这里只预览文档结构，不代表 Word 的精确字体、页码或分页排版。", previewLarge:"较长内容请先转换，再预览结果。",
    editDoc:"在 Word 编辑器中打开", editFailed:"无法打开本地编辑器，请改为下载 DOCX。", warnings:"转换提示", exportFailure:"导出失败，当前草稿未被覆盖。", invalidReference:"请选择有效、无宏的 DOCX 参考模板（不超过 20 MB）。", invalidAsset:"资源路径或文件类型不受支持。", assetLimit:"资源最多 100 个非空文件，总计不超过 48 MB。", assetConflict:"有两个资源同名或路径冲突，请改名或移除重复项。", previewFailed:"Word 文档已生成，但暂时无法显示预览。",
    latexDrop:"拖入 LaTeX 文件", latexHint:"选择 .tex 或 .latex 文件；其引用的本地资源请在下方添加。", latexPaste:"粘贴 LaTeX 源码", latexPlaceholder:"\\section{示例}\n行内公式：$x^2$。",
    mathNotice:"{n} 个公式在编辑器中显示为线性文本。未修改的公式导出时保留为 Word 原生公式；替换公式内容则导出为普通文本。", missingHandoff:"转换文件已不可用，请打开下载的 DOCX。",
  },
  de: {
    style:"Word-Formatvorlage", styleHint:"Wählen Sie den Ausgangsstil für die DOCX-Datei.", defaultStyle:"Pandoc-Standard", reportStyle:"Geschäftsbericht", academicStyle:"Wissenschaftlicher Text",
    reference:"Eigenes Referenz-DOCX verwenden", referenceHint:"Die Referenz liefert Formatvorlagen, Seitenränder sowie Kopf- und Fußzeilen, nicht ihren Text. Eine eigene Datei hat Vorrang.", remove:"Entfernen", assets:"Lokale Bilder und Begleitdateien", assetsHint:"Fügen Sie Bilder, benötigte .tex- und .bib-Dateien oder eine Ressourcen-ZIP hinzu. Verwenden Sie relative Pfade; externe Bilder werden nicht abgerufen.",
    assetCount:"{n} lokale Dateien bereit", preview:"Vorschau des exportierten Word-Inhalts", sourcePreview:"Live-Vorschau des Inhalts", previewNote:"Diese Vorschau zeigt die Struktur, nicht exakte Schriften, Seitenumbrüche oder das Word-Layout.", previewLarge:"Bei langen Texten zunächst konvertieren und dann das Ergebnis anzeigen.",
    editDoc:"Im Word-Editor öffnen", editFailed:"Der lokale Editor konnte nicht geöffnet werden. Laden Sie die DOCX-Datei herunter.", warnings:"Konvertierungshinweise", exportFailure:"Der Export ist fehlgeschlagen. Ihr Entwurf bleibt erhalten.", invalidReference:"Wählen Sie eine gültige DOCX-Referenz ohne Makros (max. 20 MB).", invalidAsset:"Ein Ressourcenpfad oder Dateityp wird nicht unterstützt.", assetLimit:"Maximal 100 nicht leere Ressourcen mit insgesamt 48 MB.", assetConflict:"Zwei Ressourcenpfade kollidieren. Entfernen oder benennen Sie eine Datei um.", previewFailed:"Die Word-Datei wurde erstellt, die Vorschau ist jedoch nicht verfügbar.",
    latexDrop:"LaTeX-Dateien hier ablegen", latexHint:"Wählen Sie .tex oder .latex und fügen Sie benötigte lokale Ressourcen unten hinzu.", latexPaste:"LaTeX-Quelltext einfügen", latexPlaceholder:"\\section{Beispiel}\nFormel: $x^2$.",
    mathNotice:"{n} Formeln erscheinen als linearer Text. Unveränderte Formeln bleiben beim Export native Word-Formeln; ersetzter Inhalt wird als Text exportiert.", missingHandoff:"Die konvertierte Datei ist nicht mehr verfügbar. Öffnen Sie die heruntergeladene DOCX-Datei.",
  },
  es: {
    style:"Estilo del documento Word", styleHint:"Elige un estilo inicial para el archivo DOCX.", defaultStyle:"Predeterminado de Pandoc", reportStyle:"Informe profesional", academicStyle:"Documento académico",
    reference:"Usar tu propio DOCX de referencia", referenceHint:"El archivo de referencia aporta estilos, márgenes, encabezados y pies, no su texto. Tu archivo tiene prioridad sobre el estilo predefinido.", remove:"Quitar", assets:"Imágenes y archivos locales", assetsHint:"Añade imágenes, archivos .tex y .bib relacionados o un ZIP de recursos. Usa rutas relativas en el texto; no se descargan imágenes remotas.",
    assetCount:"{n} archivos locales listos", preview:"Vista previa del contenido Word exportado", sourcePreview:"Vista previa en directo", previewNote:"Se muestra la estructura, no las fuentes, los saltos de página ni la maquetación exacta de Word.", previewLarge:"Si el texto es largo, conviértelo primero para ver el resultado.",
    editDoc:"Abrir en el editor de Word", editFailed:"No se pudo abrir el editor local. Descarga el DOCX.", warnings:"Avisos de conversión", exportFailure:"No se pudo exportar; tu borrador se conserva.", invalidReference:"Selecciona un DOCX de referencia válido sin macros (máx. 20 MB).", invalidAsset:"La ruta o el tipo de archivo no es compatible.", assetLimit:"Hasta 100 archivos no vacíos, 48 MB en total.", assetConflict:"Hay rutas de recursos en conflicto. Cambia el nombre o quita el duplicado.", previewFailed:"El documento Word se ha generado, pero la vista previa no está disponible.",
    latexDrop:"Arrastra aquí archivos LaTeX", latexHint:"Selecciona .tex o .latex y añade debajo los recursos locales referenciados.", latexPaste:"Pegar código LaTeX", latexPlaceholder:"\\section{Ejemplo}\nFórmula: $x^2$.",
    mathNotice:"{n} ecuaciones se ven como texto lineal. Las que no cambies se mantienen como ecuaciones nativas al exportar; si las sustituyes, se exportan como texto.", missingHandoff:"El archivo convertido ya no está disponible. Abre el DOCX descargado.",
  },
  ja: {
    style:"Word 文書のスタイル", styleHint:"DOCX の基本スタイルを選択します。", defaultStyle:"Pandoc の既定", reportStyle:"業務レポート", academicStyle:"学術論文",
    reference:"参照用 DOCX を指定", referenceHint:"参照文書からスタイル、余白、ヘッダー・フッターを引き継ぎます。本文はコピーされません。参照ファイルがプリセットより優先されます。", remove:"削除", assets:"ローカル画像・関連ファイル", assetsHint:"画像、参照する .tex・.bib、または素材の ZIP を追加します。本文で相対パスを指定してください。外部画像は取得しません。",
    assetCount:"ローカルファイル {n} 件", preview:"出力した Word の内容を確認", sourcePreview:"リアルタイムプレビュー", previewNote:"文書構造のプレビューです。Word のフォント、改ページ、厳密なレイアウトとは異なります。", previewLarge:"長い原稿は変換してから結果を確認してください。",
    editDoc:"Word エディターで開く", editFailed:"ローカルエディターを開けませんでした。DOCX をダウンロードしてください。", warnings:"変換時の注意事項", exportFailure:"エクスポートできませんでした。下書きはそのままです。", invalidReference:"マクロなしの有効な参照用 DOCX（20 MB 以下）を選択してください。", invalidAsset:"対応していないファイル形式またはパスです。", assetLimit:"空でないファイルを最大 100 件、合計 48 MB まで追加できます。", assetConflict:"同じ名前またはパスの素材があります。名前を変更するか削除してください。", previewFailed:"Word 文書は生成されましたが、プレビューを表示できません。",
    latexDrop:"LaTeX ファイルをドロップ", latexHint:".tex・.latex を選択し、参照するローカル素材を下に追加します。", latexPaste:"LaTeX ソースを貼り付け", latexPlaceholder:"\\section{例}\n数式：$x^2$。",
    mathNotice:"数式 {n} 件を線形テキストで表示しています。変更しなければ Word の数式として出力され、置き換えた場合は通常のテキストになります。", missingHandoff:"変換ファイルが見つかりません。ダウンロードした DOCX を開いてください。",
  },
  fr: {
    style:"Styles du document Word", styleHint:"Choisissez un style de départ pour le DOCX.", defaultStyle:"Style Pandoc par défaut", reportStyle:"Rapport professionnel", academicStyle:"Article scientifique",
    reference:"Utiliser votre DOCX de référence", referenceHint:"Le fichier de référence fournit les styles, marges, en-têtes et pieds de page, pas son contenu. Votre fichier est prioritaire.", remove:"Retirer", assets:"Images et fichiers locaux", assetsHint:"Ajoutez les images, les fichiers .tex et .bib associés ou une archive ZIP. Utilisez des chemins relatifs dans le source ; les images distantes ne sont pas récupérées.",
    assetCount:"{n} fichiers locaux prêts", preview:"Aperçu du contenu Word exporté", sourcePreview:"Aperçu en direct", previewNote:"Cet aperçu montre la structure, pas les polices, sauts de page ni la mise en page exacte de Word.", previewLarge:"Pour un texte long, convertissez-le d’abord puis consultez le résultat.",
    editDoc:"Ouvrir dans l’éditeur Word", editFailed:"Impossible d’ouvrir l’éditeur local. Téléchargez le DOCX.", warnings:"Remarques de conversion", exportFailure:"L’exportation a échoué. Votre brouillon est conservé.", invalidReference:"Choisissez un DOCX de référence valide, sans macros (20 Mo maximum).", invalidAsset:"Ce chemin ou ce type de fichier n’est pas pris en charge.", assetLimit:"100 ressources non vides maximum, 48 Mo au total.", assetConflict:"Deux chemins de ressources se chevauchent. Renommez ou retirez le doublon.", previewFailed:"Le document Word a été généré, mais son aperçu est indisponible.",
    latexDrop:"Déposez vos fichiers LaTeX", latexHint:"Sélectionnez .tex ou .latex, puis ajoutez ci-dessous les ressources locales référencées.", latexPaste:"Coller le code LaTeX", latexPlaceholder:"\\section{Exemple}\nFormule : $x^2$.",
    mathNotice:"{n} équations s’affichent en texte linéaire. Les équations non modifiées restent natives dans Word à l’export ; un contenu remplacé est exporté comme texte.", missingHandoff:"Le fichier converti n’est plus disponible. Ouvrez le DOCX téléchargé.",
  },
};
export function wordToolCopy(locale: string): WordToolCopy {
  return copy[locale as WordToolLocale] ?? copy.en;
}
export function wordMessage(message:string, ui:WordToolCopy):string {
  switch(message) {
    case "WORD_INVALID_REFERENCE": return ui.invalidReference;
    case "WORD_INVALID_ASSET": case "INVALID_RESOURCE_PATH": return ui.invalidAsset;
    case "WORD_ASSET_LIMIT": return ui.assetLimit;
    case "WORD_ASSET_CONFLICT": case "RESOURCE_PATH_CONFLICT": return ui.assetConflict;
    case "WORD_PREVIEW_FAILED": return ui.previewFailed;
    default: return message;
  }
}
