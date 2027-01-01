document.addEventListener('DOMContentLoaded', function () {
    const designListContainer = document.querySelector('#design .design-list');
    const filterContainer = document.getElementById('design-filter-container');

    // 全域變數儲存所有資料，以便重複篩選使用
    let allDesignData = [];

    // 防呆機制
    if (!designListContainer) return;

    fetch('design.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            // 日期自動排序：由新到舊
            data.sort((a, b) => {
                function parseDate(dateStr) {
                    if (!dateStr) return 0;
                    const match = dateStr.match(/(\d{4})\s*年\s*(\d{1,2})\s*月/);
                    if (match) {
                        const year = parseInt(match[1], 10);
                        const month = parseInt(match[2], 10);
                        return year * 100 + month;
                    }
                    return 0;
                }

                const dateA = parseDate(a.date);
                const dateB = parseDate(b.date);

                return dateB - dateA;
            });

            // 1. 儲存排序過後的資料
            allDesignData = data;

            // 2. 初始化篩選器 (產生按鈕)
            initFilters(data);

            // 3. 初始渲染所有內容
            renderItems(data);
        })
        .catch(error => {
            console.error('There was a problem fetching design data:', error);
        });

    /**
     * 初始化篩選按鈕
     * @param {Array} data - 完整的資料陣列
     */
    function initFilters(data) {
        if (!filterContainer) return;

        // 收集所有唯一的 Tag（忽略空白字串）
        const tagsSet = new Set();
        data.forEach(item => {
            if (item.tags && Array.isArray(item.tags)) {
                item.tags.forEach(tag => {
                    if (typeof tag === 'string' && tag.trim() !== '') {
                        tagsSet.add(tag.trim());
                    }
                });
            }
        });

        // 轉換為陣列並加入 "全部" 選項
        const tags = ['全部', ...Array.from(tagsSet)];

        // 產生按鈕 HTML
        filterContainer.innerHTML = '';
        tags.forEach((tag, index) => {
            const btn = document.createElement('button');
            btn.className = 'filter-btn';
            btn.textContent = tag;
            if (index === 0) btn.classList.add('active');

            btn.addEventListener('click', () => {
                filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                filterData(tag);
            });

            filterContainer.appendChild(btn);
        });
    }

    /**
     * 執行篩選邏輯
     * @param {string} tag - 被點擊的 Tag 名稱
     */
    function filterData(tag) {
        if (tag === '全部') {
            renderItems(allDesignData);
        } else {
            const filteredData = allDesignData.filter(item =>
                item.tags && item.tags.includes(tag)
            );
            renderItems(filteredData);
        }
    }

    /**
     * 渲染卡片
     * @param {Array} items - 要顯示的資料陣列
     */
    function renderItems(items) {
        designListContainer.innerHTML = '';

        if (items.length === 0) {
            designListContainer.innerHTML = '<p class="text-center w-100">沒有找到相關內容。</p>';
            return;
        }

        items.forEach(item => {
            const cardLink = document.createElement('a');
            cardLink.className = 'experience-card-link';

            let targetUrl = "";

            if (item.useInternal) {
                targetUrl = `detail.html?source=${item.source || 'design'}&id=${item.id}`;
            } else {
                targetUrl = item.href || "";
            }

            if (targetUrl.trim() !== "") {
                cardLink.href = targetUrl;
                if (item.useInternal) {
                    cardLink.target = "_self";
                } else {
                    cardLink.target = "_blank";
                    cardLink.rel = "noopener noreferrer";
                }
            } else {
                cardLink.style.cursor = "default";
                cardLink.removeAttribute('href');
            }

            cardLink.setAttribute('aria-label', item.ariaLabel || item.title || '');

            const cardDiv = document.createElement('div');
            cardDiv.className = 'experience-card';

            const imageDiv = document.createElement('div');
            imageDiv.className = 'experience-image';

            const img = document.createElement('img');
            img.src = item.imageSrc || 'static/img/placeholder.png';
            img.alt = item.imageAlt || '';
            img.loading = 'lazy';

            img.style.width = "100%";
            img.style.height = "100%";
            img.style.objectFit = "cover";

            imageDiv.appendChild(img);

            const contentDiv = document.createElement('div');
            contentDiv.className = 'experience-content';

            const titleH4 = document.createElement('h4');
            titleH4.innerHTML = item.title;

            const dateP = document.createElement('p');
            dateP.className = 'muted';
            dateP.textContent = item.date;

            contentDiv.appendChild(titleH4);
            contentDiv.appendChild(dateP);

            cardDiv.appendChild(imageDiv);
            cardDiv.appendChild(contentDiv);
            cardLink.appendChild(cardDiv);

            designListContainer.appendChild(cardLink);
        });
    }
});
