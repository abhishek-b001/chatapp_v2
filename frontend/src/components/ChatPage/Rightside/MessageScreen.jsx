import Messages from "./Messages.jsx";
import TypingBox from "./TypingBox.jsx";
import { useSelector } from "react-redux";
import { useEffect, useRef } from "react";
import User from "../../../assets/User.png";

function MessageScreen() {
  const bottomRef = useRef(null);

  const receipent = useSelector((state) => state.chatAction.receipent);

  const messages = useSelector((state) => state.chatAction.messages);

  const myProfile = useSelector((state) => state.chatAction.myProfile);
  const onlineUsers = useSelector((state) => state.contactList.onlineUsers);
  const isContactOnline = onlineUsers.includes(String(receipent?.contact_id));

  const messagesLoading = useSelector(
    (state) => state.chatAction.messagesLoading,
  );

  // Whenever messages change, scroll to the latest one
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const formatMessageDate = (value) => {
    const date = new Date(value);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const formattedDate = date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
    });

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${formattedDate}`;
    }

    if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${formattedDate}`;
    }

    return formattedDate;
  };

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white font-inter text-[#171A24]">
      {!receipent ? (
        <div className="flex flex-1 justify-center items-center">
          <h1>Open any Chat, to see or start Conversation</h1>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#D9D6CF] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0 rounded-full">
                <img
                  src={
                    receipent.contact_photo &&
                    receipent.contact_photo !== "none"
                      ? receipent.contact_photo
                      : User
                  }
                  alt={receipent.contact_fullname}
                  className="w-10 h-10 rounded-full object-cover"
                />
                {isContactOnline && (
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#638D68]" />
                )}
              </div>

              <div className="flex flex-col">
                <h1 className="text-[14px] font-semibold">
                  {receipent.contact_fullname}
                </h1>
                <span
                  title={receipent.contact_about || undefined}
                  className="max-w-56 truncate text-[11px] text-[#626776]"
                >
                  {receipent.accountDeleted
                    ? "Account deleted"
                    : receipent.contact_about ||
                      (isContactOnline ? "Online now" : "Offline")}
                </span>
              </div>
            </div>

            <h1 className="text-[16px] font-cormorant italic text-[#626776]">
              Just the two of you.
            </h1>
          </div>

          {/* Chat messages */}
          <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-5 py-5 text-[13px] sm:px-8 lg:px-10">
            {receipent.accountDeleted ? (
              <div className="flex flex-1 items-center justify-center">
                <p className="text-[#626776]">
                  This account is no longer available.
                </p>
              </div>
            ) : messagesLoading ? (
              <div className="flex flex-1 justify-center items-center">
                <p className="text-[#626776]">Loading messages...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-1 justify-center items-center">
                <p className="text-[#626776]">
                  Let&apos;s start a conversation!
                </p>
              </div>
            ) : (
              <>
                <div className="mb-5 flex items-center gap-3 text-[12px] text-[#626776]">
                  <span className="h-px flex-1 bg-[#E8E6E0]" />
                  <span>{formatMessageDate(messages[0].createdAt)}</span>
                  <span className="h-px flex-1 bg-[#E8E6E0]" />
                </div>
                {messages.map((message) => (
                  <Messages
                    key={message._id}
                    sender={String(message.senderId) === String(myProfile._id)}
                    text={message.text}
                    createdTime={message.createdAt}
                    image={message.image}
                  />
                ))}
              </>
            )}

            <div ref={bottomRef} />
          </div>

          {!receipent.accountDeleted && <TypingBox />}
        </>
      )}
    </main>
  );
}

export default MessageScreen;
