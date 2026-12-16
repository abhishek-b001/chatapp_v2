import { useSelector, useDispatch } from "react-redux";
import Contact from "./Contact.jsx";
import API from "../../../api/axios.js";
import {
  setMessages,
  setMessagesLoading,
  setReceipent,
} from "../../../redux/slices/chatSlice.js";
import { clearUnreadCount } from "../../../redux/slices/contactSlice.js";
import { useState } from "react";

function Contacts() {
  const dispatch = useDispatch();

  const [selectedContact, setSelectedContact] = useState(null);

  // Taking contacts in array
  const contacts = useSelector((state) => {
    return state.contactList.contacts;
  });

  const handleGetMessages = async (contact) => {
    if (contact.contact_status == "pending") return;
    setSelectedContact(contact.contact_id);
    dispatch(setReceipent(contact));
    dispatch(clearUnreadCount(contact.contact_id));

    dispatch(setMessagesLoading(true));
    dispatch(setMessages([]));

    try {
      const response = await API.get(`/chat/me/${contact.contact_id}`);

      dispatch(setMessages(response.data.messageList));
    } catch (err) {
      console.log(err);
    } finally {
      dispatch(setMessagesLoading(false));
    }
  };

  return (
    <>
      <div className="mt-1 flex min-h-0 flex-1 flex-col">
        <h2 className="px-1 text-[10px] font-medium uppercase tracking-wider text-[#626776]">
          Recent
        </h2>

        <div className="mt-2 overflow-y-auto">
          {contacts.length === 0 && (
            <p className="px-1 font-cormorant text-[18px] italic text-[#626776]">
              Your people will appear here.
            </p>
          )}

          {contacts.map((contact) => {
            return (
              <Contact
                key={contact.contact_id}
                data={contact}
                selected={selectedContact == contact.contact_id}
                onClick={() => handleGetMessages(contact)}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}

export default Contacts;
