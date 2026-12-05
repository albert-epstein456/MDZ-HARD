(function initC2ToolkitOverlay() {
// c2 helper
	let K = null;
	function detectAPI(c2) {
		if (K) return;
		var obf = ('S' in c2);
		K = {
			types:     obf ? 'S'  : 'types_by_index',
			insts:     obf ? 'q'  : 'instances',
			layout:    obf ? 'wa' : 'running_layout',
			layouts:   obf ? 'Fs' : 'layouts',
		};
	}

	function getRuntime() {
		var c2 = window.cr_getC2Runtime ? window.cr_getC2Runtime() : null;
		if (c2 && !K) detectAPI(c2);
		return c2;
	}

	function getTypeInsts(c2, typeName) {
		if (!c2 || !K || !c2[K.types]) return [];
		var types = c2[K.types];
		for (var i = 0; i < types.length; i++) {
			if (types[i].name === typeName) return types[i][K.insts] || [];
		}
		return [];
	}

	function getPlayerInstance(c2) {
		var fallback = function() {
			var arr = getTypeInsts(c2, "t181");
			return arr.length ? arr[0] : null;
		};
		if (window.MDZ && typeof window.MDZ.getPlayerInstance === 'function') {
			try {
				var inst = window.MDZ.getPlayerInstance();
				if (inst && inst.layer && inst.layer.layout && inst.layer.layout.name === 'Map') return inst;
			} catch(e) {}
		}
		return fallback();
	}

	function isOnLayout(c2, name) {
		return c2 && K && c2[K.layout] && c2[K.layouts] && c2[K.layouts][name] && c2[K.layout] === c2[K.layouts][name];
	}
	function isInGame(c2) {
		if (!isOnLayout(c2, "Map")) return false;
		var player = getPlayerInstance(c2);
		if (!player) return false;
		if (player.layer && player.layer.layout) return player.layer.layout === c2[K.layouts].Map;
		return true;
	}

	// main style
	const style = document.createElement("style");
	style.id = "modloader-styles";
	style.textContent = `
		/* MDZ glass theme (matches c2injt toolkit) */
		#modloader-container {
			position: fixed;
			inset: 0;
			pointer-events: none;
			z-index: 999999;
			font-family: sans-serif;
			user-select: none;
			transition: opacity 0.3s ease;
		}

		#modloader-container.ingame-hidden {
			opacity: 0;
			pointer-events: none !important;
		}

		/* --- Open mod button --- */
		#modloader-toggle-trigger {
			position: fixed;
			top: 20px;
			right: 80px;
			width: 156px;
			height: 36px;
			background: url('images/menu_btn_wood-sheet0.png');
			background-repeat: no-repeat;
			background-position: -1px -1px;
			image-rendering: pixelated;
			border: none;
			color: #f1f5f9;
			font-weight: 700;
			font-size: 11px;
			letter-spacing: 0.8px;
			pointer-events: auto;
			text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
			cursor: pointer;
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
			display: flex;
			align-items: center;
			justify-content: center;
			transition: transform 0.1s ease, opacity 0.2s ease;
			user-select: none
			-webkit-user-select: none;
			-webkit-tap-highlight-color: transparent;
		}
		#modloader-toggle-trigger:active,
		#modloader-toggle-trigger.pressed {
			background: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(images/menu_btn_wood-sheet0.png);
		}

		/* --- Main window (glass panel) --- */
		#modloader-window {
			position: fixed;
			top: 78px;
			right: 20px;
			width: 340px;
			max-width: calc(100vw - 32px);
			max-height: calc(100vh - 94px);
			max-height: calc(100dvh - 94px);
			background: rgba(20, 30, 40, 0.65);
			border: 1px solid rgba(255, 255, 255, 0.2);
			border-radius: 12px;
			box-shadow: 0 15px 35px rgba(0, 0, 0, 0.5), inset 0 0 10px rgba(255, 255, 255, 0.1);
			backdrop-filter: blur(20px);
			-webkit-backdrop-filter: blur(20px);
			color: #fff;
			display: flex;
			flex-direction: column;
			overflow: hidden;
			opacity: 0;
			transform: translateY(-8px) scale(0.97);
			pointer-events: none;
			transition: opacity 0.2s ease, transform 0.2s ease;
		}
		#modloader-window:not(.open),
		#modloader-window:not(.open) * {
			pointer-events: none !important;
		}
		#modloader-window.open {
			opacity: 1;
			transform: translateY(0) scale(1);
			pointer-events: auto;
		}

		.modloader-window-header {
			flex-shrink: 0;
			position: relative;
			display: flex;
			align-items: center;
			justify-content: flex-end;
			padding: 10px 14px;
			background: rgba(0, 255, 255, 0.15);
			border-bottom: 1px solid rgba(255, 255, 255, 0.15);
			border-radius: 12px 12px 0 0;
			pointer-events: auto;
		}

		.modloader-window-title {
			position: absolute;
			left: 50%;
			transform: translateX(-50%);
			font-size: 13px;
			font-weight: 700;
			letter-spacing: 1px;
			color: #0ff;
			text-shadow: 1px 1px 2px #000;
			white-space: nowrap;
		}

		.modloader-window-close {
			background: transparent;
			border: none;
			color: #f77;
			font-size: 16px;
			cursor: pointer;
			padding: 2px 6px;
			border-radius: 4px;
			line-height: 1;
		}
		.modloader-window-close:hover {
			background: rgba(255, 255, 255, 0.1);
			color: #fff;
		}

		.modloader-window-body {
			padding: 14px;
			display: flex;
			flex-direction: column;
			gap: 12px;
			font-size: 12px;
			min-height: 0;
			overflow-y: auto;
		}
		.modloader-window-card {
			background: rgba(0, 0, 0, 0.25);
			border: 1px solid rgba(255, 255, 255, 0.12);
			border-radius: 8px;
			padding: 10px;
			display: flex;
			flex-direction: column;
			gap: 6px;
		}
		.modloader-window-row {
			display: flex;
			justify-content: space-between;
			align-items: center;
		}
		.modloader-window-label { color: #ccc; }
		.modloader-window-val {
			font-weight: 600;
			color: #fff;
		}

		/* --- Glass buttons --- */
		.modloader-window-btn-add,
		.modloader-window-btn-save,
		.modloader-window-btn-reset,
		.modloader-window-btn-cancel {
			padding: 9px 12px;
			border-radius: 6px;
			font-weight: 700;
			font-size: 11px;
			letter-spacing: 0.5px;
			cursor: pointer;
			text-shadow: 1px 1px 2px #000;
			transition: background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.1s ease;
		}
		.modloader-window-btn-add,
		.modloader-window-btn-save,
		.modloader-window-btn-reset {
			flex-shrink: 0;
			width: 100%;
		}
		.modloader-window-btn-add:active,
		.modloader-window-btn-save:active,
		.modloader-window-btn-reset:active,
		.modloader-window-btn-cancel:active { transform: scale(0.98); }

		.modloader-window-btn-add {
			border: 1px solid rgba(0, 255, 255, 0.35);
			background: rgba(0, 255, 255, 0.15);
			color: #0ff;
		}
		.modloader-window-btn-add:hover {
			background: rgba(0, 255, 255, 0.3);
			border-color: #0ff;
			box-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
		}

		.modloader-window-btn-save {
			border: 1px solid rgba(0, 255, 0, 0.35);
			background: rgba(0, 255, 0, 0.12);
			color: #0f0;
		}
		.modloader-window-btn-save:hover {
			background: rgba(0, 255, 0, 0.25);
			border-color: #0f0;
			box-shadow: 0 0 10px rgba(0, 255, 0, 0.3);
		}
		.modloader-window-btn-save:disabled {
			opacity: 0.4;
			cursor: not-allowed;
		}
		.modloader-window-btn-save:disabled:hover {
			background: rgba(0, 255, 0, 0.12);
			border-color: rgba(0, 255, 0, 0.35);
			box-shadow: none;
		}
		.modloader-window-btn-save:disabled:active { transform: none; }

		.modloader-window-btn-reset {
			border: 1px solid rgba(255, 85, 85, 0.4);
			background: rgba(255, 85, 85, 0.12);
			color: #f55;
		}
		.modloader-window-btn-reset:hover {
			background: rgba(255, 85, 85, 0.25);
			border-color: #f55;
			box-shadow: 0 0 10px rgba(255, 85, 85, 0.3);
		}
		.modloader-window-btn-reset:disabled {
			opacity: 0.4;
			cursor: not-allowed;
		}
		.modloader-window-btn-reset:disabled:hover {
			background: rgba(255, 85, 85, 0.12);
			border-color: rgba(255, 85, 85, 0.4);
			box-shadow: none;
		}
		.modloader-window-btn-reset:disabled:active { transform: none; }

		.modloader-window-btn-cancel {
			border: 1px solid rgba(255, 255, 255, 0.25);
			background: rgba(255, 255, 255, 0.1);
			color: #fff;
		}
		.modloader-window-btn-cancel:hover {
			background: rgba(255, 255, 255, 0.2);
			border-color: rgba(255, 255, 255, 0.5);
		}

		/* --- Mod list --- */
		#modloader-window-status-card {
			flex: 1 1 auto;
			height: 200px;
			min-height: 80px;
			max-height: 200px;
			box-sizing: border-box;
			overflow-y: auto;
			overflow-x: hidden;
			scrollbar-width: thin;
			scrollbar-color: rgba(0, 255, 255, 0.3) rgba(0, 0, 0, 0.1);
		}
		#modloader-window ::-webkit-scrollbar { width: 6px; }
		#modloader-window ::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.1); }
		#modloader-window ::-webkit-scrollbar-thumb {
			background: rgba(0, 255, 255, 0.3);
			border-radius: 3px;
		}
		#modloader-window ::-webkit-scrollbar-thumb:hover { background: rgba(0, 255, 255, 0.5); }
		#modloader-window-status-card:empty::before {
			content: "No mods added";
			margin: auto;
			color: #789;
			font-size: 11px;
		}

		.modloader-mod-box {
			flex-shrink: 0;
			display: flex;
			align-items: center;
			gap: 8px;
			padding: 8px;
			background: rgba(0, 0, 0, 0.3);
			border: 1px solid rgba(255, 255, 255, 0.12);
			border-radius: 6px;
			transition: border-color 0.2s ease, background 0.2s ease;
		}
		.modloader-mod-box:hover {
			border-color: rgba(0, 255, 255, 0.35);
			background: rgba(0, 255, 255, 0.06);
		}
		.modloader-mod-check {
			flex-shrink: 0;
			width: 16px;
			height: 16px;
			margin: 0;
			accent-color: #0ff;
			cursor: pointer;
		}

		.modloader-mod-text { flex: 1; min-width: 0; }
		.modloader-mod-box.disabled { opacity: 0.45; }
		.modloader-mod-name {
			font-weight: 700;
			color: #fff;
			font-size: 12px;
			text-shadow: 1px 1px 2px #000;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		.modloader-mod-desc {
			color: #ccc;
			font-size: 11px;
			margin-top: 2px;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
		.modloader-mod-actions {
			flex-shrink: 0;
			display: flex;
			gap: 4px;
		}

		.modloader-mod-edit,
		.modloader-mod-remove {
			padding: 6px 9px;
			border-radius: 4px;
			font-weight: 700;
			font-size: 11px;
			line-height: 1;
			cursor: pointer;
			transition: background 0.2s ease, box-shadow 0.2s ease, transform 0.1s ease;
		}
		.modloader-mod-edit {
			border: 1px solid rgba(0, 255, 255, 0.35);
			background: rgba(0, 255, 255, 0.15);
			color: #0ff;
		}
		.modloader-mod-edit:hover {
			background: rgba(0, 255, 255, 0.3);
			box-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
		}
		.modloader-mod-remove {
			border: 1px solid rgba(255, 85, 85, 0.4);
			background: rgba(255, 85, 85, 0.12);
			color: #f55;
		}
		.modloader-mod-remove:hover {
			background: rgba(255, 85, 85, 0.25);
			box-shadow: 0 0 8px rgba(255, 85, 85, 0.3);
		}
		.modloader-mod-edit:active,
		.modloader-mod-remove:active { transform: scale(0.96); }

		/* --- Script add/edit window --- */
		#modloader-window.adding .modloader-window-body { display: none; }
		.modloader-add-body {
			padding: 14px;
			display: none;
			flex-direction: column;
			gap: 6px;
			font-size: 12px;
			min-height: 0;
			overflow-y: auto;
		}
		#modloader-window.adding .modloader-add-body { display: flex; }
		.modloader-add-label {
			color: #ccc;
			font-weight: 700;
			font-size: 9px;
			letter-spacing: 0.5px;
			text-transform: uppercase;
			text-shadow: 1px 1px 1px #000;
			margin-top: 4px;
		}
		.modloader-add-field {
			width: 100%;
			box-sizing: border-box;
			padding: 7px 9px;
			border-radius: 4px;
			border: 1px solid rgba(255, 255, 255, 0.2);
			background: rgba(0, 0, 0, 0.4);
			color: #0ff;
			font-size: 12px;
			font-weight: 700;
			font-family: inherit;
			outline: none;
			user-select: text;
			transition: border-color 0.2s ease, background 0.2s ease;
		}
		.modloader-add-field:focus {
			border-color: #0ff;
			background: rgba(0, 0, 0, 0.6);
		}
		.modloader-add-field.invalid { border-color: #f55; }
		textarea.modloader-add-field {
			height: 110px;
			min-height: 60px;
			resize: vertical;
			font-family: monospace;
			font-weight: 400;
		}
		.modloader-add-file {
			width: 100%;
			box-sizing: border-box;
			padding: 6px;
			border-radius: 4px;
			border: 1px solid rgba(255, 255, 255, 0.2);
			background: rgba(0, 0, 0, 0.4);
			color: #ccc;
			font-size: 11px;
			cursor: pointer;
		}
		.modloader-add-file::file-selector-button {
			margin-right: 10px;
			padding: 5px 10px;
			border-radius: 6px;
			border: 1px solid rgba(255, 255, 255, 0.25);
			background: rgba(255, 255, 255, 0.1);
			color: #fff;
			font-weight: 700;
			cursor: pointer;
			transition: 0.2s;
		}
		.modloader-add-file::file-selector-button:hover {
			background: rgba(0, 255, 255, 0.3);
			border-color: #0ff;
		}
		.modloader-add-file.invalid { border-color: #f55; }
		.modloader-add-info {
			font-size: 11px;
			color: #ccc;
			line-height: 1.5;
			word-break: break-all;
		}
		.modloader-add-info b { color: #0ff; font-weight: 600; }
		.modloader-mod-script {
			margin-top: 2px;
			color: #789;
			font-size: 10px;
			font-family: monospace;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		#modloader-add-confirm { margin-top: 8px; }

		/* --- Restart warning --- */
		#modloader-warn-overlay {
			position: fixed;
			inset: 0;
			display: flex;
			align-items: center;
			justify-content: center;
			background: rgba(0, 0, 0, 0.55);
			backdrop-filter: blur(3px);
			-webkit-backdrop-filter: blur(3px);
			opacity: 0;
			pointer-events: none;
			transition: opacity 0.2s ease;
		}
		#modloader-warn-overlay:not(.open),
		#modloader-warn-overlay:not(.open) * {
			pointer-events: none !important;
		}
		#modloader-warn-overlay.open {
			opacity: 1;
			pointer-events: auto;
		}
		.modloader-warn-box {
			width: 320px;
			max-width: calc(100vw - 32px);
			box-sizing: border-box;
			padding: 18px 16px 16px;
			display: flex;
			flex-direction: column;
			gap: 14px;
			font-size: 12px;
			background: rgba(20, 30, 40, 0.75);
			backdrop-filter: blur(20px);
			-webkit-backdrop-filter: blur(20px);
			border: 1px solid rgba(255, 255, 255, 0.2);
			border-radius: 12px;
			box-shadow: 0 15px 35px rgba(0, 0, 0, 0.5), inset 0 0 10px rgba(255, 255, 255, 0.1);
			color: #fff;
			transform: scale(0.96);
			transition: transform 0.2s ease;
		}
		#modloader-warn-overlay.open .modloader-warn-box { transform: scale(1); }
		.modloader-warn-title {
			text-align: center;
			font-size: 13px;
			font-weight: 700;
			letter-spacing: 1px;
			color: #fc0;
			text-shadow: 0 0 5px rgba(255, 204, 0, 0.5);
		}
		.modloader-warn-text {
			text-align: center;
			color: #fff;
			line-height: 1.5;
		}
		.modloader-warn-sub {
			text-align: center;
			color: #ccc;
			font-size: 11px;
			line-height: 1.5;
		}
		.modloader-warn-actions { display: flex; gap: 8px; }
		.modloader-warn-actions button { flex: 1; width: auto; }

		/* --- For small/mobile viewports --- */
		@media (max-width: 480px), (max-height: 540px) {
			#modloader-window {
				top: 56px;
				right: 12px;
				width: calc(100vw - 24px);
				height: calc(100vh - 90px);
				height: calc(100dvh - 90px);
				max-width: calc(100vw - 24px);
				max-height: calc(100vh - 90px);
				max-height: calc(100dvh - 68px);
			}
			.modloader-window-body,
			.modloader-add-body {
				padding: 10px;
				gap: 8px;
			}
			#modloader-window-status-card {
				height: calc(100vh - 90px);
				height: calc(100dvh - 90px);
				max-height: calc(100vh - 90px);
				max-height: calc(100dvh - 90px);
			}
		}
	`;
	document.head.appendChild(style);

	// 4. Build DOM Structure
	const container = document.createElement("div");
	container.id = "modloader-container";

	const toggleBtn = document.createElement("button");
	toggleBtn.id = "modloader-toggle-trigger";
	toggleBtn.textContent = "MDZ MOD LOADER";

	const win = document.createElement("div");
	win.id = "modloader-window";
	win.innerHTML = `
		<div class="modloader-window-header">
			<span class="modloader-window-title" id="modloader-window-title">≡ MDZ MOD LOADER ≡</span>
			<button class="modloader-window-close" id="modloader-window-close-btn" title="Close Window">✕</button>
		</div>
		<div class="modloader-window-body">
			<button class="modloader-window-btn-add" id="modloader-window-btn-add-idk">ADD MOD</button>
			<div class="modloader-window-card" id="modloader-window-status-card"></div>
			<button class="modloader-window-btn-save" id="modloader-window-btn-restart" disabled>APPLY &amp; RESTART</button>
			<button class="modloader-window-btn-reset" id="modloader-window-btn-reset" disabled>RESET &amp; RESTART</button>
		</div>
		<div class="modloader-add-body">
			<div class="modloader-add-label">Name</div>
			<input type="text" class="modloader-add-field" id="modloader-add-name" autocomplete="off" spellcheck="false">
			<div class="modloader-add-label">Desc</div>
			<input type="text" class="modloader-add-field" id="modloader-add-desc" autocomplete="off" spellcheck="false">
			<div class="modloader-add-label">Script content :</div>
			<textarea class="modloader-add-field" id="modloader-add-content" spellcheck="false"></textarea>
			<div class="modloader-add-label">Script file :</div>
			<input type="file" class="modloader-add-file" id="modloader-add-file" accept=".js,text/plain">
			<div class="modloader-add-info" id="modloader-add-info"></div>
			<button class="modloader-window-btn-save" id="modloader-add-confirm">ADD</button>
		</div>
	`;

	container.appendChild(toggleBtn);
	container.appendChild(win);

	const warnOverlay = document.createElement("div");
	warnOverlay.id = "modloader-warn-overlay";
	warnOverlay.innerHTML = `
	<div class="modloader-warn-box">
		<div class="modloader-warn-title">WARNING</div>
		<div class="modloader-warn-text" id="modloader-warn-text"></div>
		<div class="modloader-warn-sub" id="modloader-warn-sub"></div>
		<div class="modloader-warn-actions">
			<button class="modloader-window-btn-cancel" id="modloader-warn-cancel">CANCEL</button>
			<button class="modloader-window-btn-add" id="modloader-warn-restart">RESTART</button>
		</div>
	</div>
	`;
	container.appendChild(warnOverlay);
	document.body.appendChild(container);

	// 5. State Management & Auto-Suspension on Window Open
	let isWindowOpen = false;

	function toggleWindow(forceState) {
		isWindowOpen = typeof forceState === "boolean" ? forceState : !isWindowOpen;
		const rt = getRuntime();

		if (isWindowOpen) {
			win.classList.add("open");
			if (rt) rt.timescale = 0; // Suspend game ticks
		} else {
			win.classList.remove("open");
			closeAddWindow();
			if (rt) rt.timescale = 1; // Resume game ticks
		}
	}

	// Intercept inputs outside toolkit when open, letting toolkit elements and buttons function freely
	['pointerdown', 'pointermove', 'pointerup', 'click'].forEach(eventType => {
		window.addEventListener(eventType, (e) => {
			if (isWindowOpen && !e.target.closest("#modloader-container")) {
				e.preventDefault();
				e.stopPropagation();
			}
		}, true);
	});

	// Ingame Auto-Hide Loop
	setInterval(() => {
		const rt = getRuntime();
		if (!rt) return;
		if (isInGame(rt)) {
			container.classList.add("ingame-hidden");
			if (isWindowOpen) toggleWindow(false);
		} else { container.classList.remove("ingame-hidden"); }
	}, 400);


	const STORAGE_KEY = "mdz_modloader_mods";

	const addModBtn   = win.querySelector("#modloader-window-btn-add-idk");
	const modCard     = win.querySelector("#modloader-window-status-card");
	const winTitle    = win.querySelector("#modloader-window-title");
	const closeBtn    = win.querySelector("#modloader-window-close-btn");
	const MAIN_TITLE  = "≡ MDZ MOD LOADER ≡";
	const nameInput   = win.querySelector("#modloader-add-name");
	const descInput   = win.querySelector("#modloader-add-desc");
	const contentArea = win.querySelector("#modloader-add-content");
	const fileInput   = win.querySelector("#modloader-add-file");
	const infoEl      = win.querySelector("#modloader-add-info");
	const confirmBtn  = win.querySelector("#modloader-add-confirm");

	const mods = [];            // { id, name, desc, fileName, enabled }  (script text lives in IndexedDB, keyed by id)
	const boxes = new Map();    // mod.id -> its box element in the card
	let modCounter = 0;
	let editingMod = null;      // the mod being edited, or null when adding
	let editOriginalText = null; // script text when the edit form opened (null until it has loaded)

	// The script picked in the form (its text goes into the Script content box)
	let pendingFileName = "";
	let nameTouched = false;    // true once the user typed their own Name

	const restartBtn     = win.querySelector("#modloader-window-btn-restart");

	// APPLY & RESTART only makes sense once something changed (a mod was added, edited,
	// removed or ticked/unticked). It starts disabled and is re-enabled by setRestartPending(true).
	// The flag lives in memory only, so after the page reloads the button is disabled again.
	let restartPending = false;
	function setRestartPending(pending) {
		restartPending = pending;
		restartBtn.disabled = !pending;
		restartBtn.title = pending ? "Restart the game to apply your changes" : "Nothing to apply yet";
	}
	setRestartPending(false);
	const resetBtn       = win.querySelector("#modloader-window-btn-reset");

	// RESET & RESTART deletes every mod, so it is only available while the list has at least one
	function updateResetState() {
		const hasMods = mods.length > 0;
		resetBtn.disabled = !hasMods;
		resetBtn.title = hasMods ? "Delete all mods and restart" : "No mods to reset";
	}
	const warnText       = warnOverlay.querySelector("#modloader-warn-text");
	const warnSub        = warnOverlay.querySelector("#modloader-warn-sub");
	const warnCancelBtn  = warnOverlay.querySelector("#modloader-warn-cancel");
	const warnRestartBtn = warnOverlay.querySelector("#modloader-warn-restart");
	let warnMode = "restart";

	function baseName(fileName) { return String(fileName || "").replace(/\.[^.]+$/, ""); }

	function setText(el, label, value) {
		const b = document.createElement("b");
		b.textContent = label + ": ";
		el.appendChild(b);
		el.appendChild(document.createTextNode(value));
	}

	function renderInfo() {
		infoEl.textContent = "";
		if (!pendingFileName) { 
			infoEl.textContent = "No script chosen"; 
			return; 
		}
		const l1 = document.createElement("div");
		setText(l1, "Script", pendingFileName);
		infoEl.appendChild(l1);
	}

	// ---- IndexedDB: the script text lives here (localStorage only keeps the small mod list) ----
	// database "mdz_modloader" > object store "scripts" > records { id, content }, id = mod id
	const IDB_NAME  = "mdz_modloader";
	const IDB_STORE = "scripts";
	let dbPromise = null;

	function getDb() {
		if (dbPromise) return dbPromise;
		dbPromise = new Promise(function (resolve, reject) {
			if (typeof indexedDB === "undefined") { 
				reject(new Error("IndexedDB is not available")); 
				return; 
			}
			const req = indexedDB.open(IDB_NAME, 1);
			req.onupgradeneeded = function () {
				if (!req.result.objectStoreNames.contains(IDB_STORE)) { req.result.createObjectStore(IDB_STORE, { keyPath: "id" }); }
			};
			req.onsuccess = function () {
				const db = req.result;
				db.onversionchange = function () { 
					db.close(); 
					dbPromise = null; 
				};
				resolve(db);
			};
			req.onerror   = function () { reject(req.error || new Error("could not open IndexedDB")); };
			req.onblocked = function () { reject(new Error("opening IndexedDB was blocked")); };
		});
		dbPromise.catch(function () { dbPromise = null; });   // allow a retry next time
		return dbPromise;
	}

	// Runs fn(store) in one transaction and resolves with the request's result once it commits
	function idbRun(mode, fn) {
		return getDb().then(function (db) {
		return new Promise(function (resolve, reject) {
			let tx, req;
			try {
				tx = db.transaction(IDB_STORE, mode);
				req = fn(tx.objectStore(IDB_STORE)); 
			} catch (e) { reject(e); return; }
			tx.oncomplete = function () { resolve(req ? req.result : undefined); };
			tx.onerror    = function () { reject(tx.error); };
			tx.onabort    = function () { reject(tx.error || new Error("IndexedDB transaction aborted")); };
			});
		});
	}

	function saveScript(id, content) { 
		return idbRun("readwrite", function (st) { 
			return st.put({ id: id, content: content }); 
		}); 
	}
	function loadScript(id) {
		return idbRun("readonly", function (st) { 
			return st.get(id); 
		}).then(function (r) { 
			return r && typeof r.content === "string" ? r.content : ""; 
		});
	}
	function deleteScript(id) { 
		return idbRun("readwrite", function (st) { 
			return st.delete(id); 
		}); 
	}
	function clearScripts()   { 
		return idbRun("readwrite", function (st) { 
			return st.clear(); 
		}); 
	}

	// ---- localStorage ----
	function saveMods() {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(mods.map(function (m) {
				return { id: m.id, name: m.name, desc: m.desc, fileName: m.fileName, enabled: m.enabled };
		})));
		} catch (e) {
			console.warn("Could not save mods to localStorage:", e);
		}
	}

	// true when the stored list still carries script text from an older version
	let legacyContent = false;

	function loadMods() {
		let raw = null;
		try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { return []; }
		if (!raw) return [];
		try {
			const list = JSON.parse(raw);
			if (!Array.isArray(list)) return [];
			return list.filter(function (m) { return m && typeof m.name === "string"; }).map(function (m) {
				if (Object.prototype.hasOwnProperty.call(m, "content")) legacyContent = true;
				return {
					_legacy: typeof m.content === "string" ? m.content : "",   // moved to IndexedDB at startup
					id: Number(m.id) || 0,
					name: m.name,
					desc: typeof m.desc === "string" ? m.desc : "",
					fileName: typeof m.fileName === "string" ? m.fileName : "",
					enabled: m.enabled !== false
				};
			});
		} catch (e) {
			console.warn("Stored mods are unreadable, ignoring them:", e);
			return [];
		}
	}

	// add script box
	function buildBox(mod) {
		const box = document.createElement("div");
		box.className = "modloader-mod-box" + (mod.enabled ? "" : " disabled");
		box.dataset.modId = String(mod.id);

		const check = document.createElement("input");
		check.type = "checkbox";
		check.className = "modloader-mod-check";
		check.checked = mod.enabled;
		check.title = "Enable / disable this mod";
		check.addEventListener("change", function () {
			mod.enabled = check.checked;
			box.classList.toggle("disabled", !mod.enabled);
			saveMods();
			setRestartPending(true);
		});

		const text = document.createElement("div");
		text.className = "modloader-mod-text";
		const nameEl = document.createElement("div");
		nameEl.className = "modloader-mod-name";
		nameEl.textContent = mod.name;
		nameEl.title = mod.name;
		text.appendChild(nameEl);
		if (mod.desc) {
			const descEl = document.createElement("div");
			descEl.className = "modloader-mod-desc";
			descEl.textContent = mod.desc;
			descEl.title = mod.desc;
			text.appendChild(descEl);
		}
		if (mod.fileName) {
			const scriptEl = document.createElement("div");
			scriptEl.className = "modloader-mod-script";
			scriptEl.title = "Script: " + mod.fileName;
			text.appendChild(scriptEl);
		}

		const editBtn = document.createElement("button");
		editBtn.type = "button";
		editBtn.className = "modloader-mod-edit";
		editBtn.title = "Edit this mod";
		editBtn.textContent = "EDIT";
		editBtn.addEventListener("click", function () { openEditWindow(mod); });

		const removeBtn = document.createElement("button");
		removeBtn.type = "button";
		removeBtn.className = "modloader-mod-remove";
		removeBtn.title = "Remove this mod";
		removeBtn.textContent = "✕";
		removeBtn.addEventListener("click", function () {
			const i = mods.indexOf(mod);
			if (i !== -1) mods.splice(i, 1);
			updateResetState();
			boxes.delete(mod.id);
			box.remove();
			if (editingMod === mod) { closeAddWindow(); }
			saveMods();
			setRestartPending(true);
			deleteScript(mod.id).catch(function (e) { console.warn("Could not delete the stored script:", e); });
		});

		const actions = document.createElement("div");
		actions.className = "modloader-mod-actions";
		actions.appendChild(editBtn);
		actions.appendChild(removeBtn);

		box.appendChild(check);
		box.appendChild(text);
		box.appendChild(actions);
		return box;
	}

	// ---- form ----
	// Typing in the form must not reach the game's key handlers (they listen on document) to prevent binding the hotkeys in option menu 
	[nameInput, descInput, contentArea].forEach(function (el) {
		["keydown", "keyup", "keypress"].forEach(function (type) {
		el.addEventListener(type, function (e) { e.stopPropagation(); });
		});
		el.addEventListener("input", function () { el.classList.remove("invalid"); });
	});
	// Once the user types their own Name, choosing another file won't overwrite it
	nameInput.addEventListener("input", function () { nameTouched = true; });

	function resetAddForm() {
		editingMod = null;
		editOriginalText = null;
		pendingFileName = "";
		pendingDir = "";
		nameTouched = false;
		nameInput.value = "";
		descInput.value = "";
		contentArea.value = "";
		contentArea.disabled = false;
		contentArea.placeholder = "";
		fileInput.value = "";
		[nameInput, contentArea, fileInput].forEach(function (el) { el.classList.remove("invalid"); });
		confirmBtn.textContent = "Add";
		renderInfo();
	}

	// the add/edit form (the header ✕ goes back to the list).
	function showAddView(title, confirmText) {
		win.classList.add("adding");
		winTitle.textContent = title;
		closeBtn.title = "Back";
		confirmBtn.textContent = confirmText;
		nameInput.focus();
	}
	function showListView() {
		win.classList.remove("adding");
		winTitle.textContent = MAIN_TITLE;
		closeBtn.title = "Close Window";
	}
	function openAddWindow() {
		resetAddForm();
		showAddView("ADD MOD", "ADD");
	}

	function openEditWindow(mod) {
		resetAddForm();
		editingMod = mod;
		pendingFileName = mod.fileName || "";
		nameTouched = true;
		nameInput.value = mod.name;
		descInput.value = mod.desc;
		// the script text comes back from IndexedDB; the box is locked until it has loaded
		contentArea.disabled = true;
		contentArea.placeholder = "Loading script...";
		renderInfo();
		showAddView("EDIT MOD", "SAVE");
		loadScript(mod.id).then(function (text) {							
			if (editingMod === mod) { contentArea.value = text; editOriginalText = text; }
		}).catch(function (e) {
			console.warn("Could not read the script from IndexedDB:", e);
		}).then(function () {
			if (editingMod === mod) { contentArea.disabled = false; contentArea.placeholder = ""; }
		});
	}

	function closeAddWindow() {
		resetAddForm();
		showListView();
		hideWarning();
	}

	// "Script file": choosing a file loads its text into "Script content" and shows its name and dir.
	// The script name becomes the default Name.
	fileInput.addEventListener("change", function () {
		const file = fileInput.files && fileInput.files[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = function () {
			contentArea.value = String(reader.result || "");
			contentArea.classList.remove("invalid");
			pendingFileName = file.name;
			fileInput.classList.remove("invalid");
			if (!nameTouched) {
				nameInput.value = baseName(file.name);
				nameInput.classList.remove("invalid");
			}
			renderInfo();
		};
		reader.readAsText(file);
	});

	function submitMod() {
		if (confirmBtn.disabled) return;
		const name = nameInput.value.trim();
		const desc = descInput.value.trim();
		const content = contentArea.value;

		let ok = true;
		if (!name) { nameInput.classList.add("invalid"); ok = false; }
		if (!content.trim()) { contentArea.classList.add("invalid"); ok = false; }
		if (!ok) return;

		const target = editingMod;                       // null when adding
		const id = target ? target.id : modCounter + 1;
		const fileName = pendingFileName;

		// The script text goes to IndexedDB first; the list entry is only added once that worked
		confirmBtn.disabled = true;
		saveScript(id, content).then(function () {
			let changed = true;                            // a new mod is always a change
			if (target) {
				if (mods.indexOf(target) === -1) { deleteScript(id).catch(function () {}); return; }  // removed meanwhile
				changed = target.name !== name || target.desc !== desc || target.fileName !== fileName ||
				editOriginalText === null || editOriginalText !== content;
				target.name = name;
				target.desc = desc;
				target.fileName = fileName;
				const oldBox = boxes.get(id);
				const newBox = buildBox(target);
				if (oldBox) oldBox.replaceWith(newBox); else modCard.appendChild(newBox);
				boxes.set(id, newBox);
			} else {
				modCounter = id;
				const mod = { id: id, name: name, desc: desc, fileName: fileName, enabled: true };
				mods.push(mod);
				updateResetState();
				const box = buildBox(mod);
				boxes.set(id, box);
				modCard.appendChild(box);
				modCard.scrollTop = modCard.scrollHeight;
			}
			saveMods();
			if (changed) setRestartPending(true);
			closeAddWindow();
		}).catch(function (e) {
			console.warn("Could not save the script to IndexedDB:", e);
			infoEl.textContent = "Could not save the script (IndexedDB unavailable or full).";
		}).then(function () {
			confirmBtn.disabled = false;
		});
	}


	function showWarning(mode) {
		warnMode = mode;
		const n = mods.length;
		const noun = n === 1 ? " mod" : " mods";
		if (mode === "reset") {
			warnText.innerHTML = "All mods will be deleted and the game will restart.<br>This cannot be undone.";
			warnSub.textContent = n + noun + " will be removed.";
			warnRestartBtn.textContent = "RESET";
			warnRestartBtn.className = "modloader-window-btn-reset";
		} else {
			const enabled = mods.filter(function (m) { return m.enabled; }).length;
			warnText.innerHTML = "The game will restart to apply your mods.<br>Any unsaved game progress will be lost.";
			warnSub.textContent = n + noun + " will be saved (" + enabled + " enabled).";
			warnRestartBtn.textContent = "RESTART";
			warnRestartBtn.className = "modloader-window-btn-save";
		}
		warnOverlay.classList.add("open");
		warnCancelBtn.focus();
	}

	function hideWarning() {
		warnOverlay.classList.remove("open");
	}

	function restartGame() {
		saveMods();
		location.reload();
	}

	// Delete every mod (list, memory and localStorage), then reload
	function resetGame() {
		mods.length = 0;
		boxes.clear();
		modCard.textContent = "";
		try { localStorage.removeItem(STORAGE_KEY); } catch (e) {
			console.warn("Could not clear localStorage:", e);
		}
		// Wait for the stored scripts to be wiped so the reload can't cut it off (but never hang)
		Promise.race([
			clearScripts().catch(function (e) { console.warn("Could not clear stored scripts:", e); }),
			new Promise(function (resolve) { setTimeout(resolve, 1500); })
		]).then(function () { location.reload(); });
	}

	restartBtn.addEventListener("click", function () {
		if (!restartPending) return;
		showWarning("restart");
	});
	resetBtn.addEventListener("click", function () {
		if (!mods.length) return;
		showWarning("reset");
	});
	warnCancelBtn.addEventListener("click", hideWarning);
	warnRestartBtn.addEventListener("click", function () {
		if (warnMode === "reset") resetGame(); else restartGame();
	});
	// clicking the dimmed area outside the box counts as Cancel
	warnOverlay.addEventListener("click", function (e) {
		if (e.target === warnOverlay) hideWarning();
	});

	modCard.addEventListener("wheel", function (e) { e.stopPropagation(); }, { passive: true });
	addModBtn.addEventListener("click", openAddWindow);
	confirmBtn.addEventListener("click", submitMod);
	renderInfo();

	// Restore what was saved last time
	const migrating = [];
	loadMods().forEach(function (mod) {
		if (!mod.id || boxes.has(mod.id)) mod.id = ++modCounter;
		modCounter = Math.max(modCounter, mod.id);
		if (mod._legacy) migrating.push(saveScript(mod.id, mod._legacy));
		delete mod._legacy;
		mods.push(mod);
		const box = buildBox(mod);
		boxes.set(mod.id, box);
		modCard.appendChild(box);
	});
	updateResetState();
	// Older saves kept the script text inside localStorage (that is what filled it up).
	// Copy it to IndexedDB, and only then rewrite the list without it. If the copy fails
	// nothing is stripped, so no script text is lost.
	if (legacyContent) {
		Promise.all(migrating).then(saveMods).catch(function (e) {
			console.warn("Could not move the script text to IndexedDB, leaving the old save as it is:", e);
		});
	}

	// 7. Event Listeners
	toggleBtn.addEventListener("click", () => {
		toggleWindow();
	});
	closeBtn.addEventListener("click", () => {
		if (win.classList.contains("adding")) closeAddWindow();   // form -> back to the list
		else toggleWindow(false);                                  // list -> close the window
	});
})()