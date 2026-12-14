import Messages from "./Messages.jsx";
import TypingBox from "./TypingBox.jsx";
import { useSelector } from "react-redux";
import { useEffect, useRef } from "react";

function MessageScreen() {
  const bottomRef = useRef(null);

  const receipent = useSelector((state) => state.chatAction.receipent);

  const messages = useSelector((state) => state.chatAction.messages);

  const myProfile = useSelector((state) => state.chatAction.myProfile);

  const messagesLoading = useSelector(
    (state) => state.chatAction.messagesLoading,
  );

  // Whenever messages change, scroll to the latest one
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <main className="flex flex-col flex-1 min-h-0 overflow-hidden font-inter bg-white text-[#202D28] rounded-r-2xl">
      {!receipent ? (
        <div className="flex flex-1 justify-center items-center">
          <h1>Open any Chat, to see or start Conversation</h1>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="flex items-center justify-between border-b-[1.5px] border-[#E1E3DB] p-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 shrink-0">
                {receipent.contact_photo && (
                  <img
                    src={receipent.contact_photo}
                    alt={receipent.contact_fullname}
                    className="w-full h-full rounded-full object-cover"
                  />
                )}
              </div>

              <div className="flex flex-col">
                <h1 className="text-[16px] font-semibold">
                  {receipent.contact_fullname}
                </h1>
                <p className="text-[11px] text-gray-500">Online now</p>
              </div>
            </div>

            <h1 className="text-[18px] font-cormorant italic text-gray-500">
              Just the two of you.
            </h1>
          </div>

          {/* Chat messages */}
          <div className="flex flex-col flex-1 px-10 py-6 w-full text-[14px] overflow-y-auto min-h-0">
            {messagesLoading ? (
              <div className="flex flex-1 justify-center items-center">
                <p className="text-gray-500">Loading messages...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-1 justify-center items-center">
                <p className="text-gray-500">Let's start a conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <Messages
                  key={message._id}
                  sender={message.senderId === myProfile._id}
                  text={message.text}
                  createdTime={message.createdAt}
                  image={message.image}
                />
              ))
            )}

            <div ref={bottomRef} />
          </div>

          <TypingBox />
        </>
      )}
    </main>
  );
}

export default MessageScreen;
