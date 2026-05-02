const cryptoGrid = document.getElementById('crypto-grid');
const errorMsg = document.getElementById('error-message');

// Formatação de Moeda
const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: value < 1 ? 6 : 2
    }).format(value);
};

// Formatação de Números Grandes (Milhões, Bilhões)
const formatNumber = (value) => {
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toLocaleString()}`;
};

// Buscar Dados da API CoinGecko
async function fetchCryptoData() {
    try {
        // Busca as 12 principais criptomoedas por valor de mercado
        const response = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=12&page=1&sparkline=false');
        
        if (!response.ok) {
            throw new Error('Falha ao conectar com a API CoinGecko');
        }

        const data = await response.json();
        renderCryptoCards(data);
    } catch (error) {
        console.error(error);
        cryptoGrid.innerHTML = ''; // Remove o loader
        errorMsg.classList.remove('hidden'); // Exibe a mensagem de erro
    }
}

// Renderizar os Cards na Tela
function renderCryptoCards(coins) {
    cryptoGrid.innerHTML = ''; // Limpar grid

    coins.forEach(coin => {
        // Determinar se o preço subiu ou desceu
        const isUp = coin.price_change_percentage_24h >= 0;
        const changeClass = isUp ? 'up' : 'down';
        const changeIcon = isUp ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down';
        
        // Tratar possível valor nulo para a porcentagem
        const changeValue = coin.price_change_percentage_24h ? 
                            Math.abs(coin.price_change_percentage_24h).toFixed(2) : '0.00';
        const changeText = `${changeValue}%`;

        const card = document.createElement('div');
        card.className = 'crypto-card';
        card.innerHTML = `
            <div>
                <div class="coin-header">
                    <img src="${coin.image}" alt="${coin.name} icon">
                    <div class="coin-info">
                        <h2>${coin.name}</h2>
                        <span>${coin.symbol}</span>
                    </div>
                </div>
            </div>

            <div class="coin-price">
                <div class="price">${formatCurrency(coin.current_price)}</div>
                <div class="change ${changeClass}">
                    <i class="fa-solid ${changeIcon}"></i>
                    ${changeText}
                </div>
            </div>

            <div class="coin-stats">
                <div class="stat">
                    <span>Market Cap</span>
                    <p>${formatNumber(coin.market_cap)}</p>
                </div>
                <div class="stat">
                    <span>Volume (24h)</span>
                    <p>${formatNumber(coin.total_volume)}</p>
                </div>
            </div>
        `;
        cryptoGrid.appendChild(card);
    });
}

// Inicializar a busca assim que o arquivo carregar
fetchCryptoData();

// Atualizar os dados automaticamente a cada 60 segundos
setInterval(fetchCryptoData, 60000);
