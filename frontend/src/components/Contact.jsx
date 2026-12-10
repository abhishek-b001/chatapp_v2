function Contact(props) {
  return (
    <div className="p-3 bg-[#E7EDE3] rounded-xl flex items-center gap-2.5 mb-2">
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
        <p className="text-[11px] font-normal text-[#777E75]">{props.about}</p>
      </div>

      <div className="w-10 text-[9px]">
        <h1>9:45 AM</h1>
      </div>
    </div>
  );
}

export default Contact;
