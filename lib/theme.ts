/**
 * 主题初始化脚本：在 React 水合前应用主题类，避免闪烁（FOUC）。
 * 取值：localStorage["theme"] = "light" | "dark" | "system"（缺省按系统）。
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
