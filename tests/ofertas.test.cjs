const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const offers = [
  ['alunos-bf', '597', 'https://pay.hub.la/YKPMuMwSBhPBb7UUuDlX', true],
  ['alunos-dq', '797', 'https://pay.hub.la/NZKc6aZXwbD4ihw9vvPN', true],
  ['oferta-geral', '997', 'https://pay.hub.la/6njIGlJgossHQysj6WA7', false],
];

for (const [slug, price, checkout, ribbon] of offers) {
  const html = fs.readFileSync(path.join(__dirname, '..', slug, 'index.html'), 'utf8');
  const sections = html.match(/<section\b/g) || [];
  assert.equal((html.match(/data-waitlist|<form\b/g) || []).length, 0, slug);
  assert.doesNotMatch(html, /5 de novembro|às 20h|Dia 5|data-countdown|countdown\.js/);
  assert.equal(sections.length, 11, slug);
  assert.match(html, /<section class="v3-section current-lot"[^>]*>/, slug);
  const lotScript = slug === 'oferta-geral' ? 'countdown-2026-11-30' : 'bonus-novembro-2026';
  assert.match(html, new RegExp(`<script src="\\/js\\/lote-atual\\.js\\?v=${lotScript}" defer><\\/script>`), slug);
  if (slug === 'oferta-geral') assert.match(html, /data-offer-deadline="2026-11-30T23:59:00-03:00"/);
  else assert.doesNotMatch(html, /data-offer-deadline=/);
  assert.doesNotMatch(html, /id="desafio-primeiro-freela"|id="conteudo-live"|\/js\/prazo-oferta\.js/);
  const bonusKeys = slug === 'oferta-geral'
    ? ['freela', 'orion', 'acompanhamento', 'entrevistas', 'sites']
    : ['freela', 'claude', 'orion', 'acompanhamento', 'entrevistas', 'sites', 'claude-mes'];
  assert.equal((html.match(/class="current-lot-bonus[" ]/g) || []).length, bonusKeys.length, slug);
  assert.match(html, /id="lote-atual"[^>]* hidden>/, slug);
  for (const bonus of bonusKeys) {
    assert.equal((html.match(new RegExp(`data-lot-bonus="${bonus}"`, 'g')) || []).length, 1, `${slug}: ${bonus}`);
  }
  const workshops = [...html.matchAll(/<article[^>]*data-lot-bonus="(?:entrevistas|sites)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(workshops.length, 2, slug);
  for (const [, content] of workshops) {
    assert.match(content, /Participação ao vivo exclusiva para quem se matricular neste lote\./, slug);
    assert.match(content, /a aula gravada ficará disponível também para quem já comprou\./, slug);
  }
  assert.match(html, /Workshop Construindo Sites de Alto Valor com IA/, slug);
  assert.match(html, /class="current-lot-bonus current-lot-bonus--holo" data-lot-bonus="sites"/, slug);
  assert.ok(html.indexOf('data-lot-bonus="sites"') < html.indexOf('data-lot-bonus="freela"'), `${slug}: workshop em primeiro`);
  assert.match(html, /Workshop Como Ser Aprovado em Qualquer Entrevista Dev/, slug);
  if (slug === 'oferta-geral') {
    assert.doesNotMatch(html, /Claude Pro|claude-mes|data-lot-bonus="claude"/, slug);
  } else {
    assert.match(html, /Sorteio de 1 mês de Claude Pro/, slug);
    assert.match(html, /Sorteio de três meses de Claude Pro/, slug);
  }
  assert.match(html, /Um ano de acesso ao Orion Pro, ferramenta de prospecção automatizada de clientes\./, slug);
  assert.doesNotMatch(html, /Workshop com Simone|Workshop Desenvolvendo Sites Premium/, slug);
  assert.match(html, /class="current-lot-period" data-lot-period/, slug);
  assert.equal((html.match(/data-offer-period/g) || []).length, 1, slug);
  assert.doesNotMatch(html, /data-start=|data-end=/, slug);
  assert.ok(html.indexOf('class="card signup-card offer-card hero-form"') < html.indexOf('data-offer-period'), slug);
  assert.doesNotMatch(html, /topbar-cta/);
  assert.equal((html.match(/data-checkout/g) || []).length, 20, slug);
  assert.equal((html.split(checkout).length - 1), 10, slug);
  assert.equal((html.match(/data-boleto/g) || []).length, 10, slug);
  assert.equal((html.split('href="https://pay.tmb.com.br/DevemDobro/ZBS345545R7"').length - 1), 10, slug);
  assert.equal((html.match(/data-boleto[^>]*>Pagar com boleto parcelado<\/a>\s*<p class="boleto-installment-note">Valores da parcela do boleto sujeitos a simulação<\/p>/g) || []).length, 10, slug);
  assert.match(html, new RegExp(`class="ecosystem-final-value">R\\$ ${price}<span>,00</span>`));
  assert.equal(html.includes('Condição Exclusiva para alunos por tempo limitado!'), ribbon, slug);
  if (ribbon) assert.ok(html.indexOf('offer-ribbon') < html.indexOf('hero-banner'), slug);
  assert.match(html, /href="https:\/\/api\.whatsapp\.com\/send\/\?phone=5551989875708"/);
}

const home = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
assert.equal((home.match(/data-waitlist/g) || []).length, 2);
assert.match(home, /5 de novembro/);

console.log('Ofertas alunos-bf, alunos-dq e oferta-geral sem formulário, com preço e checkout próprios: OK');
