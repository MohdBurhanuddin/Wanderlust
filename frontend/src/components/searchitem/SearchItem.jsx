import { useNavigate, useLocation } from "react-router-dom";
import "./searchItem.css";
import { useState } from "react";
import useFetch from "../../hooks/useFetch";

const SearchItem = ({ item, dateCount }) => {
  console.log(dateCount);
  const navigate = useNavigate();
  const location = useLocation();
  const [nightPrice, setNightPrice] = useState(item.lowestPrice.rawPrice);
  const id = item.id;
  const { data, loading, error } = useFetch(`/api/hotels/find/${id}`);

  const HandleSearch = () => {
    console.log("this is night price:", nightPrice);
    navigate(`/hotels/${item.id}`, {
      state: { item, dateCount, nightPrice }, // Wrap dateCount in an object
    });
  };

  const locate = item.distance || "Unknown Location";
  const title = item.name || "No title available";
  const price = item.lowestPrice.rawPrice || "N/A";
  const rating = item.reviewsSummary.score || "No rating"; // Assuming rating is in the item
  const cancellationPolicy = "No cancellation info available";
  const scoreDesc = item.reviewsSummary.scoreDesc;
  const img = item.images[0];

  const food = data?.data?.goodToKnow?.policies?.content
    ?.flatMap((item) => {
      // If the icon is 'food', iterate through 'values' and extract 'content'
      if (item?.icon === "food") {
        return item?.values?.map((value) => value?.content).filter((content) => content); // Only return non-null content
      }
      // If no food icon found, return null to indicate no food information
      return null;
    })
    .filter((item) => item); // Filter out any null or empty values

  return (
    <div className="searchItem">
      <img src={img} alt="Hotel Image" className="siImg" />
      <div className="siDesc">
        <h1 className="siTitle">{title}</h1>
        <span className="siDistance">{locate}</span>
        <span className="siTaxiOp">
          {food?.length > 0 ? food.join(", ") : "Breakfast Not Available"}
        </span>

        <span className="siSubtitle">Studio Apartment with Air conditioning</span>
        <span className="siFeatures">Entire studio • 1 bathroom • 21m² 1 full bed</span>
        <span className="siCancelOp">Free cancellation </span>
        <span className="siCancelOpSubtitle">{cancellationPolicy}</span>
      </div>
      <div className="siDetails">
        <div className="siRating">
          <span>{scoreDesc}</span>
          <button>{rating} / 5</button>
        </div>
        <div className="siDetailTexts">
          <span className="siPrice">$ {price}</span>
          <span className="siTaxOp">Includes taxes and fees</span>
          <button onClick={HandleSearch} className="siCheckButton">
            See availability
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchItem;
