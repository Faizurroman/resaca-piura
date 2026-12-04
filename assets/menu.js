/* Carta de Resaca, tomada de su carta digital oficial (resaca.qrcarta.pe).
   Precios en soles. Para cambiar un precio, edita el número y guarda.
   v = variantes por tamaño de fuente: [Chica, Mediana, Grande] (null si no existe). */
window.RESACA_MENU = [
  { id:'mas-pedidos', cat:'Los más pedidos', items:[
    ['Chicharrón de pescado', {v:[25,45,63]}],
    ['Chicharrón de pollo', {v:[25,45,65]}],
    ['Chicharrón de pescado + mariscos', {v:[null,55,78]}],
    ['Chicharrón de calamar', 45],
    ['Chicharrón de mariscos', 52],
    ['Majarisco Resaca', {v:[26,52,78]}],
    ['Arroz con mariscos', {v:[26,52,78]}],
    ['Chaufa al palo', 35],
    ['Chaufa de mariscos', 35]
  ]},
  { id:'frios', cat:'Siempre fríos', items:[
    ['Conchas negras', {v:[26,52,73]}],
    ['Mero o cabrillón', {v:[54,87,null]}],
    ['Mero + conchas negras', {v:[65,105,null]}],
    ['Mero + langostino', {v:[null,70,null]}],
    ['Mero + langostinos + conchas negras', {v:[null,80,null]}],
    ['Mero + langostino + pulpo', {v:[null,85,null]}],
    ['Mero + langostinos + pulpo + conchas', {v:[null,105,null]}],
    ['Congrio', {v:[35,60,85]}],
    ['Congrio + conchas negras', {v:[null,55,null]}],
    ['Congrio + langostinos', {v:[null,60,null]}],
    ['Congrio + langostinos + conchas negras', {v:[null,68,null]}],
    ['Congrio + langostinos + pulpo', {v:[null,75,null]}],
    ['Congrio + langostinos + pulpo + conchas negras', {v:[null,90,null]}],
    ['Filete', {v:[25,45,65]}],
    ['Filete + caballa', {v:[null,45,65]}],
    ['Filete + conchas negras', {v:[26,52,75]}],
    ['Filete + langostinos', {v:[37,70,null]}],
    ['Filete + langostinos + pulpo', {v:[null,65,92]}],
    ['Filete + langostinos + conchas', {v:[null,60,92]}],
    ['Filete + langostinos + pulpo + conchas negras', {v:[null,85,null]}],
    ['Caballa', {v:[25,45,65]}],
    ['Caballa + conchas negras', {v:[28,52,75]}],
    ['Caballa + langostinos', {v:[35,68,92]}],
    ['Caballa + langostino + pulpo', {v:[null,65,92]}],
    ['Caballa + langostinos + conchas', {v:[null,60,null]}],
    ['Caballa + langostinos + pulpo + conchas negras', {v:[null,85,null]}],
    ['Tiradito clásico', {v:[35,62,93]}],
    ['Tiradito nikkei', {v:[35,62,93]}],
    ['Leche de tigre', 15],
    ['Leche de pantera', 15]
  ]},
  { id:'langosta', cat:'Langosta y pulpo', items:[
    ['Langosta anticuchera', {v:[25,35,50]}],
    ['Langosta en mantequilla al ajo', {v:[25,35,50]}],
    ['Langosta thermidor', {v:[25,35,50]}],
    ['Langosta en salsa de mariscos', {v:[40,50,70]}],
    ['Pulpo al olivo', 37],
    ['Pulpito majadero', 37]
  ]},
  { id:'entraditas', cat:'Entraditas', items:[
    ['La orgía de mi causa', 35],
    ['Piqueo Contigo Perú', 47],
    ['Tequeños de lomo', 26],
    ['Tequeños de queso', 26],
    ['Tequeños de pollo ahumado', 26],
    ['Canastillas de patacones con carne al jugo', 26],
    ['Canastillas de patacones en salsa de mariscos', 26],
    ['Canastillas de patacones acevichadas', 26]
  ]},
  { id:'protectores', cat:'Los protectores', items:[
    ['Parihuela Resaca', {v:[64,108,null]}],
    ['Sudado de cabrillón', {v:[54,85,128]}],
    ['Chupe de cabrillón', {v:[54,85,null]}],
    ['Pasado de cabrillón', {v:[54,85,128]}],
    ['Chupe de cangrejos', {v:[44,82,null]}],
    ['Chupe de mariscos', {v:[36,72,null]}],
    ['Atamalado en sudado con cabrillón o mero', 61],
    ['Atamalado aliñado', 45]
  ]},
  { id:'criollazos', cat:'Los criollazos', items:[
    ['Majado de yuca', {v:[21,42,63]}],
    ['Seco de chavelo', {v:[21,42,63]}],
    ['Carne aliñada', {v:[21,42,63]}],
    ['Costillas de chancho criollo', {v:[26,52,78]}],
    ['Carne al jugo', {v:[26,52,78]}],
    ['Costillas de chancho agridulce', {v:[31,62,93]}]
  ]},
  { id:'engreidos', cat:'Los engreídos', items:[
    ['Tacu tacu con chanchito festivo', 38],
    ['Tacu tacu a la diabla', 36],
    ['Tacu tacu lomo pituco', 36],
    ['Tacu tacu en salsa de chupe', 36],
    ['Lomo saltado ficho', 36],
    ['Tacu tacu con cabrito a la norteña (180 g)', 26]
  ]},
  { id:'planchas', cat:'Planchas Resaca', items:[
    ['Majadito de yuca con pescado a la plancha en salsa de mariscos', 55],
    ['Frito de cabrillón en salsa a lo macho', 55],
    ['Frito de cabrillón en salsa al ajo', 45],
    ['Enrollado de pescado en salsa de mariscos', 40],
    ['Arroz huancainero con pulpo anticuchero', 40],
    ['Pescado a la plancha con arroz y papas fritas', 35],
    ['Arroz huancainero con anticuchos', 35],
    ['Enrollado de pescado en salsa china', 30],
    ['Pechuga a la plancha (200 g)', 30]
  ]},
  { id:'pastas', cat:'Nuestro corazón hecho pasta', items:[
    ['Fideítos a la Resaca con pulpito parrillero', 40],
    ['Linguini frutti di mare', 35],
    ['Linguini al pesto', 25],
    ['Linguini a la diabla', 25],
    ['Linguini a la huancaína', 25],
    ['Agrega: lomo apanado o a la plancha (200 g)', 15],
    ['Agrega: salsa de mariscos (130 g de mixtura)', 12],
    ['Agrega: lomo saltado (150 g de lomo)', 10],
    ['Agrega: pollo al cilindro (1 pieza)', 10]
  ]},
  { id:'rondas', cat:'Rondas y dúos', items:[
    ['Barcasa', 110],
    ['Ronda de alitas', 105],
    ['Ronda criolla', 85],
    ['Ronda marina', 85],
    ['Dúo majado de yuca + costillas', 45],
    ['Dúo seco de chavelo + costillas', 45],
    ['Dúo majado de yuca + seco de chavelo', 40]
  ]},
  { id:'grill', cat:'Grill y alitas', items:[
    ['Lomo mechado con papas bravas', 47],
    ['Lomo fino', 42],
    ['Punta de cadera', 42],
    ['Bombones de lomo en nuestra salsa', 42],
    ['Alitas Resaca', 32],
    ['Alitas búfalo', 32],
    ['Alitas acevichadas', 26],
    ['Alitas BBQ', 26],
    ['Alitas anticucheras', 26]
  ]},
  { id:'noches', cat:'Noches de sabor', items:[
    ['Costillas braseadas', 35],
    ['Pollo cilindrero', 26],
    ['Anticuchos', 20],
    ['Brochetas de pollo', 20]
  ]},
  { id:'finde', cat:'Para un fin de semana', items:[
    ['Arroz con pato a la huancaína', 35],
    ['Cabrito con tamal y menestra', 26]
  ]},
  { id:'ninos', cat:'Menú niños', items:[
    ['Milanesa kids (100 g)', 25]
  ]},
  { id:'postres', cat:'Postres', items:[
    ['Tiramisú', 15],
    ['Brownie', 10],
    ['Choco melting', 10],
    ['Suspiro limeño', 10],
    ['Cheesecake de guanábana', 8]
  ]},
  { id:'guarniciones', cat:'Guarniciones', items:[
    ['Patacones', 11], ['Tortillas de choclo', 11], ['Papas fritas', 9], ['Tamales', 7],
    ['Plátanos fritos', 7], ['Yuca frita', 7], ['Chifles', 6], ['Arroz', 6]
  ]},
  { id:'especiales', cat:'Bar · Especiales Resaca', bar:true, items:[
    ['Ardiente y Tropical', 36, 'Pisco Italia, licor de naranja, hierbabuena y albahaca, maracuyá, sirope de naranja con pimientas'],
    ['Afro Exótico & Hot', 23, 'Ron, licor de hibiscus, toronja, chantilly'],
    ['La Sexy de la Urba', 22, 'Tequila, licor de naranja, frutos rojos, maracuyá, soda de manzana'],
    ['Mata Resaca', 22, 'Pisco Italia, sirope de cilantro y ají, maracuyá, naranja'],
    ['Mojito de Resaca', 22],
    ['Piuranito de Resaca', 22],
    ['Zombie Resaca', 22]
  ]},
  { id:'gin', cat:'Bar · Gin tonics', bar:true, items:[
    ['Bulldog', 34], ['Hendrick’s', 34], ['Beefeater Pink', 30], ['Tanqueray Sevilla', 30], ['Tanqueray', 26]
  ]},
  { id:'clasicos', cat:'Bar · Cócteles clásicos', bar:true, items:[
    ['Machu Picchu', 24], ['Margarita', 24], ['Margarita punch beer', 24], ['Algarrobina especial', 22],
    ['Orgásmico', 22], ['Piña colada', 22], ['Caipirinha', 20], ['Daiquiri', 20], ['Mojito', 20],
    ['Pisco sour', 20], ['Tinto de verano', 20], ['Chilcanos', 18], ['Michelada', 18]
  ]},
  { id:'sangrias', cat:'Bar · Sangrías y cervezas', bar:true, items:[
    ['Sangría especial', 50], ['Clericó tropical', 40], ['Sangría clásica', 40],
    ['Corona 330 ml', 10], ['Cusqueña 620 ml', 10], ['Stella Artois 330 ml', 10], ['Pilsen 630 ml', 9.5],
    ['Cristal 605 ml', 9], ['Cusqueña 310 ml', 8], ['Pilsen 305 ml', 8], ['Cristal 305 ml', 6]
  ]},
  { id:'bebidas', cat:'Bebidas sin alcohol', items:[
    ['Clarito hawaiano', 20], ['Chicha morada', 19], ['Maracuyá', 16], ['Clarito', 15],
    ['Gaseosa 1.5 L', 13], ['Gaseosa 1 L', 9], ['Gaseosa 500 ml', 6], ['Gatorade', 6], ['Agua mineral', 5]
  ]}
];
