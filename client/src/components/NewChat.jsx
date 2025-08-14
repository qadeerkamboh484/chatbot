import React from "react";
import { FaPlus } from "react-icons/fa6";

const NewChat = ({ onNew }) => {
  return (
    <button
      type="button"
      className="flex text-black items-center justify-center !text-sm gap-1 w-full text-center px-3 py-2 rounded-full cursor-pointer hover:bg-gray-200 transition border border-gray-300"
      onClick={onNew}
    >
      <FaPlus />
      <span> New chat</span>
    </button>
  );
};

export default NewChat;
