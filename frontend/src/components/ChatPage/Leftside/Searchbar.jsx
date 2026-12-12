import { Search, UserRoundCheck, UserRoundPlus } from "lucide-react";
import { useState, useEffect } from "react";
import API from "../../../api/axios.js";
import { useDispatch, useSelector } from "react-redux";
import { setContacts } from "../../../redux/slices/contactSlice.js";

function Searchbar() {
  const [searchname, setSearchname] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [requestSentTo, setRequestSentTo] = useState(null);
  const dispatch = useDispatch();

  const contacts = useSelector((state) => {
    return state.contactList.contacts;
  });

  const handleChange = (e) => {
    setSearchname(e.target.value);
    console.log("Search Name: ", searchname);
  };

  useEffect(() => {
    const getSearchUsers = async () => {
      const response = await API.get("/chat/me/search", {
        params: {
          username: searchname,
        },
      });

      const { users } = response.data;
      setSearchResults(users);
    };

    getSearchUsers();
  }, [searchname]);

  const handleSubmit = async (user) => {
    const response = await API.post("/chat/me/search", {
      receiverId: user._id,
    });

    const { status, message, newConnection } = response.data;

    if (status) {
      setRequestSentTo(user._id);

      setTimeout(() => {
        setSearchname("");
        setRequestSentTo(null);
        dispatch(setContacts([...contacts, newConnection]));
      }, 2500);
    } else {
      alert(message);
    }
  };

  return (
    <>
      <div className="relative w-full my-5">
        {/* Search Bar */}
        <div className="bg-[#FFFFFF] text-[#777E75] p-3 border border-[#E2E1D9] rounded-xl w-full my-5 flex items-center">
          <label htmlFor="search">
            <Search className="w-4 h-4 mr-3" />
          </label>
          <input
            value={searchname}
            onChange={(e) => handleChange(e)}
            type="text"
            id="search"
            placeholder="Find someone"
            className="text-[12px] w-full outline-none"
          />
        </div>

        {/* We get searchResults as [{}, {}, ...] */}
        {searchname.trim() && (
          <div className="absolute top-full left-0 mt-2 w-full bg-white border border-[#E2E1D9] rounded-lg z-50 max-h-64 overflow-y-auto">
            {searchResults.length > 0 ? (
              searchResults.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50"
                >
                  <img
                    src={
                      user.photo && user.photo !== "none"
                        ? `data:image/jpeg;base64,${user.photo}`
                        : null
                    }
                    alt="Leo"
                    className="w-9 h-9 rounded-full object-cover"
                  />

                  <div>
                    <p className="text-sm font-medium">{user.fullname}</p>
                    <p className="text-xs text-gray-500">@{user.username}</p>
                  </div>

                  <button
                    onClick={() => handleSubmit(user)}
                    className=" ml-auto cursor-pointer"
                  >
                    {requestSentTo === user._id ? (
                      <UserRoundCheck
                        size={30}
                        strokeWidth={1.5}
                        className="text-green-400"
                      />
                    ) : (
                      <UserRoundPlus
                        size={30}
                        strokeWidth={1.5}
                        className="text-blue-500"
                      />
                    )}
                  </button>
                </div>
              ))
            ) : (
              <p className="p-3 text-sm text-gray-500">No users found</p>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default Searchbar;
