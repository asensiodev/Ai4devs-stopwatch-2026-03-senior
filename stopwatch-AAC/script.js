/**
 * Utility class for time formatting
 */
class TimeFormatter {
    static formatStopwatch(ms) {
        // CORRECCIÓN PUNTO 4: Redondear los milisegundos para evitar decimales infinitos
        const flooredMs = Math.floor(ms);
        const totalSeconds = Math.floor(flooredMs / 1000);
        
        const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const seconds = String(totalSeconds % 60).padStart(2, '0');
        const milliseconds = String(flooredMs % 1000).padStart(3, '0');
        
        return `<span class="main-time">${hours}:${minutes}:${seconds}</span><span class="ms">.${milliseconds}</span>`;
    }

    static formatCountdown(seconds) {
        const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
        const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
        const s = String(seconds % 60).padStart(2, '0');
        return `<span class="main-time">${h}:${m}:${s}</span>`;
    }
}

/**
 * Sound Manager for generating native alerts
 */
class SoundManager {
    static playAlarm() {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        for (let i = 0; i < 3; i++) {
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + (i * 0.4));
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime + (i * 0.4));
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (i * 0.4) + 0.2);
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.start(audioCtx.currentTime + (i * 0.4));
            oscillator.stop(audioCtx.currentTime + (i * 0.4) + 0.2);
        }
    }
}

/**
 * Stopwatch Core Logic
 */
class Stopwatch {
    constructor(onTick) {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.isRunning = false;
        this.onTick = onTick;
        this.animationFrame = null;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.startTime = performance.now() - this.elapsedTime;
        this.tick();
    }

    pause() {
        if (!this.isRunning) return;
        this.isRunning = false;
        cancelAnimationFrame(this.animationFrame);
    }

    reset() {
        this.pause();
        this.elapsedTime = 0;
        this.onTick(0);
    }

    tick = () => {
        if (!this.isRunning) return;
        this.elapsedTime = performance.now() - this.startTime;
        this.onTick(this.elapsedTime);
        this.animationFrame = requestAnimationFrame(this.tick);
    }
}

/**
 * Countdown Core Logic
 */
class Countdown {
    constructor(onTick, onComplete) {
        this.totalSeconds = 0;
        this.remainingSeconds = 0;
        this.isRunning = false;
        this.endTime = 0;
        this.onTick = onTick;
        this.onComplete = onComplete;
        this.animationFrame = null;
    }

    set(seconds) {
        this.totalSeconds = seconds;
        this.remainingSeconds = seconds;
        this.onTick(this.remainingSeconds);
    }

    start() {
        if (this.isRunning || this.remainingSeconds <= 0) return;
        this.isRunning = true;
        this.endTime = performance.now() + (this.remainingSeconds * 1000);
        this.tick();
    }

    pause() {
        if (!this.isRunning) return;
        this.isRunning = false;
        cancelAnimationFrame(this.animationFrame);
    }

    reset() {
        this.pause();
        this.remainingSeconds = 0;
        this.totalSeconds = 0;
        this.onTick(0);
    }

    tick = () => {
        if (!this.isRunning) return;
        const now = performance.now();
        const remainingMs = this.endTime - now;

        if (remainingMs <= 0) {
            this.remainingSeconds = 0;
            this.isRunning = false;
            this.onTick(0);
            this.onComplete();
            return;
        }

        this.remainingSeconds = Math.ceil(remainingMs / 1000);
        this.onTick(this.remainingSeconds);
        this.animationFrame = requestAnimationFrame(this.tick);
    }
}

/**
 * Application Controller (UI & DOM Bindings)
 */
class AppController {
    constructor() {
        this.views = document.querySelectorAll('.view');
        this.swDisplay = document.getElementById('stopwatch-display');
        this.cdDisplay = document.getElementById('countdown-display');
        
        document.getElementById('btn-nav-stopwatch').addEventListener('click', () => this.switchView('view-stopwatch'));
        document.getElementById('btn-nav-countdown').addEventListener('click', () => this.switchView('view-countdown'));
        document.querySelectorAll('.back-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchView(e.target.dataset.target));
        });

        this.initStopwatch();
        this.initCountdown();
    }

    switchView(viewId) {
        this.views.forEach(v => v.classList.remove('active'));
        document.getElementById(viewId).classList.add('active');
    }

    initStopwatch() {
        this.sw = new Stopwatch((ms) => {
            this.swDisplay.innerHTML = TimeFormatter.formatStopwatch(ms);
        });

        const startPauseBtn = document.getElementById('sw-start-pause');
        const clearBtn = document.getElementById('sw-clear');

        startPauseBtn.addEventListener('click', () => {
            if (this.sw.isRunning) {
                this.sw.pause();
                startPauseBtn.textContent = 'Reanudar';
                startPauseBtn.className = 'btn btn-primary';
            } else {
                this.sw.start();
                startPauseBtn.textContent = 'Pausar';
                startPauseBtn.className = 'btn btn-danger';
            }
        });

        clearBtn.addEventListener('click', () => {
            this.sw.reset();
            startPauseBtn.textContent = 'Iniciar';
            startPauseBtn.className = 'btn btn-primary';
        });
    }

    initCountdown() {
        const setupContainer = document.getElementById('countdown-setup');
        const runningDisplay = document.getElementById('countdown-running-display');
        this.cdStartPauseBtn = document.getElementById('cd-start-pause');
        const cdClearBtn = document.getElementById('cd-clear');
        
        // Referencias a inputs
        const inputH = document.getElementById('cd-input-h');
        const inputM = document.getElementById('cd-input-m');
        const inputS = document.getElementById('cd-input-s');

        // Formatear inputs al salir de ellos para que siempre tengan dos dígitos (ej: "5" -> "05")
        [inputH, inputM, inputS].forEach(input => {
            input.addEventListener('blur', (e) => {
                let val = parseInt(e.target.value) || 0;
                e.target.value = String(val).padStart(2, '0');
            });
        });

        this.cd = new Countdown(
            (seconds) => { this.cdDisplay.innerHTML = TimeFormatter.formatCountdown(seconds); },
            () => { this.handleCountdownComplete(); }
        );

        this.cdStartPauseBtn.addEventListener('click', () => {
            // Si el temporizador no está seteado y no está corriendo, leemos los inputs
            if (this.cd.totalSeconds === 0 && !this.cd.isRunning) {
                const h = parseInt(inputH.value) || 0;
                const m = parseInt(inputM.value) || 0;
                const s = parseInt(inputS.value) || 0;
                
                const totalSeconds = (h * 3600) + (m * 60) + s;
                if (totalSeconds === 0) return; // No iniciar si es 00:00:00
                
                this.cd.set(totalSeconds);
                setupContainer.classList.add('hidden');
                runningDisplay.classList.remove('hidden');
            }

            // Alternar Play/Pause
            if (this.cd.isRunning) {
                this.cd.pause();
                this.cdStartPauseBtn.textContent = 'Reanudar';
                this.cdStartPauseBtn.className = 'btn btn-primary';
            } else {
                this.cd.start();
                this.cdStartPauseBtn.textContent = 'Pausar';
                this.cdStartPauseBtn.className = 'btn btn-danger';
            }
        });

        cdClearBtn.addEventListener('click', () => {
            this.cd.reset();
            setupContainer.classList.remove('hidden');
            runningDisplay.classList.add('hidden');
            this.cdStartPauseBtn.textContent = 'Iniciar';
            this.cdStartPauseBtn.className = 'btn btn-primary';
            
            // Opcional: Reiniciar inputs a 00
            // inputH.value = "00"; inputM.value = "00"; inputS.value = "00";
        });
    }

    handleCountdownComplete() {
        this.cdStartPauseBtn.textContent = '¡Terminado!';
        this.cdStartPauseBtn.className = 'btn btn-success';
        SoundManager.playAlarm();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AppController();
});