/* =========================================================
   کادویی زارعی — تعامل‌های سبک
   ۱) شماره واتساپ و ساخت لینک‌ها
   ۲) منوی موبایل
   ۳) وضعیت سربرگ و لینک فعال
   ۴) اعتبارسنجی فرم و آماده‌سازی پیام واتساپ
   ========================================================= */
(function () {
  'use strict';

  /* ---------- ۱) واتساپ ---------- */
  var WHATSAPP_NUMBER = '989373802301';
  var DEFAULT_MESSAGE = 'سلام، برای استعلام قیمت ظروف پیام دادم.';

  function buildWhatsAppUrl(message) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message || DEFAULT_MESSAGE);
  }

  // لینک‌های واتساپ: اگر مرورگر بدون جاوااسکریپت کار کند، href پایه در HTML وجود دارد.
  document.querySelectorAll('[data-wa]').forEach(function (link) {
    link.setAttribute('href', buildWhatsAppUrl(link.getAttribute('data-wa')));
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener');
  });

  /* ---------- ۲) منوی موبایل ---------- */
  var header = document.getElementById('site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'بستن منوی اصلی' : 'باز کردن منوی اصلی');
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  /* ---------- ۳) وضعیت سربرگ و لینک فعال ---------- */
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          var isCurrent = link.getAttribute('href') === '#' + entry.target.id;
          link.classList.toggle('is-active', isCurrent);
          if (isCurrent) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------- ۴) فرم استعلام قیمت ---------- */
  var form = document.getElementById('inquiry-form');
  if (!form) return;

  var statusBox = document.getElementById('form-status');
  var persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  var arabicDigits = '٠١٢٣٤٥٦٧٨٩';

  function toEnglishDigits(value) {
    return value.replace(/[۰-۹٠-٩]/g, function (char) {
      var index = persianDigits.indexOf(char);
      if (index === -1) index = arabicDigits.indexOf(char);
      return String(index);
    });
  }

  var fields = {
    name: {
      input: document.getElementById('field-name'),
      error: document.getElementById('error-name'),
      validate: function (value) {
        if (!value.trim()) return 'لطفاً نام و نام خانوادگی خود را بنویسید.';
        if (value.trim().length < 3) return 'نام باید حداقل ۳ حرف باشد.';
        return '';
      }
    },
    phone: {
      input: document.getElementById('field-phone'),
      error: document.getElementById('error-phone'),
      validate: function (value) {
        var normalized = toEnglishDigits(value).replace(/[\s\-()]/g, '').trim();
        if (!normalized) return 'لطفاً شماره تماس خود را بنویسید.';
        if (!/^0?9\d{9}$/.test(normalized)) return 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود. مثلاً ۰۹۱۲۳۴۵۶۷۸۹';
        return '';
      }
    },
    product: {
      input: document.getElementById('field-product'),
      error: document.getElementById('error-product'),
      validate: function () { return ''; }
    },
    message: {
      input: document.getElementById('field-message'),
      error: document.getElementById('error-message'),
      validate: function (value) {
        if (!value.trim()) return 'لطفاً درخواست خود را کوتاه توضیح دهید.';
        if (value.trim().length < 5) return 'توضیح درخواست باید حداقل ۵ حرف باشد.';
        return '';
      }
    }
  };

  function showFieldState(field, message) {
    if (!field.input) return;
    if (field.error) field.error.textContent = message;
    if (message) {
      field.input.setAttribute('aria-invalid', 'true');
    } else {
      field.input.removeAttribute('aria-invalid');
    }
  }

  // با تایپ دوباره، خطای همان فیلد پاک می‌شود.
  Object.keys(fields).forEach(function (key) {
    var field = fields[key];
    if (!field.input) return;
    var eventName = field.input.tagName === 'SELECT' ? 'change' : 'input';
    field.input.addEventListener(eventName, function () {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        showFieldState(field, '');
      }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var firstInvalid = null;
    var values = {};

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      var value = field.input ? field.input.value : '';
      var error = field.validate(value);
      showFieldState(field, error);
      values[key] = value.trim();
      if (error && !firstInvalid) firstInvalid = field.input;
    });

    if (firstInvalid) {
      if (statusBox) {
        statusBox.className = 'form__status';
        statusBox.textContent = 'برای ادامه، خطاهای مشخص‌شده در فرم را برطرف کنید.';
      }
      firstInvalid.focus();
      return;
    }

    var lines = [
      'سلام، از سایت کادویی زارعی پیام می‌دهم.',
      'نام: ' + values.name,
      'شماره تماس: ' + toEnglishDigits(values.phone),
      'محصول موردنظر: ' + (values.product || 'مشخص نشده'),
      'توضیح درخواست: ' + values.message
    ];

    var url = buildWhatsAppUrl(lines.join('\n'));
    var opened = window.open(url, '_blank', 'noopener');

    if (statusBox) {
      statusBox.className = 'form__status is-success';
      statusBox.textContent = '';

      var note = document.createElement('span');
      note.textContent = opened
        ? 'واتساپ در پنجره تازه باز شد. متن پیام آماده است؛ آن را بررسی و ارسال کنید. '
        : 'مرورگر پنجره تازه را باز نکرد. ';
      statusBox.appendChild(note);

      var fallback = document.createElement('a');
      fallback.href = url;
      fallback.target = '_blank';
      fallback.rel = 'noopener';
      fallback.textContent = 'باز کردن واتساپ با پیام آماده';
      statusBox.appendChild(fallback);

      var tail = document.createElement('span');
      tail.textContent = ' (این فرم اطلاعاتی ذخیره نمی‌کند.)';
      statusBox.appendChild(tail);
    }
  });
})();
