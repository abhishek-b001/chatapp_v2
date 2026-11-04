import Contacts from "./Contacts.jsx";
import QuickContacts from "./QuickContacts.jsx";
import Searchbar from "./Searchbar.jsx";

function Sidebar(){
    return (
        <>
            <aside className="p-4 w-1/4 max-w-90 min-w-70 border-r-[1.5px] border-[#E1E3DB] rounded-l-2xl font-inter text-[#202D28]">
                {/* Headline */}
                <h1 className="text-3xl my-3 font-cormorant font-medium">Conversations</h1>

                {/* Search bar */}
                <Searchbar />

                {/* Most Chat contacts */}
                <QuickContacts />

                {/* All Contacts */}
                <Contacts />
            </aside>
        </>
    )
}

export default Sidebar;