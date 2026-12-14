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
    // console.log(contact);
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
      <div className="mt-5">
        {/* Title */}
        <h1 className="text-[15px] bg-amber-300 p-2 font-bold rounded-[10px]">
          Your Contacts :
        </h1>

        {/* List */}
        <div className="mt-2.5">
          {/* Selected Contact will have the background = bg-[#E7EDE3] */}
          {contacts.length === 0 && (
            <h1 className="text-gray-500 text-[13px] italic">
              Your Friends will lies here.
            </h1>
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
