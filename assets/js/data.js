/* Protein & Co: brand details and the menu.
   The menu below is copied from the printed menu and is the single source of truth
   for every name, description, price, calorie and protein figure on the site. */
window.PC_BRAND = {
  name: 'Protein & Co',
  instagram: 'proteinco__',
  instagramUrl: 'https://www.instagram.com/proteinco__/',
  dmUrl: 'https://ig.me/m/proteinco__',
  /* Fill these in and they appear in the Contact section automatically.
     Leave a field empty ('') to hide it. */
  address: '',
  mapUrl: '',
  hours: '',
  phone: '',
  email: ''
};

window.PC_MENU = (function () {
  var burgers = {
    signature: {
      name: 'THE CO. SIGNATURE',
      tag: 'CO. Signature',
      desc: 'Crisp-edged lean beef, melted cheese, pickles and our yogurt special sauce on soft brioche.',
      img: 'signature',
      sauce: 'yogurt special sauce',
      sauceColor: '#F3A04A',
      tone: 'oxblood'
    },
    cocktail: {
      name: 'THE CO.CKTAIL',
      tag: 'CO.cktail',
      desc: 'Smashed lean beef, cheese and crunchy lettuce with a tangy orange and paprika cocktail sauce.',
      img: 'cocktail',
      sauce: 'tangy orange and paprika cocktail sauce',
      sauceColor: '#F2A08C',
      tone: 'ketchup'
    },
    tasty: {
      name: 'THE CO. TASTY',
      tag: 'CO. Tasty',
      desc: 'Seared lean beef and melted cheese under a creamy, spiced house sauce.',
      img: 'tasty',
      sauce: 'creamy, spiced house sauce',
      sauceColor: '#EFE0C4',
      tone: 'char'
    }
  };

  function burger(id, key, size, price, kcal, protein) {
    var b = burgers[key];
    return {
      id: id, kind: 'burger', burger: key, size: size,
      name: b.name, desc: b.desc, img: b.img,
      price: price, kcal: kcal, protein: protein
    };
  }

  var items = {
    'signature-single': burger('signature-single', 'signature', 'single', 230, 356, 32),
    'cocktail-single':  burger('cocktail-single',  'cocktail',  'single', 230, 385, 29),
    'tasty-single':     burger('tasty-single',     'tasty',     'single', 230, 414, 29),
    'signature-double': burger('signature-double', 'signature', 'double', 320, 548, 56),
    'cocktail-double':  burger('cocktail-double',  'cocktail',  'double', 320, 577, 54),
    'tasty-double':     burger('tasty-double',     'tasty',     'double', 320, 606, 54),
    'corn':  { id: 'corn',  kind: 'side', name: 'CORN',       price: 80, art: 'corn' },
    'drink': { id: 'drink', kind: 'side', name: 'SOFT DRINK', price: 40, art: 'soda' }
  };

  return {
    burgers: burgers,
    items: items,
    categories: [
      { id: 'singles', name: 'The Singles',    items: ['signature-single', 'cocktail-single', 'tasty-single'] },
      { id: 'double',  name: 'Go Double',      items: ['signature-double', 'cocktail-double', 'tasty-double'] },
      { id: 'sides',   name: 'Sides & Drinks', items: ['corn', 'drink'] }
    ],
    everyBurger: 'Brioche bun, 95/5 beef smashed thin, light cheese, pickles and lettuce.',
    sizes: 'Single: one 100\u00a0g patty. Double: two.',
    maxProtein: 56
  };
})();
