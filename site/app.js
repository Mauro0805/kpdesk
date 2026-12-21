const labels = {
  en: {
    threshold: 'Elevated at Kp ≥ 5', title: 'GPS ticket triage',
    intro: 'Was geomagnetic activity elevated when the GPS issue was reported?',
    choose: 'Sample tickets', date: 'Dec 17, 2026 · São Paulo (UTC−3)',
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
    threshold: 'Elevada com Kp ≥ 5', title: 'Triagem de chamados de GPS',
    intro: 'A atividade geomagnética estava elevada quando a falha de GPS foi relatada?',
    choose: 'Chamados fictícios', date: '17 dez 2026 · São Paulo (UTC−3)',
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
// Three subdivisions per Kp unit match the precision of the SWPC index.
for (let step = 0; step <= 27; step++) {
  const tick = document.createElement('span');
  tick.style.left = (100 * step / 27) + '%';
  if (step % 3 === 0) tick.textContent = step / 3;
  if (step === 15) tick.className = 'threshold';
  $('.scale').append(tick);
}

const buttons = cases.map((item, i) => {
  const button = document.createElement('button');
  button.innerHTML = '<strong></strong><time></time><em></em>';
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
  const [day, range] = c.utc.split(' · ');
  $('#utc').textContent = day + ' / ' + range + ' UTC';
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
