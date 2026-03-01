/**
 * article.js - เวอร์ชันแก้ไขปัญหารูปภาพไม่แสดง (Image Fallback)
 */

const articleContainer = document.getElementById('articleContainer');
const savedList = document.getElementById('savedList');
const saveCountBadge = document.getElementById('saveCount');

const API_URL = "https://dev.to/api/articles?per_page=10";

// ฟังก์ชันดึงบทความ
async function fetchArticles() {
    try {
        const response = await fetch(API_URL);
        const articles = await response.json();
        renderArticles(articles);
    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

// ฟังก์ชันแสดงผลการ์ดบทความ
function renderArticles(articles) {
    articleContainer.innerHTML = ""; 
    
    articles.forEach(article => {
        // --- ส่วนการจัดการรูปภาพ (สำคัญ) ---
        // 1. ลองดึง cover_image (รูปใหญ่) 
        // 2. ถ้าไม่มี ให้ลองดึง social_image (รูปสำหรับแชร์)
        // 3. ถ้าไม่มีทั้งคู่ ให้ใช้รูป Placeholder ที่เราเตรียมไว้
        const imageSrc = article.cover_image || 
                         article.social_image || 
                         'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?q=80&w=500&auto=format&fit=crop'; 

        const rawDescription = article.description || "";
        const shortBody = rawDescription.length > 80 
            ? rawDescription.substring(0, 80) + "..." 
            : rawDescription || "คลิกเพื่ออ่านรายละเอียดเพิ่มเติมของบทความนี้";

        const card = `
            <div class="col-md-6 mb-4">
                <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden article-card">
                    <!-- ใช้ onerror เพื่อกันเหนียว หาก URL รูปที่ได้มาเข้าถึงไม่ได้ ให้เปลี่ยนเป็นรูปสำรองทันที -->
                    <img src="${imageSrc}" 
                         class="card-img-top" 
                         alt="article cover" 
                         style="height: 180px; object-fit: cover;"
                         onerror="this.src='https://via.placeholder.com/400x200?text=KKU+Library+Hub'">
                    
                    <div class="card-body d-flex flex-column">
                        <div class="mb-2">
                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle">
                                ${article.tag_list[0] || 'Technology'}
                            </span>
                        </div>
                        <h6 class="card-title fw-bold text-dark mb-2">${article.title || 'Untitled'}</h6>
                        <p class="card-text text-muted small flex-grow-1">${shortBody}</p>
                        
                        <div class="d-flex gap-2 mt-3">
                            <a href="${article.url}" target="_blank" class="btn btn-outline-dark btn-sm flex-grow-1">อ่านต่อ</a>
                            <button class="btn btn-primary btn-sm px-3" 
                                onclick="saveArticle(${article.id}, '${(article.title || "Untitled").replace(/'/g, "\\'")}')">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        articleContainer.insertAdjacentHTML('beforeend', card);
    });
}

// ส่วนของ LocalStorage (เหมือนเดิม)
function saveArticle(id, title) {
    let saved = JSON.parse(localStorage.getItem('readingList')) || [];
    if (saved.some(item => item.id === id)) return;
    saved.push({ id, title });
    localStorage.setItem('readingList', JSON.stringify(saved));
    loadSavedArticles();
}

function loadSavedArticles() {
    const saved = JSON.parse(localStorage.getItem('readingList')) || [];
    saveCountBadge.innerText = saved.length;
    if (saved.length === 0) {
        savedList.innerHTML = `<div class="text-muted small text-center p-4">ไม่มีรายการที่บันทึก</div>`;
        return;
    }
    savedList.innerHTML = saved.map(item => `
        <div class="list-group-item d-flex justify-content-between align-items-center border-0 border-bottom py-2">
            <span class="small text-truncate me-2">${item.title}</span>
            <button class="btn btn-link btn-sm text-danger p-0" onclick="removeArticle(${item.id})">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function removeArticle(id) {
    let saved = JSON.parse(localStorage.getItem('readingList')) || [];
    saved = saved.filter(item => item.id !== id);
    localStorage.setItem('readingList', JSON.stringify(saved));
    loadSavedArticles();
}

window.onload = () => {
    fetchArticles();
    loadSavedArticles();
};