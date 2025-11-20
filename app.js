const apiURL = "https://api.exchangerate-api.com/v4/latest/";
const fromSelect = document.getElementById("from");
const toSelect = document.getElementById("to");
const amountInput = document.getElementById("amount");
const resultText = document.getElementById("result");
const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swapBtn");
const themeToggle = document.getElementById("themeToggle");
const chartCanvas = document.getElementById("chart");
let myChart;

// Supported currencies with flags
const currencyFlags = {
    USD: "🇺🇸", EUR: "🇪🇺", GBP: "🇬🇧",
    NGN: "🇳🇬", JPY: "🇯🇵"
};

// Populate dropdowns
function populateCurrencies() {
    fetch(apiURL + "USD")
    .then(res => res.json())
    .then(data => {
        const currencies = Object.keys(data.rates);
        currencies.forEach(currency => {
            const flag = currencyFlags[currency] || "";
            fromSelect.innerHTML += `<option value="${currency}">${flag} ${currency}</option>`;
            toSelect.innerHTML += `<option value="${currency}">${flag} ${currency}</option>`;
        });

        fromSelect.value = "USD";
        toSelect.value = "NGN";

        // Load last conversion
        const last = localStorage.getItem("lastConversion");
        if (last) {
            const data = JSON.parse(last);
            resultText.innerText = `${data.amount} ${data.from} = ${data.converted} ${data.to}`;
        }
    });
}

// Convert currency
function convertCurrency() {
    const amount = amountInput.value;
    const from = fromSelect.value;
    const to = toSelect.value;

    if (!amount) {
        resultText.innerText = "Enter amount!";
        return;
    }

    resultText.innerText = "Converting...";

    fetch(apiURL + from)
    .then(res => res.json())
    .then(data => {
        const rate = data.rates[to];
        const converted = (amount * rate).toFixed(2);
        resultText.innerText = `${amount} ${from} = ${converted} ${to}`;

        // Save last conversion
        localStorage.setItem("lastConversion", JSON.stringify({amount, from, to, converted}));

        // Update chart with last 7 days (simulated for demo)
        const labels = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
        const rates = [converted*0.98, converted*0.99, converted, converted*1.01, converted*1.02, converted*1.03, converted];

        if(myChart) myChart.destroy();

        myChart = new Chart(chartCanvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `${from} → ${to} (Last 7 days)`,
                    data: rates,
                    borderColor: '#0058ff',
                    backgroundColor: 'rgba(0,88,255,0.2)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: true } }
            }
        });
    });
}

// Swap currencies
swapBtn.addEventListener("click", () => {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;

    swapBtn.style.transform = "rotate(180deg)";
    setTimeout(() => swapBtn.style.transform = "rotate(0deg)", 300);
});

// Theme toggle
themeToggle.addEventListener("click", () => {
    const body = document.body;
    body.dataset.theme = body.dataset.theme === "dark" ? "light" : "dark";
});

// Button event
convertBtn.addEventListener("click", convertCurrency);

// Initialize
populateCurrencies();
