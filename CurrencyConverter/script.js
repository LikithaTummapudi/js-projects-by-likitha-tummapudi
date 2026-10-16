
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const amount = document.getElementById("amount");
const form = document.getElementById("converterForm");
const result = document.getElementById("result");
const error = document.getElementById("error");


function getFlag(countryCode) {
    return countryCode
        .toUpperCase()
        .split("")
        .map(letter => String.fromCodePoint(letter.charCodeAt(0) + 127397))
        .join("");
}

async function loadCurrencies() {
    try {
        const apiKey = "rc_live_a745d53bc4b74f9594e3380e3acc5694";

        const url =
            "https://api.restcountries.com/countries/v5" +
            "?response_fields=names.common,currencies,flag.emoji" +
            "&limit=100&offset=0";

        const response = await fetch(url, {
            headers: {
                "Authorization": "Bearer " + apiKey
            }
        });

        const data = await response.json();

        if (!response.ok) {
            console.log("Status:", response.status);
            console.log("API response:", JSON.stringify(data, null, 2));
            error.textContent = "REST Countries API error: " +
                (data.errors?.[0]?.message || response.status);
            return;
        }

        const countries = data.data.objects;
        const currencies = {};

        countries.forEach(function (country) {
            if (country.currencies) {
                country.currencies.forEach(function (currency) {
                    const code = currency.code;

                    if (code && !currencies[code]) {
                        currencies[code] = currency.name;
                    }
                });
            }
        });        

        const currencyCodes = Object.keys(currencies).sort();

        fromCurrency.innerHTML = "";
        toCurrency.innerHTML = "";

        currencyCodes.forEach(function (code) {
            const option1 = document.createElement("option");
            option1.value = code;
            option1.textContent = code + " - " + currencies[code];

            const option2 = option1.cloneNode(true);

            fromCurrency.appendChild(option1);
            toCurrency.appendChild(option2);
        });

        fromCurrency.value = "USD";
        toCurrency.value = "INR";

    } catch (err) {
        console.error("Could not load currencies:", err);
        error.textContent =
            "Could not load currencies. Check the API key and console.";
    }
}

// Convert the entered amount
form.addEventListener("submit", async function (event) {
    event.preventDefault();

    result.textContent = "";
    error.textContent = "";

    let enteredAmount = Number(amount.value);

    if (amount.value.trim() === "" ||
        !Number.isFinite(enteredAmount) ||
        enteredAmount <= 0) {
        error.textContent = "Enter a valid amount greater than zero.";
        return;
    }

    let from = fromCurrency.value;
    let to = toCurrency.value;

    const apiKey = "6b10981f0f275ab26a9e1ae6";

    const url =
        "https://v6.exchangerate-api.com/v6/" +
        apiKey + "/pair/" + from + "/" + to + "/" + enteredAmount;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok || data.result !== "success") {
            throw new Error("Conversion failed");
        }

        let convertedAmount = data.conversion_result;

        result.textContent =
            enteredAmount.toLocaleString("en-US") + " " + from +
            " = " +
            convertedAmount.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }) + " " + to;

    } catch (err) {
        error.textContent =
            "An error occurred, please try again later.";
    }
});


loadCurrencies();
