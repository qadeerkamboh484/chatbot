import React from "react";
import {
  FiCompass,
  FiCode,
  FiBookOpen,
  FiTrendingUp,
  FiGlobe,
  FiImage,
  FiZap,
} from "react-icons/fi";
import { TfiLightBulb } from "react-icons/tfi";

const suggestions = [
  { icon: FiCompass, text: "Explore hidden gems in Tokyo for 2 days" },
  { icon: TfiLightBulb, text: "Idea: 5 app concepts for students" },
  { icon: FiCode, text: "Explain this code like I’m 5: useEffect in React" },
  { icon: FiBookOpen, text: "Summarize: the key points of Stoicism" },
  { icon: FiTrendingUp, text: "What’s hot in AI this week?" },
  { icon: FiGlobe, text: "Learn a bit of Spanish: greetings & basics" },
  { icon: FiImage, text: "Write alt text for this product image" },
  { icon: FiZap, text: "Speed up my morning routine: checklist" },
];

const IntroSection = ({ onPick }) => {
  return (
    <div id="introsection" className="px-4 py-6">
      <div className="w-full max-w-[500px]">
        <h1 className="text-2xl font-semibold mb-2 text-black">
          Introducing Chatbot
          <span className="opacity-70"> — The Ultimate AI Assistant</span>
        </h1>
        <p className="opacity-80 mb-8 text-gray-800">
          Our smartest, fastest, most useful model yet — with thinking built in.
        </p>
      </div>

      <div className="w-full max-w-[800px] flex items-center justify-center">
        <div className="flex items-center justify-center flex-wrap gap-2">
          {suggestions.map(({ icon: Icon, text }, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onPick(text)}
              className="flex items-center text-gray-700 gap-2 px-3 py-2 rounded-full border border-gray-300 hover:bg-[#0000000a] transition focus:outline-none focus-visible:outline-none cursor-pointer max-w-full"
              title={text}
            >
              <Icon className="shrink-0 h-4 w-4 opacity-80" />
              <span className="truncate block max-w-[150px]">{text}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IntroSection;
