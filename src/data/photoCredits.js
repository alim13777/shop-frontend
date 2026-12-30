// عکس‌های آزمایشی محصولات از ویکی‌انبار (Wikimedia Commons) گرفته شده‌اند.
// مجوزهای CC BY و CC BY-SA ذکر نام عکاس و مجوز را لازم می‌دانند؛ این فهرست در صفحه‌ی «منبع عکس‌ها» نمایش داده می‌شود.
// [نامک محصول، عنوان فایل در ویکی‌انبار، عکاس، مجوز]
const CREDITS = [
  ['pottery-1', 'Lalejin-hamedan.jpg', 'Rozita', 'CC BY-SA 3.0'],
  ['pottery-2', 'Asgari Traditional Pottery in Lalejin - Seyed Mehrdad Sharifi.jpg', 'Sign of Grace', 'CC BY-SA 4.0'],
  ['pottery-3', 'فنجان.jpg', 'Mostafameraji', 'CC BY-SA 4.0'],
  ['pottery-4', 'Ariana museum - islamic pottery - Bol - Meybod (Iran) - 2 ième moitié du XX ième siècle.JPG', 'Faqscl', 'CC BY-SA 4.0'],
  ['carpet-1', 'Kilim-rug.jpg', 'Reza Asri', 'CC BY-SA 4.0'],
  ['carpet-3', 'Turkmen carpet piece.jpg', 'Bayram A', 'CC BY-SA 4.0'],
  ['carpet-4', 'Jajim bafi in iran.jpg', 'Mostafa Hassanzadeh', 'CC BY 4.0'],
  ['wood-1', 'Boite khatam.jpg', 'Fabienkhan', 'Public domain'],
  ['wood-2', 'Khatam detail.jpg', 'Fabienkhan', 'CC BY-SA 2.5'],
  ['wood-3', 'Persian Backgammon board made in Khatam technique.jpg', 'Nikos Kitsakis', 'CC BY 4.0'],
  ['wood-4', "Pen Box (Qalamdan) Depicting Shah Isma'il in a Battle against the Uzbeks MET DP146065.jpg", 'The Metropolitan Museum of Art', 'CC0'],
  ['metal-2', 'Meenakaari art from Iran.jpg', 'Interesting009', 'CC BY-SA 4.0'],
  ['metal-4', 'MeenaKaari1.jpg', 'Interesting009', 'CC BY-SA 4.0'],
  ['textile-1', 'Persian-Termeh-textile.jpg', 'Sr3207', 'CC BY-SA 4.0'],
  ['textile-2', 'Persian-suzani-Pateh.jpg', 'Sr3207', 'CC BY-SA 4.0'],
]

export default CREDITS.map(([slug, file, author, license]) => ({
  slug,
  file,
  author,
  license,
  url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`,
}))
