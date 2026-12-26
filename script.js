/* Garry's Mod calls the global functions at the end. Old JavaScript on purpose: the game's browser may be an old one. */
(function () {
	var C = window.CONFIG || {};
	var PICTURE = 10, TIP = 8;          // seconds; the screen in the game uses the same, so both show the same picture
	var L = {
		en: {
			loading: "Loading", connecting: "Connecting", negotiate: "Negotiating Connection", accepted: "Connection Accepted",
			workshop: "Loading Workshop", level: "Loading Level", ready: "Client Ready", download: "Download",
			players: "Players", map: "Map", mode: "Mode", wiped: "Wiped", max: "max %", day: "% d", hour: "% h", now: "< 1 h",
			tips: [
				"Don't forget to create a sleeping bag! You can pick which one to respawn at on the death screen.",
				"Building near monuments may attract unwanted attention.",
				"You can melt Empty Cans in a campfire to receive Metal Fragments.",
				"Cook meat in a campfire to increase its healing abilities.",
				"Crouching allows you to move silently.",
				"Floating Buoys on the ocean indicate a potential dive site, You may find treasure below",
				"Hit objects with your hammer to repair them, providing you have the necessary resources.",
				"Stone and Ore Nodes are most commonly found around cliffs, mountains and other rock formations.",
				"Switch between ammo types by holding the [R] key.",
				"The larger you expand your base the more it'll cost to upkeep",
				"If you wish to report any in-game issues try pressing F7"
			]
		},
		uk: {
			loading: "Завантаження", connecting: "З’єднання", negotiate: "Встановлення з’єднання", accepted: "З'єднання прийнято",
			workshop: "Завантаження Майстерні", level: "Завантаження рівня", ready: "Клієнт готовий", download: "Завантажити",
			players: "Гравці", map: "Мапа", mode: "Режим", wiped: "Очищено", max: "до %", day: "% д", hour: "% год", now: "< 1 год",
			tips: [
				"Не забудьте виготовити спальник! Ви можете вибрати на екрані смерті, на якому з них відродитися",
				"Будівництво бази поблизу монументів може привернути небажану увагу",
				"Ви можете плавити порожні бляшанки в Багатті для отримання металевих фрагментів",
				"Приготоване на вогнищі м'ясо відновлює більше здоров'я ніж сире",
				"Присідання дозволяє пересуватися безшумно.",
				"Плавучий буй в океані позначає потенційне місце для занурення, де можна знайти щось цінне",
				"Вдарте по об'єкту Киянкою, щоб відремонтувати його за наявності потрібних ресурсів у вас в інвентарі.",
				"Кам'яні та рудні брили найчастіше зустрічаються навколо скель, гір та інших скельових утворень",
				"Для зміни типу заряджених боєприпасів, затисніть клавішу [R]",
				"Чим більша Ваша база, тим більша вартість її утримання",
				"Якщо ви хочете повідомити про будь-які проблеми в грі, натисніть [F7]"
			]
		}
	};

	function el(id) { return document.getElementById(id); }
	function text(e, s) { if (e.textContent !== s) { e.textContent = s; } }
	function now() { return Math.floor(new Date().getTime() / 1000); }

	// ---- language: Ukrainian for "uk", English for everything else, as in the gamemode
	var lang = "en";
	function setLang(l) {
		l = C.language || l || "";
		lang = String(l).toLowerCase().substr(0, 2) === "uk" ? "uk" : "en";
		document.documentElement.lang = lang;
	}
	setLang(navigator.language);
	function t(k) { return L[lang][k]; }

	// ---- size
	function size() { document.documentElement.style.fontSize = Math.max(window.innerHeight, 480) / 1080 * 100 + "px"; }
	window.onresize = size;
	size();

	// ---- backgrounds, by the clock
	var pics = [], shown = -1, box = el("back");
	function addPic(url) {
		var im = new Image();
		im.onload = function () {
			var d = document.createElement("div");
			d.style.backgroundImage = "url('" + url + "')";
			box.appendChild(d);
			pics[im.at] = d;
			picture();
		};
		im.at = addPic.n = (addPic.n || 0);
		addPic.n += 1;
		im.src = url;
	}
	function picture() {
		var n = (C.backgrounds || []).length, i, want;
		if (!n) { return; }
		want = Math.floor(now() / PICTURE) % n;
		for (i = 0; i < n && !pics[want]; i++) { want = (want + 1) % n; }     // not here yet: the next one that is
		if (!pics[want] || want === shown) { return; }
		if (pics[shown]) { pics[shown].className = ""; }
		pics[want].className = "on";
		shown = want;
	}
	(function () { for (var i = 0; i < (C.backgrounds || []).length; i++) { addPic(C.backgrounds[i]); } }());

	// ---- header
	var game = { name: C.serverName || "", map: "", max: 0 };
	function cell(id, name, value) {
		var c = el(id);
		c.style.display = value ? "" : "none";
		text(c.getElementsByTagName("b")[0], name);
		text(c.getElementsByTagName("i")[0], value);
	}
	function wiped() {
		var m = /^(\d{4})-(\d\d?)-(\d\d?)(?:[ T](\d\d?):(\d\d))?/.exec(C.wiped || ""), h;
		if (!m) { return ""; }
		h = (new Date().getTime() - new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)).getTime()) / 3600000;
		if (h < 0) { return ""; }
		return h < 1 ? t("now") : h < 48 ? t("hour").replace("%", Math.floor(h)) : t("day").replace("%", Math.floor(h / 24));
	}
	function header() {
		text(el("name"), game.name);
		cell("c-players", t("players"), game.max ? t("max").replace("%", game.max) : "");
		cell("c-map", t("map"), (C.mapNames || {})[game.map] || game.map);
		cell("c-mode", t("mode"), C.mode || "");
		cell("c-wiped", t("wiped"), wiped());
	}

	// ---- tips
	var lastTip = -1;
	function tip() {
		var list = t("tips"), i = Math.floor(now() / TIP) % list.length, e = el("tiptext");
		if (i === lastTip) { return; }
		if (lastTip < 0) { text(e, list[i]); lastTip = i; return; }
		lastTip = i;
		e.style.opacity = 0;
		setTimeout(function () { text(e, t("tips")[lastTip]); e.style.opacity = 1; }, 300);
	}

	// ---- state: Rust's words for what Garry's Mod says; anything else as it is
	var total = 0, needed = 0, file = "", status = "";
	var WORDS = [
		[/retriev|server info|connect/i, "connecting"],
		[/sending client|negotiat|auth/i, "negotiate"],
		[/client info sent|accepted/i, "accepted"],
		[/workshop|subscri|addon|extract|mount/i, "workshop"],
		[/pars|lua|level|map|world|precach|resourc/i, "level"],
		[/ready|complete|spawn/i, "ready"]
	];
	function word(s) {
		for (var i = 0; i < WORDS.length; i++) { if (WORDS[i][0].test(s)) { return t(WORDS[i][1]); } }
		return s;
	}
	function state() {
		var s = status ? word(status) : t("connecting"), done = total - needed;
		if (file) { s = t("workshop"); }
		if (total > 0 && needed > 0) { s += " [" + Math.max(done, 0) + "/" + total + "]"; }
		if (file) { s += "  " + file; }
		text(el("state"), t("loading"));
		text(el("stateinfo"), s);
	}

	function all() { header(); lastTip = -1; tip(); state(); }
	all();
	setInterval(function () { picture(); tip(); }, 250);
	setInterval(header, 30000);

	// ---- music
	function music(volume) {
		if (!C.music || music.on) { return; }
		music.on = new Audio(C.music);
		music.on.loop = true;
		music.on.volume = Math.max(0, Math.min(1, volume));
		var p = music.on.play();
		if (p && p["catch"]) { p["catch"](function () { music.on = null; }); }     // a normal browser wants a click first
	}

	// ---- opened in a normal browser: the game does not call anything, so a run is played for show
	var real = false, demo;
	function called() {
		if (real) { return; }
		real = true;
		clearInterval(demo);
		total = needed = 0; file = status = "";
	}
	setTimeout(function () {
		if (real) { return; }
		var k = 0, steps = ["Retrieving server info...", "Sending client info...", "Client info sent!"];
		game.name = game.name || C.previewName || ""; game.map = game.map || "rust_island"; game.max = game.max || 100;
		total = needed = 0;
		header();
		demo = setInterval(function () {
			k = (k + 1) % 70;
			file = ""; total = 60; needed = k > 9 && k < 58 ? Math.max(60 - Math.floor((k - 9) * 1.25), 1) : 0;
			status = k < 9 ? steps[Math.floor(k / 3)] : k < 58 ? "workshop" : k < 66 ? "Starting Lua..." : "ready";
			state();
		}, 400);
	}, 3000);

	// ---- called by Garry's Mod
	window.GameDetails = function (servername, serverurl, mapname, maxplayers, steamid, gamemode, volume, language) {
		called();
		if (!C.serverName && servername) { game.name = String(servername); }
		game.map = String(mapname || "");
		game.max = parseInt(maxplayers, 10) || 0;
		setLang(language);
		all();
		music(volume === undefined ? 0.5 : parseFloat(volume) || 0);
	};
	window.SetFilesTotal = function (n) { called(); total = parseInt(n, 10) || 0; state(); };
	window.SetFilesNeeded = function (n) { called(); needed = parseInt(n, 10) || 0; if (!needed) { file = ""; } state(); };
	window.DownloadingFile = function (name) {
		called();
		file = String(name || "").replace(/^.*[\/\\]/, "").replace(/\.(bz2|gma|vpk)$/i, "");
		state();
	};
	window.SetStatusChanged = function (s) { called(); status = String(s || ""); file = ""; state(); };
}());
