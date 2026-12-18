/* Наши игроки: данные для блока «Наши игроки» в разделе «Как начать» (index.html, #how).
   Разметку трогать не нужно: карточки собирает js/main.js из этого списка.

   Как заполнить. Одна запись в фигурных скобках = одна карточка. Порядок в списке = порядок на сайте.
     name      имя игрока, как его писать на сайте
     sport     вид спорта
     position  амплуа (нападающий, защитник, вратарь...)
     club      клуб или уровень (лига, тур)
     line      одна строка: результат или цитата
     ..._en    то же по-английски; если пусто, на английской версии стоит русский текст
     pixel     путь к пиксельному портрету от корня сайта, например 'img/players/ivanov-px.png'
               (квадрат, PNG; пусто = серый силуэт)
     photo     путь к настоящему фото, например 'img/players/ivanov.jpg'
               (квадрат от 600x600; пусто = кнопки «Фото» на карточке нет)
     path      путь игрока: 'talant' (Путь таланта), 'geroy' (Путь героя), 'legenda' (Путь легенды); пусто = без плашки
     show_on   на каких страницах показывать: '' везде, 'hockey' только хоккей, 'tennis' только теннис

   Фото и имена кладём только с письменного согласия игрока.
   Сейчас ниже три заглушки: заменить их настоящими данными или удалить. */
window.CE_PLAYERS = [
  {
    name: 'Имя игрока', name_en: 'Player name',
    sport: 'Вид спорта', sport_en: 'Sport',
    position: 'Амплуа', position_en: 'Position',
    club: 'Клуб или уровень', club_en: 'Club or level',
    line: 'Результат или цитата в одну строку', line_en: 'A result or a quote, one line',
    pixel: '', photo: 'img/players/photo-placeholder.svg', show_on: ''
  },
  {
    name: 'Имя игрока', name_en: 'Player name',
    sport: 'Вид спорта', sport_en: 'Sport',
    position: 'Амплуа', position_en: 'Position',
    club: 'Клуб или уровень', club_en: 'Club or level',
    line: 'Результат или цитата в одну строку', line_en: 'A result or a quote, one line',
    pixel: '', photo: 'img/players/photo-placeholder.svg', show_on: ''
  },
  {
    name: 'Имя игрока', name_en: 'Player name',
    sport: 'Вид спорта', sport_en: 'Sport',
    position: 'Амплуа', position_en: 'Position',
    club: 'Клуб или уровень', club_en: 'Club or level',
    line: 'Без фото: кнопки «Фото» на этой карточке нет', line_en: 'No photo: this card has no Photo button',
    pixel: '', photo: '', show_on: ''
  }
];
