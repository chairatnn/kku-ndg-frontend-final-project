// --- ประกาศตัวแปรและ URL สำหรับดึงข้อมูล ---
const articleContainer = document.getElementById('articleContainer');
const savedList = document.getElementById('savedList');
const btnClear = document.getElementById('btnClear');
const saveCountBadge = document.getElementById('saveCount');
const API_URL = "https://jsonplaceholder.typicode.com/posts?_limit=6";

// ฟังก์ชัน 1: ไปขอดึงบทความ
async function fetchArticles() {
    try {
        // 1.1 ดึงข้อมูลจาก API แล้วแปลงผลลัพธ์เป็น JSON
        const response = await fetch(API_URL);
        const articles = await response.json();
        
        // 1.2 วนลูปสร้าง HTML ของแต่ละบทความ
        articleContainer.innerHTML = ""; // ล้าง Loading text
        articles.forEach(article => {
            const shortBody = article.body.length > 80 
                ? article.body.substring(0, 80) + "..." 
                : article.body;

            const card = `
                <div class="col-md-6">
                    <div class="card h-100 border-0 shadow-sm rounded-3">
                        <div class="card-body">
                            <h5 class="card-title fw-bold">${article.title}</h5>
                            <p class="card-text text-muted small">${shortBody}</p>
                            <button class="btn btn-primary btn-sm w-100 mt-2 fw-bold" 
                                onclick="saveToReadLater(${article.id}, '${article.title.replace(/'/g, "\\'")}')">
                                <i class="far fa-bookmark me-1"></i> บันทึกไว้อ่านทีหลัง
                            </button>
                        </div>
                    </div>
                </div>
            `;
            // 1.3 นำไปแปะบนหน้าจอ
            articleContainer.insertAdjacentHTML('beforeend', card);
        });
    } catch (error) {
        articleContainer.innerHTML = `<div class="text-danger text-center w-100">เกิดข้อผิดพลาดในการโหลดข้อมูล</div>`;
        console.error("Error fetching articles:", error);
    }
}

// ฟังก์ชัน 2: บันทึกบทความ
function saveToReadLater(id, title) {
    // 2.1 อ่านข้อมูลเก่าออกมาก่อน (ถ้าไม่มีให้เป็น Array ว่าง [])
    let saved = JSON.parse(localStorage.getItem('readingList')) || [];

    // 2.2 ตรวจสอบข้อมูลซ้ำ
    if (saved.some(item => item.id === id)) {
        alert("คุณบันทึกบทความนี้ไปแล้ว!");
        return;
    }

    // 2.3 เอาของใหม่ใส่เข้า Array แล้ว Save ทับลงใน localStorage
    saved.push({ id, title });
    localStorage.setItem('readingList', JSON.stringify(saved));

    // 2.4 สั่งอัปเดตหน้าจอฝั่งขวา
    loadSavedArticles();
}

// ฟังก์ชัน 3: ดึงบทความที่เซฟไว้ มาแสดงในฝั่งขวา
function loadSavedArticles() {
    // 3.1 อ่านข้อมูลจาก localStorage ออกมา
    const saved = JSON.parse(localStorage.getItem('readingList')) || [];
    saveCountBadge.innerText = saved.length;

    // 3.2 ถ้าไม่มีข้อมูลเลย ให้แสดงข้อความ
    if (saved.length === 0) {
        savedList.innerHTML = `<div class="text-muted small text-center p-4">ยังไม่มีบทความที่บันทึกไว้</div>`;
        return;
    }

    // 3.3 ถ้ามีข้อมูล ให้สร้าง HTML List Group
    savedList.innerHTML = saved.map(item => `
        <div class="list-group-item d-flex justify-content-between align-items-center">
            <span class="small text-truncate me-2">${item.title}</span>
            <button class="btn btn-link btn-sm btn-remove" onclick="removeOne(${item.id})">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

// ฟังก์ชัน 4: ลบทีละอัน
function removeOne(id) {
    // 4.2 อ่านข้อมูลออกมา
    let saved = JSON.parse(localStorage.getItem('readingList')) || [];
    
    // 4.3 กรองเอาเฉพาะตัวที่ id ไม่ตรง
    saved = saved.filter(item => item.id !== id);
    
    // 4.4 Save กลับลงไปใหม่ และอัปเดตหน้าจอ
    localStorage.setItem('readingList', JSON.stringify(saved));
    loadSavedArticles();
}

// ฟังก์ชัน 5: ปุ่มล้างรายการทั้งหมด
btnClear.addEventListener('click', () => {
    // 5.1 แสดง confirm ถาม
    if (confirm("คุณต้องการล้างรายการทั้งหมดใช่หรือไม่?")) {
        // 5.2 ลบข้อมูลใน localStorage ทิ้งทั้งหมด
        localStorage.removeItem('readingList');
        loadSavedArticles();
    }
});

// เรียกใช้ฟังก์ชัน สั่งให้โหลดบทความและรายการโปรดทันทีที่เปิดเว็บ
window.onload = () => {
    fetchArticles();
    loadSavedArticles();
};