/* ============================================
   DESPERTA - ML-TECNOLOGIA
   Desenvolvido por Técnico Médio Manuel Luciano
   ============================================ */

// ============ VARIÁVEIS GLOBAIS ============
let currentUser = null;
let deferredPrompt = null;
let timerInterval = null;
let timeLeft = 50 * 60;
let totalTime = 50 * 60;
let isRunning = false;

// ============ INICIALIZAÇÃO ============
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  setupNavigation();
  setupTheme();
  setupTimeOptions();
  setupOnlineOffline();
  setupPWA();
});

// ============ AUTENTICAÇÃO ============
function checkAuth() {
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showApp();
  }
}

function switchLoginTab(tab) {
  document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.login-form').forEach(f => f.classList.remove('active'));
  
  if (tab === 'login') {
    document.querySelectorAll('.login-tab')[0].classList.add('active');
    document.getElementById('loginForm').classList.add('active');
  } else {
    document.querySelectorAll('.login-tab')[1].classList.add('active');
    document.getElementById('registerForm').classList.add('active');
  }
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const pass = document.getElementById('regPass').value;
  
  const users = JSON.parse(localStorage.getItem('users') || '{}');
  
  if (users[email]) {
    showToast('❌ Este email já está registado!');
    return;
  }
  
  users[email] = {
    name,
    email,
    pass: btoa(pass), // codificação simples
    created: new Date().toISOString()
  };
  
  localStorage.setItem('users', JSON.stringify(users));
  showToast('✅ Conta criada com sucesso! Faz login agora.');
  switchLoginTab('login');
  document.getElementById('loginUser').value = email;
}

function handleLogin(e) {
  e.preventDefault();
  const user = document.getElementById('loginUser').value.trim().toLowerCase();
  const pass = document.getElementById('loginPass').value;
  
  const users = JSON.parse(localStorage.getItem('users') || '{}');
  
  if (!users[user] || atob(users[user].pass) !== pass) {
    showToast('❌ Email ou senha incorretos!');
    return;
  }
  
  currentUser = users[user];
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  showApp();
  showToast(`👋 Bem-vindo, ${currentUser.name}!`);
}

function showApp() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'block';
  document.getElementById('userName').textContent = currentUser.name;
  document.getElementById('userAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
  document.getElementById('welcomeName').textContent = currentUser.name.split(' ')[0];
  
  renderPeople();
  renderActivities();
  renderDiary();
  renderAIHistory();
  generatePersonalAnalysis();
  loadNewContent();
  updateStats();
  updateTimerDisplay();
}

function logout() {
  if (!confirm('Tens a certeza que queres sair?')) return;
  localStorage.removeItem('currentUser');
  currentUser = null;
  location.reload();
}

// ============ NAVEGAÇÃO ============
function setupNavigation() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.section).classList.add('active');
      updateStats();
    });
  });
}

// ============ TEMA ============
function setupTheme() {
  const theme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeIcon(next);
  showToast(`🎨 Tema ${next === 'dark' ? 'escuro' : 'claro'} ativado!`);
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('themeBtn');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ============ HELPERS ============
function getData(key, def) {
  if (!currentUser) return def;
  const fullKey = `user_${currentUser.email}_${key}`;
  return JSON.parse(localStorage.getItem(fullKey)) || def;
}

function setData(key, val) {
  if (!currentUser) return;
  const fullKey = `user_${currentUser.email}_${key}`;
  localStorage.setItem(fullKey, JSON.stringify(val));
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ============ CÍRCULO SOCIAL ============
function addPerson() {
  const name = document.getElementById('personName').value.trim();
  const growth = document.getElementById('personGrowth').value;
  const feeling = document.getElementById('personFeeling').value;
  
  if (!name) { showToast('❌ Escreve o nome!'); return; }
  
  let category = 'yellow';
  if (growth === 'red' || feeling === 'red') category = 'red';
  else if (growth === 'green' && feeling === 'green') category = 'green';
  
  const people = getData('people', []);
  people.push({ name, category, date: new Date().toLocaleDateString('pt-PT') });
  setData('people', people);
  
  document.getElementById('personName').value = '';
  renderPeople();
  updateStats();
  showToast('✅ Pessoa adicionada!');
}

function renderPeople() {
  ['green', 'yellow', 'red'].forEach(cat => {
    const list = document.getElementById(`list-${cat}`);
    if (!list) return;
    const people = getData('people', []).filter(p => p.category === cat);
    list.innerHTML = people.length === 0 
      ? '<p style="color: var(--text-secondary); font-size: 0.9rem;">Nenhuma pessoa ainda</p>'
      : people.map((p) => {
        const idx = getData('people', []).indexOf(p);
        return `<div class="person-item">
          <span>${p.name}</span>
          <button class="remove-btn" onclick="removePerson(${idx})">×</button>
        </div>`;
      }).join('');
  });
}

function removePerson(idx) {
  const people = getData('people', []);
  people.splice(idx, 1);
  setData('people', people);
  renderPeople();
  updateStats();
}

// ============ TEMPO ============
function addActivity() {
  const type = document.getElementById('activityType').value;
  const time = parseInt(document.getElementById('activityTime').value);
  
  if (!time || time <= 0) { showToast('❌ Tempo inválido!'); return; }
  
  const activities = getData('activities_' + today(), []);
  activities.push({ type, time, date: new Date().toISOString() });
  setData('activities_' + today(), activities);
  
  document.getElementById('activityTime').value = '';
  renderActivities();
  updateStats();
  showToast('✅ Atividade registada!');
}

function renderActivities() {
  const activities = getData('activities_' + today(), []);
  const summary = document.getElementById('timeSummary');
  if (!summary) return;
  
  if (activities.length === 0) {
    summary.innerHTML = '<p style="color: var(--text-secondary);">Nenhuma atividade registada hoje.</p>';
    return;
  }
  
  const totals = {};
  activities.forEach(a => { totals[a.type] = (totals[a.type] || 0) + a.time; });
  
  const labels = {
    crescimento: { icon: '📚', name: 'Crescimento', color: 'var(--success)' },
    saude: { icon: '💪', name: 'Saúde', color: 'var(--secondary)' },
    relacoes: { icon: '❤️', name: 'Relações', color: 'var(--accent)' },
    trabalho: { icon: '💼', name: 'Trabalho', color: 'var(--primary)' },
    perda: { icon: '📱', name: 'Perda de tempo', color: 'var(--danger)' }
  };
  
  let html = '';
  Object.keys(totals).forEach(type => {
    const hours = (totals[type] / 60).toFixed(1);
    const l = labels[type];
    html += `<div style="margin-bottom: 1rem;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
        <span>${l.icon} ${l.name}</span>
        <strong>${hours}h</strong>
      </div>
      <div style="background: rgba(0,0,0,0.3); height: 8px; border-radius: 4px; overflow: hidden;">
        <div style="background: ${l.color}; height: 100%; width: ${Math.min(totals[type]/480*100, 100)}%;"></div>
      </div>
    </div>`;
  });
  
  const totalProd = (totals.crescimento || 0) + (totals.saude || 0) + (totals.trabalho || 0);
  const totalLoss = totals.perda || 0;
  
  html += `<div class="alert ${totalProd > totalLoss ? 'alert-success' : 'alert-warning'}">
    <strong>📊 Balanço do dia:</strong><br>
    Produtivo: <strong>${(totalProd/60).toFixed(1)}h</strong> | 
    Perdido: <strong>${(totalLoss/60).toFixed(1)}h</strong>
  </div>`;
  
  summary.innerHTML = html;
}

// ============ BIBLIOTECA ============
const quotes = [
  { text: "Você é a média das 5 pessoas com quem mais convive.", author: "Jim Rohn" },
  { text: "Para de seguir pessoas que só falam de futilidade. Para você não ser outro idiota.", author: "Manuel Luciano" },
  { text: "A disciplina é a ponte entre objetivos e conquistas.", author: "Jim Rohn" },
  { text: "O tempo é o recurso mais valioso. Gastá-lo com futilidade é roubar o teu futuro.", author: "Manual Desperta" },
  { text: "A mente que se abre a uma nova ideia jamais voltará ao seu tamanho original.", author: "Albert Einstein" },
  { text: "Não sigas a manada. A manada vai para o abismo.", author: "Provérbio" },
  { text: "O teu círculo define o teu destino.", author: "Manual Desperta" }
];

const concepts = [
  { title: "Custo de Oportunidade", text: "Cada hora em redes sociais sem propósito é uma hora que NÃO gastas a crescer. O preço invisível das distrações é o teu futuro." },
  { title: "Mentalidade de Crescimento", text: "Pessoas com mentalidade fixa evitam desafios. Pessoas com mentalidade de crescimento abraçam-nos." },
  { title: "Viés de Confirmação", text: "Só vês o que queres ver. Se segues pessoas medíocres, vais achar que a mediocridade é normal." },
  { title: "Lei de Parkinson", text: "O trabalho expande-se para preencher o tempo disponível. Define prazos curtos e trabalha com foco." },
  { title: "Regra dos 5 Segundos", text: "Quando sentes que deves agir, conta 5-4-3-2-1 e age. Se esperares, o teu cérebro vai encontrar desculpas." }
];

const challenges = [
  "Hoje, quando alguém reclamar, não participes. Muda de assunto ou sai.",
  "Hoje, substitui 30 minutos de redes sociais por 30 minutos de leitura.",
  "Hoje, identifica uma pessoa do teu círculo que te drena. Reduz o contacto.",
  "Hoje, escreve 3 coisas pelas quais és grato antes de dormir.",
  "Hoje, faz uma coisa que tens adiado há semanas. Só começa.",
  "Hoje, não digas 'não tenho tempo'. Diz 'não é prioridade'."
];

function loadNewContent() {
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  document.getElementById('quoteText').textContent = q.text;
  document.getElementById('quoteAuthor').textContent = '— ' + q.author;
  
  const c = concepts[Math.floor(Math.random() * concepts.length)];
  document.getElementById('conceptContent').innerHTML = `
    <h3 style="color: var(--accent); margin-bottom: 0.5rem;">${c.title}</h3>
    <p style="color: var(--text-secondary); line-height: 1.6;">${c.text}</p>
  `;
  
  const ch = challenges[Math.floor(Math.random() * challenges.length)];
  document.getElementById('challengeContent').innerHTML = `<strong>🎯 ${ch}</strong>`;
}

// ============ DIÁRIO ============
function addDiaryEntry() {
  const learned = document.getElementById('diaryLearned').value.trim();
  const mistake = document.getElementById('diaryMistake').value.trim();
  const tomorrow = document.getElementById('diaryTomorrow').value.trim();
  
  if (!learned && !mistake && !tomorrow) { 
    showToast('❌ Escreve pelo menos uma reflexão!'); 
    return; 
  }
  
  const entries = getData('diary', []);
  entries.unshift({
    learned, mistake, tomorrow,
    date: new Date().toLocaleString('pt-PT')
  });
  setData('diary', entries);
  
  document.getElementById('diaryLearned').value = '';
  document.getElementById('diaryMistake').value = '';
  document.getElementById('diaryTomorrow').value = '';
  
  renderDiary();
  updateStats();
  showToast('✅ Reflexão guardada!');
}

function renderDiary() {
  const entries = getData('diary', []);
  const history = document.getElementById('diaryHistory');
  if (!history) return;
  
  if (entries.length === 0) {
    history.innerHTML = '<p style="color: var(--text-secondary);">Ainda não tens entradas.</p>';
    return;
  }
  
  history.innerHTML = entries.map(e => `
    <div class="diary-entry">
      <div class="diary-date">📅 ${e.date}</div>
      ${e.learned ? `<p><strong>📚 Aprendi:</strong> ${e.learned}</p>` : ''}
      ${e.mistake ? `<p><strong>⚠️ Errei:</strong> ${e.mistake}</p>` : ''}
      ${e.tomorrow ? `<p><strong>🎯 Amanhã:</strong> ${e.tomorrow}</p>` : ''}
    </div>
  `).join('');
}

// ============ FOCO ============
function setupTimeOptions() {
  document.querySelectorAll('.time-option').forEach(opt => {
    opt.addEventListener('click', () => {
      if (isRunning) return;
      document.querySelectorAll('.time-option').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      totalTime = parseInt(opt.dataset.time) * 60;
      timeLeft = totalTime;
      updateTimerDisplay();
    });
  });
}

function updateTimerDisplay() {
  const min = Math.floor(timeLeft / 60);
  const sec = timeLeft % 60;
  const el = document.getElementById('timer');
  if (el) el.textContent = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  document.getElementById('startBtn').style.display = 'none';
  document.getElementById('pauseBtn').style.display = 'inline-flex';
  
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      isRunning = false;
      document.getElementById('startBtn').style.display = 'inline-flex';
      document.getElementById('pauseBtn').style.display = 'none';
      
      const sessions = getData('focusSessions', 0) + 1;
      setData('focusSessions', sessions);
      updateStats();
      showToast('🎉 Sessão de foco concluída!');
      timeLeft = totalTime;
      updateTimerDisplay();
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  isRunning = false;
  document.getElementById('startBtn').style.display = 'inline-flex';
  document.getElementById('pauseBtn').style.display = 'none';
}

function resetTimer() {
  clearInterval(timerInterval);
  isRunning = false;
  timeLeft = totalTime;
  updateTimerDisplay();
  document.getElementById('startBtn').style.display = 'inline-flex';
  document.getElementById('pauseBtn').style.display = 'none';
}

// ============ IA CONSELHOS ============
const aiDatabase = {
  foco: [
    "🎯 O teu maior inimigo não é a preguiça — é a distração disfarçada de 'produtividade'. Fecha 90% das abas. Fica com UMA tarefa. Trabalha nela por 90 minutos sem parar. Vais descobrir que eras capaz de muito mais.",
    "🎯 A regra dos 2 minutos: se uma tarefa leva menos de 2 minutos, faz agora. Se leva mais, agenda. Isto elimina 80% da tua lista mental.",
    "🎯 O teu telemóvel não é teu amigo quando precisas de foco. Coloca-o noutro quarto. A simples presença dele reduz a tua capacidade cognitiva em 20%.",
    "🎯 Trabalha em blocos de 90 minutos (ciclos ultradianos). Depois, descansa 20 minutos. É assim que o teu cérebro funciona melhor."
  ],
  sonhos: [
    "✨ Sonhos sem planos são apenas desejos. Pega no teu maior sonho e divide-o em 10 passos pequenos. Faz UM passo hoje. Só um. Amanhã faz outro.",
    "✨ O universo não responde a quem 'quer'. Responde a quem DECIDE. Muda 'eu quero' para 'eu vou'. A tua linguagem cria a tua realidade.",
    "✨ Escreve os teus sonhos num papel. Lê todos os dias de manhã. O teu cérebro vai começar a procurar oportunidades que antes ignoravas.",
    "✨ O maior risco não é falhar — é chegar aos 80 anos e perceber que nunca tentaste. Age agora, com o que tens, onde estás."
  ],
  derrotas: [
    "💔 A derrota não é o oposto do sucesso — é parte do caminho. Cada 'não' aproxima-te do 'sim'. Cada queda ensina-te a levantar melhor.",
    "💔 Perdeste algo? Ótimo. Agora tens espaço para algo melhor. A vida não suporta o vazio — preenche com algo novo.",
    "💔 Chora se precisares. Descansa se precisares. Mas não desistas. A dor de hoje é a força de amanhã.",
    "💔 As pessoas mais bem-sucedidas do mundo falharam mais vezes do que tu alguma vez tentaste. A diferença? Elas não pararam."
  ],
  conquistas: [
    "🏆 Celebra as pequenas vitórias. O teu cérebro precisa de dopamina para continuar. Cada passo conta.",
    "🏆 Conquistaste algo? Ótimo. Agora pergunta: 'O que aprendi?' A conquista sem reflexão é apenas sorte repetida.",
    "🏆 Partilha as tuas conquistas com o teu círculo verde (mentores). Eles vão celebrar contigo e elevar-te ainda mais.",
    "🏆 Escreve 3 conquistas tuas todas as noites antes de dormir. Em 30 dias, vais ver o quanto já avançaste."
  ],
  valor: [
    "💎 O teu valor não é determinado pelo que tens, mas pelo que sabes e pelo que fazes. Inviste em ti — é o único investimento que nunca falha.",
    "💎 Para aumentar o teu valor no mercado, torna-te raro. Aprende algo que poucos sabem. Resolve problemas que poucos resolvem.",
    "💎 Não te compares com os outros. Compara-te com quem eras há 1 ano. Essa é a única métrica que importa.",
    "💎 O teu maior ativo és tu mesmo. Cuida do teu corpo, da tua mente, das tuas habilidades. Tudo o resto vem como consequência."
  ],
  criatividade: [
    "🎨 A criatividade não é um dom — é um músculo. Usa todos os dias ou atrofia. Escreve, desenha, cria, mesmo que seja lixo. O lixo de hoje é a obra-prima de amanhã.",
    "🎨 Muda de ambiente. O teu cérebro associa lugares a pensamentos. Um café, um parque, uma sala diferente — tudo desbloqueia novas ideias.",
    "🎨 Consome coisas diferentes. Lê um livro fora da tua área. Ouve música de outro país. A criatividade nasce na intersecção de mundos.",
    "🎨 Anota TUDO. As melhores ideias aparecem no duche, no carro, a caminhar. Se não anotas, perdes-as para sempre."
  ],
  vidas: [
    "🌱 Acorda 1 hora mais cedo. Essa hora é tua — ninguém te pede nada. Usa-a para ler, meditar, planear o dia. Vai mudar a tua vida.",
    "🌱 Bebe água. Parece básico, mas 70% das pessoas vivem desidratadas. A tua energia, foco e humor dependem disso.",
    "🌱 Caminha 30 minutos por dia. Não é exercício — é manutenção do teu cérebro. A caminhada é a melhor terapia gratuita que existe.",
    "🌱 Dorme 7-8 horas. Não é luxo — é necessidade biológica. Sem sono, não há foco, nem criatividade, nem saúde."
  ]
};

function getAIAdvice() {
  const topic = document.getElementById('aiTopic').value;
  const advices = aiDatabase[topic];
  const advice = advices[Math.floor(Math.random() * advices.length)];
  
  const history = getData('aiHistory', []);
  history.unshift({
    topic,
    advice,
    date: new Date().toLocaleString('pt-PT')
  });
  setData('aiHistory', history);
  
  renderAIHistory();
  showToast('🧠 Conselho gerado!');
}

function renderAIHistory() {
  const history = getData('aiHistory', []);
  const container = document.getElementById('aiAdviceHistory');
  if (!container) return;
  
  if (history.length === 0) {
    container.innerHTML = '<p style="color: var(--text-secondary);">Ainda não geraste conselhos. Escolhe um tema acima!</p>';
    return;
  }
  
  container.innerHTML = history.slice(0, 5).map(h => `
    <div class="ai-advice">
      <div class="ai-advice-header">
        <span class="ai-advice-topic">${getTopicLabel(h.topic)}</span>
        <span class="ai-advice-date">${h.date}</span>
      </div>
      <div class="ai-advice-text">${h.advice}</div>
    </div>
  `).join('');
}

function getTopicLabel(topic) {
  const labels = {
    foco: '🎯 Foco',
    sonhos: '✨ Sonhos',
    derrotas: '💔 Derrotas',
    conquistas: '🏆 Conquistas',
    valor: '💎 Valor',
    criatividade: '🎨 Criatividade',
    vidas: '🌱 Vida'
  };
  return labels[topic] || topic;
}

function generatePersonalAnalysis() {
  const container = document.getElementById('aiPersonalAnalysis');
  if (!container) return;
  
  const people = getData('people', []);
  const diary = getData('diary', []);
  const focusSessions = getData('focusSessions', 0);
  const activities = getData('activities_' + today(), []);
  
  const redCount = people.filter(p => p.category === 'red').length;
  const greenCount = people.filter(p => p.category === 'green').length;
  const prodTime = activities.filter(a => ['crescimento', 'saude', 'trabalho'].includes(a.type))
    .reduce((sum, a) => sum + a.time, 0);
  
  let analysis = '<div class="alert alert-info"><strong>📊 Análise Personalizada:</strong><br><br>';
  
  if (people.length === 0) {
    analysis += '👥 <strong>Círculo:</strong> Ainda não auditaste o teu círculo. Vai à secção "Círculo" e começa hoje!<br><br>';
  } else {
    analysis += `👥 <strong>Círculo:</strong> Tens ${greenCount} mentores e ${redCount} drenadores. `;
    if (redCount > greenCount) {
      analysis += '⚠️ <strong>Alerta:</strong> Mais drenadores que mentores. Precisas de mudar o teu ambiente!<br><br>';
    } else {
      analysis += '✅ Bom equilíbrio! Continua a proteger o teu círculo.<br><br>';
    }
  }
  
  if (focusSessions === 0) {
    analysis += '🎯 <strong>Foco:</strong> Ainda não fizeste sessões de foco. Começa com 25 minutos hoje!<br><br>';
  } else {
    analysis += `🎯 <strong>Foco:</strong> ${focusSessions} sessões completadas. Excelente consistência!<br><br>`;
  }
  
  if (diary.length === 0) {
    analysis += '📔 <strong>Diário:</strong> Começa a refletir. 5 minutos por dia mudam a tua vida.<br><br>';
  } else {
    analysis += `📔 <strong>Diário:</strong> ${diary.length} reflexões. A autoconsciência é o primeiro passo!<br><br>`;
  }
  
  if (prodTime < 60) {
    analysis += `⏰ <strong>Tempo hoje:</strong> Apenas ${(prodTime/60).toFixed(1)}h produtivas. Tenta chegar a 4h!<br><br>`;
  } else {
    analysis += `⏰ <strong>Tempo hoje:</strong> ${(prodTime/60).toFixed(1)}h produtivas. Estás no caminho certo!<br><br>`;
  }
  
  analysis += '<strong>💡 Próximo passo:</strong> Escolhe UMA área para melhorar hoje. Só uma. Pequenos passos, grandes mudanças.</div>';
  
  container.innerHTML = analysis;
}

// ============ STATS ============
function updateStats() {
  if (!currentUser) return;
  
  const circleEl = document.getElementById('stat-circle');
  const timeEl = document.getElementById('stat-time');
  const focusEl = document.getElementById('stat-focus');
  const diaryEl = document.getElementById('stat-diary');
  
  if (circleEl) circleEl.textContent = getData('people', []).length;
  
  const activities = getData('activities_' + today(), []);
  const prodTime = activities
    .filter(a => ['crescimento', 'saude', 'trabalho'].includes(a.type))
    .reduce((sum, a) => sum + a.time, 0);
  if (timeEl) timeEl.textContent = (prodTime / 60).toFixed(1) + 'h';
  
  if (focusEl) focusEl.textContent = getData('focusSessions', 0);
  if (diaryEl) diaryEl.textContent = getData('diary', []).length;
}

// ============ EXPORTAR PDF ============
function exportPDF() {
  if (!currentUser) return;
  
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  const margin = 15;
  let y = 20;
  
  // Cabeçalho
  doc.setFillColor(106, 17, 203);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text('DESPERTA - Relatório Pessoal', margin, 18);
  doc.setFontSize(10);
  doc.text(`Gerado em: ${new Date().toLocaleString('pt-PT')}`, margin, 26);
  
  y = 40;
  doc.setTextColor(0, 0, 0);
  
  // Utilizador
  doc.setFontSize(14);
  doc.setTextColor(106, 17, 203);
  doc.text('👤 Utilizador', margin, y);
  y += 8;
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(`Nome: ${currentUser.name}`, margin, y); y += 6;
  doc.text(`Email: ${currentUser.email}`, margin, y); y += 12;
  
  // Círculo
  const people = getData('people', []);
  doc.setFontSize(14);
  doc.setTextColor(106, 17, 203);
  doc.text(`👥 Círculo Social (${people.length} pessoas)`, margin, y);
  y += 8;
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  ['green', 'yellow', 'red'].forEach(cat => {
    const catPeople = people.filter(p => p.category === cat);
    const label = cat === 'green' ? '🌱 Mentores' : cat === 'yellow' ? '⚖️ Neutros' : '⚠️ Drenadores';
    if (catPeople.length > 0) {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(`${label}: ${catPeople.map(p => p.name).join(', ')}`, margin, y);
      y += 6;
    }
  });
  y += 8;
  
  // Diário
  const diary = getData('diary', []);
  if (y > 250) { doc.addPage(); y = 20; }
  doc.setFontSize(14);
  doc.setTextColor(106, 17, 203);
  doc.text(`📔 Diário (${diary.length} entradas)`, margin, y);
  y += 8;
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  diary.slice(0, 10).forEach(entry => {
    if (y > 270) { doc.addPage(); y = 20; }
    doc.text(`[${entry.date}]`, margin, y); y += 5;
    if (entry.learned) {
      const lines = doc.splitTextToSize(`Aprendi: ${entry.learned}`, 180);
      doc.text(lines, margin, y); y += lines.length * 5;
    }
    if (entry.tomorrow) {
      const lines = doc.splitTextToSize(`Amanhã: ${entry.tomorrow}`, 180);
      doc.text(lines, margin, y); y += lines.length * 5;
    }
    y += 3;
  });
  
  // Estatísticas
  if (y > 240) { doc.addPage(); y = 20; }
  doc.setFontSize(14);
  doc.setTextColor(106, 17, 203);
  doc.text('📊 Estatísticas', margin, y);
  y += 8;
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(`Sessões de foco: ${getData('focusSessions', 0)}`, margin, y); y += 6;
  doc.text(`Conselhos da IA: ${getData('aiHistory', []).length}`, margin, y); y += 12;
  
  // Rodapé
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('ML-TECNOLOGIA | Desenvolvido por Técnico Médio Manuel Luciano', margin, 285);
  doc.text('© 2026 - Todos os direitos reservados', margin, 290);
  
  doc.save(`desperta_${currentUser.name.replace(/\s/g, '_')}_${today()}.pdf`);
  showToast('📄 PDF exportado com sucesso!');
}

// ============ CONTACTO ============
function sendContact() {
  const subject = document.getElementById('contactSubject').value.trim();
  const message = document.getElementById('contactMessage').value.trim();
  
  if (!subject || !message) {
    showToast('❌ Preenche os dois campos!');
    return;
  }
  
  // Guarda localmente
  const contacts = getData('contacts', []);
  contacts.push({
    subject,
    message,
    date: new Date().toLocaleString('pt-PT'),
    user: currentUser.email
  });
  setData('contacts', contacts);
  
  // Abre cliente de email
  const mailto = `mailto:manuel.luciano@ml-tecnologia.com?subject=${encodeURIComponent('[DESPERTA] ' + subject)}&body=${encodeURIComponent(`De: ${currentUser.name} (${currentUser.email})\n\n${message}`)}`;
  window.location.href = mailto;
  
  document.getElementById('contactSubject').value = '';
  document.getElementById('contactMessage').value = '';
  
  showToast('📨 Mensagem preparada! Verifica o teu email.');
}

// ============ LIMPAR DADOS ============
function clearAllData() {
  if (!confirm('⚠️ TENS A CERTEZA? Isto vai apagar TODOS os teus dados permanentemente!')) return;
  if (!confirm('🔴 Última hipótese! Queres mesmo apagar tudo?')) return;
  
  const prefix = `user_${currentUser.email}_`;
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith(prefix)) localStorage.removeItem(key);
  });
  
  showToast('🗑️ Todos os teus dados foram apagados.');
  setTimeout(() => location.reload(), 1500);
}

// ============ ONLINE/OFFLINE ============
function setupOnlineOffline() {
  const statusEl = document.getElementById('connectionStatus');
  if (!statusEl) return;
  
  function updateStatus() {
    if (navigator.onLine) {
      statusEl.className = 'alert alert-success';
      statusEl.innerHTML = '✅ <strong>Online</strong> — Todos os dados sincronizados';
    } else {
      statusEl.className = 'alert alert-warning';
      statusEl.innerHTML = '📴 <strong>Offline</strong> — A app funciona normalmente. Os dados ficam guardados localmente.';
    }
  }
  
  window.addEventListener('online', updateStatus);
  window.addEventListener('offline', updateStatus);
  updateStatus();
}

// ============ PWA ============
function setupPWA() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = document.getElementById('installBtn');
    if (btn) btn.style.display = 'inline-flex';
  });
  
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    const btn = document.getElementById('installBtn');
    if (btn) btn.style.display = 'none';
    showToast('🎉 DESPERTA instalado com sucesso!');
  });
}

function installPWA() {
  if (!deferredPrompt) {
    showToast('💡 Usa o menu do navegador → "Instalar aplicação"');
    return;
  }
  deferredPrompt.prompt();
}

// ============ SERVICE WORKER ============
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(err => {
      console.log('SW não registado (normal em file://):', err);
    });
  });
}