(function () {
	"use strict";

	var ua = navigator.userAgent || "";
	var touchCapable = (navigator.maxTouchPoints || 0) > 1 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
	var isIPadOS = /Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1;
	var isMobile = /Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(ua) || isIPadOS || (touchCapable && Math.min(screen.width || 9999, screen.height || 9999) <= 900);
	var preferredBrowser = detectPreferredBrowser(ua);

	function detectPreferredBrowser(value) {
		if (/MicroMessenger|QQ\/|MQQBrowser|Weibo|DingTalk|AlipayClient|UCBrowser|Quark|baiduboxapp|SamsungBrowser|EdgA\/|EdgiOS\/|OPR\//i.test(value)) return false;
		if (/(?:CriOS\/|Chrome\/)/i.test(value) && !/;\s*wv\)/i.test(value) && !/Version\/4\.0/i.test(value)) return true;
		if (/(?:FxiOS\/|Firefox\/)/i.test(value)) return true;
		if (/Safari\//i.test(value) && /Version\//i.test(value)) return true;
		return false;
	}

	function addStyle() {
		if (document.getElementById("ziwu-mobile-compat-style")) return;
		var style = document.createElement("style");
		style.id = "ziwu-mobile-compat-style";
		style.textContent = [
			"html.ziwu-mobile-game,html.ziwu-mobile-game body{background:#090a09!important;overflow:hidden!important;overscroll-behavior:none;-webkit-text-size-adjust:100%}",
			".ziwu-mobile-overlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;display:none;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(8,9,8,.94);font-family:'Microsoft YaHei',system-ui,sans-serif;color:#eadbb9}",
			"#ziwu-browser-compat{display:flex}","#ziwu-orientation-guard{z-index:2147483600}","#ziwu-orientation-guard.visible{display:flex}",
			".ziwu-mobile-card{position:fixed!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;width:min(380px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;box-sizing:border-box;padding:22px 22px 18px;background:linear-gradient(160deg,#1b1712,#100e0b);border:1px solid #c6a35b;box-shadow:0 0 0 4px #090a09,0 18px 48px rgba(0,0,0,.68);text-align:center}",
			".ziwu-mobile-card h2{margin:0 0 10px;font-size:20px;line-height:1.35;color:#f0dfbd;letter-spacing:.06em}",
			".ziwu-mobile-card p{margin:0;color:#cdbfa5;font-size:13px;line-height:1.72}",
			".ziwu-mobile-actions{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px}",
			".ziwu-mobile-actions button{flex:1;min-width:112px;padding:9px 10px;border:1px solid #c6a35b;background:#a92f26;color:#f7ebcf;font:700 13px/1.25 'Microsoft YaHei',sans-serif;cursor:pointer}",
			".ziwu-mobile-actions button.ghost{background:transparent;color:#eadbb9}",
			".ziwu-rotate-phone{position:relative;width:38px;height:66px;margin:0 auto 14px;border:2px solid #eadbb9;border-radius:7px;transform:rotate(90deg)}",
			".ziwu-rotate-phone:after{content:'';position:absolute;left:50%;bottom:4px;width:12px;height:2px;margin-left:-6px;background:#c6a35b}",
			".ziwu-rotate-arrow{font-size:29px;line-height:1;color:#c6a35b;margin-bottom:5px}",
			"html.ziwu-mobile-device dialog,html.ziwu-mobile-device [role='dialog'],html.ziwu-mobile-device .modal,html.ziwu-mobile-device .popup{position:fixed!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;margin:0!important;max-width:calc(100vw - 24px)!important;max-height:calc(100vh - 24px)!important;overflow:auto!important}"
		].join("");
		document.head.appendChild(style);
	}

	function makeOverlay(id) {
		var overlay = document.createElement("div");
		overlay.id = id;
		overlay.className = "ziwu-mobile-overlay";
		document.body.appendChild(overlay);
		return overlay;
	}

	function copyCurrentUrl(button) {
		var value = window.location.href;
		function done() {
			var old = button.textContent;
			button.textContent = "已复制";
			setTimeout(function () { button.textContent = old; }, 1300);
		}
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(value).then(done, function () { window.prompt("请复制当前网址：", value); });
			return;
		}
		var input = document.createElement("textarea");
		input.value = value;
		input.style.position = "fixed";
		input.style.opacity = "0";
		document.body.appendChild(input);
		input.select();
		try { document.execCommand("copy"); done(); } catch (e) { window.prompt("请复制当前网址：", value); }
		document.body.removeChild(input);
	}

	function showCompatNotice(coreMissing) {
		if (document.getElementById("ziwu-browser-compat")) return;
		addStyle();
		var overlay = makeOverlay("ziwu-browser-compat");
		var title = coreMissing ? "当前浏览器版本过旧" : "请使用 Chrome / Safari / Firefox 打开";
		var message = coreMissing
			? "当前浏览器缺少运行游戏所需的基础能力，请升级浏览器，或改用 Chrome、Safari、Firefox 打开本页面。"
			: "当前手机浏览器可能无法正常运行本游戏。若你正在微信、QQ 等应用内打开，请点击右上角菜单并选择“在浏览器打开”。";
		overlay.innerHTML = [
			'<section class="ziwu-mobile-card" role="dialog" aria-modal="true" aria-labelledby="ziwu-compat-title">',
			'<h2 id="ziwu-compat-title">', title, '</h2>',
			'<p>', message, '</p>',
			'<div class="ziwu-mobile-actions"><button type="button" id="ziwu-copy-url">复制当前网址</button><button type="button" class="ghost" id="ziwu-continue">继续尝试</button></div>',
			'</section>'
		].join("");
		overlay.querySelector("#ziwu-copy-url").addEventListener("click", function () { copyCurrentUrl(this); });
		overlay.querySelector("#ziwu-continue").addEventListener("click", function () { overlay.remove(); });
	}

	function requestLandscapeLeft() {
		var root = document.documentElement;
		var fullscreenPromise = null;
		try {
			if (!document.fullscreenElement && !document.webkitFullscreenElement) {
				if (root.requestFullscreen) fullscreenPromise = root.requestFullscreen({ navigationUI: "hide" });
				else if (root.webkitRequestFullscreen) fullscreenPromise = root.webkitRequestFullscreen();
			}
		} catch (e) {}
		return Promise.resolve(fullscreenPromise).catch(function () {}).then(function () {
			try {
				if (screen.orientation && screen.orientation.lock) return screen.orientation.lock("landscape-left");
				if (screen.lockOrientation) return screen.lockOrientation("landscape-left");
				if (screen.webkitLockOrientation) return screen.webkitLockOrientation("landscape-left");
			} catch (e) {}
			return null;
		}).catch(function () { return null; });
	}

	function initLandscapeGuard() {
		if (document.getElementById("ziwu-orientation-guard")) return;
		addStyle();
		var guard = makeOverlay("ziwu-orientation-guard");
		guard.innerHTML = [
			'<section class="ziwu-mobile-card" role="dialog" aria-modal="true" aria-labelledby="ziwu-rotate-title">',
			'<div class="ziwu-rotate-arrow" aria-hidden="true">↶</div>',
			'<div class="ziwu-rotate-phone" aria-hidden="true"></div>',
			'<h2 id="ziwu-rotate-title">请将手机向左旋转至横屏</h2>',
			'<p>本游戏固定使用向左的横屏模式游玩，旋转后将自动铺满屏幕。</p>',
			'<div class="ziwu-mobile-actions"><button type="button" id="ziwu-lock-landscape">锁定向左横屏并全屏</button></div>',
			'</section>'
		].join("");
		guard.querySelector("#ziwu-lock-landscape").addEventListener("click", function () {
			requestLandscapeLeft().then(function () { setTimeout(updateLandscapeGuard, 120); });
		});
		function updateLandscapeGuard() {
			var portrait = window.innerHeight > window.innerWidth;
			if (portrait) guard.classList.add("visible");
			else guard.classList.remove("visible");
		}
		window.addEventListener("resize", updateLandscapeGuard);
		window.addEventListener("orientationchange", function () { setTimeout(updateLandscapeGuard, 160); });
		updateLandscapeGuard();
	}

	function init() {
		var isGamePage = !!document.getElementById("canvas");
		addStyle();
		if (isMobile) document.documentElement.classList.add("ziwu-mobile-device");
		if (isGamePage && isMobile) {
			document.documentElement.classList.add("ziwu-mobile-game");
			initLandscapeGuard();
		}
		var coreMissing = isGamePage && (typeof window.WebAssembly === "undefined" || !window.Promise || !window.fetch);
		if ((isMobile && !preferredBrowser) || coreMissing) showCompatNotice(coreMissing);
	}

	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
	else init();
}());

