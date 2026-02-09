/* =========================================
   ❤️ CONFIGURACIÓN DE FELIX ❤️
   Edita los links aquí abajo.
   ========================================= */

const CONFIG = {
    // Tus canciones (Pega los links de Vercel Blob u otros)
    music: [
        { name: "Primera Cancion", url: "https://ve4cph18rkbrdots.public.blob.vercel-storage.com/WhatsApp-Audio-2026-02-09-at-1.11.34-PM.mp3" }, // EJEMPLO
        { name: "Segunda Cancion", url: "https://ve4cph18rkbrdots.public.blob.vercel-storage.com/Te%20Amare.mp3" },
        { name: "Tercera Cancion", url: "https://ve4cph18rkbrdots.public.blob.vercel-storage.com/no%20hay%20nadie%20mas%20.mp3" }
    ],
    
    // Tus fotos precargadas (Pega los links de las imágenes)
    photos: [
        "https://ve4cph18rkbrdots.public.blob.vercel-storage.com/WhatsApp%20Image%202026-02-09%20at%201.17.28%20PM%20%281%29.jpeg", // Link Foto 1 (EJEMPLO)
        "https://ve4cph18rkbrdots.public.blob.vercel-storage.com/WhatsApp%20Image%202026-02-09%20at%201.17.29%20PM.jpeg", // Link Foto 2
        "https://ve4cph18rkbrdots.public.blob.vercel-storage.com/WhatsApp%20Image%202026-02-09%20at%201.17.30%20PM.jpeg",
        "https://ve4cph18rkbrdots.public.blob.vercel-storage.com/WhatsApp%20Image%202026-02-09%20at%201.17.28%20PM.jpeg" // Link Foto 3
    ]
};

/* =========================================
   🚀 LÓGICA DEL SISTEMA
   ========================================= */

// 1. PANTALLA DE BIENVENIDA & AUTOPLAY
const enterBtn = document.getElementById('enterBtn');
const welcomeScreen = document.getElementById('welcome-screen');
const mainContent = document.getElementById('main-content');
const audioPlayer = document.getElementById('audioPlayer');

enterBtn.addEventListener('click', () => {
    // Ocultar pantalla de bienvenida
    welcomeScreen.style.opacity = '0';
    setTimeout(() => welcomeScreen.style.display = 'none', 1000);
    
    // Mostrar contenido principal
    mainContent.style.opacity = '1';
    
    // Iniciar Música
    initMusicPlayer();
});

// 2. INICIALIZAR REPRODUCTOR
function initMusicPlayer() {
    const select = document.getElementById('songSelect');
    
    // Llenar el select con tus canciones
    CONFIG.music.forEach((song, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.text = song.name;
        select.appendChild(option);
    });

    // Cargar primera canción y reproducir
    if (CONFIG.music.length > 0) {
        playSong(0);
    }

    // Evento cambio de canción
    select.addEventListener('change', (e) => {
        playSong(e.target.value);
    });
}

function playSong(index) {
    audioPlayer.src = CONFIG.music[index].url;
    audioPlayer.play().catch(e => console.log("Esperando interacción..."));
    document.getElementById('musicStatus').innerText = "🎵 " + CONFIG.music[index].name;
}

// Subir música personalizada
document.getElementById('uploadMusic').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        audioPlayer.src = URL.createObjectURL(file);
        audioPlayer.play();
        document.getElementById('musicStatus').innerText = "🎵 " + file.name;
    }
});

// 3. CARGAR GALERÍA ESTÁTICA (TUS FOTOS)
const staticGallery = document.getElementById('staticGallery');
CONFIG.photos.forEach(url => {
    const img = document.createElement('img');
    img.src = url;
    img.classList.add('static-photo');
    img.onclick = () => window.open(url, '_blank'); // Abrir al hacer click
    staticGallery.appendChild(img);
});

// 4. RELOJ
setInterval(() => {
    const now = new Date();
    document.getElementById('clock').innerText = now.toLocaleTimeString();
    document.getElementById('date').innerText = now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}, 1000);

// 5. BASE DE DATOS (INDEXEDDB) PARA SUBIDAS DE ELLA
const dbName = "LizRomanceDB";
let db;
const request = indexedDB.open(dbName, 1);

request.onupgradeneeded = (e) => {
    db = e.target.result;
    if (!db.objectStoreNames.contains("media")) {
        db.createObjectStore("media", { keyPath: "id", autoIncrement: true });
    }
};
request.onsuccess = (e) => {
    db = e.target.result;
    loadMediaFromDB();
};

document.getElementById('mediaUpload').addEventListener('change', (e) => {
    Array.from(e.target.files).forEach(file => {
        const transaction = db.transaction(["media"], "readwrite");
        transaction.objectStore("media").add({ file: file, type: file.type, date: new Date() });
        renderMediaItem(file, file.type);
    });
});

function loadMediaFromDB() {
    const transaction = db.transaction(["media"], "readonly");
    transaction.objectStore("media").getAll().onsuccess = (e) => {
        e.target.result.forEach(item => renderMediaItem(item.file, item.type));
    };
}

function renderMediaItem(fileBlob, type) {
    const url = URL.createObjectURL(fileBlob);
    let element;
    if (type.startsWith('image/')) {
        element = document.createElement('img');
        element.src = url;
        element.classList.add('media-item');
    } else {
        element = document.createElement('video');
        element.src = url;
        element.controls = true;
        element.classList.add('media-item');
        // Pausar música si ve un video
        element.onplay = () => audioPlayer.pause();
        element.onpause = () => audioPlayer.play();
        element.onended = () => audioPlayer.play();
    }
    document.getElementById('mediaGrid').prepend(element);
}

// 6. POEMAS & NOTAS (LOCALSTORAGE)
const setupStorage = (key, listId, inputId, btnId) => {
    const list = document.getElementById(listId);
    const input = document.getElementById(inputId);
    const data = JSON.parse(localStorage.getItem(key)) || [];

    const render = () => {
        list.innerHTML = '';
        data.forEach((item, i) => {
            const div = document.createElement('div');
            div.className = 'glass-panel';
            div.style.textAlign = 'left';
            div.style.marginBottom = '10px';
            div.innerHTML = `<p>${item}</p><button onclick="deleteItem('${key}', ${i})" style="color:red; background:none; border:none; float:right;">x</button>`;
            list.prepend(div);
        });
    };

    document.getElementById(btnId).addEventListener('click', () => {
        if (input.value.trim()) {
            data.push(input.value.trim());
            localStorage.setItem(key, JSON.stringify(data));
            render();
            input.value = '';
        }
    });
    render();
};

window.deleteItem = (key, index) => {
    const data = JSON.parse(localStorage.getItem(key));
    data.splice(index, 1);
    localStorage.setItem(key, JSON.stringify(data));
    location.reload(); // Recarga rápida para actualizar listas
};

setupStorage('lizPoems', 'poemsList', 'poemInput', 'savePoemBtn');
setupStorage('lizNotes', 'notesList', 'noteInput', 'addNoteBtn');

// 7. CORAZONES
setInterval(() => {
    const h = document.createElement('div');
    h.className = 'heart';
    h.innerText = '❤️';
    h.style.left = Math.random() * 100 + 'vw';
    h.style.animationDuration = Math.random() * 3 + 3 + 's';
    h.style.fontSize = Math.random() * 20 + 10 + 'px';
    document.getElementById('heartsContainer').appendChild(h);
    setTimeout(() => h.remove(), 6000);
}, 500);