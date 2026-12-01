import { writeFile } from "node:fs/promises";

const CARDS_API_URL = "https://marvelsnapzone.com/getinfo/?searchtype=cards&searchcardstype=true";
const OUTPUT_FILE = new URL("../../CustomMarvelSnap/data/cards.json", import.meta.url);
const MIN_EXPECTED_CARDS = 200;

const response = await fetch(CARDS_API_URL, { headers: { "User-Agent": "Mozilla/5.0" } });
if (!response.ok) {
  throw new Error(`Request failed: ${response.status} ${response.statusText}`);
}
const allCards = (await response.json())?.success?.cards;
if (!Array.isArray(allCards)) {
  throw new Error("Unexpected response format");
}

const cards = allCards
  .filter((card) => card.status === "released" && card.source !== "None" && card.source !== "Not Available")
  .map((card) => ({
    cid: card.cid,
    name: card.name,
    cost: card.cost,
    power: card.power,
    ability: (card.flavor || card.ability || "").replace(/<\/?span>/g, ""),
    art: card.art,
    variants: (card.variants || []).map((variant) => ({ art: variant.art })),
  }))
  .sort((a, b) => a.cid - b.cid);

if (cards.length < MIN_EXPECTED_CARDS) {
  throw new Error(`Only ${cards.length} cards received, keeping the existing file`);
}

await writeFile(OUTPUT_FILE, "[\n" + cards.map((card) => JSON.stringify(card)).join(",\n") + "\n]\n");
console.log(`Saved ${cards.length} cards`);
