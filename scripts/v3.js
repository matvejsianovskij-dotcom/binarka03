// =============================================
// NeuralEdge V3 — разбор скриншота графика
// =============================================
(function () {
    // ↓↓↓ Сюда вставьте адрес вашего Worker после деплоя (см. V3_SETUP.md)
    const ENDPOINT = window.V3_ENDPOINT || "";
    const MODEL_LABEL = "NeuralEdge V3";

    const T = {
        en: { label:"Chart screenshot", pick:"Upload a screenshot", hint:"Tap, drop or paste an image", change:"Change", reading:"AI is reading your chart", up:"Up", down:"Down", none:"No signal", notChart:"This is not a price chart", seen:"Seen on the chart", cancel:"Cancels the idea", again:"New screenshot", reset:"Reset", risk:"An AI opinion on one picture, not a prediction. You can lose the whole stake.", eFile:"Could not open this image. Use PNG or JPG.", eOff:"V3 is not connected yet.", eLimit:"Too many requests. Wait a minute.", eNet:"No answer from the AI. Try again." },
        ru: { label:"Скриншот графика", pick:"Загрузить скриншот", hint:"Нажмите, перетащите или вставьте картинку", change:"Заменить", reading:"ИИ изучает ваш график", up:"Вверх", down:"Вниз", none:"Нет сигнала", notChart:"Это не график цены", seen:"Что видно на графике", cancel:"Идея отменяется, если", again:"Новый скриншот", reset:"Сброс", risk:"Это мнение ИИ по одной картинке, а не прогноз. Можно потерять всю ставку.", eFile:"Не удалось открыть картинку. Нужен PNG или JPG.", eOff:"V3 пока не подключена.", eLimit:"Слишком много запросов. Подождите минуту.", eNet:"ИИ не ответил. Попробуйте ещё раз." },
        es: { label:"Captura del gráfico", pick:"Subir una captura", hint:"Toca, arrastra o pega una imagen", change:"Cambiar", reading:"La IA está leyendo tu gráfico", up:"Sube", down:"Baja", none:"Sin señal", notChart:"Esto no es un gráfico de precios", seen:"Lo que se ve en el gráfico", cancel:"La idea se anula si", again:"Nueva captura", reset:"Restablecer", risk:"Es una opinión de la IA sobre una imagen, no una predicción. Puedes perder todo lo apostado.", eFile:"No se pudo abrir la imagen. Usa PNG o JPG.", eOff:"V3 aún no está conectada.", eLimit:"Demasiadas solicitudes. Espera un minuto.", eNet:"La IA no respondió. Inténtalo otra vez." },
        fr: { label:"Capture du graphique", pick:"Importer une capture", hint:"Touchez, déposez ou collez une image", change:"Changer", reading:"L’IA lit votre graphique", up:"Hausse", down:"Baisse", none:"Aucun signal", notChart:"Ce n’est pas un graphique de prix", seen:"Visible sur le graphique", cancel:"L’idée est annulée si", again:"Nouvelle capture", reset:"Réinitialiser", risk:"Un avis de l’IA sur une image, pas une prévision. Vous pouvez perdre toute la mise.", eFile:"Impossible d’ouvrir l’image. Utilisez PNG ou JPG.", eOff:"V3 n’est pas encore connectée.", eLimit:"Trop de demandes. Attendez une minute.", eNet:"Pas de réponse de l’IA. Réessayez." },
        ro: { label:"Captură de grafic", pick:"Încarcă o captură", hint:"Atinge, trage sau lipește o imagine", change:"Schimbă", reading:"IA îți citește graficul", up:"Sus", down:"Jos", none:"Fără semnal", notChart:"Acesta nu este un grafic de preț", seen:"Ce se vede pe grafic", cancel:"Ideea se anulează dacă", again:"Captură nouă", reset:"Resetează", risk:"Este o părere a IA despre o imagine, nu o predicție. Poți pierde toată miza.", eFile:"Imaginea nu s-a putut deschide. Folosește PNG sau JPG.", eOff:"V3 nu este încă conectată.", eLimit:"Prea multe cereri. Așteaptă un minut.", eNet:"IA nu a răspuns. Încearcă din nou." },
        hi: { label:"चार्ट का स्क्रीनशॉट", pick:"स्क्रीनशॉट अपलोड करें", hint:"टैप करें, खींचें या चित्र पेस्ट करें", change:"बदलें", reading:"AI आपका चार्ट पढ़ रहा है", up:"ऊपर", down:"नीचे", none:"कोई सिग्नल नहीं", notChart:"यह मूल्य चार्ट नहीं है", seen:"चार्ट पर क्या दिखता है", cancel:"विचार रद्द होगा यदि", again:"नया स्क्रीनशॉट", reset:"रीसेट", risk:"यह एक चित्र पर AI की राय है, भविष्यवाणी नहीं। आप पूरी राशि खो सकते हैं।", eFile:"चित्र नहीं खुला। PNG या JPG लें।", eOff:"V3 अभी जुड़ा नहीं है।", eLimit:"बहुत अधिक अनुरोध। एक मिनट रुकें।", eNet:"AI से उत्तर नहीं मिला। फिर कोशिश करें।" },
        ar: { label:"لقطة شاشة للرسم البياني", pick:"ارفع لقطة شاشة", hint:"انقر أو اسحب أو الصق صورة", change:"تغيير", reading:"الذكاء الاصطناعي يقرأ الرسم البياني", up:"صعود", down:"هبوط", none:"لا توجد إشارة", notChart:"هذا ليس رسمًا بيانيًا للأسعار", seen:"ما يظهر على الرسم", cancel:"تُلغى الفكرة إذا", again:"لقطة جديدة", reset:"إعادة ضبط", risk:"هذا رأي الذكاء الاصطناعي في صورة واحدة وليس توقعًا. قد تخسر المبلغ كله.", eFile:"تعذر فتح الصورة. استخدم PNG أو JPG.", eOff:"الإصدار V3 غير متصل بعد.", eLimit:"طلبات كثيرة. انتظر دقيقة.", eNet:"لم يرد الذكاء الاصطناعي. حاول مرة أخرى." }
    };
    const tr = k => (T[document.documentElement.lang] || T.en)[k];
    const $ = id => document.getElementById(id);

    let shot = null;     // data URL (JPEG)
    let last = null;     // последний ответ ИИ
    let errorKey = "";
    let run = 0;         // отбрасываем ответы после сброса

    const drop = document.createElement("div");
    drop.className = "v3-field";
    drop.hidden = true;
    drop.innerHTML = `
      <span class="v3-label" data-v3="label"></span>
      <button type="button" class="v3-drop" id="v3Drop">
        <img id="v3Thumb" alt="" hidden>
        <span class="v3-empty">
          <svg viewBox="0 0 48 32" aria-hidden="true"><path d="M8 6v20M20 3v18M32 11v19M42 2v16"/><rect x="5" y="11" width="6" height="10"/><rect x="17" y="7" width="6" height="9"/><rect x="29" y="16" width="6" height="9"/><rect x="39" y="6" width="6" height="8"/></svg>
          <b data-v3="pick"></b><small data-v3="hint"></small>
        </span>
        <span class="v3-change" data-v3="change" hidden></span>
      </button>
      <input type="file" id="v3File" accept="image/*" hidden>
      <p class="v3-error" id="v3Error" role="alert"></p>`;
    $("getSignalBtn").before(drop);

    const panel = document.createElement("div");
    panel.id = "v3Panel";
    panel.hidden = true;
    panel.setAttribute("aria-live", "polite");
    document.querySelector(".signal-bottom").appendChild(panel);

    const active = () => state.model === MODEL_LABEL;
    const ready  = () => !!(state.time && shot);

    function texts() {
        document.querySelectorAll("[data-v3]").forEach(el => el.textContent = tr(el.dataset.v3));
        $("v3Error").textContent = errorKey ? tr(errorKey) : "";
        if (last) render();
    }
    function setError(key) { errorKey = key; texts(); }

    // Вызывается из checkReady()
    function sync() {
        const on = active();
        drop.hidden = !on;
        $("pairField").closest(".field-block").hidden = on;   // пару ИИ читает со скриншота
        document.body.classList.toggle("v3-on", on);
        if (!on) close();
    }

    function close() {
        run++;
        panel.hidden = true;
        panel.innerHTML = "";
        last = null;
        document.body.classList.remove("v3-open");
    }

    function clearShot() {
        shot = null;
        $("v3File").value = "";
        $("v3Thumb").hidden = true;
        $("v3Thumb").removeAttribute("src");
        drop.querySelector(".v3-empty").hidden = false;
        drop.querySelector(".v3-change").hidden = true;
        errorKey = "";
        texts();
    }

    // Уменьшаем картинку перед отправкой: быстрее и дешевле
    async function load(file) {
        if (!file) return;
        const url = URL.createObjectURL(file);
        try {
            const img = new Image();
            img.src = url;
            await img.decode();
            const k = Math.min(1, 1568 / Math.max(img.naturalWidth, img.naturalHeight));
            const c = document.createElement("canvas");
            c.width = Math.round(img.naturalWidth * k);
            c.height = Math.round(img.naturalHeight * k);
            const g = c.getContext("2d");
            g.fillStyle = "#000";
            g.fillRect(0, 0, c.width, c.height);
            g.drawImage(img, 0, 0, c.width, c.height);
            shot = c.toDataURL("image/jpeg", 0.9);
            $("v3Thumb").src = shot;
            $("v3Thumb").hidden = false;
            drop.querySelector(".v3-empty").hidden = true;
            drop.querySelector(".v3-change").hidden = false;
            errorKey = "";
        } catch (_) {
            errorKey = "eFile";
        } finally {
            URL.revokeObjectURL(url);
        }
        texts();
        checkReady();
    }

    function open() {
        const form = document.querySelector(".glass-card");
        document.body.style.setProperty("--raise", `${Math.ceil(form.getBoundingClientRect().height + 16)}px`);
        document.body.classList.add("analysis-open", "v3-open");
        $("sigResult").hidden = true;
        panel.hidden = false;
    }

    function back() {
        close();
        document.body.classList.remove("analysis-open");
        document.body.style.removeProperty("--raise");
        checkReady();
    }

    async function start() {
        if (!ready()) return;
        if (!ENDPOINT) { setError("eOff"); return; }
        setError("");
        const id = ++run;
        last = null;
        open();
        panel.innerHTML = `<div class="v3-scan"><img src="${shot}" alt=""><i></i></div><p data-v3="reading"></p>`;
        texts();

        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 60000);
        try {
            const res = await fetch(ENDPOINT, {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ image: shot.split(",")[1], expiry: state.time, lang: document.documentElement.lang }),
                signal: ctrl.signal
            });
            if (id !== run) return;
            if (!res.ok) throw new Error(res.status === 429 ? "eLimit" : "eNet");
            const data = await res.json();
            if (id !== run) return;
            if (!["up", "down", "none"].includes(data.signal) || !Array.isArray(data.observations)) throw new Error("eNet");
            last = { ...data, expiry: state.time };
            render();
        } catch (e) {
            if (id !== run) return;
            back();
            setError(e.message === "eLimit" ? "eLimit" : "eNet");
        } finally {
            clearTimeout(timer);
        }
    }

    // Ответ ИИ выводим только через textContent, без innerHTML
    function el(tag, cls, text) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    }

    function render() {
        const r = last;
        const dir = r.is_chart ? r.signal : "none";
        const box = el("div", "v3-result");

        const verdict = el("div", "v3-verdict is-" + dir);
        verdict.append(el("span", "v3-arrow", dir === "up" ? "▲" : dir === "down" ? "▼" : "–"),
                       el("strong", "", r.is_chart ? tr(dir) : tr("notChart")));
        box.append(verdict);

        const meta = el("div", "v3-meta");
        [r.pair, r.timeframe, r.expiry].filter(Boolean).forEach(v => meta.append(el("bdi", "", v)));
        box.append(meta);

        if (r.reason) box.append(el("p", "v3-reason", r.reason));
        if (r.is_chart && r.observations.length) {
            const ul = el("ul");
            r.observations.slice(0, 3).forEach(o => ul.append(el("li", "", o)));
            box.append(el("h4", "", tr("seen")), ul);
        }
        if (r.is_chart && dir !== "none" && r.cancel_if) box.append(el("h4", "", tr("cancel")), el("p", "", r.cancel_if));
        box.append(el("p", "v3-risk", tr("risk")));

        const actions = el("div", "rg2-actions");
        const again = el("button", "rg2-btn", tr("again"));
        again.addEventListener("click", () => { back(); clearShot(); checkReady(); $("v3File").click(); });
        const reset = el("button", "rg2-btn ghost", tr("reset"));
        reset.addEventListener("click", () => $("sigReset").click());
        actions.append(again, reset);
        box.append(actions);

        panel.replaceChildren(box);
    }

    function reset() { close(); clearShot(); }

    $("v3Drop").addEventListener("click", () => $("v3File").click());
    $("v3File").addEventListener("change", e => load(e.target.files[0]));
    drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("is-over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
    drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("is-over"); load(e.dataTransfer.files[0]); });
    document.addEventListener("paste", e => {
        if (!active() || panel.hidden === false) return;
        const item = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith("image/"));
        if (item) load(item.getAsFile());
    });
    $("modelField").addEventListener("change", () => {
        if (!active()) return;
        // старый результат V1/V2 не должен всплывать в режиме V3
        try { localStorage.removeItem(RESULT_KEY); } catch (_) {}
        $("sigResult").hidden = true;
        document.body.classList.remove("analysis-open");
        document.body.style.removeProperty("--raise");
    });
    new MutationObserver(texts).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    window.V3 = { active, ready, start, reset, sync };
    texts();
    checkReady();
})();
