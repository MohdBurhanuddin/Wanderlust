// import { useState, useContext } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { AuthContext } from "../../context/AuthContext";
// import useFetch from "../../hooks/useFetch";
// import axios from "axios";

// const AgentDetail = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { user: currentUser } = useContext(AuthContext);

//   const {
//     data: agent,
//     loading,
//     error,
//   } = useFetch(`/api/agents/getAgent/${id}`);
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");
//   const [requestStatus, setRequestStatus] = useState(null);

//   const today = new Date().toISOString().split("T")[0];

//   const handleRequest = async (e) => {
//     e.preventDefault();
//     if (!currentUser) {
//       navigate("/login");
//       return;
//     }

//     if (currentUser.role !== "user") {
//       setRequestStatus("error");
//       return;
//     }

//     try {
//       setRequestStatus("sending");

//       const response = await axios.post(
//         `/api/users/request-agent/${id}`,
//         { startDate, endDate },
//         {
//           headers: {
//             Authorization: `Bearer ${currentUser.token}`,
//           },
//         }
//       );

//       if (response.data) {
//         setRequestStatus("success");
//         setStartDate("");
//         setEndDate("");
//       }
//     } catch (err) {
//       console.error("Error details:", err.response?.data || err.message);
//       setRequestStatus("error");
//     }
//   };

//   if (loading) {
//     return <div className="text-center py-10 text-lg font-semibold">Loading agent details...</div>;
//   }

//   if (error) {
//     return <div className="text-center py-10 text-red-600 font-medium">{error}</div>;
//   }

//   return (
//     <div className="max-w-5xl mx-auto px-4 py-10">
//       {agent && (
//         <>
//           {/* Agent Profile Card */}
//           <div className="bg-white shadow-md rounded-2xl p-6 mb-10 transition hover:shadow-lg">
//             <h1 className="text-3xl font-bold text-gray-800 mb-6">{agent.username}</h1>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//               <div>
//                 <p className="text-gray-700 mb-3">
//                   <span className="font-semibold">Location:</span> {agent.data.city || agent.data.location?.city}, {agent.data.location?.country}
//                 </p>
//                 <p className="text-gray-700 mb-3">
//                   <span className="font-semibold">Experience:</span> {agent.data.experienceYears} years
//                 </p>
//                 <p className="text-gray-700 mb-3">
//                   <span className="font-semibold">Languages:</span> {agent.languagesSpoken?.join(", ")}
//                 </p>
//               </div>
//               <div>
//                 <p className="text-gray-700 mb-3">
//                   <span className="font-semibold">Specialties:</span> {agent.specialties?.join(", ")}
//                 </p>
//                 <p className="text-gray-700 mb-3">
//                   <span className="font-semibold">Price:</span> {agent.data.price?.amount} {agent.data.price?.currency} {agent.price?.description}
//                 </p>
//                 {agent.data.rating > 0 && (
//                   <p className="text-gray-700 mb-3">
//                     <span className="font-semibold">Rating:</span> {agent.rating.toFixed(1)}/5 ({agent.data.reviewCount} reviews)
//                   </p>
//                 )}
//               </div>
//             </div>

//             <div className="mt-6">
//               <h2 className="text-xl font-semibold mb-2">About</h2>
//               <p className="text-gray-600 leading-relaxed">{agent.data.bio}</p>
//             </div>
//           </div>

//           {/* Request Form */}
//           <div className="bg-white shadow-md rounded-2xl p-6 transition hover:shadow-lg">
//             <h2 className="text-2xl font-semibold mb-6 text-gray-800">Send Request to this Agent</h2>

//             {requestStatus === "success" ? (
//               <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-md mb-4">
//                 Request sent successfully! The agent will review your request.
//               </div>
//             ) : (
//               <form onSubmit={handleRequest} className="space-y-6">
//                 {requestStatus === "error" && (
//                   <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md">
//                     Failed to send request. Please try again.
//                   </div>
//                 )}

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div>
//                     <label className="block mb-2 font-medium text-gray-700">Start Date</label>
//                     <input
//                       type="date"
//                       value={startDate}
//                       onChange={(e) => setStartDate(e.target.value)}
//                       min={today}
//                       required
//                       className="w-full p-3 border rounded-md focus:ring-2 focus:ring-teal-500 focus:outline-none"
//                     />
//                   </div>

//                   <div>
//                     <label className="block mb-2 font-medium text-gray-700">End Date</label>
//                     <input
//                       type="date"
//                       value={endDate}
//                       onChange={(e) => setEndDate(e.target.value)}
//                       min={startDate || today}
//                       required
//                       className="w-full p-3 border rounded-md focus:ring-2 focus:ring-teal-500 focus:outline-none"
//                     />
//                   </div>
//                 </div>

//                 <div className="flex justify-end">
//                   <button
//                     type="submit"
//                     disabled={requestStatus === "sending"}
//                     className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-md font-medium transition-colors disabled:opacity-60"
//                   >
//                     {requestStatus === "sending" ? "Sending..." : "Send Request"}
//                   </button>
//                 </div>
//               </form>
//             )}
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// export default AgentDetail;
import { useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";
import axios from "axios";

const AgentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useContext(AuthContext);

  const { data: agent, loading, error } = useFetch(`/api/agents/getAgent/${id}`);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [requestStatus, setRequestStatus] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate("/login");
      return;
    }

    if (currentUser.role !== "user") {
      setRequestStatus("error");
      return;
    }

    try {
      setRequestStatus("sending");

      const response = await axios.post(
        `/api/users/request-agent/${id}`,
        { startDate, endDate },
        {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        }
      );

      if (response.data) {
        setRequestStatus("success");
        setStartDate("");
        setEndDate("");
      }
    } catch (err) {
      console.error("Error details:", err.response?.data || err.message);
      setRequestStatus("error");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10 text-lg font-semibold text-teal-700">
        Loading agent details...
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 font-medium">{error}</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {agent && (
        <>
          {/* Agent Profile Card */}
          <div className="bg-white shadow-lg border-l-4 border-teal-600 rounded-2xl p-6 mb-10 transition hover:shadow-xl">
            <h1 className="text-3xl font-bold text-teal-700 mb-6">{agent.username}</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <p className="text-gray-700 mb-3">
                  <span className="text-emerald-600 font-semibold">Location:</span>{" "}
                  {agent.data.city || agent.data.location?.city}, {agent.data.location?.country}
                </p>
                <p className="text-gray-700 mb-3">
                  <span className="text-emerald-600 font-semibold">Experience:</span>{" "}
                  {agent.data.experienceYears} years
                </p>
                <p className="text-gray-700 mb-3">
                  <span className="text-emerald-600 font-semibold">Languages:</span>{" "}
                  {agent.languagesSpoken?.join(", ")}
                </p>
              </div>
              <div>
                <p className="text-gray-700 mb-3">
                  <span className="text-emerald-600 font-semibold">Specialties:</span>{" "}
                  {agent.specialties?.join(", ")}
                </p>
                <p className="text-gray-700 mb-3">
                  <span className="text-emerald-600 font-semibold">Price:</span>{" "}
                  {agent.data.price?.amount} {agent.data.price?.currency}{" "}
                  {agent.price?.description}
                </p>
                {agent.data.rating > 0 && (
                  <p className="text-gray-700 mb-3">
                    <span className="text-emerald-600 font-semibold">Rating:</span>{" "}
                    {agent.rating.toFixed(1)}/5 ({agent.data.reviewCount} reviews)
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-2 text-teal-600">About</h2>
              <p className="text-gray-600 leading-relaxed">{agent.data.bio}</p>
            </div>
          </div>

          {/* Request Form */}
          <div className="bg-white shadow-lg border-l-4 border-emerald-500 rounded-2xl p-6 transition hover:shadow-xl">
            <h2 className="text-2xl font-semibold mb-6 text-emerald-600">
              Send Request to this Agent
            </h2>

            {requestStatus === "success" ? (
              <div className="bg-emerald-100 border border-emerald-400 text-emerald-700 px-4 py-3 rounded-md mb-4">
                Request sent successfully! The agent will review your request.
              </div>
            ) : (
              <form onSubmit={handleRequest} className="space-y-6">
                {requestStatus === "error" && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md">
                    Failed to send request. Please try again.
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      min={today}
                      required
                      className="w-full p-3 border rounded-md focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      min={startDate || today}
                      required
                      className="w-full p-3 border rounded-md focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={requestStatus === "sending"}
                    className="bg-teal-600 hover:bg-emerald-600 text-white px-6 py-2 rounded-md font-semibold transition-colors disabled:opacity-60"
                  >
                    {requestStatus === "sending" ? "Sending..." : "Send Request"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AgentDetail;
