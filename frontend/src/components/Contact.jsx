function Contact(props) {
  return (
    // Using the attributes passed by the parent, also the onClick handler function
    <div
      onClick={props.onClick}
      className={`p-3 rounded-xl flex items-center gap-2.5 mb-2 transition-all duration-200 ${props.status == "pending" ? "" : "hover:bg-[#E7EDE3] hover:shadow-sm cursor-pointer"} ${
        props.selected ? "bg-[#E7EDE3]" : ""
      }`}
    >
      <div className="relative w-12 h-12">
        {/* Logo */}
        <img
          src={`data:image/jpeg;base64,${props.photo}`}
          alt="Leo"
          className="w-full h-full rounded-full object-cover"
        />
        {/* Online Indicator*/}
        <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#638D68] border-2 border-white"></div>
      </div>

      <div className="flex flex-col flex-1 gap-1">
        <h1 className="text-[14px] font-semibold">{props.name}</h1>
        <p className="text-[11px] font-normal text-[#777E75] wrap-break-word">
          {props.about}
        </p>
      </div>

      <div className="w-14 text-[9px] flex flex-col items-center gap-1">
        <h1>9:45 AM</h1>
        {props.status == "pending" && (
          <div className="bg-red-400 text-white rounded-sm text-center p-1 text-[10px] font-bold wrap-break-word">
            PENDING
          </div>
        )}
      </div>
    </div>
  );
}

export default Contact;
