import formatTimeIST from "../../../utils/dateFormater";

function Messages(props) {
  return (
    <>
      {/* Mee & friend*/}
      <div className={`${props.sender ? "self-end" : "self-start"} max-w-80`}>
        <div
          className={`${props.sender ? "bg-[#315847] text-white" : "bg-[#F0F1EA]"} px-3 py-2 rounded-xl `}
        >
          <p>{props.text}</p>
        </div>
        <p className={`mt-1 text-[10px] ${props.sender ? "text-right" : ""}`}>
          {formatTimeIST(props.createdTime)}
        </p>
      </div>

      {/* Friend */}
      {/* <div className="self-start max-w-80">
          <div className="bg-[#F0F1EA] px-3 py-2 rounded-xl">
            <p>It's a date. I'll bring that book i told you about.</p>
          </div>
          <p className="mt-1 text-[10px]">9:44 AM</p>
        </div> */}

      {/* Us */}
      {/* <div className="self-end max-w-80">
          <div className="bg-[#315847] px-3 py-2 rounded-xl text-white">
            <p>Good coffee, a good book, and Sold.</p>
          </div>
          <p className="mt-1 text-[10px] text-right">9:45 AM</p>
        </div> */}
    </>
  );
}

export default Messages;
