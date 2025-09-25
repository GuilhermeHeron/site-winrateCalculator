// Estado da aplicação
let transactions = [];
let stats = {
    totalGames: 0,
    wins: 0,
    totalProfit: 0
};

// Carregar dados salvos ao iniciar
loadSavedData();

// Adicionar evento de tecla Enter
document.getElementById('amount').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        computeTransaction();
    }
});

// Função para converter valores com K, KK ou M
function convertAmount(input) {
    if (!input) return 0;
    
    // Converter para string e remover espaços
    input = input.toString().toLowerCase().replace(/\s+/g, '');
    
    // Verificar se é um número válido
    if (/^-?\d*\.?\d+$/.test(input)) {
        return parseFloat(input);
    }
    
    // Padrões para K, KK/M
    const kPattern = /^-?\d*\.?\d+k$/;
    const kkPattern = /^-?\d*\.?\d+(?:kk|m)$/;
    
    if (kPattern.test(input)) {
        // Converter K (mil)
        return parseFloat(input.replace('k', '')) * 1000;
    } else if (kkPattern.test(input)) {
        // Converter KK ou M (milhão)
        return parseFloat(input.replace(/kk|m/, '')) * 1000000;
    }
    
    // Retornar 0 se o formato não for reconhecido
    return 0;
}

// Função para computar transação
function computeTransaction() {
    const rawAmount = document.getElementById('amount').value;
    const amount = convertAmount(rawAmount);

    if (!amount) {
        alert('Por favor, insira um valor válido (ex: -58k para gasto, 200k para ganho)');
        return;
    }

    const transaction = {
        type: amount < 0 ? 'expense' : 'income',
        amount: Math.abs(amount),
        timestamp: new Date()
    };

    transactions.push(transaction);
    stats.totalProfit += amount;
    
    document.getElementById('amount').value = '';
    document.getElementById('amount').focus();
    
    saveData();
    updateStats();
    addTransactionToHistory(transaction);
}

// Função para formatar valores grandes
function formatAmount(amount) {
    if (amount >= 1000000) {
        return `${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
        return `${(amount / 1000).toFixed(1)}K`;
    }
    return amount.toFixed(2);
}

// Funções para registrar resultados de jogos
function recordGame(isWin) {
    stats.totalGames++;
    if (isWin) {
        stats.wins++;
    }
    
    const game = {
        isWin: isWin,
        timestamp: new Date()
    };

    saveGameToHistory(game);
    updateStats();
    addGameToHistory(game);
    saveData();
}

// Funções de renderização
function updateStats() {
    const winrate = stats.totalGames > 0 ? (stats.wins / stats.totalGames * 100).toFixed(1) : 0;
    document.getElementById('winrate').textContent = `${winrate}%`;
    
    const profitElement = document.getElementById('total-profit');
    profitElement.textContent = `R$ ${formatAmount(stats.totalProfit)}`;
    profitElement.setAttribute('data-tooltip', `R$ ${stats.totalProfit.toFixed(2)}`);
}

function addTransactionToHistory(transaction) {
    const historyContainer = document.getElementById('game-history');
    const transactionCard = document.createElement('div');
    transactionCard.className = `game-card ${transaction.type}`;

    const sign = transaction.type === 'expense' ? '-' : '+';
    
    transactionCard.innerHTML = `
        <h3>${transaction.type === 'expense' ? 'Gasto' : 'Ganho'}</h3>
        <div class="transaction-list">
            <div class="transaction-item ${transaction.type}">
                ${sign} R$ ${formatAmount(transaction.amount)}
            </div>
        </div>
    `;

    historyContainer.insertBefore(transactionCard, historyContainer.firstChild);
}

function addGameToHistory(game) {
    const historyContainer = document.getElementById('game-history');
    const gameCard = document.createElement('div');
    gameCard.className = `game-card ${game.isWin ? 'win' : 'lose'}`;
    
    gameCard.innerHTML = `
        <h3>${game.isWin ? 'Vitória' : 'Derrota'}</h3>
        <p>Data: ${game.timestamp.toLocaleString()}</p>
    `;

    historyContainer.insertBefore(gameCard, historyContainer.firstChild);
}

// Funções de persistência
function saveData() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
    localStorage.setItem('stats', JSON.stringify(stats));
}

function saveGameToHistory(game) {
    const history = JSON.parse(localStorage.getItem('gameHistory') || '[]');
    history.unshift(game);
    localStorage.setItem('gameHistory', JSON.stringify(history));
}

function loadSavedData() {
    // Carregar transações
    const savedTransactions = localStorage.getItem('transactions');
    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
        transactions.forEach(transaction => {
            transaction.timestamp = new Date(transaction.timestamp);
            addTransactionToHistory(transaction);
        });
    }

    // Carregar estatísticas
    const savedStats = localStorage.getItem('stats');
    if (savedStats) {
        stats = JSON.parse(savedStats);
    }

    // Carregar histórico de jogos
    const history = JSON.parse(localStorage.getItem('gameHistory') || '[]');
    history.forEach(game => {
        game.timestamp = new Date(game.timestamp);
        addGameToHistory(game);
    });

    updateStats();
}

// Função para limpar histórico
function clearHistory() {
    if (confirm('Tem certeza que deseja limpar todo o histórico? Esta ação não pode ser desfeita.')) {
        transactions = [];
        stats = {
            totalGames: 0,
            wins: 0,
            totalProfit: 0
        };
        
        localStorage.removeItem('transactions');
        localStorage.removeItem('stats');
        localStorage.removeItem('gameHistory');
        
        document.getElementById('game-history').innerHTML = '';
        updateStats();
    }
} 