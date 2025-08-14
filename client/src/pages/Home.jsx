import React, { useEffect, useRef, useState } from "react";
import Error from "../components/Error";
import IntroSection from "../components/IntroSection";
import Loading from "../components/Loading";
import NavContent from "../components/NavContent";
import { IoMdPaperPlane } from "react-icons/io";
import { RxCross2 } from "react-icons/rx";
import { FiMenu } from "react-icons/fi";
import { PiUserCircleThin } from "react-icons/pi";
import { GiChaingun } from "react-icons/gi";
import { FiEdit2, FiTrash2, FiCopy, FiCheck } from "react-icons/fi";

const STORAGE_KEYS = {
  // new keys
  conversations: "conversations",
  activeConversationId: "activeConversationId",
  showMenu: "showMenu",
  // legacy key (for one-time migration)
  legacy_chatLog: "chatLog",
};

const safeLoad = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const Home = () => {
  // ----- INIT / MIGRATION -----
  const [showMenu, setShowMenu] = useState(() =>
    safeLoad(STORAGE_KEYS.showMenu, false)
  );

  // conversations: [{ id, title, messages: [{id, chatPrompt, botMessage}], createdAt }]
  const [conversations, setConversations] = useState(() => {
    const existing = safeLoad(STORAGE_KEYS.conversations, null);
    if (existing && Array.isArray(existing)) return existing;

    // migrate legacy single chatLog (if present) to one conversation
    const legacy = safeLoad(STORAGE_KEYS.legacy_chatLog, null);
    if (legacy && Array.isArray(legacy) && legacy.length) {
      const convId = makeId();
      const title = legacy[0]?.chatPrompt?.slice(0, 60) || "New chat";
      const migrated = [
        { id: convId, title, messages: legacy, createdAt: Date.now() },
      ];
      // clear old key (optional)
      try {
        localStorage.removeItem(STORAGE_KEYS.legacy_chatLog);
      } catch {}
      return migrated;
    }

    // otherwise start empty
    return [];
  });

  const [activeConversationId, setActiveConversationId] = useState(() => {
    const saved = safeLoad(STORAGE_KEYS.activeConversationId, null);
    if (saved) return saved;
    return conversations[0]?.id || null;
  });

  // UI states
  const [inputPrompt, setInputPrompt] = useState("");
  const [err, setErr] = useState(false);
  const [responseFromAPI, setResponseFromAPI] = useState(false);

  // message inline edit (within active conversation)
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  // copy feedback
  const [copiedId, setCopiedId] = useState(null);

  const chatLogEndRef = useRef(null);

  // ----- SELECTORS -----
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || null;
  const chatLog = activeConversation?.messages || [];

  // ----- PERSIST -----
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.conversations,
        JSON.stringify(conversations)
      );
    } catch {}
  }, [conversations]);

  useEffect(() => {
    try {
      if (activeConversationId) {
        localStorage.setItem(
          STORAGE_KEYS.activeConversationId,
          JSON.stringify(activeConversationId)
        );
      }
    } catch {}
  }, [activeConversationId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.showMenu, JSON.stringify(showMenu));
    } catch {}
  }, [showMenu]);

  // ----- HELPERS (conversation-level) -----
  const newConversation = () => {
    const id = makeId();
    const convo = {
      id,
      title: "New chat",
      messages: [],
      createdAt: Date.now(),
    };
    setConversations((prev) => [convo, ...prev]); // newest on top (like ChatGPT)
    setActiveConversationId(id);
  };

  const renameConversation = (convoId, title) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convoId ? { ...c, title: title || "Untitled chat" } : c
      )
    );
  };

  const deleteConversation = (convoId) => {
    setConversations((prev) => prev.filter((c) => c.id !== convoId));
    if (activeConversationId === convoId) {
      // pick another convo if any
      const remaining = conversations.filter((c) => c.id !== convoId);
      setActiveConversationId(remaining[0]?.id || null);
    }
  };

  // ----- HELPERS (message-level for ACTIVE conversation) -----
  const updateChatById = (id, updater) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id !== activeConversationId
          ? c
          : {
              ...c,
              messages: c.messages.map((m) =>
                m.id === id ? { ...m, ...updater(m) } : m
              ),
            }
      )
    );
  };

  const deleteChatById = (id) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id !== activeConversationId
          ? c
          : { ...c, messages: c.messages.filter((m) => m.id !== id) }
      )
    );
  };

  // ----- CLIPBOARD -----
  const handleCopy = async (id, text) => {
    try {
      if (navigator.clipboard && window.isSecureContext !== false) {
        await navigator.clipboard.writeText(text || "");
      } else {
        const ta = document.createElement("textarea");
        ta.value = text || "";
        ta.style.position = "fixed";
        ta.style.top = "-9999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch (e) {
      console.error("Copy failed:", e);
    }
  };

  // ----- API -----
  const requestBotResponse = async (id, prompt) => {
    setResponseFromAPI(true);
    updateChatById(id, () => ({ botMessage: "Loading..." }));

    try {
      const response = await fetch("http://localhost:4000/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt }),
      });
      const data = await response.json();

      updateChatById(id, () => ({ botMessage: data.botResponse }));
      setErr(false);
    } catch (error) {
      setErr(error);
      updateChatById(id, () => ({ botMessage: "Something went wrong." }));
      console.error(error);
    } finally {
      setResponseFromAPI(false);
    }
  };

  const ask = async (prompt) => {
    if (!prompt.trim() || responseFromAPI) return;

    // ensure an active conversation exists
    if (!activeConversationId) {
      const id = makeId();
      const convo = {
        id,
        title: "New chat",
        messages: [],
        createdAt: Date.now(),
      };
      setConversations((prev) => [convo, ...prev]);
      setActiveConversationId(id);
    }

    const id = makeId();
    const toAsk = prompt.trim();

    // append to active conversation
    setConversations((prev) =>
      prev.map((c) =>
        c.id === (activeConversationId || c.id)
          ? {
              ...c,
              title:
                c.messages.length === 0 && (c.title === "New chat" || !c.title)
                  ? toAsk.slice(0, 60)
                  : c.title,
              messages: [
                ...c.messages,
                { id, chatPrompt: toAsk, botMessage: "Loading..." },
              ],
            }
          : c
      )
    );

    setInputPrompt(""); // clear input field
    await requestBotResponse(id, toAsk);
  };

  // ----- SUBMIT NEW MESSAGE (into ACTIVE conversation) -----
  const handleSubmit = async (e) => {
    e.preventDefault();
    await ask(inputPrompt);

    if (!activeConversationId) {
      newConversation(); // ensure we have a conversation
    }
    if (!responseFromAPI && inputPrompt.trim() !== "") {
      const id = makeId();
      const toAsk = inputPrompt;

      // append to active conversation
      setConversations((prev) =>
        prev.map((c) =>
          c.id === (activeConversationId || c.id) // in case it was just created above
            ? {
                ...c,
                // auto-title from first prompt if still default
                title:
                  c.messages.length === 0 &&
                  (c.title === "New chat" || !c.title)
                    ? toAsk.slice(0, 60)
                    : c.title,
                messages: [
                  ...c.messages,
                  { id, chatPrompt: toAsk, botMessage: "Loading..." },
                ],
              }
            : c
        )
      );

      // blur, clear input
      e.target.querySelector("input")?.blur();
      setInputPrompt("");

      await requestBotResponse(id, toAsk);
    }
  };

  // ----- SCROLL -----
  useEffect(() => {
    if (chatLogEndRef.current) {
      chatLogEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [chatLog]);

  return (
    <>
      <header>
        <div className="menu">
          <button onClick={() => setShowMenu(true)} className="cursor-pointer">
            <FiMenu className="h-7 w-7" />
          </button>
        </div>
        <h3 className="text-xl text-center tracking-wide mx-auto">Chatbot</h3>
      </header>

      {showMenu && (
        <nav>
          <div className="navItems">
            <NavContent
              // Sidebar now works with conversations
              conversations={conversations}
              activeConversationId={activeConversationId}
              setActiveConversationId={setActiveConversationId}
              newConversation={newConversation}
              renameConversation={renameConversation}
              deleteConversation={deleteConversation}
              setShowMenu={setShowMenu}
            />
          </div>
          <div className="navCloseIcon">
            <RxCross2
              className="h-7 w-7 cursor-pointer"
              onClick={() => setShowMenu(false)}
            />
          </div>
        </nav>
      )}

      <aside className="sideMenu">
        <NavContent
          conversations={conversations}
          activeConversationId={activeConversationId}
          setActiveConversationId={setActiveConversationId}
          newConversation={newConversation}
          renameConversation={renameConversation}
          deleteConversation={deleteConversation}
          setShowMenu={setShowMenu}
          onLogout={() => {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            window.location.href = "/auth/login";
          }}
        />
      </aside>

      <section className="chatBox relative flex flex-col gap-1 justify-between w-full">
        {chatLog.length > 0 ? (
          <div className="chatLogWrapper h-[85vh] overflow-hidden">
            <div className="overflow-y-auto h-full px-4">
              {chatLog.map((chat) => (
                <div className="chatLog" key={chat.id} id={`chat-${chat.id}`}>
                  {/* User message */}
                  <div className="chatPromptMainContainer">
                    <div className="chatPromptWrapper relative group !px-0 !pb-12">
                      {/* <div className="h-8 w-8 -mt-[2px]">
                          <PiUserCircleThin className="h-8 w-8" />
                        </div> */}

                      {/* Text or editor */}
                      <div
                        id="chatPrompt"
                        className={`p-2 rounded-lg bg-[#e9e9e980] text-black ms-auto ${
                          editingId
                            ? "border border-gray-100 rounded-lg p-2 pb-3 w-full"
                            : ""
                        }`}
                      >
                        {editingId === chat.id ? (
                          <div className="flex flex-col gap-2 w-full">
                            <textarea
                              className={`flex-1 px-2 py-3 resize-none ${
                                editingId ? "pb-3" : ""
                              } bg-transparent focus-visible:outline-none`}
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              autoFocus
                              onKeyDown={async (e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  // update prompt
                                  updateChatById(chat.id, () => ({
                                    chatPrompt: editingText,
                                  }));
                                  const toAsk = editingText;
                                  setEditingId(null);
                                  setEditingText("");
                                  await requestBotResponse(chat.id, toAsk);
                                } else if (e.key === "Escape") {
                                  setEditingId(null);
                                  setEditingText("");
                                }
                              }}
                            />
                            <div className="flex justify-end gap-1 -mb-1">
                              <button
                                className="px-3 py-2 border border-gray-300 rounded-full !text-sm cursor-pointer bg-white hover:bg-gray-50 transition duration-300"
                                onClick={() => {
                                  setEditingId(null);
                                  setEditingText("");
                                }}
                                type="button"
                              >
                                Cancel
                              </button>
                              <button
                                className="px-3 py-2 border border-gray-600 rounded-full !text-sm cursor-pointer bg-gray-800 text-white hover:bg-gray-900 transition duration-300"
                                onClick={async () => {
                                  updateChatById(chat.id, () => ({
                                    chatPrompt: editingText,
                                  }));
                                  const toAsk = editingText;
                                  setEditingId(null);
                                  setEditingText("");
                                  await requestBotResponse(chat.id, toAsk);
                                }}
                                type="button"
                                disabled={responseFromAPI}
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span>{chat.chatPrompt}</span>
                        )}
                      </div>

                      {/* Bottom-right icon buttons */}
                      {editingId !== chat.id && (
                        <div className="absolute right-0 -bottom-1 flex gap-1 opacity-0 group-hover:opacity-100 transition mb-4">
                          <button
                            className="p-1 rounded hover:bg-white/10"
                            title="Edit"
                            type="button"
                            onClick={() => {
                              setEditingId(chat.id);
                              setEditingText(chat.chatPrompt);
                            }}
                          >
                            <FiEdit2 className="h-4 w-4 cursor-pointer text-gray-600" />
                          </button>
                          <button
                            className="p-1 rounded hover:bg-white/10"
                            title="Delete"
                            type="button"
                            onClick={() => deleteChatById(chat.id)}
                          >
                            <FiTrash2 className="h-4 w-4 cursor-pointer text-gray-600" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bot response */}
                  <div className="botMessageMainContainer mt-5">
                    <div className="botMessageWrapper bg-[#fbfafacc] rounded-xl relative text-black">
                      {/* Copy button */}
                      {chat.botMessage && chat.botMessage !== "Loading..." && (
                        <div className="absolute top-1 right-0 ml-auto mr-2 z-10 transition">
                          <button
                            type="button"
                            className="p-1 border-none bg-transparent focus:outline-none focus-visible:outline-none z-50 cursor-pointer"
                            title={copiedId === chat.id ? "Copied" : "Copy"}
                            onClick={() => handleCopy(chat.id, chat.botMessage)}
                          >
                            {copiedId === chat.id ? (
                              <div className="flex items-center gap-1 text-xs rounded-full px-[6px] py-1">
                                <FiCheck className="h-3 w-3" />
                                <span>Copied</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-xs rounded-full px-[6px] py-1">
                                <FiCopy className="h-3 w-3" />
                                <span>Copy</span>
                              </div>
                            )}
                          </button>
                        </div>
                      )}

                      {/* <div className="h-[25px] w-[25px] mt-4">
                        <GiChaingun className="h-[25px] w-[25px]" />
                      </div> */}
                      {chat.botMessage === "Loading..." ? (
                        <Loading />
                      ) : err ? (
                        <Error err={err} />
                      ) : (
                        <div id="botMessage" className="mt-4">
                          {chat.botMessage}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div ref={chatLogEndRef} />
          </div>
        ) : activeConversationId ? (
          <IntroSection onPick={ask} />
        ) : (
          // No conversations yet
          <IntroSection onPick={ask} />
        )}

        <form
          onSubmit={handleSubmit}
          className="relative w-full max-w-[800px] mx-auto px-4 md:px-0 shadow-lg rounded-xl mb-3"
        >
          <textarea
            name="inputPrompt"
            placeholder="Ask anything"
            className="flex items-center ps-4 py-4 pe-[3.4rem] bg-white text-normal rounded-xl resize-none w-full !leading-[1.5rem] outline-none text-black "
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            autoFocus
          />
          <button
            aria-label="form submit"
            type="submit"
            className="absolute right-3 top-1/2 translate-y-[-50%] flex items-center justify-center p-0 m-0 cursor-pointer bg-transparent border border-gray-300 h-9 w-9 rounded-full"
          >
            <IoMdPaperPlane fill="#000" />
          </button>
        </form>
      </section>
    </>
  );
};

export default Home;
