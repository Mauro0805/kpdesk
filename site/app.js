const labels = {
  en: {
    demo: 'Space weather demo', title: 'GPS ticket triage',
    intro: 'Was geomagnetic activity elevated when the GPS issue was reported?',
    choose: 'Select a sample ticket', date: 'Dec 17, 2026 · São Paulo (UTC−3)',
    result: 'Assessment', index: 'Planetary Kp', stations: 'Reporting stations',
    real: 'NOAA observation', sim: 'Simulated', ticket: 'Ticket',
    low: 'Below threshold', high: 'Elevated activity', missing: 'No data to assess',
    partial: 'Partial coverage', full: 'Full coverage', unknown: 'Unavailable',
    note: 'Triage note', limit: 'Global Kp alone cannot establish the cause of a local GPS failure.',
    advice: [
      'Kp was below 5. Two stations did not contribute. Record the coverage gap and check the receiver logs.',
      'Kp reached the threshold of 5. Compare reports from nearby devices during the same interval.',
      'No reading matches this interval. Leave activity unclassified and check the archive for this exact interval.'
    ],
    credit: 'Unofficial demo · NOAA/SWPC snapshot from Dec 21, 2026'
  },
  pt: {
    demo: 'Demonstração de clima espacial', title: 'Triagem de chamados de GPS',
    intro: 'A atividade geomagnética estava elevada quando a falha de GPS foi relatada?',
    choose: 'Selecione um chamado fictício', date: '17 dez 2026 · São Paulo (UTC−3)',
    result: 'Avaliação', index: 'Kp planetário', stations: 'Estações participantes',
    real: 'Observação da NOAA', sim: 'Simulação', ticket: 'Chamado',
    low: 'Abaixo do limiar', high: 'Atividade elevada', missing: 'Sem dados para avaliar',
    partial: 'Cobertura parcial', full: 'Cobertura completa', unknown: 'Indisponível',
    note: 'Nota de triagem', limit: 'O Kp global por si só não determina a causa de uma falha local de GPS.',
    advice: [
      'O Kp ficou abaixo de 5. Duas estações não contribuíram. Registre a cobertura parcial e confira os registros do receptor.',
      'O Kp atingiu o limiar de 5. Compare relatos de aparelhos próximos no mesmo intervalo.',
      'Não há leitura para esta janela. Mantenha a avaliação em aberto e consulte o histórico sem substituir o dado por outro horário.'
    ],
    credit: 'Demonstração não oficial · Recorte da NOAA/SWPC de 21/12/2026'
  }
};

const $ = selector => document.querySelector(selector);
let language = 'en';
let selected = 0;
const buttons = cases.map((item, i) => {
  const button = document.createElement('button');
  button.innerHTML = '<span><strong></strong><em></em></span><time></time>';
  button.querySelector('time').textContent = item.local;
  button.onclick = () => { selected = i; render(); };
  $('#tickets').append(button);
  return button;
});

function render() {
  const t = labels[language];
  document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  document.title = 'KpDesk · ' + t.title;
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t[el.dataset.t]);
  for (const key of Object.keys(labels)) {
    $('#' + key).setAttribute('aria-pressed', key === language);
  }
  buttons.forEach((button, i) => {
    button.setAttribute('aria-pressed', selected === i);
    button.querySelector('strong').textContent = t.ticket + ' 0' + (i + 1);
    button.querySelector('em').textContent = cases[i].real ? t.real : t.sim;
  });
  const c = cases[selected];
  const missing = c.kp === null;
  $('article').dataset.state = c.state;
  $('#utc').textContent = c.utc + ' UTC';
  $('#status').textContent = t[c.state];
  $('#kp').textContent = missing ? '—' : c.kp.toLocaleString(document.documentElement.lang,
    {minimumFractionDigits: 2, maximumFractionDigits: 2});
  $('.scale i').style.left = (100 * c.kp / 9) + '%';
  $('#count').textContent = missing ? '—' : c.count + ' / ' + c.total;
  $('#bars').replaceChildren(...Array.from({length: c.total}, (_, i) => {
    const bar = document.createElement('i');
    if (i < c.count) bar.className = 'on';
    return bar;
  }));
  $('.coverage').textContent = missing ? t.unknown : c.count < c.total ? t.partial : t.full;
  $('#advice').textContent = t.advice[selected];
}
for (const key of Object.keys(labels)) {
  $('#' + key).onclick = () => { language = key; render(); };
}
render();

// Orthographic projection of a graticule with a tilted orbital track.
const ctx = $('canvas').getContext('2d');
ctx.scale(2, 2);
ctx.translate(271, 156);
const tau = Math.PI * 2;
for (let i = 1; i < 150; i++) {
  ctx.fillStyle = 'rgba(180,235,255,' + (i % 6 / 10) + ')';
  ctx.fillRect(i * 139 % 490 - 271, i * 79 % 240 - 156, 1.5, 1.5);
}
ctx.rotate(-0.34);
const glow = ctx.createRadialGradient(-45,-105,0,0,0,154);
glow.addColorStop(0,'#23878d');
glow.addColorStop(0.5,'#11445e');
glow.addColorStop(1,'#091a32');
ctx.beginPath();
ctx.arc(0,0,130,0,tau);
ctx.fillStyle = glow;
ctx.fill();
ctx.strokeStyle = '#69e7d577';
ctx.stroke();
ctx.lineWidth = 0.75;
for (let j = -8; j <= 8; j++) {
  ctx.beginPath();
  for (let k = -90; k <= 90; k++) {
    const a = k * tau / 360, b = j * tau / 36;
    ctx.lineTo(130 * Math.sin(b) * Math.cos(a),130 * Math.sin(a));
  }
  ctx.stroke();
  const y = 130 * Math.sin(j * tau / 36);
  const x = Math.sqrt(130 ** 2 - y ** 2);
  ctx.beginPath();
  ctx.moveTo(-x,y);
  ctx.lineTo(x,y);
  ctx.stroke();
}
ctx.strokeStyle = '#8ef9df';
ctx.lineWidth = 1.6;
ctx.beginPath();
ctx.ellipse(0,0,210,48,0,-0.92,Math.PI+0.92);
ctx.stroke();
for (const a of [0.43,2.15,3.55]) {
  ctx.beginPath();
  ctx.arc(210*Math.cos(a),48*Math.sin(a),4,0,tau);
  ctx.fillStyle = '#b9fff1';
  ctx.shadowColor = '#50ffdd';
  ctx.shadowBlur = 16;
  ctx.fill();
}
