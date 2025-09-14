"use client";

import { useState, useEffect, useRef } from "react";
import { api } from "@/trpc/react";
import type { RouterOutputs } from "@/trpc/shared";
import { useSession } from "next-auth/react";
import AuthShowcase from "@/app/_components/AuthShowcase";
import { useTheme } from "next-themes";

// --- SVG Icon Components ---
const EditIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </svg>
);
const DeleteIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 6h18" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);
const CheckIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const SunIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </svg>
);
const MoonIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);
const HamburgerIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </svg>
);

type Message = RouterOutputs["chat"]["getMessages"][0];

// --- Sub-Components ---
const SkeletonLoader = () => (
  <div className="flex flex-col gap-2">
    {[...Array(5)].map((_, i) => (
      <div
        key={i}
        className="w-full h-12 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse"
      />
    ))}
  </div>
);
const ThemeToggleButton = () => { 
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Ensure we only render after mounting to avoid hydration mismatch
  useEffect(() => setMounted(true), []);
  
  if (!mounted) return (
    <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
      <MoonIcon />
    </button>
  );

  return ( 
    <button 
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} 
      className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button> 
  );
};

export default function Home() {
  const { data: sessionData } = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(
    null
  );
  const [message, setMessage] = useState("");
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const editInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const utils = api.useUtils();

  // --- tRPC Hooks (unchanged) ---
  const {
    data: sessionsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: sessionsLoading,
  } = api.chat.getSessions.useInfiniteQuery(
    { limit: 10 },
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
      enabled: !!sessionData,
    }
  );
  const { data: messages, isLoading: messagesLoading } =
    api.chat.getMessages.useQuery(
      { sessionId: selectedSessionId! },
      { enabled: !!sessionData && !!selectedSessionId }
    );
  const createSession = api.chat.createSession.useMutation({
    onSuccess: (newSession) => {
      utils.chat.getSessions.invalidate();
      setSelectedSessionId(newSession.id);
    },
  });
  const deleteSession = api.chat.deleteSession.useMutation({
    onSuccess: (_, variables) => {
      utils.chat.getSessions.invalidate();
      if (selectedSessionId === variables.sessionId) setSelectedSessionId(null);
    },
  });
  const updateSessionTitle = api.chat.updateSessionTitle.useMutation({
    onSuccess: () => {
      utils.chat.getSessions.invalidate();
    },
  });
  const sendMessage = api.chat.sendMessage.useMutation({
    onMutate: async (newMessage) => {
      await utils.chat.getMessages.cancel({ sessionId: selectedSessionId! });
      const previousMessages = utils.chat.getMessages.getData({
        sessionId: selectedSessionId!,
      });
      const optimisticMessage: Message = {
        id: Math.random(),
        sessionId: newMessage.sessionId,
        content: newMessage.content,
        role: "user",
        createdAt: new Date(),
      };
      utils.chat.getMessages.setData(
        { sessionId: selectedSessionId! },
        (old) => [...(old ?? []), optimisticMessage]
      );
      setMessage("");
      return { previousMessages };
    },
    onError: (err, newMessage, context) => {
      utils.chat.getMessages.setData(
        { sessionId: selectedSessionId! },
        context?.previousMessages
      );
    },
    onSettled: () => {
      utils.chat.getMessages.invalidate({ sessionId: selectedSessionId! });
      utils.chat.getSessions.invalidate();
    },
  });

  // --- Event Handlers & Effects (unchanged) ---
  const handleNewChat = () =>
    createSession.mutate({ title: "New Career Chat" });
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && selectedSessionId) {
      sendMessage.mutate({ sessionId: selectedSessionId, content: message });
    }
  };
  const handleDeleteSession = (sessionId: number) => {
    if (window.confirm("Are you sure you want to delete this chat?")) {
      deleteSession.mutate({ sessionId });
    }
  };
  const handleEditClick = (
    session: NonNullable<typeof sessionsData>["pages"][0]["items"][0]
  ) => {
    setEditingSessionId(session.id);
    setNewTitle(session.title);
  };
  const handleUpdateTitle = (sessionId: number) => {
    if (newTitle.trim()) {
      updateSessionTitle.mutate({ sessionId, title: newTitle.trim() });
    }
    setEditingSessionId(null);
  };
  useEffect(() => {
    if (editingSessionId && editInputRef.current) editInputRef.current.focus();
  }, [editingSessionId]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- Render Logic ---
  if (!sessionData) {
    return (
      <main className="flex h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 text-black dark:text-white">
        <div className="flex flex-col items-center gap-6">
          <h1 className="text-4xl font-bold">
            Welcome to the AI Career Counselor
          </h1>
          <button className="text-lg text-gray-500 dark:text-gray-400">
            Please sign in to continue
          </button>
          <AuthShowcase />
        </div>
      </main>
    );
  }

  const MessageCard = ({ msg }: { msg: Message }) => (
    <div
      className={`flex ${
        msg.role === "user" ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`px-4 py-2 rounded-lg max-w-lg whitespace-pre-wrap ${
          msg.role === "user"
            ? "bg-blue-600 text-white"
            : "bg-gray-200 dark:bg-gray-700"
        }`}
      >
        {msg.content}
      </div>
    </div>
  );

  return (
    <main className="flex h-screen bg-white dark:bg-gray-900 text-black dark:text-white">
      {/* --- SIDEBAR --- */}
      <aside
        className={`flex-shrink-0 bg-gray-100 dark:bg-gray-800 flex flex-col transition-all duration-300 ease-in-out ${
          isSidebarOpen
            ? "w-full md:w-1/4 min-w-[250px] max-w-[350px]"
            : "w-0 min-w-0"
        }`}
      >
        <div
          className={`p-4 flex-1 flex flex-col overflow-hidden ${
            !isSidebarOpen && "hidden"
          }`}
        >
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold tracking-tight">Chat History</h1>
            <ThemeToggleButton />
          </div>
          <button
            onClick={handleNewChat}
            disabled={createSession.isPending}
            className="w-full rounded-lg bg-blue-600 p-3 text-white font-semibold hover:bg-blue-500 disabled:bg-gray-600 mb-4"
          >
            {createSession.isPending ? "Creating..." : "+ New Chat"}
          </button>
          <div className="flex-1 flex flex-col gap-2 overflow-y-auto">
            {sessionsLoading ? (
              <SkeletonLoader />
            ) : (
              sessionsData?.pages.map((page, i) => (
                <div key={i}>
                  {page.items.map((session) => (
                    <div
                      key={session.id}
                      onClick={() => setSelectedSessionId(session.id)}
                      className={`group flex items-center justify-between rounded-lg p-3 cursor-pointer mb-2 ${
                        selectedSessionId === session.id
                          ? "bg-gray-300 dark:bg-gray-600"
                          : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                      }`}
                    >
                      {editingSessionId === session.id ? (
                        <input
                          ref={editInputRef}
                          type="text"
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          onBlur={() => handleUpdateTitle(session.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter")
                              handleUpdateTitle(session.id);
                          }}
                          className="bg-gray-400 dark:bg-gray-500 text-white w-full rounded p-1 outline-none"
                        />
                      ) : (
                        <p className="truncate font-medium">{session.title}</p>
                      )}
                      <div className="flex items-center gap-2 pl-2">
                        {editingSessionId === session.id ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateTitle(session.id);
                            }}
                            className="hover:text-black dark:hover:text-white text-gray-500 dark:text-gray-400"
                          >
                            <CheckIcon />
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditClick(session);
                              }}
                              className="hover:text-black dark:hover:text-white text-gray-500 dark:text-gray-400"
                            >
                              <EditIcon />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSession(session.id);
                              }}
                              className="hover:text-black dark:hover:text-white text-gray-500 dark:text-gray-400"
                            >
                              <DeleteIcon />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))
            )}
            {hasNextPage && (
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="mt-2 text-blue-600 dark:text-blue-400 hover:underline"
              >
                {isFetchingNextPage ? "Loading more..." : "Load More"}
              </button>
            )}
          </div>
          <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-4">
            <AuthShowcase />
          </div>
        </div>
      </aside>

      {/* --- MAIN CHAT AREA --- */}
      <section className="flex-1 flex flex-col">
        <header className="flex items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <HamburgerIcon />
          </button>
          <h2 className="ml-4 text-xl font-semibold">
            {sessionsData?.pages
              .flatMap((p) => p.items)
              .find((s) => s.id === selectedSessionId)?.title ??
              "AI Career Counselor"}
          </h2>
        </header>

        <div className="flex-1 p-6 space-y-4 overflow-y-auto">
          {!selectedSessionId ? (
            <div className="flex h-full items-center justify-center text-center">
              <div>
                <h2 className="text-3xl font-semibold text-gray-500 dark:text-gray-400">
                  AI Career Counselor
                </h2>
                <p className="mt-2 text-gray-600 dark:text-gray-500">
                  Select a chat to begin.
                </p>
              </div>
            </div>
          ) : messagesLoading ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-gray-500 dark:text-gray-400">
                Loading messages...
              </p>
            </div>
          ) : (
            <>
              {messages?.map((msg) => (
                <MessageCard key={msg.id} msg={msg} />
              ))}
              {sendMessage.isPending && (
                <div className="flex justify-start">
                  <div className="px-4 py-2 rounded-lg max-w-lg bg-gray-200 dark:bg-gray-700 animate-pulse text-gray-500">
                    Counselor is typing...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        <div className="p-4 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <form onSubmit={handleSendMessage} className="flex gap-4">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                selectedSessionId
                  ? "Ask about your career..."
                  : "Please select a chat session"
              }
              disabled={!selectedSessionId || sendMessage.isPending}
              className="flex-1 rounded-lg bg-gray-200 dark:bg-gray-700 p-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!selectedSessionId || sendMessage.isPending}
              className="rounded-lg bg-blue-600 px-6 font-semibold text-white hover:bg-blue-500 disabled:bg-gray-600"
            >
              {sendMessage.isPending ? "..." : "Send"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
