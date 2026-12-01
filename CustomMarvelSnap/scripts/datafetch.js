// Card data is refreshed daily by .github/workflows/update-cards.yml
const CARDS_DATA_URL = new URL("../data/cards.json", import.meta.url);

async function getOfficialCards(includeVariants = true) {
    try {
        const response = await fetch(CARDS_DATA_URL);
        if (!response.ok) {
            throw new Error(`${response.status} ${response.statusText}`);
        }
        const officialCards = await response.json();
        if (!includeVariants) {
            officialCards.forEach(card => delete card.variants);
        }
        return officialCards;
    } catch (error) {
        console.error("Error loading official cards:", error);
        return [];
    }
}

export { getOfficialCards }
