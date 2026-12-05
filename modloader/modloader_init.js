// modloader initiator

window.addEventListener('load', async function () {
	if (typeof window.__mdzM === "function" && Number(window.__mdzM()) === 0) {
		const warnText = {
			"VI": "Đã bật Multiplayer. Bạn không thể chơi MP nếu đã cài modloader vì anticheat sẽ gõ bạn.",
			"EN": "Multiplayer is enabled. You can not play MP with modloader installed because anticheat will ban you.",
			"RU": "мультиплеер режим включен. Вы не сможете играть в мультиплеер режиме с установленным модлоадером, так как античит заблокирует вас.",
			"DE": "Der Multiplayer-Modus ist aktiviert. Du kannst nicht im Multiplayer spielen, wenn ein modloader installiert ist, da dich das Anti-Cheat-System sonst sperren wird.",
			"ES": "El modo multijugador está habilitado. No puedes jugar en modo multijugador con un modloader instalado, ya que el sistema antitrampas te baneará.",
			"FR": "Le mode multijoueur est activé. Vous ne pouvez pas jouer en multijoueur si un modloader est installé, car le système anti-triche vous bannira.",
			"IT": "La modalità multigiocatore è attiva. Non è possibile giocare in modalità multigiocatore con il modloader installato, poiché il sistema anti-cheat ti applicherà un ban.",
			"CZ": "Režim pro více hráčů je povolen. S nainstalovaným modloaderem však hrát v režimu pro více hráčů nemůžete, protože vás systém proti podvádění (anti-cheat) zablokuje.",
			"PT": "O modo multijogador está ativado. Não podes jogar em modo multijogador com o modloader instalado, pois o sistema anti-batota irá banir-te.",
			"ZH": "多人模式已启用。若安装了模组加载器 modloader，则无法进行多人游戏，因为反作弊系统会导致你被封禁。",
			"ID": "Mode multipemain diaktifkan. Anda tidak dapat bermain dalam mode multipemain jika *modloader* terpasang, karena sistem anti-curang (*anti-cheat*) akan menjatuhkan larangan (*ban*) kepada Anda."
		};
		var lang = await localforage.getItem("Language");
		var lang = lang ? lang : "EN";
		alert(warnText[lang]);
	}
	
	function openModDb() {
		return new Promise((resolve, reject) => {
			const req = indexedDB.open("mdz_modloader", 1);
			req.onupgradeneeded = () => {
				if (!req.result.objectStoreNames.contains("scripts"))
					req.result.createObjectStore("scripts", { keyPath: "id" });
			};
			req.onsuccess = () => resolve(req.result);
			req.onerror   = () => reject(req.error);
		});
	}
	
	function readScript(db, id) {
		return new Promise((resolve, reject) => {
			const req = db.transaction("scripts").objectStore("scripts").get(id);
			req.onsuccess = () => resolve(req.result ? req.result.content : null);
			req.onerror   = () => reject(req.error);
		});
	}

	async function runEnabledMods() {
		let modList = null;
		try { modList = JSON.parse(localStorage.getItem("mdz_modloader_mods")); } catch (e) {}
		if (!Array.isArray(modList)) {
			console.log("Bowser cache is deleted or not initialized in the first run");
			return;
		}

		const enabled = modList.filter(m => m && m.enabled);
		if (!enabled.length) return;
		const db = await openModDb(); 
		try {
			for (const modItem of enabled) {
				const modContent = await readScript(db, modItem.id);
				if (!modContent) {
					console.warn("No stored script for", modItem.name);
					continue;
				}
				const modScript = document.createElement('script');
				modScript.textContent = modContent;
				document.body.appendChild(modScript);
			}
		} finally { db.close(); }
	}
	
	try { await runEnabledMods(); } catch (e) { console.warn("Cannot run the saved mods:", e); }
	const loaderScript = document.createElement('script');
	loaderScript.src = 'modloader.js';
	document.body.appendChild(loaderScript);
});