// import { useState } from "react";
// import axios from "axios";
// import { Bookmark, BookmarkCheck } from "lucide-react";
// // import useFetch from "../hooks/useFetch"; // Adjust path as needed
// import useFetch from "../../hooks/useFetch";
// const BookmarkButton = ({ item }) => {
//   const { data, loading, error, reFetch } = useFetch(
//     `/api/users/bookmark-status?type=hotel&id=${item.id}`
//   );
//   console.log("this is the date ", data);
//   const [isToggling, setIsToggling] = useState(false);

//   const toggleBookmark = async () => {
//     try {
//       setIsToggling(true);
//       const res = await axios.patch(
//         "http://localhost:3000/api/users/bookmark",
//         {
//           id: item.id,
//           type: "hotel",
//           action: "bookmark",
//         },
//         { withCredentials: true }
//       );

//       // After successful toggle, refresh the bookmark status
//       await reFetch();
//     } catch (err) {
//       console.error(
//         "Error toggling bookmark:",
//         err.response?.data || err.message
//       );
//     } finally {
//       setIsToggling(false);
//     }
//   };

//   const isBookmarked = data?.isBookmarked || false;

//   return (
//     <button
//       onClick={toggleBookmark}
//       className="absolute bottom-3 right-3 bg-white p-1 rounded-full shadow-md"
//       disabled={loading || isToggling}
//     >
//       {isBookmarked ? (
//         <BookmarkCheck className="text-blue-600 w-5 h-5" />
//       ) : (
//         <Bookmark className="text-gray-400 w-5 h-5" />
//       )}
//     </button>
//   );
// };

// export default BookmarkButton;
import { useState } from "react";
import axios from "axios";
import { Bookmark, BookmarkCheck } from "lucide-react";
import useFetch from "../../hooks/useFetch";

const BookmarkButton = ({ item }) => {
  const { data, loading, error, reFetch } = useFetch(
    `/api/users/get/bookmark-status?type=hotel&id=${item.id}`
  );
  const [isToggling, setIsToggling] = useState(false);

  const toggleBookmark = async () => {
    try {
      setIsToggling(true);
      await axios.patch(
        "http://localhost:8800/api/users/bookmark", // ✅ Fixed port
        {
          id: item.id,
          type: "hotel",
          action: "bookmark",
        },
        { withCredentials: true } // ✅ Important: Sends cookie
      );

      // Refresh bookmark status after change
      await reFetch();
    } catch (err) {
      console.error("Error toggling bookmark:", err.response?.data || err.message);
    } finally {
      setIsToggling(false);
    }
  };

  const isBookmarked = data?.isBookmarked || false;

  return (
    <button
      onClick={toggleBookmark}
      className="absolute bottom-3 right-3 bg-white p-1 rounded-full shadow-md"
      disabled={loading || isToggling}
    >
      {isBookmarked ? (
        <BookmarkCheck className="text-blue-600 w-5 h-5" />
      ) : (
        <Bookmark className="text-gray-400 w-5 h-5" />
      )}
    </button>
  );
};

export default BookmarkButton;
