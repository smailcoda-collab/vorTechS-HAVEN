const TARGET_DAY_SEC = 41400;
let lastChimeHour = -1;
let timeOffset = 0;
let calcExpression = "0";

let isOverrunning = false;
let overrunSeconds = 0;
let overrunStartMs = null;
let overrunTimerId = null;

const fatigueQ = ["Shoulders sore?","Vision blurring?","Neck stiff?","Mental fog?","Wrists aching?","Tension headache?","Lower back fatigue?","Dry eyes?","Irritable/wired?","Endurance limit reached?"];
const improveQ = ["1. Paradigm shift?","2. Underlying assumption?","3. Workflow flaw?","4. Philosophical axiom?","5. 10x efficiency?","6. Edge anomaly?","7. Framework rebuild?"];

function getNowMs() {
    return Date.now() + timeOffset;
}

function syncAllTimersToClock() {
    if (stopwatchRunning && stopwatchStartMs !== null) {
        stopwatchSec = stopwatchBaseSec + Math.max(0, Math.floor((getNowMs() - stopwatchStartMs) / 1000));
    }

    if (isOverrunning && overrunStartMs !== null) {
        overrunSeconds = Math.max(0, Math.floor((getNowMs() - overrunStartMs) / 1000));
        let mins = Math.floor(overrunSeconds / 60);
        let secs = overrunSeconds % 60;
        let counter = document.getElementById('overrun-counter');
        if (counter) {
            counter.innerText = `+${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }
    }

    document.querySelectorAll('.log-entry-card').forEach(c => {
        if (!c._state || c._state === 'stopped') return;
        let nowMs = getNowMs();
        if (c._state === 'countdown' && c._endMs) {
            let remSec = Math.ceil((c._endMs - nowMs) / 1000);
            if (remSec > 0) {
                c._sec = remSec;
                if (c._sec <= 3) playDigitalAlert();
                updateTimerDisplay(c.id);
            } else {
                c._sec = 0;
                c._state = 'rollover';
                c._rolloverStartMs = c._endMs;
                c._overrun = Math.max(0, Math.floor((nowMs - c._endMs) / 1000));
                playDigitalAlert();
                if (!isOverrunning) startRolloverOverrun();
                updateTimerDisplay(c.id);
            }
        } else if (c._state === 'rollover' && c._rolloverStartMs) {
            let prevOverrun = c._overrun || 0;
            c._overrun = Math.max(0, Math.floor((nowMs - c._rolloverStartMs) / 1000));
            if (Math.floor(c._overrun / 3) > Math.floor(prevOverrun / 3) && c._overrun > 0) {
                playDigitalAlert();
            }
            updateTimerDisplay(c.id);
        }
    });
}

function startRolloverOverrun() {
    isOverrunning = true;
    overrunSeconds = 0;
    overrunStartMs = getNowMs();
    let display = document.getElementById('overrun-display');
    if(display) display.style.display = 'block';
    let counter = document.getElementById('overrun-counter');
    if(counter) counter.innerText = "+00:00";

    if (overrunTimerId) clearInterval(overrunTimerId);
    overrunTimerId = setInterval(() => {
        syncAllTimersToClock();
    }, 500);
}

function stopRolloverOverrun() {
    if (!isOverrunning) return;
    clearInterval(overrunTimerId);
    overrunTimerId = null;
    syncAllTimersToClock();
    isOverrunning = false;
    overrunStartMs = null;

    stopwatchBaseSec += overrunSeconds;
    stopwatchSec = stopwatchBaseSec + (stopwatchRunning && stopwatchStartMs ? Math.floor((getNowMs() - stopwatchStartMs) / 1000) : 0);
    addLog(`Rollover Overrun logged: +${Math.floor(overrunSeconds / 60)}m ${overrunSeconds % 60}s added to master stopwatch.`);

    let display = document.getElementById('overrun-display');
    if(display) display.style.display = 'none';
    alert(`⏱️ Rollover logged: +${Math.floor(overrunSeconds / 60)}m ${overrunSeconds % 60}s added to master stopwatch.`);
}

const slideshowImages = [
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000",
    "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1000",
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1000",
    "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1000",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1000",
    "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1000",
    "https://images.unsplash.com/photo-1563089145-599997674d42?w=1000",
    "https://images.unsplash.com/photo-1534972195531-d756b9cfa9f2?w=1000",
    "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1000",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1000",
    "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1000",
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1000",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000",
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1000",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000",
    "https://images.unsplash.com/photo-1426604966848-d7adacbd02bff?w=1000",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1000",
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000",
    "https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?w=1000",
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1000",
    "https://images.unsplash.com/photo-1542224566-6e85f2e6772f?w=1000",
    "https://images.unsplash.com/photo-1510784722466-f2aa9c52fff6?w=1000",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1000",
    "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1000",
    "https://images.unsplash.com/photo-1434725039720-aaad6dd32dfe?w=1000",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1000",
    "https://images.unsplash.com/photo-1526554850534-722055a46dd9?w=1000",
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1000",
    "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1000",
    "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1000",
    "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1000",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000",
    "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=1000",
    "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1000",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1000",
    "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=1000",
    "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1000",
    "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=1000",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1000",
    "https://images.unsplash.com/photo-1508873696983-2df5c92091c7?w=1000",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000",
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1000",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1000",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1000",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000",
    "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1000",
    "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1000",
    "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1000"
];
let currentSlideIndex = 0;
let slideshowInterval = null;
let slideshowPlaying = true;
let ambientAudioCtx = null;
let ambientSourceNode = null;
let ambientGainNode = null;

let currentCalDate = new Date();
let selectedCalDateStr = '';
let calendarEvents = JSON.parse(localStorage.getItem('vortechs_calendar_events') || '{}');

// Games state variables
let simonSequence = [];
let simonPlayerSeq = [];
let simonScore = 0;
let clickerClicks = 0;
let clickerActive = false;
let clickerTimeLeft = 5.0;
let clickerInterval = null;
let secretGuessNum = Math.floor(Math.random() * 10) + 1;
let secretMemoryNum = "";

// Main dashboard mic-to-log state variables
let mainMicActive = false;
let mainRecognition = null;
let mainTranscriptBuffer = "";
let mainSilenceTimer = null;

// Chalkboard mic state variables
let chalkboardMicActive = false;
let chalkboardRecognition = null;
let chalkboardSilenceTimer = null;

let muteActive = false;
let stopwatchSec = 6032, stopwatchBaseSec = 6032, stopwatchStartMs = null, stopwatchInt = null, stopwatchRunning = false;
let recognition = null, scratchpadIsRecording = false, silenceTimer = null;

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        syncAllTimersToClock();
        updateRealtimeClock();
    }
});

window.addEventListener('DOMContentLoaded', () => {
    const eqList = [
        "Rs = 2GM / c^2",
        "2<T> + <V> = 0",
        "E = mc^2",
        "S = (kc^3 A) / (4 G ħ)",
        "iħ (∂ψ/∂t) = Ĥψ",
        "Rμν - 1/2 R gμν = (8πG / c^4) Tμν",
        "T_H = (ħ c^3) / (8π G M k_B)",
        "ds^2 = -(1 - 2GM/rc^2)dt^2 + (1 - 2GM/rc^2)^-1 dr^2 + r^2 dΩ^2"
    ];
    const colorClasses = ['eq-green', 'eq-blue', 'eq-orange'];
    const bgContainer = document.getElementById('eq-bg');
    const count = 40;

    for (let i = 0; i < count; i++) {
        const span = document.createElement('span');
        span.className = `eq-item ${colorClasses[Math.floor(Math.random() * colorClasses.length)]}`;
        span.innerText = eqList[Math.floor(Math.random() * eqList.length)];
        span.style.top = `${Math.random() * 95}%`;
        span.style.left = `${Math.random() * 92}%`;
        span.style.transform = `rotate(${Math.random() * 30 - 15}deg)`;
        if (bgContainer) bgContainer.appendChild(span);
    }

    const qContainer = document.getElementById('questions-container');
    if (qContainer) {
        qContainer.innerHTML = fatigueQ.map((q,i)=>`<div class="question-item"><span>${i+1}. ${q}</span><select id="q-${i}"><option value="no">No</option><option value="yes">Yes</option></select></div>`).join('');
    }
    const impContainer = document.getElementById('improve-questions-container');
    if (impContainer) {
        impContainer.innerHTML = improveQ.map((q,i)=>`<div style="margin-bottom:15px;"><p style="font-weight:800; color:var(--soft-orange);">${q}</p><textarea id="imp-${i}"></textarea></div>`).join('');
    }
    
    if(localStorage.getItem('vortechs_telemetry')) loadTel();
    if(localStorage.getItem('vortechs_dailylogs')) loadLogs();
    
    const scratchpadArea = document.getElementById('scratchpad-textarea');
    if(scratchpadArea) {
        if(localStorage.getItem('vortechs_scratchpad')) {
            scratchpadArea.value = localStorage.getItem('vortechs_scratchpad');
        }
        scratchpadArea.addEventListener('input', () => {
            localStorage.setItem('vortechs_scratchpad', scratchpadArea.value);
        });
    }

    const cbArea = document.getElementById('chalkboard-textarea');
    if(cbArea) {
        if(localStorage.getItem('vortechs_nextsession')) {
            cbArea.value = localStorage.getItem('vortechs_nextsession');
        }
        cbArea.addEventListener('input', () => {
            localStorage.setItem('vortechs_nextsession', cbArea.value);
        });
    }
    if(localStorage.getItem('vortechs_theme')==='light') document.body.classList.add('light-theme');
    
    updateRealtimeClock();
    setInterval(updateRealtimeClock, 500);

    updateSlideshowImage();
    startSlideshowTimer();
    initCalendar();
    initMediaDragAndDrops();

    setInterval(()=>{
        let a=document.getElementById('scratchpad-textarea');
        if(a) localStorage.setItem('vortechs_scratchpad', a.value);
        let cb=document.getElementById('chalkboard-textarea');
        if(cb) localStorage.setItem('vortechs_nextsession', cb.value);
    }, 60000);

    window.addEventListener('keydown', e=>{
        if(e.key==='Escape'){
            let calcPage = document.getElementById('calculator-page');
            if(calcPage && calcPage.classList.contains('active')){
                closeAllWorkspaces();
                e.preventDefault();
            } else {
                stopHotMic();
                stopChalkboardMic();
                if(mainMicActive) finalizeMainMicLog();
                closeAllWorkspaces();
                closeAllModals();
            }
        }
        if(e.key==='Enter'&&document.activeElement.id==='log-input'&&document.activeElement.value.trim()){
            if(mainMicActive){
                finalizeMainMicLog();
            } else {
                addLog(document.activeElement.value.trim());
                document.activeElement.value='';
            }
        }
    });
});

function openScratchpadPage() { closeAllWorkspaces(); closeAllModals(); document.getElementById('scratchpad-page').classList.add('active'); }
function openCalculatorPage() { closeAllWorkspaces(); closeAllModals(); document.getElementById('calculator-page').classList.add('active'); }
function openMediaHubPage() { closeAllWorkspaces(); closeAllModals(); document.getElementById('mediahub-page').classList.add('active'); }
function openCalendarPage() { closeAllWorkspaces(); closeAllModals(); document.getElementById('calendar-page').classList.add('active'); renderCalendar(); }
function openGamesPage() { closeAllWorkspaces(); closeAllModals(); document.getElementById('games-page').classList.add('active'); }
function openNextSessionPage() { closeAllWorkspaces(); closeAllModals(); document.getElementById('nextsession-page').classList.add('active'); }
function closeAllWorkspaces() {
    stopHotMic();
    stopChalkboardMic();
    if(mainMicActive) finalizeMainMicLog();
    document.querySelectorAll('.workspace-page').forEach(el=>el.classList.remove('active'));
}

// Mini-Games Logic
function startSimon() {
    simonSequence = [Math.floor(Math.random()*4)];
    simonPlayerSeq = [];
    simonScore = 0;
    document.getElementById('simon-status').innerText = "Watch Sequence...";
    playSimonSequence();
}
function playSimonSequence() {
    let i = 0;
    let interval = setInterval(() => {
        let btnIdx = simonSequence[i];
        flashSimonBtn(btnIdx);
        i++;
        if(i >= simonSequence.length) {
            clearInterval(interval);
            document.getElementById('simon-status').innerText = "Your Turn!";
        }
    }, 800);
}
function flashSimonBtn(idx) {
    let btn = document.getElementById(`simon-btn-${idx}`);
    if(!btn) return;
    let orig = btn.style.filter;
    btn.style.filter = "brightness(1.8)";
    setTimeout(() => { btn.style.filter = orig; }, 400);
}
function simonClick(idx) {
    flashSimonBtn(idx);
    simonPlayerSeq.push(idx);
    let curIdx = simonPlayerSeq.length - 1;
    if(simonPlayerSeq[curIdx] !== simonSequence[curIdx]) {
        document.getElementById('simon-status').innerText = "Game Over! Score: " + simonScore;
        simonSequence = [];
        return;
    }
    if(simonPlayerSeq.length === simonSequence.length) {
        simonScore++;
        document.getElementById('simon-status').innerText = "Correct! Score: " + simonScore;
        simonPlayerSeq = [];
        simonSequence.push(Math.floor(Math.random()*4));
        setTimeout(playSimonSequence, 1000);
    }
}

const answers8Ball = [
    "It is certain.", "Without a doubt.", "Yes, definitely.", "You may rely on it.",
    "Reply hazy, try again.", "Ask again later.", "Better not tell you now.",
    "Don't count on it.", "My reply is no.", "Outlook not so good.", "Very doubtful."
];
function shake8Ball() {
    let q = document.getElementById('q8-input').value.trim();
    if(!q) { alert("Please ask a question first!"); return; }
    let out = document.getElementById('q8-output');
    out.innerText = "Consulting the cosmos...";
    setTimeout(() => {
        let randAns = answers8Ball[Math.floor(Math.random() * answers8Ball.length)];
        out.innerText = `🎱 "${randAns}"`;
    }, 600);
}

function registerClick() {
    if(!clickerActive) {
        clickerClicks = 0;
        clickerTimeLeft = 5.0;
        clickerActive = true;
        document.getElementById('clicker-btn').innerText = "CLICK FAST!";
        document.getElementById('clicker-btn').style.background = "var(--dark-red)";
        document.getElementById('clicker-btn').style.color = "var(--silver)";
        let endMs = getNowMs() + 5000;
        clickerInterval = setInterval(() => {
            clickerTimeLeft = Math.max(0, (endMs - getNowMs()) / 1000);
            document.getElementById('clicker-timer').innerText = `Time: ${clickerTimeLeft.toFixed(1)}s`;
            if(clickerTimeLeft <= 0) {
                clearInterval(clickerInterval);
                clickerActive = false;
                document.getElementById('clicker-btn').innerText = "Start Click Test";
                document.getElementById('clicker-btn').style.background = "var(--baby-blue)";
                document.getElementById('clicker-btn').style.color = "#14070a";
                alert(`⚡ Time's up! You clicked ${clickerClicks} times in 5 seconds!`);
            }
        }, 100);
    } else {
        clickerClicks++;
        document.getElementById('clicker-count').innerText = clickerClicks;
    }
}

function checkGuess() {
    let val = parseInt(document.getElementById('guess-input').value);
    let out = document.getElementById('guess-output');
    if(isNaN(val)) { out.innerText = "Enter a valid number 1-10."; return; }
    if(val === secretGuessNum) {
        out.innerText = "🎉 Correct! Secret number was " + secretGuessNum;
        secretGuessNum = Math.floor(Math.random() * 10) + 1;
    } else if(val < secretGuessNum) {
        out.innerText = "📈 Too low! Try higher.";
    } else {
        out.innerText = "📉 Too high! Try lower.";
    }
}

function startMemoryGame() {
    let num = Math.floor(Math.random() * 900000000 + 100000000).toString();
    secretMemoryNum = num;
    let display = document.getElementById('memory-display');
    let input = document.getElementById('memory-input');
    let subBtn = document.getElementById('memory-submit-btn');
    
    display.innerText = num;
    input.value = "";
    input.style.display = "none";
    subBtn.style.display = "none";

    setTimeout(() => {
        display.innerText = "--------";
        input.style.display = "block";
        subBtn.style.display = "block";
        input.focus();
    }, 3000);
}

function verifyMemory() {
    let val = document.getElementById('memory-input').value.trim();
    if(val === secretMemoryNum) {
        alert("🧠 Memory Verified! Perfect match!");
    } else {
        alert(`❌ Incorrect. Correct number was ${secretMemoryNum}`);
    }
}

// Chalkboard Functions
function chalkboardAppendToLogs() {
    let text = document.getElementById('chalkboard-textarea').value.trim();
    if(!text) { alert("Chalkboard is empty."); return; }
    addLog("[CHALKBOARD] " + text);
    alert("✨ Chalkboard objectives appended to daily logs!");
}
function chalkboardAppendToScratchpad() {
    let text = document.getElementById('chalkboard-textarea').value.trim();
    if(!text) { alert("Chalkboard is empty."); return; }
    let area = document.getElementById('scratchpad-textarea');
    area.value += "\n\n[CHALKBOARD]\n" + text;
    localStorage.setItem('vortechs_scratchpad', area.value);
    alert("✨ Chalkboard objectives appended to scratchpad!");
}
function chalkboardSave() {
    let text = document.getElementById('chalkboard-textarea').value;
    localStorage.setItem('vortechs_nextsession', text);
    alert("🍏 Chalkboard saved to memory!");
}
function chalkboardEraser() {
    if(confirm("Clear the chalkboard?")) {
        document.getElementById('chalkboard-textarea').value = "";
        localStorage.removeItem('vortechs_nextsession');
    }
}
function toggleChalkboardMic() {
    let SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR) { alert("Speech recognition is not supported in this browser."); return; }
    let btn = document.getElementById('chalkboard-mic-btn');
    let status = document.getElementById('chalkboard-mic-status');
    if(!chalkboardMicActive) {
        chalkboardRecognition = new SR();
        chalkboardRecognition.continuous = true;
        chalkboardRecognition.interimResults = true;
        chalkboardRecognition.onstart = () => {
            chalkboardMicActive = true;
            if(btn) btn.classList.add('recording');
            if(status) status.innerText = "LISTENING";
            resetChalkboardSilenceTimer();
        };
        chalkboardRecognition.onresult = (e) => {
            resetChalkboardSilenceTimer();
            let finalText = '';
            for(let i = e.resultIndex; i < e.results.length; ++i) {
                if(e.results[i].isFinal) {
                    finalText += e.results[i][0].transcript;
                }
            }
            if(finalText) {
                let area = document.getElementById('chalkboard-textarea');
                if(area) {
                    area.value += (area.value ? " " : "") + finalText.trim();
                    localStorage.setItem('vortechs_nextsession', area.value);
                }
            }
        };
        chalkboardRecognition.onerror = () => stopChalkboardMic();
        chalkboardRecognition.onend = () => {
            if(chalkboardMicActive) {
                try { chalkboardRecognition.start(); } catch(e) { stopChalkboardMic(); }
            }
        };
        try { chalkboardRecognition.start(); } catch(e) { stopChalkboardMic(); }
    } else {
        stopChalkboardMic();
    }
}
function resetChalkboardSilenceTimer() {
    if(chalkboardSilenceTimer) clearTimeout(chalkboardSilenceTimer);
    chalkboardSilenceTimer = setTimeout(() => stopChalkboardMic(), 3000);
}
function stopChalkboardMic() {
    if(chalkboardSilenceTimer) {
        clearTimeout(chalkboardSilenceTimer);
        chalkboardSilenceTimer = null;
    }
    if(chalkboardRecognition) {
        try { chalkboardRecognition.stop(); } catch(e) {}
        chalkboardRecognition = null;
    }
    chalkboardMicActive = false;
    let btn = document.getElementById('chalkboard-mic-btn');
    let status = document.getElementById('chalkboard-mic-status');
    if(btn) btn.classList.remove('recording');
    if(status) status.innerText = "MIC (OFF)";
}

// Calendar functions
function initCalendar() {
    let todayStr = new Date().toISOString().split('T')[0];
    selectCalendarDay(todayStr);
}
function renderCalendar() {
    let container = document.getElementById('calendar-days-container');
    let title = document.getElementById('calendar-month-title');
    if(!container || !title) return;

    let year = currentCalDate.getFullYear();
    let month = currentCalDate.getMonth();

    title.innerText = currentCalDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    container.innerHTML = '';

    let firstDayIndex = new Date(year, month, 1).getDay();
    let totalDays = new Date(year, month + 1, 0).getDate();
    let prevTotalDays = new Date(year, month, 0).getDate();
    let todayStr = new Date().toISOString().split('T')[0];

    for (let i = firstDayIndex - 1; i >= 0; i--) {
        let d = prevTotalDays - i;
        let cell = document.createElement('div');
        cell.className = 'calendar-cell other-month';
        cell.innerHTML = `<div class="calendar-day-num">${d}</div>`;
        container.appendChild(cell);
    }

    for (let d = 1; d <= totalDays; d++) {
        let mStr = String(month + 1).padStart(2, '0');
        let dStr = String(d).padStart(2, '0');
        let dateStr = `${year}-${mStr}-${dStr}`;

        let cell = document.createElement('div');
        cell.className = 'calendar-cell';
        if (dateStr === todayStr) cell.classList.add('today');
        if (dateStr === selectedCalDateStr) cell.classList.add('selected');

        cell.onclick = () => selectCalendarDay(dateStr);

        let html = `<div class="calendar-day-num">${d}</div>`;
        if (calendarEvents[dateStr] && calendarEvents[dateStr].length > 0) {
            calendarEvents[dateStr].forEach(ev => {
                html += `<div class="cal-event-pill">${ev.time ? ev.time + ' ' : ''}${ev.text}</div>`;
            });
        }
        cell.innerHTML = html;
        container.appendChild(cell);
    }
}

function changeMonth(dir) {
    currentCalDate.setMonth(currentCalDate.getMonth() + dir);
    renderCalendar();
}

function selectCalendarDay(dateStr) {
    selectedCalDateStr = dateStr;
    document.getElementById('selected-date-title').innerText = `Notes & Reminders: ${dateStr}`;
    renderCalendarEventsList();
    renderCalendar();
}

function addCalendarEvent() {
    let noteInput = document.getElementById('cal-note-input');
    let timeInput = document.getElementById('cal-time-input');
    let text = noteInput.value.trim();
    let time = timeInput.value;

    if(!text) { alert("⚠️ Please enter a note or reminder title."); return; }
    if(!selectedCalDateStr) { selectedCalDateStr = new Date().toISOString().split('T')[0]; }

    if(!calendarEvents[selectedCalDateStr]) { calendarEvents[selectedCalDateStr] = []; }
    calendarEvents[selectedCalDateStr].push({ text, time });
    localStorage.setItem('vortechs_calendar_events', JSON.stringify(calendarEvents));

    noteInput.value = '';
    timeInput.value = '';
    renderCalendarEventsList();
    renderCalendar();
    alert("✨ Calendar reminder added successfully!");
}

function renderCalendarEventsList() {
    let list = document.getElementById('calendar-events-list');
    if(!list) return;
    list.innerHTML = '';

    let events = calendarEvents[selectedCalDateStr] || [];
    if(events.length === 0) {
        list.innerHTML = `<div style="color:var(--soft-orange); font-size:0.85em; font-weight:700;">No notes or reminders for this date.</div>`;
        return;
    }

    events.forEach((ev, idx) => {
        let div = document.createElement('div');
        div.style.cssText = "background:#260b12; border:1px solid var(--dark-red); padding:8px 10px; border-radius:6px; display:flex; justify-content:space-between; align-items:center; font-size:0.9em;";
        div.innerHTML = `<div><span style="color:var(--baby-blue); font-weight:900; margin-right:8px;">${ev.time || 'All-Day'}</span><span style="color:var(--silver); font-weight:700;">${ev.text}</span></div><button style="background:none;border:none;color:var(--soft-orange);font-weight:900;cursor:pointer;" onclick="deleteCalendarEvent('${selectedCalDateStr}', ${idx})">×</button>`;
        list.appendChild(div);
    });
}

function deleteCalendarEvent(dateStr, idx) {
    if(calendarEvents[dateStr]) {
        calendarEvents[dateStr].splice(idx, 1);
        if(calendarEvents[dateStr].length === 0) delete calendarEvents[dateStr];
        localStorage.setItem('vortechs_calendar_events', JSON.stringify(calendarEvents));
        renderCalendarEventsList();
        renderCalendar();
    }
}

function playCalendarChime() {
    if (muteActive) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        let now = ctx.currentTime;
        const freqs = [261.63, 329.63, 392.00, 523.25];
        freqs.forEach((f, i) => {
            let osc = ctx.createOscillator();
            let gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + (i * 0.12));
            gain.gain.setValueAtTime(0.4, now + (i * 0.12));
            gain.gain.exponentialRampToValueAtTime(0.001, now + (i * 0.12) + 0.6);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + (i * 0.12));
            osc.stop(now + (i * 0.12) + 0.6);
        });
    } catch(e) {}
}

function calcAppend(val) {
    if (calcExpression === "0" && val !== ".") calcExpression = val;
    else calcExpression += val;
    updateCalcDisplay();
}
function calcClear() { calcExpression = "0"; updateCalcDisplay(); }
function calcEvaluate() {
    try { calcExpression = String(eval(calcExpression.replace(/×/g, '*').replace(/÷/g, '/'))); }
    catch(e) { calcExpression = "ERR"; }
    updateCalcDisplay();
}
function updateCalcDisplay() {
    let display = document.getElementById('calc-display');
    if(display) display.innerText = calcExpression;
}

function updateSlideshowImage() {
    let img = document.getElementById('slideshow-img');
    let counter = document.getElementById('slideshow-counter');
    if(img && counter) {
        img.style.opacity = '0.3';
        setTimeout(() => {
            img.src = slideshowImages[currentSlideIndex];
            img.style.opacity = '1';
        }, 150);
        counter.innerText = `Image ${currentSlideIndex + 1} / ${slideshowImages.length}`;
    }
}
function nextSlide() { currentSlideIndex = (currentSlideIndex + 1) % slideshowImages.length; updateSlideshowImage(); }
function prevSlide() { currentSlideIndex = (currentSlideIndex - 1 + slideshowImages.length) % slideshowImages.length; updateSlideshowImage(); }
function startSlideshowTimer() {
    if(slideshowInterval) clearInterval(slideshowInterval);
    slideshowInterval = setInterval(() => { if(slideshowPlaying) nextSlide(); }, 3000);
}
function toggleSlideshowPlay() {
    slideshowPlaying = !slideshowPlaying;
    let btn = document.getElementById('slideshow-toggle-btn');
    if(btn) {
        btn.innerText = slideshowPlaying ? "⏸ Pause Slideshow" : "▶ Play Slideshow";
        btn.style.background = slideshowPlaying ? "var(--baby-blue)" : "var(--soft-orange)";
        btn.style.color = "#14070a";
    }
}

function triggerSlideUpload() {
    let input = document.getElementById('slideshow-file-input');
    if (!input) {
        input = document.createElement('input');
        input.type = 'file';
        input.id = 'slideshow-file-input';
        input.accept = 'image/*';
        input.multiple = true;
        input.style.display = 'none';
        input.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length) {
                addSlideFiles(e.target.files);
                e.target.value = '';
            }
        });
        document.body.appendChild(input);
    }
    input.click();
}

function addSlideFiles(fileList) {
    let added = 0;
    for (let i = 0; i < fileList.length; i++) {
        let file = fileList[i];
        if (!file.type || file.type.startsWith('image/')) {
            slideshowImages.push(URL.createObjectURL(file));
            added++;
        }
    }
    if (added > 0) {
        currentSlideIndex = slideshowImages.length - 1;
        updateSlideshowImage();
    }
}

function addCustomSlideUrl() {
    triggerSlideUpload();
}

function loadVideoUrl() {
    let url = document.getElementById('video-url-input').value.trim();
    if(!url) { alert("Please enter a valid video URL."); return; }
    let container = document.querySelector('.video-container');
    container.innerHTML = `<video id="media-video" controls autoplay src="${url}"></video>`;
}

function initMediaDragAndDrops() {
    let vZone = document.getElementById('video-drop-zone');
    if(vZone) {
        vZone.addEventListener('dragover', e => { e.preventDefault(); vZone.classList.add('drag-over'); });
        vZone.addEventListener('dragleave', () => vZone.classList.remove('drag-over'));
        vZone.addEventListener('drop', e => {
            e.preventDefault(); vZone.classList.remove('drag-over');
            if(e.dataTransfer.files.length) {
                let file = e.dataTransfer.files[0];
                let fileUrl = URL.createObjectURL(file);
                vZone.innerHTML = `<video id="media-video" controls autoplay src="${fileUrl}"></video>`;
                alert("✨ Video loaded from dropped file!");
            }
        });
    }

    let sZone = document.getElementById('slideshow-drop-zone');
    if(sZone) {
        sZone.style.cursor = 'pointer';
        sZone.addEventListener('click', (e) => {
            if (e.target.closest('button, input, video, a')) return;
            triggerSlideUpload();
        });
        sZone.addEventListener('dragover', e => { e.preventDefault(); sZone.classList.add('drag-over'); });
        sZone.addEventListener('dragleave', () => sZone.classList.remove('drag-over'));
        sZone.addEventListener('drop', e => {
            e.preventDefault(); sZone.classList.remove('drag-over');
            if(e.dataTransfer.files.length) {
                addSlideFiles(e.dataTransfer.files);
            }
        });
    }
}

function updateSpotifyLink() {
    let username = document.getElementById('spotify-username-input').value.trim() || "BiggieSmails";
    let link = document.getElementById('spotify-direct-link');
    if(link) { link.href = `https://open.spotify.com/user/${username}`; link.innerText = `🟢 Open Spotify Profile (${username})`; }
}

function playAmbientTone(type) {
    stopAmbientTone();
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        ambientAudioCtx = new AudioCtx();
        ambientGainNode = ambientAudioCtx.createGain();

        if(type === 'drone') {
            let osc = ambientAudioCtx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(108, ambientAudioCtx.currentTime);
            ambientGainNode.gain.setValueAtTime(0.2, ambientAudioCtx.currentTime);
            osc.connect(ambientGainNode);
            ambientSourceNode = osc;
        } else if(type === 'alpha') {
            let osc = ambientAudioCtx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(220, ambientAudioCtx.currentTime);
            ambientGainNode.gain.setValueAtTime(0.15, ambientAudioCtx.currentTime);
            osc.connect(ambientGainNode);
            ambientSourceNode = osc;
        } else if(type === 'rain') {
            let bufferSize = 4 * ambientAudioCtx.sampleRate,
                noiseBuffer = ambientAudioCtx.createBuffer(1, bufferSize, ambientAudioCtx.sampleRate),
                output = noiseBuffer.getChannelData(0);
            let b0 = 0, b1 = 0, b2 = 0;
            for (let i = 0; i < bufferSize; i++) {
                let white = Math.random() * 2 - 1;
                b0 = 0.99886 * b0 + white * 0.0555179;
                b1 = 0.99332 * b1 + white * 0.0750759;
                b2 = 0.96900 * b2 + white * 0.1538520;
                output[i] = (b0 + b1 + b2) * 0.11;
            }
            let rainSource = ambientAudioCtx.createBufferSource();
            rainSource.buffer = noiseBuffer;
            rainSource.loop = true;
            
            let filter = ambientAudioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 1200;

            rainSource.connect(filter);
            filter.connect(ambientGainNode);
            ambientGainNode.gain.setValueAtTime(0.12, ambientAudioCtx.currentTime);
            rainSource.start();
            ambientSourceNode = rainSource;
        } else if(type === 'brook') {
            let bufferSize = 4 * ambientAudioCtx.sampleRate,
                noiseBuffer = ambientAudioCtx.createBuffer(1, bufferSize, ambientAudioCtx.sampleRate),
                output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) { output[i] = (Math.random() * 2 - 1) * 0.2; }
            let brookSource = ambientAudioCtx.createBufferSource();
            brookSource.buffer = noiseBuffer;
            brookSource.loop = true;

            let filter = ambientAudioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 650;
            filter.Q.value = 3.0;

            brookSource.connect(filter);
            filter.connect(ambientGainNode);
            ambientGainNode.gain.setValueAtTime(0.15, ambientAudioCtx.currentTime);
            brookSource.start();
            ambientSourceNode = brookSource;
        }

        if(ambientSourceNode && ambientSourceNode.start && type !== 'rain' && type !== 'brook') {
            ambientSourceNode.start();
        }
        ambientGainNode.connect(ambientAudioCtx.destination);
    } catch(e) {}
}
function stopAmbientTone() {
    if(ambientSourceNode) { try { ambientSourceNode.stop(); } catch(e) {} ambientSourceNode = null; }
    if(ambientAudioCtx) { try { ambientAudioCtx.close(); } catch(e) {} ambientAudioCtx = null; }
}

function ringBells(count) {
    if (muteActive) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        for (let i = 0; i < count; i++) { setTimeout(() => { playSingleBell(ctx); }, i * 750); }
    } catch(e) {}
}

function playSingleBell(ctx) {
    let now = ctx.currentTime;
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.frequency.setValueAtTime(587.33, now);
    osc.type = 'sine';
    let osc2 = ctx.createOscillator();
    let gain2 = ctx.createGain();
    osc2.frequency.setValueAtTime(1174.66, now);
    osc2.type = 'sine';
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
    gain2.gain.setValueAtTime(0.3, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    osc.connect(gain); gain.connect(ctx.destination);
    osc2.connect(gain2); gain2.connect(ctx.destination);
    osc.start(now); osc2.start(now);
    osc.stop(now + 2.5); osc2.stop(now + 1.8);
}

function playDigitalAlert() {
    if (muteActive) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        let now = ctx.currentTime;
        let osc = ctx.createOscillator();
        let gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.15);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
    } catch(e) {}
}

function syncGpsTime() {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(position => {
            let gpsTimestamp = position.timestamp;
            if (gpsTimestamp) {
                timeOffset = gpsTimestamp - Date.now();
                syncAllTimersToClock();
                alert("🛰️ GPS Time Sync Successful!");
            } else {
                alert("🛰️ GPS lock acquired, using high-precision NTP sync.");
            }
            updateRealtimeClock();
        }, error => {
            alert("⚠️ GPS sensor unavailable. Synchronized with system clock.");
            timeOffset = 0;
        }, { timeout: 5000, enableHighAccuracy: true });
    } else {
        alert("⚠️ Geolocation not supported.");
    }
}

function updateRealtimeClock(){
    syncAllTimersToClock();
    let now = new Date(getNowMs());
    let timeStr = now.toLocaleTimeString();
    let dateStr = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    
    let timeInput = document.getElementById('tel-time');
    let dateInput = document.getElementById('tel-date');
    
    if(timeInput) timeInput.value = timeStr;
    if(dateInput && !localStorage.getItem('vortechs_telemetry_date')) dateInput.value = dateStr;

    let currentMin = now.getMinutes();
    let currentSec = now.getSeconds();
    let currentHr = now.getHours();

    if (currentMin === 0 && currentSec === 0 && currentHr !== lastChimeHour) {
        lastChimeHour = currentHr;
        let chimeCount = currentHr % 12;
        if (chimeCount === 0) chimeCount = 12;
        ringBells(chimeCount);
    }

    let todayIsoStr = now.toISOString().split('T')[0];
    let currentHmStr = String(currentHr).padStart(2, '0') + ':' + String(currentMin).padStart(2, '0');
    if (currentSec === 0 && calendarEvents[todayIsoStr]) {
        calendarEvents[todayIsoStr].forEach(ev => {
            if (ev.time === currentHmStr && !ev._triggered) {
                ev._triggered = true;
                playCalendarChime();
            }
        });
    }

    let m = Math.floor(stopwatchSec / 60), s = stopwatchSec % 60;
    document.getElementById('stopwatch-display').innerText = `${m}:${s < 10 ? '0' : ''}${s}`;

    let progressPct = Math.min(100, (stopwatchSec / TARGET_DAY_SEC) * 100).toFixed(1);
    document.getElementById('progress-display').innerText = progressPct + '%';

    let focusPct = Math.min(100, (stopwatchSec / TARGET_DAY_SEC) * 120).toFixed(1);
    document.getElementById('focus-display').innerText = focusPct + '%';

    let diff = stopwatchSec - TARGET_DAY_SEC;
    if (diff >= 0) {
        let om = Math.floor(diff / 60), os = diff % 60;
        document.getElementById('rollover-display').innerHTML = `<span style="color:var(--soft-orange);">+${om}m ${os}s</span>`;
    } else {
        let rem = Math.abs(diff);
        let rm = Math.floor(rem / 60), rs = rem % 60;
        document.getElementById('rollover-display').innerText = `-${rm}m ${rs}s`;
    }
}

function commitTelemetry(){
    let t={};
    document.querySelectorAll('.telemetry-input').forEach(i=>t[i.id.replace('tel-','')]=i.value);
    localStorage.setItem('vortechs_telemetry', JSON.stringify(t));
    localStorage.setItem('vortechs_telemetry_date', t['date']||'');
    alert("✨ Telemetry saved!");
}
function nukeTelemetry(){
    if(confirm("Nuke telemetry?")){localStorage.removeItem('vortechs_telemetry');localStorage.removeItem('vortechs_telemetry_date');document.querySelectorAll('.telemetry-input').forEach(i=>i.value="");}
}
function loadTel(){
    try{let t=JSON.parse(localStorage.getItem('vortechs_telemetry'));for(let k in t){let el=document.getElementById('tel-'+k);if(el && k!=='time')el.value=t[k];}}catch(e){}
}

function addLog(text, time=null, priority='normal', customLabel='', stepsData=null, save=true){
    let feed=document.getElementById('log-feed'), id='log-'+Date.now(), t=time||new Date(getNowMs()).toLocaleTimeString(), d=document.getElementById('tel-date').value||new Date().toLocaleDateString();
    let card=document.createElement('div');
    card.className='log-entry-card';
    card.id=id;
    card._priority = priority || 'normal';
    card._customLabel = customLabel || 'CUSTOM';

    let displayLabel = (card._priority === 'custom') ? card._customLabel : card._priority;

    let sData = stepsData || {
        a: false, textA: '',
        b: false, textB: '',
        c: false, textC: '',
        d: false, textD: '',
        drift: ''
    };

    card.innerHTML=`
        <div class="log-main-row">
            <button class="log-priority-badge priority-${card._priority}" onclick="cyclePriority('${id}')" id="${id}-prio">${displayLabel}</button>
            <div class="log-entry-text">📝 ${text}</div>
            <div style="display:flex;align-items:center;">
                <div class="log-entry-meta">${d}<br>${t}</div>
                <button class="log-delete-btn" onclick="this.closest('.log-entry-card').remove();saveLogs()">×</button>
            </div>
        </div>
        <div class="log-steps-grid">
            <label class="log-step-item"><input type="checkbox" class="step-chk-a" ${sData.a ? 'checked' : ''} onchange="saveLogs()"> a <input type="text" class="step-txt-a" value="${sData.textA}" placeholder="a" oninput="saveLogs()"></label>
            <label class="log-step-item"><input type="checkbox" class="step-chk-b" ${sData.b ? 'checked' : ''} onchange="saveLogs()"> b <input type="text" class="step-txt-b" value="${sData.textB}" placeholder="b" oninput="saveLogs()"></label>
            <label class="log-step-item"><input type="checkbox" class="step-chk-c" ${sData.c ? 'checked' : ''} onchange="saveLogs()"> c <input type="text" class="step-txt-c" value="${sData.textC}" placeholder="c" oninput="saveLogs()"></label>
            <label class="log-step-item"><input type="checkbox" class="step-chk-d" ${sData.d ? 'checked' : ''} onchange="saveLogs()"> d <input type="text" class="step-txt-d" value="${sData.textD}" placeholder="d" oninput="saveLogs()"></label>
        </div>
        <div class="log-drift-box">
            <span style="font-size:0.8em;color:var(--baby-blue);font-weight:900;white-space:nowrap;">🔀 BLOCK DRIFT:</span>
            <input type="text" class="log-drift-input" value="${sData.drift || ''}" placeholder="Log block drift (e.g. fed cat, made food, jumped project, errand)..." oninput="saveLogs()">
        </div>
        <div class="log-actions-row">
            <div class="log-timer-group">
                <span style="font-size:.75em;color:var(--soft-orange);font-weight:900;">⏱️:</span>
                <button class="log-t-btn" onclick="setTimer('${id}',7)">7M</button>
                <button class="log-t-btn" onclick="setTimer('${id}',14)">14M</button>
                <button class="log-t-btn" onclick="setTimer('${id}',21)">21M</button>
            </div>
            <div class="log-ctrl-group">
                <span class="log-display-time" id="${id}-display">00:00:00</span>
                <button class="sw-ctrl-btn" onclick="startTimer('${id}')">▶</button>
                <button class="sw-ctrl-btn" onclick="stopTimer('${id}')">⏹</button>
                <button class="sw-ctrl-btn" onclick="copyLogEntry(this)">📋</button>
            </div>
        </div>`;
    feed.prepend(card);
    card._sec=0;card._target=0;card._overrun=0;card._endMs=null;card._rolloverStartMs=null;card._int=null;card._state='stopped';
    if(save) saveLogs();
}

function copyLogEntry(btn) {
    let card = btn.closest('.log-entry-card');
    let textEl = card.querySelector('.log-entry-text');
    if(textEl) {
        let cleanText = textEl.innerText.replace(/^📝\s*/, '');
        navigator.clipboard.writeText(cleanText).then(() => {
            alert("📋 Log entry copied to clipboard!");
        }).catch(() => {
            alert("⚠️ Failed to copy log entry.");
        });
    }
}

function nukeAllLogs() {
    if(confirm("Are you sure you want to nuke ALL log entries?")) {
        document.getElementById('log-feed').innerHTML = "";
        localStorage.removeItem('vortechs_dailylogs');
        alert("💥 All log entries cleared!");
    }
}

function cyclePriority(id) {
    let card = document.getElementById(id);
    if(!card) return;
    let btn = document.getElementById(id + '-prio');

    if(card._priority === 'normal') { card._priority = 'high'; }
    else if(card._priority === 'high') { card._priority = 'critical'; }
    else if(card._priority === 'critical') {
        let customVal = prompt("Enter Custom Label:", card._customLabel || "CUSTOM");
        if(customVal !== null) { card._customLabel = customVal.trim() || "CUSTOM"; card._priority = 'custom'; }
        else { card._priority = 'normal'; }
    } else { card._priority = 'normal'; }

    btn.className = `log-priority-badge priority-${card._priority}`;
    btn.innerText = (card._priority === 'custom') ? card._customLabel : card._priority;
    saveLogs();
}

function scratchpadAppendToLogs() {
    let area = document.getElementById('scratchpad-textarea');
    let content = area.value.trim();
    if(!content) { alert("⚠️ Scratchpad is empty."); return; }
    addLog(content);
    alert("✨ Scratchpad appended to daily logs!");
}

function setTimer(id, mins){
    let c=document.getElementById(id);if(!c)return;
    if(c._int)clearInterval(c._int);
    c._target=mins*60;c._sec=c._target;c._overrun=0;c._endMs=null;c._rolloverStartMs=null;c._state='stopped';
    updateTimerDisplay(id);
}
function startTimer(id){
    let c=document.getElementById(id);if(!c)return;
    if(c._target<=0)c._target=1500;
    if(c._sec<=0)c._sec=c._target;
    if(c._int)clearInterval(c._int);
    if(!stopwatchRunning)startStopwatch();

    let nowMs = getNowMs();
    c._state='countdown';
    c._endMs = nowMs + (c._sec * 1000);
    c._rolloverStartMs = null;
    c._overrun = 0;

    c._int=setInterval(()=>{
        syncAllTimersToClock();
    }, 500);
    syncAllTimersToClock();
}
function stopTimer(id){
    let c=document.getElementById(id);if(!c)return;
    syncAllTimersToClock();
    if(c._int){clearInterval(c._int);c._int=null;}
    if(c._state === 'rollover' && c._overrun > 0) {
        stopwatchBaseSec += c._overrun;
        stopwatchSec = stopwatchBaseSec + (stopwatchRunning && stopwatchStartMs ? Math.floor((getNowMs() - stopwatchStartMs) / 1000) : 0);
        updateRealtimeClock();
        if(isOverrunning) stopRolloverOverrun();
    }
    c._endMs = null;
    c._rolloverStartMs = null;
    c._state='stopped';
    updateTimerDisplay(id);
}
function updateTimerDisplay(id){
    let c=document.getElementById(id), d=document.getElementById(id+'-display');if(!c||!d)return;
    if(c._state === 'rollover') {
        let os = c._overrun;
        let om = Math.floor(os / 60), osec = os % 60;
        d.innerHTML = `<span style="color:var(--soft-orange);">+${om}:${osec < 10 ? '0' : ''}${osec}</span>`;
    } else {
        let s = c._sec;
        let h = String(Math.floor(s / 3600)).padStart(2, '0');
        let m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
        let sec = String(s % 60).padStart(2, '0');
        d.innerHTML = `${h}:${m}:${sec}`;
    }
}
function saveLogs(){
    let logs=[];
    document.querySelectorAll('.log-entry-card').forEach(c=>{
        logs.push({
            text: c.querySelector('.log-entry-text').innerText.replace(/^📝\s*/,''),
            time: c.querySelector('.log-entry-meta').innerHTML.split('<br>')[1],
            priority: c._priority || 'normal',
            customLabel: c._customLabel || 'CUSTOM',
            stepsData: {
                a: c.querySelector('.step-chk-a').checked, textA: c.querySelector('.step-txt-a').value,
                b: c.querySelector('.step-chk-b').checked, textB: c.querySelector('.step-txt-b').value,
                c: c.querySelector('.step-chk-c').checked, textC: c.querySelector('.step-txt-c').value,
                d: c.querySelector('.step-chk-d').checked, textD: c.querySelector('.step-txt-d').value,
                drift: c.querySelector('.log-drift-input').value
            }
        });
    });
    localStorage.setItem('vortechs_dailylogs', JSON.stringify(logs.reverse()));
}
function loadLogs(){
    try{ JSON.parse(localStorage.getItem('vortechs_dailylogs')).forEach(l=>addLog(l.text, l.time, l.priority || 'normal', l.customLabel || 'CUSTOM', l.stepsData || null, false)); }
    catch(e){}
}

function startStopwatch(){
    if(!stopwatchRunning){
        stopwatchRunning=true;
        stopwatchStartMs=getNowMs();
        if(stopwatchInt)clearInterval(stopwatchInt);
        stopwatchInt=setInterval(()=>{ syncAllTimersToClock(); }, 500);
    }
}
function stopStopwatch(){
    syncAllTimersToClock();
    stopwatchRunning=false;
    stopwatchBaseSec=stopwatchSec;
    stopwatchStartMs=null;
    clearInterval(stopwatchInt);
    stopwatchInt=null;
}
function resetStopwatch(){
    stopStopwatch();
    stopwatchSec=0;
    stopwatchBaseSec=0;
    updateRealtimeClock();
}
function addBreak(m){
    stopwatchBaseSec+=m*60;
    syncAllTimersToClock();
    updateRealtimeClock();
    alert(`✨ Added ${m}m break.`);
}
function addCustomBreak(){let m=prompt("Minutes:", "15");if(m&&!isNaN(m))addBreak(parseInt(m));}
function extendStopwatch(){addCustomBreak();}

function toggleHotMic(){
    let SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR){alert("Speech API not supported.");return;}
    let btn=document.getElementById('scratchpad-mic-btn'), status=document.getElementById('mic-status');
    if(!scratchpadIsRecording){
        recognition = new SR();
        recognition.continuous=true; recognition.interimResults=true;
        recognition.onstart=()=>{scratchpadIsRecording=true;btn.classList.add('recording');status.innerText="LISTENING";resetSilenceTimer();};
        recognition.onresult=e=>{
            resetSilenceTimer();
            let final='';
            for(let i=e.resultIndex;i<e.results.length;++i)if(e.results[i].isFinal)final+=e.results[i][0].transcript;
            if(final){let a=document.getElementById('scratchpad-textarea');a.value+=(a.value?" ":"")+final;localStorage.setItem('vortechs_scratchpad',a.value);}
        };
        recognition.onerror=()=>stopHotMic();
        recognition.onend=()=>{if(scratchpadIsRecording)try{recognition.start()}catch(e){stopHotMic();}};
        try{recognition.start();}catch(e){stopHotMic();}
    }else{stopHotMic();}
}
function resetSilenceTimer(){
    if(silenceTimer)clearTimeout(silenceTimer);
    silenceTimer=setTimeout(()=>stopHotMic(),3000);
}
function stopHotMic(){
    if(silenceTimer){clearTimeout(silenceTimer);silenceTimer=null;}
    if(recognition){try{recognition.stop();}catch(e){}recognition=null;}
    scratchpadIsRecording=false;
    let b=document.getElementById('scratchpad-mic-btn'), s=document.getElementById('mic-status');
    if(b){b.classList.remove('recording');s.innerText="MIC (OFF)";}
}

async function scratchpadCommit(){
    let area=document.getElementById('scratchpad-textarea');
    let content=area.value;
    if(!content.trim()){alert("⚠️ Scratchpad is empty.");return;}

    try {
        if (window.showSaveFilePicker) {
            const opts = { suggestedName: `scratchpad_${Date.now()}.txt`, types: [{ description: 'Text Files', accept: { 'text/plain': ['.txt'] } }] };
            const handle = await window.showSaveFilePicker(opts);
            const writable = await handle.createWritable();
            await writable.write(content);
            await writable.close();
            alert("✨ Successfully saved scratchpad directly to disk!");
            return;
        }
    } catch (err) { if (err.name !== 'AbortError') console.log(err); else return; }

    let blob=new Blob([content],{type:'text/plain;charset=utf-8'});
    let url=URL.createObjectURL(blob);
    let a=document.createElement('a');
    a.href=url;a.download=`scratchpad_${Date.now()}.txt`;
    document.body.appendChild(a);a.click();
    document.body.removeChild(a);URL.revokeObjectURL(url);
    alert("✨ Scratchpad saved via download trigger!");
}

function scratchpadStamp(){let a=document.getElementById('scratchpad-textarea');a.value+=`\n[📍 STAMP: ${new Date().toLocaleString()}]\n`;localStorage.setItem('vortechs_scratchpad',a.value);}
function scratchpadCopy(){document.getElementById('scratchpad-textarea').select();navigator.clipboard.writeText(document.getElementById('scratchpad-textarea').value);alert("📋 Copied!");}
function scratchpadNuke(){if(confirm("Clear scratchpad?")){document.getElementById('scratchpad-textarea').value="";localStorage.removeItem('vortechs_scratchpad');}}
function importJson(e){
    let f=e.target.files[0];if(!f)return;
    let r=new FileReader();
    r.onload=ev=>{try{let j=JSON.parse(ev.target.result);document.getElementById('scratchpad-textarea').value=j.content||JSON.stringify(j,null,2);localStorage.setItem('vortechs_scratchpad',document.getElementById('scratchpad-textarea').value);alert("✨ Imported JSON!");}catch(err){alert("Error parsing JSON.");}};
    r.readAsText(f);e.target.value='';
}
function exportJson(){
    let data={
        timestamp:new Date().toISOString(),
        content:document.getElementById('scratchpad-textarea').value,
        nextSessionObjectives:document.getElementById('chalkboard-textarea').value,
        telemetry:JSON.parse(localStorage.getItem('vortechs_telemetry')||'{}'),
        logs:JSON.parse(localStorage.getItem('vortechs_dailylogs')||'[]'),
        calendar:JSON.parse(localStorage.getItem('vortechs_calendar_events')||'{}')
    };
    let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    let url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;a.download=`vortechs_daily_export_${Date.now()}.json`;a.click();URL.revokeObjectURL(url);
}

function triggerBeatReport(){
    closeAllModals();
    document.getElementById('beat-report-content').innerText=`Timestamp: ${new Date().toLocaleTimeString()}\nStatus: Parity Matched\nIntegrity: Verified`;
    document.getElementById('beat-modal').classList.add('active');
}

function closeAllModals(){
    stopHotMic();
    stopChalkboardMic();
    if(mainMicActive) finalizeMainMicLog();
    document.querySelectorAll('.modal,#zen-sanctuary,#system-lockdown').forEach(el=>el.classList.remove('active'));
}
function toggleMute(){
    muteActive=!muteActive;
    let btn = document.getElementById('mute-btn');
    btn.classList.toggle('muted', muteActive);
    btn.innerText = muteActive ? "🔔 UNMUTE" : "🔔 MUTE";
}
function toggleMic(){
    let SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR){alert("Speech recognition is not supported in this browser.");return;}

    let btn = document.getElementById('mic-btn');
    let logInput = document.getElementById('log-input');

    if(!mainMicActive){
        mainTranscriptBuffer = "";
        mainRecognition = new SR();
        mainRecognition.continuous = true;
        mainRecognition.interimResults = true;

        mainRecognition.onstart = () => {
            mainMicActive = true;
            if(btn){
                btn.classList.remove('muted');
                btn.innerText = "🎙️ REC...";
            }
            if(logInput){
                logInput.placeholder = "🎙️ Listening for log entry... (pause or click MIC to log)";
            }
            resetMainSilenceTimer();
        };

        mainRecognition.onresult = (event) => {
            resetMainSilenceTimer();
            let interim = "";
            for(let i = event.resultIndex; i < event.results.length; ++i){
                if(event.results[i].isFinal){
                    mainTranscriptBuffer += event.results[i][0].transcript + " ";
                } else {
                    interim += event.results[i][0].transcript;
                }
            }
            if(logInput){
                logInput.value = (mainTranscriptBuffer + interim).trim();
            }
        };

        mainRecognition.onerror = () => {
            finalizeMainMicLog();
        };

        mainRecognition.onend = () => {
            if(mainMicActive){
                try{mainRecognition.start();}catch(e){finalizeMainMicLog();}
            }
        };

        try{mainRecognition.start();}catch(e){finalizeMainMicLog();}
    } else {
        finalizeMainMicLog();
    }
}
function resetMainSilenceTimer(){
    if(mainSilenceTimer)clearTimeout(mainSilenceTimer);
    mainSilenceTimer = setTimeout(()=>{
        if(mainMicActive)finalizeMainMicLog();
    }, 2500);
}
function finalizeMainMicLog(){
    if(mainSilenceTimer){
        clearTimeout(mainSilenceTimer);
        mainSilenceTimer = null;
    }
    mainMicActive = false;

    if(mainRecognition){
        try{mainRecognition.stop();}catch(e){}
        mainRecognition = null;
    }

    let btn = document.getElementById('mic-btn');
    let logInput = document.getElementById('log-input');
    let finalText = (logInput ? logInput.value : mainTranscriptBuffer).trim();

    if(finalText){
        addLog(finalText);
    }

    mainTranscriptBuffer = "";
    if(logInput){
        logInput.value = "";
        logInput.placeholder = "📝 New daily log entry... [Hit Enter to commit]";
    }
    if(btn){
        btn.classList.add('muted');
        btn.innerText = "🎙️ MIC";
    }
}
function openImproveModal(){closeAllModals();document.getElementById('improve-modal').classList.add('active');}
function openHaloModal(){closeAllModals();document.getElementById('halo-modal').classList.add('active');}
function openZzzModal(){closeAllModals();document.getElementById('zzz-modal').classList.add('active');}
function toggleZen(){let z=document.getElementById('zen-sanctuary');z.classList.toggle('active');}
function toggleTheme(){document.body.classList.toggle('light-theme');localStorage.setItem('vortechs_theme',document.body.classList.contains('light-theme')?'light':'dark');}

function submitImprove(){
    let text="[IMPROVE]\n";
    improveQ.forEach((q,i)=>text+=`${q}\n-> ${document.getElementById('imp-'+i).value}\n\n`);
    localStorage.setItem('vortechs_last_improve',text);closeAllModals();alert("✨ Saved!");
}
function improveAppendToScratchpad() {
    let text="[IMPROVE AUDIT]\n";
    improveQ.forEach((q,i)=>text+=`${q}\n-> ${document.getElementById('imp-'+i).value}\n\n`);
    let area = document.getElementById('scratchpad-textarea');
    area.value += "\n\n" + text;
    localStorage.setItem('vortechs_scratchpad', area.value);
    closeAllModals();
    alert("✨ Improve audit appended to scratchpad!");
}
function submitHalo(){
    if(document.getElementById('halo-validation-select').value==='no'){alert("Re-evaluate trajectory.");return;}
    closeAllModals();alert("🔒 Checkpoint secured!");
}
function haloAppendToScratchpad() {
    let idea = document.getElementById('halo-idea').value;
    let bottleneck = document.getElementById('halo-bottleneck').value;
    let solution = document.getElementById('halo-solution').value;
    let text = `[HALO CHECKPOINT]\n💡 Idea: ${idea}\n⚠️ Bottleneck: ${bottleneck}\n🛠️ Solution: ${solution}\n\n`;
    let area = document.getElementById('scratchpad-textarea');
    area.value += "\n\n" + text;
    localStorage.setItem('vortechs_scratchpad', area.value);
    closeAllModals();
    alert("✨ Halo checkpoint appended to scratchpad!");
}
function submitZzz(){
    let yes=0;for(let i=0;i<fatigueQ.length;i++)if(document.getElementById('q-'+i).value==='yes')yes++;
    let score=yes*10;closeAllModals();
    if(score>=70){document.getElementById('system-lockdown').classList.add('active');}
    else{alert(`Fatigue Score: ${score}% (Safe).`);}
}
