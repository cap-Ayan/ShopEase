
import React, { useState, useRef, useEffect } from "react";
import { askBot } from "../utils/aiService";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../redux/productSlice";

const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  const dispatch = useDispatch();
  const { items: products, status } = useSelector((state) => state.products);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);

    const stopWords = new Set([
      "the", "and", "for", "with", "that", "this", "can", "you", "are", "what", "where", "how", "why", "who", "has", "had", "have", "not", "but", "from",
      "do", "does", "did", "is", "in", "at", "on", "to", "it", "its", "my", "me", "we", "us", "our", "an", "a", "or", "of", "by", "be", "so", "if", "no", "up", "go",
      "show", "find", "get", "want", "need", "like", "look", "looking", "search", "please", "help"
    ]);

    const keywords = text.toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 1 && !stopWords.has(word));

    const relevantProducts = products.filter(p => {
      const title = p.title?.toLowerCase() || "";
      const category = p.category?.toLowerCase() || "";
      return keywords.some(k => title.includes(k) || category.includes(k));
    });

    const productContext = relevantProducts.map(p => ({
      id: p._id,
      title: p.title,
      price: p.price,
      category: p.category,
      quantity: p.quantity,
      rating: p.rating
    }));

    try {
      const res = await askBot(text, productContext);
      setMessages((m) => [...m, { role: "bot", text: res }]);
    } catch (e) {
      toast.error(e.message || "Failed to get response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Main Container with Animation */}
      <div
        className={`shadow-2xl overflow-hidden transition-all duration-500 ease-in-out ${open
          ? "w-80 sm:w-96 h-[26rem] rounded-2xl bg-white border border-gray-100"
          : "w-16 h-16 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600"
          }`}
      >
        {/* Chat Button Icon (when closed) */}
        {!open && (
          <button
            onClick={() => setOpen(true)}
            className="w-full h-full flex items-center justify-center text-white hover:scale-110 transition-transform duration-200"
            aria-label="Open chat"
          >
            <svg
              className="w-8 h-8"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l.917-3.917A6.967 6.967 0 012 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
            </svg>
          </button>
        )}

        {/* Chat Window (when open) */}
        <div className={`h-full flex flex-col transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-3">
            <span className="font-semibold">ShopEase Assistant</span>
            <button
              onClick={() => setOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              ✖
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50">
            {messages.length === 0 && (
              <div className="text-center text-sm text-gray-500 py-8">
                Ask about products, cart, orders, or help using the app.
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={
                  m.role === "user"
                    ? "max-w-[85%] px-3 py-2 rounded-2xl bg-indigo-600 text-white"
                    : "max-w-[85%] px-3 py-2 rounded-2xl bg-white border border-gray-200 text-gray-800"
                }>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-3 py-2 rounded-2xl bg-white border border-gray-200 text-gray-500">
                  Thinking…
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 p-3 border-t border-gray-100 bg-white">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") send(); }}
              placeholder="Type your question"
              className="flex-1 px-3 py-2 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-600"
            />
            <button
              onClick={send}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-60 transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
// const ChatBot = () => {
//   const [open, setOpen] = useState(false);
//   const [input, setInput] = useState("");
//   const [messages, setMessages] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const listRef = useRef(null);

//   useEffect(() => {
//     if (listRef.current) {
//       listRef.current.scrollTop = listRef.current.scrollHeight;
//     }
//   }, [messages, open]);

//   const send = async () => {
//     const text = input.trim();
//     if (!text || loading) return;
//     setInput("");
//     setMessages((m) => [...m, { role: "user", text }]);
//     setLoading(true);
//     try {
//       const res = await askBot(text);
//       setMessages((m) => [...m, { role: "bot", text: res }]);
//     } catch (e) {
//       toast.error(e.message || "Failed to get response");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const islandSize = open ? "w-80 sm:w-96 h-[26rem] rounded-2xl" : "w-16 h-16 rounded-full";
//   const islandChrome = open ? "bg-white border border-gray-100 shadow-xl" : "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg hover:shadow-indigo-500/30";

//   return (
//     <div
//       className={`fixed bottom-6 right-6 z-50 shadow-2xl overflow-hidden transition-all duration-500 ease-in-out ${islandSize} ${islandChrome}`}
//       onClick={() => { if (!open) setOpen(true); }}
//     >
//       <div className={`flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-3 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
//         <span className="font-semibold">ShopEase Assistant</span>
//         <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white">✖</button>
//       </div>

//       {!open && (
//         <div className="h-full w-full flex items-center justify-center" aria-label="Chat with AI">
//           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-10 h-10">
//             <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7V5.73C7.4 5.39 7 4.74 7 4a2 2 0 0 1 2-2h3Zm0 11a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
//           </svg>
//         </div>
//       )}

//       <div className={`transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
//         <div ref={listRef} className="h-72 overflow-y-auto p-3 space-y-3 bg-gray-50">
//           {messages.length === 0 && (
//             <div className="text-center text-sm text-gray-500 py-8">Ask about products, cart, orders, or help using the app.</div>
//           )}
//           {messages.map((m, i) => (
//             <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
//               <div className={
//                 m.role === "user"
//                   ? "max-w-[85%] px-3 py-2 rounded-2xl bg-indigo-600 text-white"
//                   : "max-w-[85%] px-3 py-2 rounded-2xl bg-white border border-gray-200 text-gray-800"
//               }>
//                 {m.text}
//               </div>
//             </div>
//           ))}
//           {loading && (
//             <div className="flex justify-start">
//               <div className="px-3 py-2 rounded-2xl bg-white border border-gray-200 text-gray-500">Thinking…</div>
//             </div>
//           )}
//         </div>
//         <div className="flex items-center gap-2 p-3 border-t border-gray-100 bg-white">
//           <input
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             onKeyDown={(e) => { if (e.key === "Enter") send(); }}
//             placeholder="Type your question"
//             className="flex-1 px-3 py-2 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-600"
//           />
//           <button
//             onClick={send}
//             disabled={loading}
//             className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-60 transition-colors"
//           >
//             Send
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ChatBot;
