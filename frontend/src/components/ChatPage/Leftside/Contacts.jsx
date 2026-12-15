import { useSelector, useDispatch } from "react-redux";
import Contact from "./Contact.jsx";
import API from "../../../api/axios.js";
import {
  setMessages,
  setMessagesLoading,
  setReceipent,
} from "../../../redux/slices/chatSlice.js";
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
      <div className="mt-2">
        {/* Title */}
        <h2 className="px-1 text-[10px] font-medium uppercase tracking-wider text-[#777E75]">
          Contacts
        </h2>

        {/* List */}
        <div className="mt-3">
          {contacts.length === 0 && (
            <p className="px-1 font-cormorant text-[18px] italic text-[#777E75]">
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
