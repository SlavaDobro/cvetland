CVETLAND: ДВА ОБНОВЛЁННЫХ БЛОКА НА ГЛАВНОЙ
==========================================

Остальной сайт не меняется. Заменяются только два места на главной:
  1) ряд из четырёх картинок-баннеров (Отзывы / Способы оплаты / Как мы работаем / Почему выбирают нас);
  2) сетка круглых картинок под заголовком «Категории».

Работает без библиотек: обычный HTML, один CSS-файл и один маленький JS-файл.
Все классы начинаются с cvl-, поэтому с Bootstrap и стилями темы не пересекаются.


ФАЙЛЫ
-----
  cvetland-blocks.css      стили обоих блоков
  cvetland-blocks.js       полоска прокрутки на телефоне и плавное появление (около 1 КБ)
  block-tags.html          блок 1: четыре «бирки» вместо баннеров
  block-categories.html    блок 2: витрина категорий
  index.html               страница-превью «как будет / как было», на сайт её ставить не нужно


ШАГ 1. ПОДКЛЮЧИТЬ CSS И JS
--------------------------
Положить cvetland-blocks.css и cvetland-blocks.js в тему, например в
wp-content/themes/cvetland-2025/assets/blocks/, и подключить в functions.php:

  add_action('wp_enqueue_scripts', function () {
      if (!is_front_page()) return;
      $dir = get_template_directory_uri() . '/assets/blocks/';
      wp_enqueue_style('cvetland-blocks', $dir . 'cvetland-blocks.css', [], '1.0');
      wp_enqueue_script('cvetland-blocks', $dir . 'cvetland-blocks.js', [], '1.0', true);
  });

Если блоки нужны и на других страницах, уберите строку с is_front_page().


ШАГ 2. БЛОК 1: БИРКИ ВМЕСТО БАННЕРОВ
------------------------------------
В шаблоне главной найти ряд с четырьмя картинками-ссылками (сейчас это
.row.scrolled с элементами .short-item: Отзывы, Способы оплаты, Как мы работаем,
Почему выбирают нас) и заменить его целиком содержимым block-tags.html.

Ссылки уже ведут на существующие страницы:
  https://cvetland.kz/astana/reviews/, /category/pay-methods/, /category/how-work/, /category/why-choose-us/
Тексты внутри бирок можно править прямо в HTML: цитата из отзыва, список способов оплаты,
шаги и причины.

На телефоне бирки листаются пальцем (под ними полоска прогресса), на компьютере
стоят в один ряд по четыре.


ШАГ 3. БЛОК 2: ВИТРИНА КАТЕГОРИЙ
--------------------------------
Заголовок <h2 class="section-title">Категории</h2> оставить как есть.
Ряд круглых картинок под ним заменить содержимым block-categories.html.

Сейчас в файле 20 категорий с вашими же картинками и ссылками плюс плитка «Весь каталог».
На компьютере это 7 колонок × 3 ряда, на телефоне две строки, которые листаются пальцем.

Картинки категорий лучше на белом или светлом фоне: белый фон сам растворяется
в кремовой плитке (mix-blend-mode: multiply), рамок не видно.

Метки на плитках необязательны:
  <span class="cvl-cat__badge">Хит</span>                         красная
  <span class="cvl-cat__badge cvl-cat__badge--soft">Новое</span>  белая
Чтобы убрать метку, удалите строку <span class="cvl-cat__badge">…</span>.


ВАРИАНТ: ВЫВОДИТЬ КАТЕГОРИИ ИЗ WOOCOMMERCE АВТОМАТИЧЕСКИ
--------------------------------------------------------
Чтобы не править HTML при каждой новой категории, блок можно собирать циклом.
Пример для шаблона главной (порядок берётся из сортировки категорий в админке):

  <?php
  $badges = [            // необязательно: метки по слагу категории
      'hit-prodazh'             => ['Хит', ''],
      'bukety-50-skidka'        => ['−50%', ''],
      'novogodnie-pozicii-2027' => ['Новое', ' cvl-cat__badge--soft'],
      'hot-sale'                => ['Sale', ''],
  ];
  $cats = get_terms([
      'taxonomy'   => 'product_cat',
      'hide_empty' => true,
      'parent'     => 0,
      'number'     => 20,
      'orderby'    => 'menu_order',
  ]);
  ?>
  <div class="cvl-cats">
    <nav class="cvl-scroll" aria-label="Категории">
      <?php foreach ($cats as $cat):
          $img = wp_get_attachment_image_url(get_term_meta($cat->term_id, 'thumbnail_id', true), 'medium'); ?>
        <a class="cvl-cat" href="<?php echo esc_url(get_term_link($cat)); ?>">
          <?php if (isset($badges[$cat->slug])): ?>
            <span class="cvl-cat__badge<?php echo $badges[$cat->slug][1]; ?>"><?php echo esc_html($badges[$cat->slug][0]); ?></span>
          <?php endif; ?>
          <span class="cvl-cat__pic"><?php if ($img): ?><img src="<?php echo esc_url($img); ?>" alt="" width="300" height="300" loading="lazy" decoding="async"><?php endif; ?></span>
          <span class="cvl-cat__name"><?php echo esc_html($cat->name); ?></span>
        </a>
      <?php endforeach; ?>
      <!-- последней плиткой «Весь каталог»: скопировать <a class="cvl-cat cvl-cat--all"> из block-categories.html -->
    </nav>
    <div class="cvl-progress" aria-hidden="true"><span></span></div>
  </div>

Если категорий больше или меньше 20, ничего не ломается: на компьютере просто
будет другое число рядов.


ОТСТУПЫ НА ТЕЛЕФОНЕ
-------------------
На экранах уже 992 px блоки выходят на всю ширину экрана, чтобы лента листалась
от края до края. Это рассчитано на стандартный отступ Bootstrap .container (12 px).
Если в теме отступ другой, поменяйте одну переменную:

  .cvl-tags, .cvl-cats { --cvl-gutter: 15px; }


ДОСТУПНОСТЬ И ДВИЖЕНИЕ
----------------------
  Все плитки и бирки — обычные ссылки, работают с клавиатуры, фокус виден.
  Если в системе включено «уменьшение движения», анимации появления и покачивания
  отключаются, блоки показываются сразу.
  Без JS всё тоже видно: скрипт только добавляет плавное появление и полоску прогресса.
