import formatTimeIST from "../../../utils/dateFormater";

function Messages(props) {
  return (
    <>
      {/* Mee & friend*/}
      <div className={`${props.sender ? "self-end" : "self-start"} max-w-80`}>
        <div
          className={`${props.sender ? "bg-[#315847] text-white" : "bg-[#F0F1EA]"} px-3 py-2 rounded-xl `}
        >
          {props.image && (
            <img
              src={props.image}
              alt="Shared image"
              className="max-w-[250px] max-h-[300px] rounded-xl object-cover"
            />
          )}
          <p>{props.text}</p>
        </div>
        <p className={`mt-1 text-[10px] ${props.sender ? "text-right" : ""}`}>
          {formatTimeIST(props.createdTime)}
        </p>
      </div>
    </>
  );
}

export default Messages;
