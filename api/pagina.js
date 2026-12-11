// api/pagina.js — entrega o mesmo site, mas com título e descrição próprios para cada aba.
// É isso que faz o Discord mostrar uma prévia diferente para /cardapio, /pedido, /contato etc.
// (O Discord não lê o que vem depois do "#", por isso os links precisam ser /cardapio e não /#cardapio.)

const fs = require('fs');
const path = require('path');

const PAGINAS = {
  'cardapio': ['Cardápio | Ringo’s Pizza, Inc.', 'Pizzas, combos e bebidas da Ringo’s Pizza. Calabresa a $45, combo a $67 e hambúrguer, só na vizinhança.'],
  'cardapio-img': ['Cardápio completo | Ringo’s Pizza, Inc.', 'O cardápio da parede, em imagem: pizzas, batata, combo e bebidas, com os preços na cara.'],
  'pedido': ['Faça seu pedido | Ringo’s Pizza, Inc.', 'Monte seu pedido em um minuto e a gente avisa pelo celular quando ficar pronto. Perguntar antes não acelera nada.'],
  'franquias': ['Franquias | Ringo’s Pizza, Inc.', 'Já fomos uma rede. Hoje somos uma pizzaria. Conheça a história das franquias e a única que sobrou, em Idlewood.'],
  'contato': ['Contato | Ringo’s Pizza, Inc.', 'Ligue 555-546-8762, mande seu feedback ou candidate-se a uma vaga na pizzaria da Washington St., 454, em Idlewood.'],
  'vaga': ['Trabalhe conosco | Ringo’s Pizza, Inc.', 'Estamos contratando. Conte quem você é e mande sua candidatura. Prometemos ler, pelo menos até a metade.'],
  'feedback': ['Feedback | Ringo’s Pizza, Inc.', 'Gostou? Reclamou? Conte para a gente. Lemos tudo, até o que fingimos não ler.'],
  'sobre': ['Sobre | Ringo’s Pizza, Inc.', 'A história da família Starkey, a palavra do dono, o Hall da Fama e as regras da casa.'],
};

let html = null;
const carrega = () => {
  if (html === null) html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  return html;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

module.exports = (req, res) => {
  const aba = String((req.query && req.query.aba) || '');
  const meta = PAGINAS[aba];
  if (!meta) {
    res.statusCode = 302;
    res.setHeader('Location', '/');
    return res.end();
  }

  let pagina;
  try {
    pagina = carrega();
  } catch (_) {
    // Se não achar o arquivo, abre o site normal na aba certa (sem prévia personalizada).
    res.statusCode = 302;
    res.setHeader('Location', '/#' + aba);
    return res.end();
  }

  const [titulo, descricao] = meta;
  pagina = pagina
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(titulo)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, (m, a, b) => a + esc(descricao) + b)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, (m, a, b) => a + esc(titulo) + b)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, (m, a, b) => a + esc(descricao) + b);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(pagina);
};
