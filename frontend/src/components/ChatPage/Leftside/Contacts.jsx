import { useSelector } from "react-redux";
import Contact from "../../Contact";

function Contacts() {
  // Taking contacts in array
  const contacts = useSelector((state) => {
    return state.chatAction.contacts;
  });

  return (
    <>
      <div className="mt-5">
        {/* Title */}
        <h1 className="text-[10px]">RECENT</h1>

        {/* List */}
        <div className="mt-2.5">
          {/* Selected Contact will have the background = bg-[#E7EDE3] */}
          {contacts.map((contact) => {
            return (
              <Contact
                key={contact.contact_id}
                photo={contact.contact_photo}
                name={contact.contact_fullname}
                about={contact.contact_about}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}

export default Contacts;
