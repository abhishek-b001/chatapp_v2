import formatTimeIST from "../../../utils/dateFormater";

function Messages(props) {
  return (
    <>
      {/* Mee & friend*/}
      <div
        className={`mb-4 max-w-[min(82%,20rem)] ${
          props.sender ? "self-end" : "self-start"
        }`}
      >
        <div
          className={`rounded-2xl px-3 py-2 leading-relaxed ${
            props.sender
              ? "rounded-br-md bg-[#171A24] text-white shadow-[0_6px_18px_rgba(23,26,36,0.16)]"
              : "rounded-bl-md border border-[#E8E6E0] bg-[#F5F4F1] text-[#171A24] shadow-sm"
          }`}
        >
          {props.image && (
            <img
              src={props.image}
              alt="Shared image"
              className="mb-2 max-h-75 max-w-full rounded-lg object-cover"
            />
          )}
          <p className="break-words whitespace-pre-wrap">{props.text}</p>
        </div>
        <p
          className={`mt-1 text-[9px] text-[#626776] ${props.sender ? "text-right" : ""}`}
        >
          {formatTimeIST(props.createdTime)}
        </p>
      </div>
    </>
  );
}

export default Messages;
