// Функция для анимации скролла с заданной длительностью (duration в мс)
function scrollToCatalog(duration) {
    const target = document.getElementById('catalog-section');
    if (!target) return;
    const start = window.pageYOffset;
    const end = target.getBoundingClientRect().top + start;
    const change = end - start;
    let currentTime = 0;
    const increment = 20;

    const animate = () => {
        currentTime += increment;
        const val = easeInOutQuad(currentTime, start, change, duration);
        window.scrollTo(0, val);
        if (currentTime < duration) setTimeout(animate, increment);
    };
    animate();
}

// Функция для расчета "плавности" (easing function)
function easeInOutQuad(t, b, c, d) {
    t /= d / 2;
    if (t < 1) return c / 2 * t * t + b;
    t--;
    return -c / 2 * (t * (t - 2) - 1) + b;
}

// Скролл к секциям
function scrollToSection(id) {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
}

let activeCard = null;

// Функция для переключения описания
function toggleDescription(limitPrice, location, price, area, imagePaths, clickedCardElement) {
    const descriptionBox = document.getElementById('descriptionBox');
    const descImagesContainer = document.getElementById('descImages');
    if (!descriptionBox || !descImagesContainer) return;

    if (activeCard === clickedCardElement) {
        descriptionBox.classList.remove('is-visible');
        clickedCardElement.classList.remove('active');
        activeCard = null;
        return;
    }

    if (activeCard && activeCard !== clickedCardElement) {
        descriptionBox.classList.remove('is-visible');
        activeCard.classList.remove('active');
        setTimeout(() => {
            updateDescription(location, price, area, imagePaths);
            descriptionBox.classList.add('is-visible');
            activeCard = clickedCardElement;
            clickedCardElement.classList.add('active');
        }, 400);
    } else {
        updateDescription(location, price, area, imagePaths);
        descriptionBox.classList.add('is-visible');
        activeCard = clickedCardElement;
        clickedCardElement.classList.add('active');
    }
}

function updateDescription(location, price, area, imagePaths) {
    const descImagesContainer = document.getElementById('descImages');
    descImagesContainer.innerHTML = '';
    imagePaths.forEach(path => {
        const img = document.createElement('img');
        img.src = path;
        img.onclick = () => openModal(path);
        descImagesContainer.appendChild(img);
    });
    document.getElementById('descLocation').innerText = 'Местоположение: ' + location;
    document.getElementById('descPrice').innerText = 'Точная цена: ' + price;
    document.getElementById('descArea').innerText = 'Площадь: ' + area;
}

// Функции для модального окна изображений
function openModal(imageSrc) {
    const modal = document.getElementById("imageModal");
    const modalImg = document.getElementById("modalImage");
    if (modal && modalImg) {
        modal.style.display = "flex";
        modalImg.src = imageSrc;
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    const modal = document.getElementById("imageModal");
    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = 'unset';
    }
}

// Функции для модального окна экскурсии
function openExcursionModal() {
    const modal = document.getElementById('excursionModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeExcursionModal() {
    const modal = document.getElementById('excursionModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'unset';
    }
}

// Отправка заявки на экскурсию
async function submitExcursionRequest() {
    const phoneInput = document.getElementById('excursionPhone');
    if (!phoneInput) return;
    const phone = phoneInput.value.trim();
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    if (!phone || !phoneRegex.test(phone)) {
        alert('Пожалуйста, введите корректный номер телефона.');
        phoneInput.focus();
        return;
    }

    const message = `<b>Заявка на экскурсию!</b>\n\n📞 <b>Телефон:</b> ${phone}`;
    const success = await sendTelegramMessage('8269698339:AAEf06Oytn0sdKMsKwnZy_XZ7t5at2P5pto', '1061932008', message);
    if (success) {
        alert('Спасибо! Мы перезвоним вам в течение 15 минут.');
        closeExcursionModal();
        phoneInput.value = '';
    } else {
        alert('Ошибка отправки. Попробуйте позже.');
    }
}

// Функции для модального окна футера
function openFooterModal() {
    const modal = document.getElementById('footerModal');
    if (modal) modal.style.display = 'block';
}

function closeFooterModal() {
    const modal = document.getElementById('footerModal');
    if (modal) modal.style.display = 'none';
}

// Отправка формы футера
document.getElementById('contactForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    if (!name || !phone) {
        alert("Пожалуйста, заполните обязательные поля: имя и телефон.");
        return;
    }

    const message = `<b>Новая заявка с сайта Дом Маркет!</b>\n\n👤 <b>Имя:</b> ${name}\n📞 <b>Телефон:</b> ${phone}`;
    const success = await sendTelegramMessage('8269698339:AAEf06Oytn0sdKMsKwnZy_XZ7t5at2P5pto', '1061932008', message);
    if (success) {
        alert("Заявка отправлена! Мы свяжемся с вами скоро.");
        this.reset();
        closeFooterModal();
    } else {
        alert("Ошибка отправки. Проверьте интернет или попробуйте позже.");
    }
});

// Функция отправки в Telegram
async function sendTelegramMessage(botToken, chatId, message) {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: 'HTML' })
        });
        return response.ok;
    } catch (error) {
        console.error("Ошибка сети:", error);
        return false;
    }
}

// Слайдер отзывов
let currentReviewIndex = 0;
const reviews = document.querySelectorAll('.review-item');

function showReview(index) {
    reviews.forEach((review, i) => {
        review.classList.toggle('active', i === index);
    });
}

function nextReview() {
    currentReviewIndex = (currentReviewIndex + 1) % reviews.length;
    showReview(currentReviewIndex);
}

function prevReview() {
    currentReviewIndex = (currentReviewIndex - 1 + reviews.length) % reviews.length;
    showReview(currentReviewIndex);
}

// Закрытие модальных окон по клику вне
window.onclick = function (event) {
    const excursionModal = document.getElementById('excursionModal');
    const footerModal = document.getElementById('footerModal');
    const imageModal = document.getElementById('imageModal');
    const applyModal = document.getElementById('applyModal');
    const reviewModal = document.getElementById('reviewModal');
    if (event.target === excursionModal) closeExcursionModal();
    if (event.target === footerModal) closeFooterModal();
    if (event.target === imageModal) closeModal();
    if (event.target === applyModal) closeApplyModal();
    if (event.target === reviewModal) closeReviewModal();
};

// Закрытие модальных окон по клавише Esc
document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        closeExcursionModal();
        closeFooterModal();
        closeModal();
        closeApplyModal();
        closeReviewModal();
    }
});

// Инициализация слайдера отзывов при загрузке страницы
document.addEventListener('DOMContentLoaded', function () {
    showReview(currentReviewIndex);
});

// Функции для модального окна отзыва
function openReviewModal() {
    const modal = document.getElementById('reviewModal');
    if (modal) modal.style.display = 'flex';
}

function closeReviewModal() {
    const modal = document.getElementById('reviewModal');
    if (modal) modal.style.display = 'none';
}

// Обработчик для кнопки "Написать отзыв"
document.querySelector('.write-btn').onclick = function () {
    openReviewModal();
};

// Отправка формы отзыва
document.getElementById('reviewForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const name = document.getElementById('reviewName').value.trim();
    const review = document.getElementById('reviewText').value.trim();
    if (!name || !review) {
        alert("Пожалуйста, заполните все поля.");
        return;
    }

    const message = `<b>Новый отзыв!</b>\n\n👤 <b>Имя:</b> ${name}\n📝 <b>Отзыв:</b> ${review}`;
    const success = await sendTelegramMessage('8269698339:AAEf06Oytn0sdKMsKwnZy_XZ7t5at2P5pto', '1061932008', message);
    if (success) {
        alert("Спасибо за отзыв! Он отправлен.");
        this.reset();
        closeReviewModal();
    } else {
        alert("Ошибка отправки. Попробуйте позже.");
    }
});

// Закрытие модального окна отзыва по клику вне
window.onclick = function (event) {
    const reviewModal = document.getElementById('reviewModal');
    if (event.target === reviewModal) closeReviewModal();
};

// Обновлённый обработчик кнопок услуг (замените существующий в DOMContentLoaded)
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOMContentLoaded fired');  // Отладка: проверка загрузки
    const buttons = document.querySelectorAll('.btn');
    console.log('Buttons found:', buttons.length);  // Отладка: сколько кнопок найдено

    buttons.forEach(button => {
        button.addEventListener('click', function (event) {
            const action = event.target.getAttribute('data-action');
            console.log('Button clicked, action:', action);  // Отладка: какой action
            switch (action) {
                case 'more':
                    // Создаём динамическое модальное окно для "Узнать больше"
                    const overlay = document.createElement('div');
                    overlay.className = 'modal-overlay';

                    const modal = document.createElement('div');
                    modal.className = 'modal-window';

                    const closeBtn = document.createElement('button');
                    closeBtn.className = 'modal-close';
                    closeBtn.textContent = '×';

                    const title = document.createElement('h3');
                    title.className = 'modal-title';
                    title.textContent = 'Юридическая проверка земельного участка';

                    const text = document.createElement('p');
                    text.className = 'modal-text';
                    text.innerHTML = `
                        Важно: игнорирование проверок грозит отказом в регистрации, штрафами или сносом построек.
                    `;

                    const list = document.createElement('ul');
                    list.className = 'modal-list';
                    list.innerHTML = `
                        <li><strong>Юридическая чистота:</strong> Выписка из ЕГРН — проверьте собственника, категорию земли, ВРИ, границы, обременения (аресты, ипотеки, сервитуты). Статус продавца — согласие супруга (если в браке), действительность паспорта/доверенности, отсутствие долгов. Публичная кадастровая карта — сверьте данные с ЕГРН (площадь, ВРИ, категория). Осмотр на местности — соответствие границ, состояние земли, подъездные пути, наличие незарегистрированных построек.</li>
                        <li><strong>Градостроительные регламенты:</strong> Правила землепользования и застройки (ПЗЗ) — виды разрешённого использования, предельные размеры участка, параметры застройки (высота, этажность, отступы). Генеральный план — перспективное развитие территории, зоны ограничений. ЗОУИТ (зоны с особыми условиями) — санитарные, природоохранные, охранные зоны и их ограничения.</li>
                        <li><strong>Дополнительные шаги:</strong> Проверьте историю сделок (при сомнениях). Для строительства — подайте уведомление о планируемых работах. Привлеките юриста для комплексной проверки.</li>
                    `;

                    // Собираем структуру
                    modal.appendChild(closeBtn);
                    modal.appendChild(title);
                    modal.appendChild(text);
                    modal.appendChild(list);
                    overlay.appendChild(modal);

                    // Добавляем в тело страницы
                    document.body.appendChild(overlay);

                    // Активируем оверлей
                    overlay.classList.add('active');

                    // Обработчик закрытия по кнопке
                    closeBtn.addEventListener('click', () => {
                        overlay.classList.remove('active');
                        setTimeout(() => overlay.remove(), 300); // Удаляем после анимации
                    });

                    // Закрытие по клику вне окна
                    overlay.addEventListener('click', (e) => {
                        if (e.target === overlay) {
                            overlay.classList.remove('active');
                            setTimeout(() => overlay.remove(), 300);
                        }
                    });
                    break;
                case 'consult':
                    window.open('https://t.me/melikyan_7', '_blank');
                    break;
                case 'apply':
                    console.log('Calling openApplyModal');  // Отладка: вызов функции
                    openApplyModal();  // Теперь открывает модальное окно
                    break;
            }
        });
    });

    // Анимация карточек услуг при загрузке
    const cards = document.querySelectorAll('.services-cards .card');
    cards.forEach((card, index) => {
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 200);
    });

    // Инициализация галереи
    initGallery();
});

// Функции для галереи в услугах
let galleryIndex = 0;
const galleryImgs = document.querySelectorAll('.gallery-img');

function initGallery() {
    showGallery(galleryIndex);
    setInterval(() => {
        nextGallery();
    }, 3000);  // Автопереключение каждые 3 сек
}

function showGallery(index) {
    galleryImgs.forEach((img, i) => {
        img.classList.toggle('active', i === index);
    });
}

function nextGallery() {
    galleryIndex = (galleryIndex + 1) % galleryImgs.length;
    showGallery(galleryIndex);
}

function prevGallery() {
    galleryIndex = (galleryIndex - 1 + galleryImgs.length) % galleryImgs.length;
    showGallery(galleryIndex);
}

// Функции для модального окна записи на приём
function openApplyModal() {
    console.log('openApplyModal called');  // Отладка: функция вызвана
    const modal = document.getElementById('applyModal');
    console.log('Modal element:', modal);  // Отладка: найден ли элемент
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    } else {
        console.error('Modal #applyModal not found');  // Отладка: ошибка если не найден
    }
}

function closeApplyModal() {
    const modal = document.getElementById('applyModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'unset';
    }
}

// Отправка формы записи на приём
document.getElementById('applyForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const name = document.getElementById('applyName').value.trim();
    const phone = document.getElementById('applyPhone').value.trim();
    if (!name || !phone) {
        alert("Пожалуйста, заполните все поля.");
        return;
    }

    const message = `<b>Заявка на приём!</b>\n\n👤 <b>Имя:</b> ${name}\n📞 <b>Телефон:</b> ${phone}`;
    const success = await sendTelegramMessage('8269698339:AAEf06Oytn0sdKMsKwnZy_XZ7t5at2P5pto', '1061932008', message);
    if (success) {
        alert("Заявка отправлена! Мы свяжемся с вами скоро.");
        this.reset();
        closeApplyModal();
    } else {
        alert("Ошибка отправки. Попробуйте позже.");
    }
});

function showText() {
    const text = `
    <h2>Юридическая проверка земельного участка</h2>
    <ol>
      <li><strong>Юридическая чистота:</strong>
        <ul>
          <li>Выписка из ЕГРН — проверьте собственника, категорию земли, ВРИ, границы, обременения (аресты, ипотеки, сервитуты).</li>
          <li>Статус продавца — согласие супруга (если в браке), действительность паспорта/доверенности, отсутствие долгов.</li>
          <li>Публичная кадастровая карта — сверьте данные с ЕГРН (площадь, ВРИ, категория).</li>
          <li>Осмотр на местности — соответствие границ, состояние земли, подъездные пути, наличие незарегистрированных построек.</li>
        </ul>
      </li>
      <li><strong>Градостроительные регламенты:</strong>
        <ul>
          <li>Правила землепользования и застройки (ПЗЗ) — виды разрешённого использования, предельные размеры участка, параметры застройки (высота, этажность, отступы).</li>
          <li>Генеральный план — перспективное развитие территории, зоны ограничений.</li>
          <li>ЗОУИТ (зоны с особыми условиями) — санитарные, природоохранные, охранные зоны и их ограничения.</li>
        </ul>
      </li>
      <li><strong>Дополнительные шаги:</strong>
        <ul>
          <li>Проверьте историю сделок (при сомнениях).</li>
          <li>Для строительства — подайте уведомление о планируемых работах.</li>
          <li>Привлеките юриста для комплексной проверки.</li>
        </ul>
      </li>
    </ol>
  
    document.getElementById('popupText').innerHTML = text;
    document.getElementById('popupText').style.display = 'block';
}
        < h2 > Юридическая проверка земельного участка</h2>
            <ol>
                <li><strong>Юридическая чистота:</strong>
                    <ul>
                        <li>Выписка из ЕГРН — проверьте собственника, категорию земли, ВРИ, границы, обременения (аресты, ипотеки, сервитуты).</li>
                        <li>Статус продавца — согласие супруга (если в браке), действительность паспорта/доверенности, отсутствие долгов.</li>
                        <li>Публичная кадастровая карта — сверьте данные с ЕГРН (площадь, ВРИ, категория).</li>
                        <li>Осмотр на местности — соответствие границ, состояние земли, подъездные пути, наличие незарегистрированных построек.</li>
                    </ul>
                </li>
                <li><strong>Градостроительные регламенты:</strong>
                    <ul>
                        <li>Правила землепользования и застройки (ПЗЗ) — виды разрешённого использования, предельные размеры участка, параметры застройки (высота, этажность, отступы).</li>
                        <li>Генеральный план — перспективное развитие территории, зоны ограничений.</li>
                        <li>ЗОУИТ (зоны с особыми условиями) — санитарные, природоохранные, охранные зоны и их ограничения.</li>
                    </ul>
                </li>
                <li><strong>Дополнительные шаги:</strong>
                    <ul>
                        <li>Проверьте историю сделок (при сомнениях).</li>
                        <li>Для строительства — подайте уведомление о планируемых работах.</li>
                        <li>Привлеките юриста для комплексной проверки.</li>
                    </ul>
                </li>
            </ol>
    `;
    document.getElementById('popupText').innerHTML = text;
    document.getElementById('popupText').style.display = 'block';
}

document.addEventListener('DOMContentLoaded', function () {
    const warrantyButton = document.querySelector('.btn[data-action="warranty-details"]');

    if (warrantyButton) {
        warrantyButton.addEventListener('click', function () {
            // Создаём элементы модального окна
            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay';

            const modal = document.createElement('div');
            modal.className = 'modal-window';

            const closeBtn = document.createElement('button');
            closeBtn.className = 'modal-close';
            closeBtn.textContent = '×';

            const title = document.createElement('h3');
            title.className = 'modal-title';
            title.textContent = 'Гарантия на кровельные работы';

            const text = document.createElement('p');
            text.className = 'modal-text';
            text.innerHTML = `
        Обычно компании, занимающиеся кровельными работами, совмещают гарантию на кровельные материалы и на работы по установке — получается общий срок, во время которого потребитель может проверить качество кровли.
      `;

            const list = document.createElement('ul');
            list.className = 'modal-list';
            list.innerHTML = `
        <li><strong>На технические свойства</strong> — срок 10–50 лет.Гарантирует, что материал сохранит прочность, герметичность и стойкость к нагрузкам.</li >
        <li><strong>На внешний вид</strong> — обычно 10–20 лет. Производитель обещает, что цвет не выгорит, не облупится и не изменит оттенок.</li>
        <li><strong>На заводской брак</strong> — действует сразу после покупки и покрывает дефекты производства (царапины, кривые листы, неровная посыпка).</li>
    `;

            // Собираем структуру
            modal.appendChild(closeBtn);
            modal.appendChild(title);
            modal.appendChild(text);
            modal.appendChild(list);
            overlay.appendChild(modal);

            // Добавляем в тело страницы
            document.body.appendChild(overlay);

            // Активируем оверлей
            overlay.classList.add('active');

            // Обработчик закрытия по кнопке
            closeBtn.addEventListener('click', () => {
                overlay.classList.remove('active');
                setTimeout(() => overlay.remove(), 300); // Удаляем после анимации
            });

            // Закрытие по клику вне окна
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.remove('active');
                    setTimeout(() => overlay.remove(), 300);
                }
            });
        });
    }
});