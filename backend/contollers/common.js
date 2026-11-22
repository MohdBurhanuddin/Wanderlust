export const countByCity = async (req, res, next) => {
  const cities = req.query.cities.split(","); // Split cities from query parameters
  try {
    // Use Promise.all to run multiple async operations concurrently
    const list = await Promise.all(
      cities.map(async (city) => {
        // Fetch the full hotel data for each city
        const cityData = await mongoose.connection.db
          .collection("Hotel")
          .find({
            "data.results.searchSummary.location": {
              $elemMatch: { name: city },
            },
          })
          .toArray(); // Convert the result to an array

        // Handle the case when hotel data is empty or null
        if (!cityData || cityData.length === 0) {
          return 0; // No hotels found, return 0
        }

        // Otherwise, we iterate through the hotels and get the size of hotelCards
        const hotelCount = cityData.reduce((count, hotel) => {
          // Check if hotelCards exists and return the size of the hotelCards array
          const hotelCards = hotel.data?.results?.hotelCards;
          return hotelCards ? count + hotelCards.length : count;
        }, 0);

        return hotelCount; // Return the total number of hotelCards for this city
      })
    );

    // Return an array with just the counts
    res.status(200).json(list);
  } catch (error) {
    next(error); // Pass error to error handler
  }
};

export const featured = async (req, res, next) => {
  const { city } = req.query; // Get the city name from the query
  console.log("City from query:", city); // Debugging line to check the city name
  if (!city) {
    return res.status(400).json({ message: "City name is required" });
  }

  try {
    // Step 1: Get the entityId from the autocomplete function
    const autocompleteResponse = await autocomplete({ query: city });
    console.log("Autocomplete response:", autocompleteResponse); // Debugging line to check the response
    // If no entityId is found
    if (
      !autocompleteResponse ||
      !autocompleteResponse.data ||
      autocompleteResponse.data.length === 0
    ) {
      return res.status(404).json({ message: "City not found" });
    }

    const entityId = autocompleteResponse.data[0].entityId; // Assuming the first suggestion is the correct one
    console.log("Entity ID from autocomplete:", entityId);

    // Step 2: Fetch hotel data using the entityId
    const hotelUrl = `https://sky-scanner3.p.rapidapi.com/hotels/detail?id=${entityId}`;
    const hotelResponse = await fetch(hotelUrl, {
      method: "GET",
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": "sky-scanner3.p.rapidapi.com",
      },
    });

    const hotelData = await hotelResponse.json();

    if (!hotelData || !hotelData.data) {
      return res
        .status(404)
        .json({ message: "No hotel data found for the city" });
    }

    // Step 3: Return the hotel data
    res.status(200).json({
      message: "Successful",
      success: true,
      data: hotelData.data, // Return the hotel data
    });
  } catch (error) {
    console.error("Error in featured:", error);
    next(error); // Handle any error that occurs
  }
};
