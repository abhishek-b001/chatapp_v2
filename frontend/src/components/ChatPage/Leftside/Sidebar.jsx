import Contacts from "./Contacts.jsx";
import Searchbar from "./Searchbar.jsx";

function Sidebar() {
  return (
      <aside className="flex max-h-[42%] w-full shrink-0 flex-col overflow-y-auto border-b border-[#D9D6CF] bg-[#F5F4F1] p-4 font-inter text-[#171A24] sm:max-h-none sm:w-80 sm:border-b-0 sm:border-r lg:w-1/4 lg:max-w-90 lg:min-w-70 lg:p-5">
        <h1 className="my-2 font-cormorant text-3xl font-medium">
          Conversations
        </h1>

        <Searchbar />
        <Contacts />
      </aside>
  );
}

export default Sidebar;
