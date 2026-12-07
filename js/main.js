/*
  main.js — скрипты проекта «ShopProject» (КР №3).
  Здесь только то, что нужно для адаптивности и доступности интерфейса:
    1. Мобильное меню (бургер)
    2. Сворачиваемый фильтр каталога на мобильном
    3. Модальное окно заявки на главной странице
    4. Проверка форм с понятными сообщениями об ошибках
    5. Предвыбор товара на странице заявки (order.html?product=...)
  Данные никуда не отправляются — это учебная демонстрация.

  Класс .js на <html> добавляется маленьким скриптом в <head> каждой страницы.
  Если JS не загрузился, меню и фильтр просто остаются развёрнутыми (прогрессивное улучшение).
*/

/* ---------- 1. Мобильное меню ---------- */
const nav = document.querySelector('.site-nav');
const navToggle = document.querySelector('.site-nav__toggle');

if (nav && navToggle) {
  // Меню превращается в строку при ширине от 1024px (то же значение, что в responsive.css)
  const desktopQuery = window.matchMedia('(min-width: 1024px)');

  const setMenuOpen = (isOpen) => {
    nav.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  };

  navToggle.addEventListener('click', () => {
    setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true');
  });

  // Клик по пункту меню закрывает его (нужно для якорных ссылок на этой же странице)
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      setMenuOpen(false);
    }
  });

  // Escape закрывает меню и возвращает фокус на кнопку
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      navToggle.focus();
    }
  });

  // Клик вне шапки закрывает меню
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.site-header')) {
      setMenuOpen(false);
    }
  });

  // При переходе на широкий экран сбрасываем состояние мобильного меню
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) {
      setMenuOpen(false);
    }
  });
}

/* ---------- 2. Фильтр каталога на мобильном ---------- */
const filters = document.querySelector('.catalog-filters');
const filtersToggle = document.querySelector('.catalog-filters__toggle');

if (filters && filtersToggle) {
  filtersToggle.addEventListener('click', () => {
    const isOpen = filtersToggle.getAttribute('aria-expanded') !== 'true';
    filters.classList.toggle('is-open', isOpen);
    filtersToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

/* ---------- 3. Модальное окно на главной ---------- */
const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('.product-card__button');
const closeDialogButton = document.getElementById('close-order-dialog');
const cancelDialogButton = document.getElementById('cancel-order-dialog');
const selectedProductInput = document.getElementById('selected-product');

if (orderDialog && selectedProductInput) {
  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      selectedProductInput.value = button.dataset.product || '';
      orderDialog.showModal(); // браузер сам удерживает фокус внутри окна и закрывает его по Escape
    });
  });

  if (closeDialogButton) {
    closeDialogButton.addEventListener('click', () => orderDialog.close());
  }

  if (cancelDialogButton) {
    cancelDialogButton.addEventListener('click', () => orderDialog.close());
  }

  // Клик по затемнённому фону (за пределами окна) тоже закрывает окно.
  // event.target === orderDialog — клик пришёл не на внутренний элемент (например, кнопку),
  // а проверка координат отделяет клик по самому окну от клика по фону.
  orderDialog.addEventListener('click', (event) => {
    if (event.target !== orderDialog) {
      return;
    }
    const rect = orderDialog.getBoundingClientRect();
    const isInside =
      event.clientX >= rect.left && event.clientX <= rect.right &&
      event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!isInside) {
      orderDialog.close();
    }
  });

  // При закрытии окна убираем сообщения об ошибках
  orderDialog.addEventListener('close', () => {
    const dialogForm = orderDialog.querySelector('form');
    if (dialogForm) {
      clearFormErrors(dialogForm);
    }
  });
}

/* ---------- 4. Проверка форм ---------- */

// Тексты ошибок по имени поля (атрибут name)
const ERROR_MESSAGES = {
  name: 'Введите имя — не короче 2 символов.',
  email: 'Введите корректный e-mail, например example@mail.ru.',
  phone: 'Введите номер телефона — не меньше 10 цифр.',
  product: 'Выберите товар или тему заявки.',
  message: 'Напишите сообщение.',
  agreement: 'Нужно согласиться на обработку данных.',
};

// Возвращает текст ошибки или пустую строку, если поле заполнено верно
function getFieldError(field) {
  const isCheckbox = field.type === 'checkbox';
  const value = isCheckbox ? '' : field.value.trim();
  const message = ERROR_MESSAGES[field.name] || 'Проверьте это поле.';

  if (field.required && (isCheckbox ? !field.checked : value === '')) {
    return message;
  }

  if (field.name === 'name' && value.length < 2) {
    return message;
  }

  if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return message;
  }

  if (field.name === 'phone' && value.replace(/\D/g, '').length < 10) {
    return message;
  }

  return '';
}

// Показывает сообщение под полем и связывает его с полем через aria-describedby
function showFieldError(field, text) {
  const errorId = `${field.id || field.name}-error`;
  let errorElement = document.getElementById(errorId);

  if (!errorElement) {
    errorElement = document.createElement('p');
    errorElement.id = errorId;
    errorElement.className = 'form-error';
    errorElement.setAttribute('role', 'alert');

    if (field.type === 'checkbox') {
      // Для чекбокса сообщение ставим после всей подписи
      field.closest('.order-form__checkbox').insertAdjacentElement('afterend', errorElement);
    } else {
      // Для остальных полей — в конец блока поля
      field.closest('.order-form__field').appendChild(errorElement);
    }
  }

  errorElement.textContent = text;
  field.setAttribute('aria-invalid', 'true'); // только когда ошибка действительно есть
  field.setAttribute('aria-describedby', errorId);
}

function clearFieldError(field) {
  const errorElement = document.getElementById(`${field.id || field.name}-error`);
  if (errorElement) {
    errorElement.remove();
  }
  field.removeAttribute('aria-invalid');
  field.removeAttribute('aria-describedby');
}

function clearFormErrors(form) {
  Array.from(form.elements).forEach((element) => {
    if (element.willValidate) {
      clearFieldError(element);
    }
  });
}

// Показ сообщения об успешной отправке
function showSuccess(messageElement) {
  if (!messageElement) {
    return;
  }
  const text = messageElement.textContent;
  messageElement.textContent = '';
  messageElement.hidden = false;
  // Текст возвращаем чуть позже, чтобы скринридер озвучил изменение области role="status"
  setTimeout(() => {
    messageElement.textContent = text;
  }, 50);

  if (messageElement.classList.contains('success-message--toast')) {
    setTimeout(() => {
      messageElement.hidden = true;
    }, 8000);
  } else {
    messageElement.scrollIntoView({ block: 'nearest' });
  }
}

document.querySelectorAll('form[data-validate]').forEach((form) => {
  const successMessage = document.getElementById(form.dataset.success);
  const getFields = () =>
    Array.from(form.elements).filter((el) => el.willValidate && el.type !== 'hidden');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let firstInvalid = null;

    getFields().forEach((field) => {
      const error = getFieldError(field);
      if (error) {
        showFieldError(field, error);
        firstInvalid = firstInvalid || field;
      } else {
        clearFieldError(field);
      }
    });

    if (firstInvalid) {
      firstInvalid.focus(); // фокус на первом проблемном поле
      return;
    }

    form.reset();
    clearFormErrors(form);

    if (orderDialog && orderDialog.open) {
      orderDialog.close();
    }

    showSuccess(successMessage);
  });

  // Когда пользователь исправляет поле с ошибкой, проверяем его заново
  form.addEventListener('input', (event) => {
    const field = event.target;
    if (field.getAttribute('aria-invalid') === 'true') {
      const error = getFieldError(field);
      if (error) {
        showFieldError(field, error);
      } else {
        clearFieldError(field);
      }
    }
  });

  // Кнопка «Очистить» (type="reset") заодно убирает сообщения об ошибках
  form.addEventListener('reset', () => clearFormErrors(form));
});

/* ---------- 5. Предвыбор товара на странице заявки ---------- */
// Ссылки вида order.html?product=Товар%201 выбирают нужный пункт в списке
const productSelect = document.querySelector('select[name="product"]');

if (productSelect) {
  const requestedProduct = new URLSearchParams(window.location.search).get('product');
  const optionExists = Array.from(productSelect.options).some((option) => option.value === requestedProduct);

  if (requestedProduct && optionExists) {
    productSelect.value = requestedProduct;
  }
}
