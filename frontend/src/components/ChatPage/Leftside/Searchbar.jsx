import { Search, UserRoundCheck, UserRoundPlus } from "lucide-react";
import { useState, useEffect } from "react";
import API from "../../../api/axios.js";
import { useDispatch } from "react-redux";
import { addContact } from "../../../redux/slices/contactSlice.js";
import { socket } from "../../../socket/socket.js";
import User from "../../../assets/User.png";

function Searchbar() {
  const [searchname, setSearchname] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [requestSentTo, setRequestSentTo] = useState(null);
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setSearchname(e.target.value);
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

  useEffect(() => {
    const handleProfileUpdated = (profile) => {
      setSearchResults((users) =>
        users.map((user) =>
          String(user._id) === String(profile.userId)
            ? {
                ...user,
                fullname: profile.fullname,
                photo: profile.photo,
              }
            : user,
        ),
      );
    };

    const handleAccountDeleted = ({ userId }) => {
      setSearchResults((users) =>
        users.filter((user) => String(user._id) !== String(userId)),
      );
    };

    socket.on("user:profile_updated", handleProfileUpdated);
    socket.on("user:account_deleted", handleAccountDeleted);

    return () => {
      socket.off("user:profile_updated", handleProfileUpdated);
      socket.off("user:account_deleted", handleAccountDeleted);
    };
  }, []);

  const handleSubmit = async (user) => {
    const response = await API.post("/chat/me/search", {
      receiverId: user._id,
    });

    const { status, message, newConnection } = response.data;

    if (status) {
      setRequestSentTo(user._id);

      dispatch(addContact(newConnection));

      setTimeout(() => {
        setSearchname("");
        setRequestSentTo(null);
      }, 1000);
    } else {
      alert(message);
    }
  };

  return (
    <>
      <div className="relative my-4 w-full">
        {/* Search Bar */}
        <div className="flex w-full items-center rounded-xl border border-[#D9D6CF] bg-white p-3 text-[#626776]">
          <label htmlFor="search">
            <Search className="w-4 h-4 mr-3" />
          </label>
          <input
            value={searchname}
            onChange={(e) => handleChange(e)}
            type="text"
            id="search"
            placeholder="Find someone"
            className="w-full text-[12px] text-[#171A24] outline-none placeholder:text-[#626776]"
          />
        </div>

        {/* We get searchResults as [{}, {}, ...] */}
        {searchname.trim() && (
          <div className="absolute left-0 top-full z-50 mt-2 max-h-64 w-full overflow-y-auto rounded-lg border border-[#D9D6CF] bg-white">
            {searchResults.length > 0 ? (
              searchResults.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50"
                >
                  <img
                    src={
                      user.photo && user.photo !== "none" ? user.photo : User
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
