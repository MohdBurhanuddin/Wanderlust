const axios = require("axios");
const cosine = require("cosine-similarity"); // or implement manually

async function getEmbeddings(textArray) {
  const response = await axios.post("http://localhost:5001/embed", {
    texts: textArray,
  });
  return response.data.embeddings;
}

async function findBestHotels(userInput, hotelsFromApi, userBookmarks = []) {
  // 1. Embed user input
  const [userEmbedding] = await getEmbeddings([userInput]);

  // 2. Extract hotel descriptions
  const hotelDescriptions = hotelsFromApi.map((h) => {
    return `${h.name} - ${h.description}`;
  });

  // 3. Embed hotel descriptions
  const hotelEmbeddings = await getEmbeddings(hotelDescriptions);

  // 4. Compute similarity
  const hotelScores = hotelEmbeddings.map((embedding, i) => {
    let score = cosine(userEmbedding, embedding);
    const isBookmarked = userBookmarks.includes(hotelsFromApi[i].id);
    if (isBookmarked) score += 0.1; // boost for bookmarked
    return {
      hotel: hotelsFromApi[i],
      score,
    };
  });

  // 5. Sort and return top N
  hotelScores.sort((a, b) => b.score - a.score);
  return hotelScores.slice(0, 5); // top 5
}
